#!/usr/bin/env python3
"""Reproducible exploratory pilot or official-partition evaluation, UNSW-NB15.
Use: python analysis/analyze.py --test data/UNSW_NB15_testing-set.csv [--train data/UNSW_NB15_training-set.csv] --out thesis
If --train omitted: exploratory, disjoint holdout on the official testing partition.
"""
import argparse, hashlib, json
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

FEATURES=['dur','sbytes','spkts','rate']; SEED=20261220

def moments(data):
    n=0;mean=np.zeros(data.shape[1]);m2=np.zeros(data.shape[1])
    for row in data:
        n+=1;d=row-mean;mean+=d/n;m2+=d*(row-mean)
    if n<2: raise ValueError('At least two normal observations required')
    return mean,np.sqrt(m2/(n-1)),n

def transform(d, mode):
    x=d[FEATURES].to_numpy(dtype=float)
    if not np.all(np.isfinite(x)) or np.any(x<0): raise ValueError('Features must be nonnegative and finite')
    return np.log1p(x) if mode=='log1p' else x

def scores(x, mu, sigma):
    s=np.maximum(sigma,1e-12)
    return np.max(np.abs((x-mu)/s),axis=1)

def metrics(y, s, threshold):
    flag=s>threshold;pos=y==1;neg=~pos
    tp=int(np.sum(flag&pos));fp=int(np.sum(flag&neg));tn=int(np.sum(~flag&neg));fn=int(np.sum(~flag&pos))
    def div(a,b):return float(a/b) if b else 0.
    prec=div(tp,tp+fp);rec=div(tp,tp+fn)
    return dict(threshold=float(threshold),TP=tp,FP=fp,TN=tn,FN=fn,precision=prec,recall=rec,FPR=div(fp,fp+tn),F1=div(2*prec*rec,prec+rec))

