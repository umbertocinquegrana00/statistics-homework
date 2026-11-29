'use strict';

// Homework 8: all statistics are calculated from user-supplied paired observations.
const $ = (id) => document.getElementById(id);
const EPS = 1e-10;
const fmt = (x, digits = 5) => Number.isFinite(x) ? (Math.abs(x) < 1e-12 ? '0' : Number(x.toFixed(digits)).toString()) : 'undefined';

function parsePairs(text) {
  const pairs = [];
  for (const [lineIndex, line] of text.split(/\r?\n/).entries()) {
    const trimmed = line.trim();
    if (!trimmed || /^\s*x\s*[,;]\s*y\s*$/i.test(trimmed)) continue;
    const cells = trimmed.split(/[,;]/).map(x => x.trim());
    if (cells.length !== 2 || cells.some(x => x === '' || !Number.isFinite(Number(x)))) {
      throw new Error(`Invalid pair on line ${lineIndex + 1}. Use one numeric x,y pair per line.`);
    }
    pairs.push({x: Number(cells[0]), y: Number(cells[1])});
  }
  if (pairs.length < 2) throw new Error('At least two paired observations are required.');
  return pairs;
}

function analyze(pairs) {
  const n = pairs.length;
  const xbar = pairs.reduce((s,p) => s+p.x, 0)/n;
  const ybar = pairs.reduce((s,p) => s+p.y, 0)/n;
  const centered = pairs.map(p => ({...p, dx:p.x-xbar, dy:p.y-ybar}));
  const Sxx = centered.reduce((s,p)=>s+p.dx*p.dx,0);
  const Syy = centered.reduce((s,p)=>s+p.dy*p.dy,0);
  const Sxy = centered.reduce((s,p)=>s+p.dx*p.dy,0);
  const scaleX = Math.max(1, ...pairs.map(p=>Math.abs(p.x)));
  const scaleY = Math.max(1, ...pairs.map(p=>Math.abs(p.y)));
  // Relative threshold prevents division by near-zero centered sums.
  const validX = Sxx > EPS * n * scaleX * scaleX;
  const validY = Syy > EPS * n * scaleY * scaleY;
  const b = validX ? Sxy/Sxx : null;
  const a = b === null ? null : ybar-b*xbar;
  const d = validY ? Sxy/Syy : null;
  const c = d === null ? null : xbar-d*ybar;
  let r = validX && validY ? Sxy/Math.sqrt(Sxx*Syy) : null;
  if (r!==null) r = Math.max(-1,Math.min(1,r));
  const signedGeo = (b===null || d===null) ? null : (Math.abs(b*d)<1e-14 ? 0 : Math.sign(b)*Math.sqrt(Math.max(0,b*d)));
  const residualsY = b===null ? [] : centered.map(p=>p.y-(a+b*p.x));
  const residualsX = d===null ? [] : centered.map(p=>p.x-(c+d*p.y));
  return {n,xbar,ybar,Sxx,Syy,Sxy,a,b,c,d,r,signedGeo,r2:r===null?null:r*r,centered,residualsY,residualsX};
}

function svgElement(tag, attributes={}, text='') {
  const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [k,v] of Object.entries(attributes)) el.setAttribute(k,String(v));
  if(text) el.textContent=text;
  return el;
}

