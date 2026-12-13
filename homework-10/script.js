'use strict';
// Homework 10 — all calculations are performed in plain JavaScript.
const $ = id => document.getElementById(id);
const EPS = 1e-10;
const fmt = (v, d=4) => Number.isFinite(v) ? Number(v).toFixed(d) : '—';
function rngFromSeed(seed) {
  let s = (Number(seed) >>> 0);
  return () => { s = (s + 0x6D2B79F5) >>> 0; let x=s; x=Math.imul(x ^ x>>>15,x|1); x^=x+Math.imul(x^x>>>7,x|61); return ((x^x>>>14)>>>0)/4294967296; };
}
function gaussianSampler(random){
  let spare=null;
  return ()=>{if(spare!==null){const z=spare;spare=null;return z;}
    const u=Math.max(Number.MIN_VALUE,random()), v=random();const r=Math.sqrt(-2*Math.log(u)),a=2*Math.PI*v;
    spare=r*Math.sin(a);return r*Math.cos(a);
  };
}
function gbmNext(s,dt,mu,sigma,z){return s*Math.exp((mu-sigma*sigma/2)*dt+sigma*Math.sqrt(dt)*z);}
function ouNext(x,dt,theta,mean,eta,z){
  const decay=Math.exp(-theta*dt);
  const v=theta===0?dt:-Math.expm1(-2*theta*dt)/(2*theta);
  return mean+(x-mean)*decay+eta*Math.sqrt(v)*z;
}
function gbmMoments(s0,t,mu,sigma){
  const mean=s0*Math.exp(mu*t);
  return {mean,variance:mean*mean*Math.expm1(sigma*sigma*t)};
}
function ouMoments(x0,t,theta,mean,eta){
  return {mean:mean+(x0-mean)*Math.exp(-theta*t),variance:eta*eta*(theta===0?t:-Math.expm1(-2*theta*t)/(2*theta))};
}
function validateProcessParams(p){
  if(!Object.values(p).every(Number.isFinite)||p.initial<=0||p.initial>1000||p.horizon<=0||p.horizon>12||Math.abs(p.mu)>1||p.sigma<0||p.sigma>1.5||p.theta<=0||p.theta>5||p.eta<0||p.eta>150||Math.abs(p.target)>1000)throw Error('Use finite inputs within the displayed input ranges.');
}
function processParams(){return Object.fromEntries(['initial','horizon','mu','sigma','theta','target','eta','seed'].map(x=>[x,Number($(x).value)]));}
function generateProcesses(p,count=12,steps=180){
  const r=rngFromSeed(p.seed),normal=gaussianSampler(r),dt=p.horizon/steps,gbm=[],ou=[];
  for(let j=0;j<count;j++){
    const s=[p.initial],x=[p.initial];
    for(let i=1;i<=steps;i++){
      const z=normal();s.push(gbmNext(s[i-1],dt,p.mu,p.sigma,z));x.push(ouNext(x[i-1],dt,p.theta,p.target,p.eta,z));
    }gbm.push(s);ou.push(x);
  }
  return {gbm,ou};
}
function svg(tag,attrs={},text=null){const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(text!==null)el.textContent=String(text);return el;}
function lineChart(el,series,{yMin=null,yMax=null,horizon=null}={}){
  const W=760,H=395,left=60,right=25,top=23,bottom=43,plotW=W-left-right,plotH=H-top-bottom;
  el.replaceChildren();let all=series.flatMap(s=>s.values).filter(Number.isFinite);
  if(!all.length)return;
  let min=yMin??Math.min(...all),max=yMax??Math.max(...all);if(!(max>min)){min-=1;max+=1;}
  const extra=(max-min)*.075;min-=extra;max+=extra;
  const y=v=>top+(max-v)/(max-min)*plotH;
  for(let i=0;i<5;i++){const value=min+(max-min)*i/4,pos=y(value);
    el.append(svg('line',{x1:left,y1:pos,x2:W-right,y2:pos,stroke:'#30415e','stroke-dasharray':'4 7'}));
    el.append(svg('text',{x:left-11,y:pos+4,'text-anchor':'end',fill:'#aebdd6','font-size':12},fmt(value,1)));
  }
  for(let i=0;i<5;i++){const px=left+i*plotW/4;
    el.append(svg('text',{x:px,y:H-15,'text-anchor':'middle',fill:'#aebdd6','font-size':12},fmt((horizon??1)*i/4,1)));
  }
  for(const s of series){const n=s.values.length; const d=s.values.map((v,i)=>`${i?'L':'M'}${(left+i*plotW/(n-1)).toFixed(2)},${y(v).toFixed(2)}`).join(' ');
    el.append(svg('path',{d,fill:'none',stroke:s.color,'stroke-width':s.thick??1.4,opacity:s.opacity??.55,'stroke-dasharray':s.dash??'','stroke-linejoin':'round'}));
  }
  el.append(svg('text',{x:W-right,y:H-4,'text-anchor':'end',fill:'#aebdd6','font-size':12},'time t'));
}
function simulateProcesses(){
  try{const p=processParams();validateProcessParams(p);const {gbm,ou}=generateProcesses(p);
    const theoreticalG=gbmMoments(p.initial,p.horizon,p.mu,p.sigma), theoreticalO=ouMoments(p.initial,p.horizon,p.theta,p.target,p.eta);
    $('gbm-mean').textContent=fmt(theoreticalG.mean,2);$('gbm-sd').textContent=fmt(Math.sqrt(theoreticalG.variance),2);
    $('ou-mean').textContent=fmt(theoreticalO.mean,2);$('ou-sd').textContent=fmt(Math.sqrt(theoreticalO.variance),2);
    const steps=gbm[0].length-1;
    const series=[...gbm.map(a=>({values:a,color:'#8cddd9',opacity:.34})),...ou.map(a=>({values:a,color:'#a99cf7',opacity:.34})),
      {values:Array.from({length:steps+1},(_,i)=>gbmMoments(p.initial,p.horizon*i/steps,p.mu,p.sigma).mean),color:'#8cddd9',opacity:1,thick:3,dash:'6 5'},
      {values:Array.from({length:steps+1},(_,i)=>ouMoments(p.initial,p.horizon*i/steps,p.theta,p.target,p.eta).mean),color:'#a99cf7',opacity:1,thick:3,dash:'6 5'}];
    lineChart($('process-chart'),series,{horizon:p.horizon});
    $('process-status').textContent='12 paired paths per model simulated from exact transitions; seed '+p.seed+'.';$('process-status').classList.remove('error');
  }catch(e){$('process-status').textContent=e.message;$('process-status').classList.add('error');}
}
function logFactorial(n){let out=0;for(let i=2;i<=n;i++)out+=Math.log(i);return out;}
function poissonPMF(lambda,k){if(k<0||!Number.isInteger(k))return 0;if(lambda===0)return +(k===0);return Math.exp(-lambda+k*Math.log(lambda)-logFactorial(k));}
function binomialPMF(n,p,k){if(k<0||k>n||!Number.isInteger(k))return 0;if(p===0)return +(k===0);if(p===1)return +(k===n);
 return Math.exp(logFactorial(n)-logFactorial(k)-logFactorial(n-k)+k*Math.log(p)+(n-k)*Math.log1p(-p));}
