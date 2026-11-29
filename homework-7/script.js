'use strict';
/* Homework 7. All examples are educational; no external libraries or data requests. */
const $ = (id) => document.getElementById(id);
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const format = (x, digits = 5) => Number.isFinite(x) ? x.toFixed(digits) : 'undefined';
const pct = (x, digits = 2) => (100 * x).toFixed(digits) + '%';

/* A seeded PRNG supports reproducible Monte Carlo demonstrations, not cryptography. */
function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function bernoulliStudy(p, n, m, seed) {
  if (!(p > 0 && p < 1) || !Number.isInteger(n) || n < 2 || !Number.isInteger(m) || m < 1) throw Error('Invalid parameters');
  const rng = mulberry32(seed);
  const paths = [], standardized = [];
  let squaredErrors = 0, exceed = 0;
  const sigma = Math.sqrt(p * (1 - p));
  for (let j = 0; j < m; j++) {
    let sum = 0;
    const path = [];
    for (let i = 1; i <= n; i++) {
      sum += rng() < p ? 1 : 0;
      if (j < 6) path.push(sum / i);
    }
    const average = sum / n;
    squaredErrors += (average - p) ** 2;
    if (Math.abs(average - p) > 0.1) exceed++;
    standardized.push(Math.sqrt(n) * (average - p) / sigma);
    if (j < 6) paths.push(path);
  }
  return {paths, standardized, empiricalMse: squaredErrors / m,
    theoreticalMse: p * (1 - p) / n, tail: exceed / m,
    chebyshev: Math.min(1, p * (1 - p) / (n * 0.1 ** 2))};
}

/* Numerical chart primitives using Canvas; line positions are data-driven. */
function frame(canvas, xMin, xMax, yMin, yMax) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const l = 54, r = 16, t = 13, b = 34;
  const xx = x => l + (x - xMin) / (xMax - xMin) * (w - l - r);
  const yy = y => h - b - (y - yMin) / (yMax - yMin) * (h - t - b);
  ctx.font = '12px monospace'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = yMin + (yMax - yMin) * i / 4;
    ctx.strokeStyle = '#2b3e59';ctx.beginPath();ctx.moveTo(l, yy(y));ctx.lineTo(w-r, yy(y));ctx.stroke();
    ctx.fillStyle='#b6c6df';ctx.textAlign='right';ctx.fillText(format(y, Math.abs(yMax-yMin)<2?2:1),l-9,yy(y)+4);
  }
  for (let i = 0; i <= 4; i++) {
    const x=xMin+(xMax-xMin)*i/4;
    ctx.fillStyle='#b6c6df';ctx.textAlign='center';ctx.fillText(format(x, xMax-xMin>8?0:1),xx(x),h-10);
  }
  return {ctx, xx, yy, w, h};
}
function polyline(f, points, color, width=2, dashed=false) {
  const c=f.ctx;c.beginPath();c.strokeStyle=color;c.lineWidth=width;
  c.setLineDash(dashed?[7,6]:[]);
  points.forEach(([x,y],i)=>i?c.lineTo(f.xx(x),f.yy(y)):c.moveTo(f.xx(x),f.yy(y)));
  c.stroke();c.setLineDash([]);
}
function drawPaths(paths, p) {
  const n=paths[0].length;
  const f=frame($('paths'),1,n,0,1);
  polyline(f,[[1,p],[n,p]],'#7bded5',2,true);
  const colors=['#a596ff','#e6b87e','#80a7eb','#ed8ab2','#a6d19b','#79cbd8'];
  paths.forEach((path,j)=>polyline(f,path.map((y,i)=>[i+1,y]),colors[j],1.6));
}
function normalPdf(x){return Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);}
function drawNormal(values) {
  const bars=26, min=-4, max=4, gap=(max-min)/bars, bins=new Array(bars).fill(0);
  values.forEach(z=>{if(z>=min&&z<max)bins[Math.floor((z-min)/gap)]++;});
  const heights=bins.map(v=>v/(values.length*gap));
  const ymax=Math.max(.47,...heights)*1.12;
  const f=frame($('normal'),min,max,0,ymax),c=f.ctx;
  bins.forEach((_,i)=>{
    const x=min+i*gap, x2=x+gap;
    c.fillStyle='#675dc0bb';c.fillRect(f.xx(x)+1,f.yy(heights[i]),Math.max(1,f.xx(x2)-f.xx(x)-2),f.yy(0)-f.yy(heights[i]));
  });
  const smooth=Array.from({length:161},(_,i)=>{const x=min+i*(max-min)/160;return [x,normalPdf(x)];});
  polyline(f,smooth,'#7bded5',3);
}
function runSimulation(){
  const p=Number($('p').value), n=Number($('n').value),m=Number($('m').value),seed=Number($('seed').value)>>>0;
  const res=bernoulliStudy(p,n,m,seed);
  $('pOut').textContent=format(p,2);
  $('empMse').textContent=format(res.empiricalMse,6);
  $('theoMse').textContent=format(res.theoreticalMse,6);
  $('tailProb').textContent=pct(res.tail,1);
  $('cheb').textContent=pct(res.chebyshev,1);
  drawPaths(res.paths,p);drawNormal(res.standardized);
}