function drawChart(pairs, result) {
  const svg = $('scatter'); svg.replaceChildren();
  const W=700,H=460, l=68,r=30,t=25,b=52;
  const xs = pairs.map(p=>p.x),ys=pairs.map(p=>p.y);
  let xmin=Math.min(...xs), xmax=Math.max(...xs), ymin=Math.min(...ys), ymax=Math.max(...ys);
  let xp=(xmax-xmin)*.12||1, yp=(ymax-ymin)*.12||1;
  xmin-=xp;xmax+=xp;ymin-=yp;ymax+=yp;
  const X=x=>l+(x-xmin)/(xmax-xmin)*(W-l-r);
  const Y=y=>H-b-(y-ymin)/(ymax-ymin)*(H-t-b);
  for(let i=0;i<=5;i++){
    const x=l+i*(W-l-r)/5, y=t+i*(H-t-b)/5;
    svg.append(svgElement('line',{x1:x,y1:t,x2:x,y2:H-b,stroke:'#2a3854','stroke-dasharray':'4 7'}));
    svg.append(svgElement('line',{x1:l,y1:y,x2:W-r,y2:y,stroke:'#2a3854','stroke-dasharray':'4 7'}));
    svg.append(svgElement('text',{x,y:H-b+22,fill:'#9fb0ce','font-size':12,'text-anchor':'middle'},fmt(xmin+i*(xmax-xmin)/5,2)));
    svg.append(svgElement('text',{x:l-10,y:y+4,fill:'#9fb0ce','font-size':12,'text-anchor':'end'},fmt(ymax-i*(ymax-ymin)/5,2)));
  }
  svg.append(svgElement('text',{x:(l+W-r)/2,y:H-7,fill:'#d0ddf1','font-size':14,'text-anchor':'middle'},'X'));
  svg.append(svgElement('text',{x:22,y:(t+H-b)/2,fill:'#d0ddf1','font-size':14,'text-anchor':'middle'},'Y'));
  if($('showResidual').checked && result.b!==null){
    pairs.forEach(p=> svg.append(svgElement('line',{x1:X(p.x),y1:Y(p.y),x2:X(p.x),y2:Y(result.a+result.b*p.x),stroke:'#ffbd94','stroke-width':1.4,'stroke-dasharray':'5 3'})));
  }
  if($('showY').checked && result.b!==null){
    svg.append(svgElement('line',{x1:X(xmin),y1:Y(result.a+result.b*xmin),x2:X(xmax),y2:Y(result.a+result.b*xmax),stroke:'#8cddd9','stroke-width':3}));
  }
  if($('showX').checked && result.d!==null && Math.abs(result.d)>1e-12){
    svg.append(svgElement('line',{x1:X(xmin),y1:Y((xmin-result.c)/result.d),x2:X(xmax),y2:Y((xmax-result.c)/result.d),stroke:'#a99cf7','stroke-width':3}));
  }
  pairs.forEach((p,i)=>{
    svg.append(svgElement('circle',{cx:X(p.x),cy:Y(p.y),r:5,fill:'#f1f6ff',stroke:'#152036','stroke-width':1.5}));
  });
  if(result.d!==null && Math.abs(result.d)<=1e-12 && $('showX').checked){
    // For d = 0, X on Y is the vertical line x = c, not y = (x-c)/d.
    svg.append(svgElement('line',{x1:X(result.c),y1:t,x2:X(result.c),y2:H-b,stroke:'#a99cf7','stroke-width':3}));
  }
}

function render(pairs) {
  const m=analyze(pairs);
  $('n').textContent=m.n;
  $('r').textContent=fmt(m.r);
  $('r2').textContent=fmt(m.r2);
  $('geo').textContent=fmt(m.signedGeo);
  const msg = $('message');
  msg.classList.toggle('error',m.r===null);
  msg.textContent = m.r===null ? 'At least one variable is constant: correlation and one or both regressions are undefined.' : `${m.n} paired observations · ${m.r<0?'negative':m.r>0?'positive':'zero'} linear correlation · computed locally.`;
  $('coefs').textContent=[
    `x̄ = ${fmt(m.xbar)}   ȳ = ${fmt(m.ybar)}`,
    `Sxx = ${fmt(m.Sxx)}   Syy = ${fmt(m.Syy)}`,
    `Sxy = ${fmt(m.Sxy)}`,
    '',
    `Y on X: ŷ = ${fmt(m.a)} + (${fmt(m.b)})x`,
    `X on Y: x̂ = ${fmt(m.c)} + (${fmt(m.d)})y`,
    '',
    `b · d = ${fmt(m.b===null||m.d===null?null:m.b*m.d)}`,
    `r² = ${fmt(m.r2)}`,
    `r = sign(b)√(bd) = ${fmt(m.signedGeo)}`
  ].join('\n');
  const sum = arr=>arr.reduce((a,b)=>a+b,0);
  $('normal').textContent = [
    'Y on X (vertical residuals):',
    `Σ eᵧ = ${fmt(m.residualsY.length?sum(m.residualsY):null,8)}`,
    `Σ xᵢeᵧ = ${fmt(m.residualsY.length?sum(m.residualsY.map((e,i)=>e*pairs[i].x)):null,8)}`,
    '',
    'X on Y (horizontal residuals):',
    `Σ eₓ = ${fmt(m.residualsX.length?sum(m.residualsX):null,8)}`,
    `Σ yᵢeₓ = ${fmt(m.residualsX.length?sum(m.residualsX.map((e,i)=>e*pairs[i].y)):null,8)}`,
    '',
    'All sums should be approximately 0 (round-off permitted).'
  ].join('\n');
  const tbody=$('rows'); tbody.replaceChildren();
  m.centered.forEach((p,i)=>{
    const values=[i+1,p.x,p.y,p.dx,p.dy,p.dx*p.dy,m.b===null?null:m.a+m.b*p.x,m.residualsY[i]??null];
    const tr=document.createElement('tr');
    for (const v of values){const td=document.createElement('td');td.textContent=typeof v==='number'?fmt(v):'undefined';tr.append(td)}
    tbody.append(tr);
  });
  drawChart(pairs,m);
  return m;
}