def sha(path):
    h=hashlib.sha256()
    with open(path,'rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
    return h.hexdigest()

def validate(df):
    req=FEATURES+['label','attack_cat'];missing=set(req)-set(df.columns)
    if missing: raise ValueError('Missing: '+str(missing))
    if not df.label.isin([0,1]).all(): raise ValueError('Invalid binary labels')

def prepare(trainpath,testpath):
    te=pd.read_csv(testpath);validate(te)
    rng=np.random.default_rng(SEED)
    if trainpath:
        tr=pd.read_csv(trainpath);validate(tr)
        if sha(trainpath)==sha(testpath):raise ValueError('Identical training and test files: data leakage.')
        normals=tr[tr.label==0].copy()
        p=rng.permutation(len(normals));split=int(.8*len(p))
        fit=normals.iloc[p[:split]].copy();val=normals.iloc[p[split:]].copy()
        return fit,val,te,'official',dict(train_total=len(tr),test_total=len(te),normal_train=len(fit),normal_val=len(val),test_normal=int((te.label==0).sum()),test_attack=int((te.label==1).sum()))
    normal=te[te.label==0].copy();malicious=te[te.label==1].copy()
    ni=rng.permutation(len(normal));ai=rng.permutation(len(malicious))
    nt=int(.2*len(ni));at=int(.2*len(ai));remaining=ni[nt:];valsize=int(.2*len(remaining))
    test=pd.concat([normal.iloc[ni[:nt]],malicious.iloc[ai[:at]]],ignore_index=True)
    test=test.iloc[rng.permutation(len(test))].reset_index(drop=True)
    val=normal.iloc[remaining[:valsize]].copy();fit=normal.iloc[remaining[valsize:]].copy()
    return fit,val,test,'pilot',dict(source_rows=len(te),normal_train=len(fit),normal_val=len(val),test_normal=nt,test_attack=at,test_total=len(test))

def run(testpath,outdir,trainpath=None):
    out=Path(outdir);out.mkdir(parents=True,exist_ok=True)
    fit,val,test,mode,counts=prepare(trainpath,testpath)
    result=dict(mode=mode,seed=SEED,features=FEATURES,counts=counts,source_sha256=sha(testpath),source_training_sha256=sha(trainpath) if trainpath else None,models={})
    plt.rcParams.update({'font.size':10,'axes.spines.top':False,'axes.spines.right':False})
    fig,ax=plt.subplots(2,2,figsize=(10,6));
    for i,f in enumerate(FEATURES):
        a=ax.flat[i]
        for label,name in [(0,'Normal'),(1,'Attack')]:
            v=np.log1p(test.loc[test.label==label,f].to_numpy(float))
            lo,hi=np.quantile(v,[.005,.995]);v=np.clip(v,lo,hi)
            a.hist(v,bins=45,density=True,alpha=.46,label=name)
        a.set(title=f+' (log1p)',xlabel='transformed value',ylabel='density')
        if i==0:a.legend()
    fig.tight_layout();fig.savefig(out/'fig_features.png',dpi=180);plt.close(fig)
    for t in ['raw','log1p']:
        xf=transform(fit,t);xv=transform(val,t);xt=transform(test,t)
        mu,sigma,n=moments(xf)
        batchmu=xf.mean(axis=0);batchsigma=xf.std(axis=0,ddof=1)
        assert np.allclose(mu,batchmu,rtol=1e-10,atol=1e-8)
        assert np.allclose(sigma,batchsigma,rtol=1e-9,atol=1e-8)
        sv=scores(xv,mu,sigma);st=scores(xt,mu,sigma);y=test.label.to_numpy(int)
        threshold=float(np.quantile(sv,.99))
        threshold_grid=np.unique(np.r_[np.quantile(sv,[.9,.95,.975,.99,.995,.999]),np.quantile(st,np.linspace(0.1,.999,180))])
        at99=metrics(y,st,threshold)
        curve=[metrics(y,st,a) for a in threshold_grid]
        result['models'][t]=dict(mu=mu.tolist(),sigma=sigma.tolist(),threshold_99=threshold,validation_FPR=float(np.mean(sv>threshold)),test_at_99=at99,curve=curve)
        # Sample only for graph, fixed seed
        rng=np.random.default_rng(SEED+({'raw':0,'log1p':1}[t]))
        inds=np.sort(rng.choice(len(st),size=min(len(st),4000),replace=False))
        result['models'][t]['test_scores']={'score':np.round(st[inds],5).tolist(),'label':y[inds].tolist(), 'sample_only':True}
        # Full exact scores for client to reproduce metrics
        result['models'][t]['full_scores']={'score':st.tolist(),'label':y.tolist()}
        fig,ax=plt.subplots(figsize=(8,4.2))
        for lab,name in [(0,'Normal'),(1,'Attack')]:
            z=st[y==lab];a=np.sort(z);q=np.arange(1,len(a)+1)/len(a)
            ax.plot(a,q,label=name)
        ax.axvline(threshold,color='black',linestyle='--',label='99th normal validation quantile')
        ax.set(xlabel='Anomaly score (max |z|)',ylabel='Empirical CDF',title='Anomaly-score distributions — '+t.upper());ax.set_xlim(0,float(np.quantile(st,.995)))
        ax.legend();fig.tight_layout();fig.savefig(out/('fig_scores_'+t+'.png'),dpi=180);plt.close(fig)
    fig,ax=plt.subplots(figsize=(8,4.2))
    for t in ['raw','log1p']:
        c=result['models'][t]['curve'];a=np.asarray([r['FPR'] for r in c]);b=np.asarray([r['recall'] for r in c]);ind=np.argsort(a)
        ax.plot(a[ind],b[ind],label=t)
    ax.set(xlabel='False positive rate',ylabel='Attack recall',title='Threshold trade-off (test holdout)',xlim=(0,1),ylim=(0,1));ax.legend();fig.tight_layout();fig.savefig(out/'fig_tradeoff.png',dpi=180);plt.close(fig)
    (out/'results.json').write_text(json.dumps(result,separators=(',',':')),encoding='utf-8')
    summary={k:v for k,v in result.items() if k!='models'}
    summary['models']={m:{k:v for k,v in z.items() if k not in ('curve','test_scores','full_scores')} for m,z in result['models'].items()}
    (out/'summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
    print(json.dumps(summary,indent=2))
    return result
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--train',default=None);p.add_argument('--test',required=True);p.add_argument('--out',default='thesis');a=p.parse_args();run(a.test,a.out,a.train)