/* Bayes for two mutually exclusive hypotheses (attack or benign). */
function alertPosterior(prevalence,sensitivity,falsePositiveRate){
  const evidence=prevalence*sensitivity+(1-prevalence)*falsePositiveRate;
  if(evidence<=0)throw Error('Evidence probability must be positive');
  return {evidence, posterior:prevalence*sensitivity/evidence,
    trueAlerts:10000*prevalence*sensitivity,
    falseAlerts:10000*(1-prevalence)*falsePositiveRate};
}
function updateAlerts(){
  const prevalence=Number($('prior').value)/100, sens=Number($('sens').value)/100,fpr=Number($('fpr').value)/100;
  const r=alertPosterior(prevalence,sens,fpr);
  $('priorOut').textContent=pct(prevalence,1);$('sensOut').textContent=pct(sens,0);$('fprOut').textContent=pct(fpr,1);
  $('posterior').textContent=pct(r.posterior,2);
  $('evidence').textContent=pct(r.evidence,2);
  $('tp').textContent=format(r.trueAlerts,1);$('fp').textContent=format(r.falseAlerts,1);
  $('tpSegment').style.width=pct(r.posterior,5);$('fpSegment').style.width=pct(1-r.posterior,5);
  $('bayesExplanation').textContent=`Among an expected ${format(r.trueAlerts+r.falseAlerts,1)} alerts per 10,000 connections, approximately ${format(r.trueAlerts,1)} correspond to attacks and ${format(r.falseAlerts,1)} to benign connections. The posterior depends strongly on the prior base rate.`;
  $('stacked').setAttribute('aria-label',`Expected alert composition: ${pct(r.posterior,1)} true positives, ${pct(1-r.posterior,1)} false positives`);
}

/* Beta(α,β) density. Lanczos log gamma avoids large factorials. */
function logGamma(z){
  if(z<=0)throw Error('logGamma requires positive input');
  const cof=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.6150291621406,12.507343278686905,-0.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];
  if(z<0.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-logGamma(1-z);
  z-=1;let a=cof[0];for(let i=1;i<cof.length;i++)a+=cof[i]/(z+i);
  let t=z+7.5;return 0.5*Math.log(2*Math.PI)+(z+0.5)*Math.log(t)-t+Math.log(a);
}
function betaPdf(x,a,b){
  if(x<=0||x>=1)return 0;
  const logB=logGamma(a)+logGamma(b)-logGamma(a+b);
  return Math.exp((a-1)*Math.log(x)+(b-1)*Math.log(1-x)-logB);
}
function updateBetaModel(a,b,s,f){
  if(![a,b,s,f].every(Number.isInteger)||a<1||b<1||s<0||f<0||a>100||b>100||s>1000||f>1000)throw Error('Use integer α,β from 1 to 100, and counts from 0 to 1000.');
  return {aPost:a+s,bPost:b+f,priorMean:a/(a+b),posteriorMean:(a+s)/(a+b+s+f),sampleMean:s+f>0?s/(s+f):null};
}
function plotBeta(a,b,ap,bp){
  const prior=[],post=[];
  for(let i=1;i<200;i++){
    const x=i/200; prior.push([x,betaPdf(x,a,b)]);post.push([x,betaPdf(x,ap,bp)]);
  }
  const ymax=Math.max(...prior.map(x=>x[1]),...post.map(x=>x[1]))*1.12;
  const f=frame($('betaChart'),0,1,0,Math.max(ymax,.1));
  polyline(f,prior,'#7bded5',3);polyline(f,post,'#a598ff',3);
}
function applyBeta(){
  const a=Number($('alpha').value),b=Number($('beta').value),s=Number($('successes').value),f=Number($('failures').value);
  try{
    const r=updateBetaModel(a,b,s,f);
    $('priorMean').textContent=pct(r.priorMean,1);
    $('sampleProp').textContent=r.sampleMean===null?'No data':pct(r.sampleMean,1);
    $('postMean').textContent=pct(r.posteriorMean,1);
    $('postParams').textContent=`Beta(${r.aPost}, ${r.bPost})`;
    $('betaNote').textContent=`The posterior mean is a weighted compromise between prior information and observed outcomes. Prior effective count = α + β = ${a+b}. The posterior variance is ${(r.aPost*r.bPost/((r.aPost+r.bPost)**2*(r.aPost+r.bPost+1))).toFixed(6)}.`;
    plotBeta(a,b,r.aPost,r.bPost);
  }catch(error){$('betaNote').textContent=error.message;}
}