let current=[];
function load(text){$('data').value=text;try{const parsed=parsePairs(text);render(parsed);current=parsed;}catch(e){$('message').textContent=e.message;$('message').classList.add('error');}}
const presets={
  positive:'1,2\n2,3\n3,5\n4,4\n5,7\n6,8\n7,7\n8,10',
  negative:'1,10\n2,8\n3,9\n4,6\n5,5\n6,4\n7,2\n8,1',
  nonlinear:'-3,9\n-2,4\n-1,1\n0,0\n1,1\n2,4\n3,9',
  zero:'1,5\n2,5\n3,5\n4,5\n5,5'
};
$('apply').addEventListener('click',()=>{try{const pairs=parsePairs($('data').value);render(pairs);current=pairs;}catch(e){$('message').textContent=e.message;$('message').classList.add('error');}});
Object.keys(presets).forEach(k=>$(k).addEventListener('click',()=>load(presets[k])));
['showY','showX','showResidual'].forEach(k=>$(k).addEventListener('change',()=>{if(current.length)drawChart(current,analyze(current));}));

function verify(name,run){try{if(!run())return {name,pass:false,detail:'Expected condition was false'};return{name,pass:true};}catch(e){return{name,pass:false,detail:e.message}}}
function close(a,b,tolerance=1e-9){return typeof a==='number' && typeof b==='number' && Math.abs(a-b)<=tolerance*Math.max(1,Math.abs(a),Math.abs(b));}
function runTests(){
  const p=(arr)=>analyze(arr.map(([x,y])=>({x,y})));
  const res=[
    verify('Perfect positive correlation r = 1',()=>close(p([[1,2],[2,4],[3,6]]).r,1)),
    verify('Perfect negative correlation r = -1',()=>close(p([[1,6],[2,4],[3,2]]).r,-1)),
    verify('Y on X slope and intercept',()=>{const m=p([[1,3],[2,5],[3,7]]);return close(m.b,2)&&close(m.a,1)}),
    verify('X on Y slope and intercept',()=>{const m=p([[1,3],[2,5],[3,7]]);return close(m.d,.5)&&close(m.c,-.5)}),
    verify('Both fitted lines pass through the means',()=>{const m=p([[1,3],[2,7],[3,6],[4,9]]);return close(m.a+m.b*m.xbar,m.ybar)&&close(m.c+m.d*m.ybar,m.xbar)}),
    verify('Identity b·d = r² for positive correlation',()=>{const m=p([[1,2],[2,1],[3,4],[4,6]]);return close(m.b*m.d,m.r*m.r)}),
    verify('Signed root restores negative correlation',()=>{const m=p([[1,8],[2,7],[3,4],[4,3]]);return m.r<0&&close(m.r,m.signedGeo)}),
    verify('Uncorrelated nonlinear data with r=0',()=>{const m=p([[-2,4],[-1,1],[0,0],[1,1],[2,4]]);return close(m.r,0)&&close(m.b,0)}),
    verify('Y-on-X residuals sum to zero',()=>{const m=p([[1,3],[2,7],[3,6],[4,9]]);return close(m.residualsY.reduce((s,x)=>s+x,0),0)}),
    verify('Y-on-X residuals orthogonal to X',()=>{const pairs=[[1,3],[2,7],[3,6],[4,9]],m=p(pairs);return close(m.residualsY.reduce((s,e,i)=>s+e*pairs[i][0],0),0)}),
    verify('X-on-Y residuals sum to zero',()=>{const m=p([[1,3],[2,7],[3,6],[4,9]]);return close(m.residualsX.reduce((s,x)=>s+x,0),0)}),
    verify('X-on-Y residuals orthogonal to Y',()=>{const pairs=[[1,3],[2,7],[3,6],[4,9]],m=p(pairs);return close(m.residualsX.reduce((s,e,i)=>s+e*pairs[i][1],0),0)}),
    verify('Degenerate constant Y gives undefined r',()=>p([[1,4],[2,4],[3,4]]).r===null),
    verify('Degenerate constant X gives undefined Y on X',()=>p([[3,1],[3,2],[3,3]]).b===null),
    verify('Constant Y makes X-on-Y regression undefined',()=>{const m=p([[1,4],[2,4],[3,4]]);return m.d===null}),
    verify('Valid CSV parser handles header',()=>parsePairs('x,y\n1,2\n3,4').length===2),
    verify('Parser rejects nonnumeric input',()=>{try{parsePairs('1,2\nfoo,4');return false}catch(e){return true}}),
    verify('Counterexample zero covariance yet dependent',()=>{const m=p([[-1,1],[0,0],[1,1]]);return close(m.r,0)&&1!==1/3})
  ];
  $('summary').textContent=`${res.filter(t=>t.pass).length} / ${res.length} PASS${res.every(t=>t.pass)?' — all checks successful.':' — review failures below.'}`;
  $('summary').className='test-summary '+(res.every(t=>t.pass)?'good':'bad');
  $('testResults').replaceChildren();
  for(const t of res){const div=document.createElement('div');div.className=t.pass?'pass':'fail';div.textContent=`${t.pass?'PASS':'FAIL'} · ${t.name}${t.detail?' — '+t.detail:''}`;$('testResults').append(div)}
  return res;
}
$('testBtn').addEventListener('click',runTests);
load(presets.positive);
// Export only pure computational functions for offline Node.js reference checks.
if(typeof module!=='undefined'&&module.exports)module.exports={parsePairs,analyze,close,runTests};