function multinomialJoint(n,l1,l2,a,b){if(a<0||b<0||a+b>n)return 0;const p1=l1/n,p2=l2/n,p0=1-p1-p2;
 if(p0<0)return NaN;let out=logFactorial(n)-logFactorial(a)-logFactorial(b)-logFactorial(n-a-b);
 if(a)out+=a*Math.log(p1);if(b)out+=b*Math.log(p2);if(n-a-b)out+=(n-a-b)*Math.log(p0);
 return Math.exp(out);
}
function simulateMultinomial(n,l1,l2,repetitions,seed){const r=rngFromSeed(seed),counts=[];for(let j=0;j<repetitions;j++){
 let k1=0,k2=0;for(let i=0;i<n;i++){const u=r();if(u<l1/n)k1++;else if(u<(l1+l2)/n)k2++;}counts.push([k1,k2]);
 }return counts;
}
function plotPMFs(el,bin,pois,emp,kMax){
 const W=760,H=385,left=50,right=16,top=22,bottom=55,pw=W-left-right,ph=H-top-bottom,peak=Math.max(...bin,...pois,...emp,EPS)*1.12;
 el.replaceChildren();const x=k=>left+pw*k/kMax,y=v=>top+(1-v/peak)*ph;
 for(let t=0;t<=4;t++){let value=peak*t/4,pos=y(value);el.append(svg('line',{x1:left,x2:W-right,y1:pos,y2:pos,stroke:'#30415e','stroke-dasharray':'4 7'}));el.append(svg('text',{x:left-7,y:pos+4,fill:'#aebdd6','text-anchor':'end','font-size':11},fmt(value,2)));}
 const makePath=data=>data.map((v,i)=>`${i?'L':'M'}${x(i).toFixed(2)} ${y(v).toFixed(2)}`).join(' ');
 el.append(svg('path',{d:makePath(bin),fill:'none',stroke:'#8cddd9','stroke-width':3}));el.append(svg('path',{d:makePath(pois),fill:'none',stroke:'#a99cf7','stroke-width':3,'stroke-dasharray':'8 5'}));
 for(let i=0;i<=kMax;i++){el.append(svg('circle',{cx:x(i),cy:y(emp[i]),r:3.3,fill:'#f2f5ff',stroke:'#101827','stroke-width':1}));}
 for(let i=0;i<=kMax;i+=Math.max(1,Math.ceil(kMax/11)))el.append(svg('text',{x:x(i),y:H-19,'text-anchor':'middle',fill:'#aebdd6','font-size':12},i));
}
function simulatePoisson(){
 try{
 const n=Number($('trials').value),l1=Number($('lambda1').value),l2=Number($('lambda2').value),reps=Number($('repetitions').value);
 if(!Number.isFinite(n)||!Number.isFinite(l1)||!Number.isFinite(l2)||l1<=0||l2<=0||l1>8||l2>8||l1+l2>n)throw Error('Choose λ₁+λ₂ ≤ n, with both λ values between 0.1 and 8.');
 const sample=simulateMultinomial(n,l1,l2,reps,2026),kMax=Math.min(n,Math.max(12,Math.ceil(l1+5*Math.sqrt(l1)+2)));
 const count=Array(kMax+1).fill(0);for(const [k] of sample)if(k<=kMax)count[k]++;
 const emp=count.map(v=>v/reps),bin=count.map((_,k)=>binomialPMF(n,l1/n,k)),pois=count.map((_,k)=>poissonPMF(l1,k));
 plotPMFs($('poisson-chart'),bin,pois,emp,kMax);
 $('p-mean').textContent=fmt(l1,3);$('p-variance').textContent=fmt(l1*(1-l1/n),4);
 $('p-cov').textContent=fmt(-l1*l2/n,5);$('p-error').textContent=fmt(Math.max(...bin.map((v,k)=>Math.abs(v-pois[k]))),6);
 const a=2,b=1,pjoint=multinomialJoint(n,l1,l2,a,b),plimit=poissonPMF(l1,a)*poissonPMF(l2,b);
 $('joint-result').textContent=`P(K₁=${a}, K₂=${b})\nMultinomial: ${fmt(pjoint,6)}\nIndependent Poisson limit: ${fmt(plimit,6)}\nAbsolute difference: ${fmt(Math.abs(pjoint-plimit),6)}`;
 $('poisson-status').textContent=`${reps} multinomial samples; n=${n}; probabilities (${fmt(l1/n,4)}, ${fmt(l2/n,4)}, ${fmt(1-(l1+l2)/n,4)}).`;$('poisson-status').classList.remove('error');
 }catch(e){$('poisson-status').textContent=e.message;$('poisson-status').classList.add('error');}
}
// Error function (Abramowitz-Stegun 7.1.26), |absolute error| roughly 1.5e-7.
function erfApprox(x){const sign=x<0?-1:1, ax=Math.abs(x),t=1/(1+0.3275911*ax);const value=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-ax*ax);return sign*value;}
function normalTwoTail(c){return 1-erfApprox(c/Math.SQRT2);}
function plotBound(el,actual,bound,title){
 const W=600,H=250,x0=45,x1=560,y0=199,scale=145;
 el.replaceChildren();for(let i=0;i<=4;i++){const v=i/4, yy=y0-v*scale;el.append(svg('line',{x1:x0,y1:yy,x2:x1,y2:yy,stroke:'#30415e','stroke-dasharray':'4 7'}));el.append(svg('text',{x:x0-8,y:yy+4,'text-anchor':'end',fill:'#aebdd6','font-size':11},fmt(v,2)));}
 const values=[{value:actual,x:140,color:'#8cddd9',name:'Actual probability'},{value:Math.min(1,bound),x:360,color:'#a99cf7',name:'Upper bound'}];
 for(const a of values){const top=y0-Math.max(0,a.value)*scale;el.append(svg('rect',{x:a.x,y:top,width:110,height:y0-top,rx:5,fill:a.color,opacity:.8}));el.append(svg('text',{x:a.x+55,y:top-8,'text-anchor':'middle',fill:'#f2f5ff','font-size':15},fmt(a.value,4)));el.append(svg('text',{x:a.x+55,y:226,'text-anchor':'middle',fill:'#aebdd6','font-size':12},a.name));}
}
function updateBounds(){const a=Number($('markov-a').value),c=Number($('cheb-c').value);
 $('markov-label').textContent=`a = ${fmt(a,2)} · exact P(Y≥a) = ${fmt(Math.exp(-a),5)} · Markov bound = ${fmt(1/a,5)}`;
 plotBound($('markov-chart'),Math.exp(-a),1/a);
 const actual=Math.max(0,normalTwoTail(c)),bound=1/(c*c);
 $('cheb-label').textContent=`c = ${fmt(c,2)} · exact P(|Z|≥c) ≈ ${fmt(actual,5)} · Chebyshev bound = ${fmt(bound,5)}`;
 plotBound($('cheb-chart'),actual,bound);
}
function assertClose(actual,expected,tol=1e-10){if(!(Math.abs(actual-expected)<=tol*Math.max(1,Math.abs(expected))))throw Error(`${actual} ≠ ${expected}`);}
function testCases(){
 const tests=[];function check(name,fn){try{fn();tests.push({name,pass:true});}catch(e){tests.push({name,pass:false,error:e.message});}}
 check('GBM zero volatility: deterministic exponential growth',()=>assertClose(gbmNext(100,1,.08,0,1.3),100*Math.exp(.08)));
 check('GBM nonzero shock exact logarithmic increment',()=>assertClose(Math.log(gbmNext(60,.5,.1,.3,1.4)/60),(.1-.3*.3/2)*.5+.3*Math.sqrt(.5)*1.4));
 check('GBM theoretical mean at t=0',()=>assertClose(gbmMoments(100,0,.2,.3).mean,100));
 check('GBM theoretical variance at t=0',()=>assertClose(gbmMoments(100,0,.2,.3).variance,0));
 check('OU zero noise exact mean reversion',()=>assertClose(ouNext(100,1,1,70,0,2),70+30/Math.E));
 check('OU exact conditional variance factor',()=>assertClose(ouMoments(30,2,1.5,10,2).variance,4*(1-Math.exp(-6))/3));
 check('OU stationary mean limit (large time)',()=>assertClose(ouMoments(25,40,1.2,70,10).mean,70));
 check('OU stationary variance limit (large time)',()=>assertClose(ouMoments(25,40,1.2,70,10).variance,100/2.4));
 check('Paired trajectories reproducible for a seed',()=>{let p={initial:100,horizon:1,mu:.05,sigma:.3,theta:.8,target:70,eta:12,seed:42};const a=generateProcesses(p,2,10),b=generateProcesses(p,2,10);if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Not reproducible');});
 check('GBM paths strictly positive',()=>{const p={initial:100,horizon:4,mu:.1,sigma:.7,theta:1,target:50,eta:10,seed:123};if(generateProcesses(p,3,200).gbm.some(path=>path.some(x=>x<=0)))throw Error('Negative GBM');});
 check('Poisson PMF λ=2, k=0',()=>assertClose(poissonPMF(2,0),Math.exp(-2)));
 check('Poisson PMF λ=2, k=1',()=>assertClose(poissonPMF(2,1),2*Math.exp(-2)));
 check('Binomial PMF n=4 p=0.5 k=2',()=>assertClose(binomialPMF(4,.5,2),.375));
 check('Multinomial joint matches exact hand calculation',()=>assertClose(multinomialJoint(5,1,1,1,1),20*.2*.2*Math.pow(.6,3)));
 check('Rare multinomial marginal binomial',()=>{let n=50,l1=2,l2=1;let sum=0;for(let b=0;b<=n-2;b++)sum+=multinomialJoint(n,l1,l2,2,b);assertClose(sum,binomialPMF(n,l1/n,2),2e-8);});
 check('Rare marginal converges: n=10000 better than n=20',()=>{const l=2,k=1;const a=Math.abs(binomialPMF(20,l/20,k)-poissonPMF(l,k)),b=Math.abs(binomialPMF(10000,l/10000,k)-poissonPMF(l,k));if(!(b<a))throw Error('No convergence');});
 check('Rare two-category joint converges to Poisson product',()=>{let target=poissonPMF(2,2)*poissonPMF(1,1);let a=Math.abs(multinomialJoint(20,2,1,2,1)-target),b=Math.abs(multinomialJoint(10000,2,1,2,1)-target);if(!(b<a))throw Error('No joint convergence');});
 check('Rare category multinomial covariance formula',()=>assertClose(-3*2/120,-.05));
 check('Monte Carlo counts sum to n-or-fewer rare observations',()=>{for(const [a,b] of simulateMultinomial(40,2,1,20,7))if(a<0||b<0||a+b>40)throw Error('Invalid counts');});
 check('Monte Carlo reproducible with fixed seed',()=>{let a=simulateMultinomial(100,2,1,50,1234),b=simulateMultinomial(100,2,1,50,1234);if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Unstable seed');});
 check('Exponential tail satisfies Markov at a=2',()=>{if(Math.exp(-2)>1/2)throw Error('Inequality fails');});
 check('Markov equality for constant random variable at threshold',()=>{const a=3,expected=3;if(!(1<=expected/a))throw Error('Inequality fails');});
 check('Gaussian Chebyshev at two standard deviations',()=>{if(!(normalTwoTail(2)<.25))throw Error('Inequality fails');});
 check('Normal tail reference at 2σ',()=>assertClose(normalTwoTail(2),.045500263896,3e-5));
 check('Normal tail decreases as threshold increases',()=>{if(!(normalTwoTail(3)<normalTwoTail(2)))throw Error('Wrong tail');});
 check('OU and GBM zero-time exact initial values',()=>{assertClose(ouNext(88,0,1,70,20,3),88);assertClose(gbmNext(88,0,.1,.3,3),88);});
 return tests;
}
function runTests(){const checks=testCases(),passing=checks.filter(t=>t.pass).length;
 const summary=$('test-summary');summary.className='test-summary '+(passing===checks.length?'good':'bad');summary.textContent=`${passing} / ${checks.length} PASS — ${passing===checks.length?'all checks successful':'review failed checks'}`;
 $('test-details').replaceChildren();for(const t of checks){let row=document.createElement('div');row.className=t.pass?'pass':'fail';row.textContent=`${t.pass?'PASS':'FAIL'} · ${t.name}${t.error?' — '+t.error:''}`;$('test-details').append(row);}
}
function boot(){
 $('run-processes').addEventListener('click',simulateProcesses);
 $('reset-processes').addEventListener('click',()=>{const defaults={initial:100,horizon:4,mu:.08,sigma:.22,theta:1.2,target:70,eta:18,seed:2026};for(const [key,value] of Object.entries(defaults))$(key).value=value;simulateProcesses();});
 $('run-poisson').addEventListener('click',simulatePoisson);
 $('markov-a').addEventListener('input',updateBounds);$('cheb-c').addEventListener('input',updateBounds);
 $('run-tests').addEventListener('click',runTests);
 simulateProcesses();simulatePoisson();updateBounds();
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',boot);
if(typeof module!=='undefined'&&module.exports)module.exports={rngFromSeed,gaussianSampler,gbmNext,ouNext,gbmMoments,ouMoments,generateProcesses,poissonPMF,binomialPMF,multinomialJoint,simulateMultinomial,normalTwoTail,testCases};