/* Assertions exercise known analytical identities and deterministic implementations. */
function referenceTests(){
  const items=[];
  function test(name,predicate){try{items.push({name,pass:Boolean(predicate())});}catch(_){items.push({name,pass:false});}}
  const near=(x,y,tol=1e-10)=>Math.abs(x-y)<=tol;
  test('Bernoulli variance p(1−p)',()=>near(.35*.65,.2275));
  test('Variance of independent sample mean',()=>near(.25/100,.0025));
  test('Root-n variance normalization',()=>near(100*.25/(Math.sqrt(100)**2*.25),1));
  test('Chebyshev upper bound never exceeds 1',()=>bernoulliStudy(.5,2,10,1).chebyshev===1);
  test('Seed gives reproducible sequences',()=>JSON.stringify(bernoulliStudy(.35,50,30,2026))===JSON.stringify(bernoulliStudy(.35,50,30,2026)));
  test('Different seeds lead to different sequences',()=>JSON.stringify(bernoulliStudy(.35,50,30,2026).standardized)!==JSON.stringify(bernoulliStudy(.35,50,30,2027).standardized));
  test('Bernoulli result contains six display paths',()=>bernoulliStudy(.35,50,10,1).paths.length===6);
  test('Standard normal density at zero',()=>near(normalPdf(0),1/Math.sqrt(2*Math.PI)));
  test('Bayes classic base-rate example',()=>near(alertPosterior(.01,.95,.05).posterior,.0095/(.0095+.0495)));
  test('Perfect specificity yields certainty on alert',()=>near(alertPosterior(.2,.8,0).posterior,1));
  test('Uninformative alert leaves prior unchanged',()=>near(alertPosterior(.2,.6,.6).posterior,.2));
  test('Expected alerts sum to evidence count',()=>{const r=alertPosterior(.08,.9,.03);return near(r.trueAlerts+r.falseAlerts,r.evidence*10000);});
  test('Beta conjugacy updates parameters',()=>{const r=updateBetaModel(2,8,12,8);return r.aPost===14&&r.bPost===16;});
  test('Beta posterior mean for 12/20 observations',()=>near(updateBetaModel(2,8,12,8).posteriorMean,14/30));
  test('No observations leave posterior equal to prior',()=>near(updateBetaModel(3,7,0,0).posteriorMean,.3));
  test('Uniform Beta(1,1) density at x=0.5',()=>near(betaPdf(.5,1,1),1,1e-9));
  test('Beta(2,2) density at x=0.5',()=>near(betaPdf(.5,2,2),1.5,1e-9));
  test('Mean-square identity for Bernoulli sample mean',()=>near(bernoulliStudy(.35,200,50,0).theoreticalMse,.35*.65/200));
  test('Beta posterior mean remains between 0 and 1',()=>{const r=updateBetaModel(1,1,1000,0);return r.posteriorMean>0&&r.posteriorMean<1;});
  test('Reject invalid Beta hyperparameters',()=>{try{updateBetaModel(0,1,1,1);return false;}catch(_){return true;}});
  return items;
}
function runTests(){
  const data=referenceTests(),passed=data.filter(t=>t.pass).length;
  $('testSummary').textContent=`${passed} / ${data.length} reference checks passed — ${passed===data.length?'all checks successful':'review failed cases'}.`;
  $('testSummary').className='summary '+(passed===data.length?'ok':'fail');
  const target=$('testResults');target.replaceChildren();
  data.forEach(t=>{const r=document.createElement('div');r.className='testrow';
    const label=document.createElement('span'),outcome=document.createElement('span');label.textContent=t.name;outcome.textContent=t.pass?'PASS':'FAIL';outcome.className=t.pass?'pass':'fail';r.append(label,outcome);target.append(r);});
}
function init(){
  $('p').addEventListener('input',runSimulation);
  ['n','m','seed'].forEach(id=>$(id).addEventListener('change',runSimulation));
  $('simulate').addEventListener('click',runSimulation);
  ['prior','sens','fpr'].forEach(id=>$(id).addEventListener('input',updateAlerts));
  $('updateBeta').addEventListener('click',applyBeta);
  $('runTests').addEventListener('click',runTests);
  runSimulation();updateAlerts();applyBeta();
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',init);
if(typeof module!=='undefined')module.exports={mulberry32,bernoulliStudy,normalPdf,alertPosterior,logGamma,betaPdf,updateBetaModel,referenceTests};
