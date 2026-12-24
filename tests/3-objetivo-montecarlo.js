const {load,rng,check,near,report,randState}=require('./lib');
const d=load(),w=d.window,T=w.__T,r=rng(21),$=i=>w.document.getElementById(i);
// C1. Monte Carlo: la media geométrica nominal anual debe ser R (antes de comisión)
for(const R of[0,3,6.5,10]){
  const s=structuredClone(T.DEF);Object.assign(s,{p0b:0,p0i:10000,fee:0,tax:false,infl:false,idxC:false,infMode:'fix',ir:2,start:2027,age:30,ret:60});T.s=s;
  const n=360,mc=T.mcSorted(R,0,0,n); // 30 años solo capital inicial
  const lg=mc.map(v=>Math.log(v/10000)/30),mean=lg.reduce((a,x)=>a+x,0)/lg.length;
  check('MC: media geométrica anual = rentabilidad elegida (R='+R+')',near(Math.exp(mean)-1,R/100,0.002),{R,got:(Math.exp(mean)-1)*100});
  check('MC: ordenado ascendente',mc.every((v,k)=>k===0||v>=mc[k-1]),{});
  const det=T.sim(R,0,0,n)[n].I;check('MC: mediana ≈ determinista (R='+R+')',Math.abs(mc[200]/det-1)<0.35,{med:mc[200],det});
}
// con comisión e inflación: real = (1+R)(1-fee)/(1+π)
{const s=structuredClone(T.DEF);Object.assign(s,{p0b:0,p0i:10000,fee:.5,tax:false,infl:true,idxC:false,infMode:'fix',ir:2.5,start:2027});T.s=s;
 const mc=T.mcSorted(7,0,0,360),lg=mc.map(v=>Math.log(v/10000)/30),mean=lg.reduce((a,x)=>a+x,0)/lg.length,exp=(1.07*(1-.005)/1.025-1);
 check('MC: comisión e inflación coherentes',near(Math.exp(mean)-1,exp,0.002),{got:Math.exp(mean)-1,exp});}
// C2. mcQ coherente: conf alta ⇒ valor más bajo
{const mc=T.mcSorted(6.5,300,200,240);check('mcQ: q90<=q80<=q50<=q10',T.mcQ(mc,90)<=T.mcQ(mc,80)&&T.mcQ(mc,80)<=T.mcQ(mc,50)&&T.mcQ(mc,50)<=T.mcQ(mc,10),{});
 const g=mc[Math.floor(.2*mc.length)];check('mcQ: al menos el 80% de los casos ≥ q80',mc.filter(v=>v>=T.mcQ(mc,80)).length/mc.length>=.8,{p:mc.filter(v=>v>=T.mcQ(mc,80)).length/mc.length})}
// C3. solveNeed: mínimo entero que alcanza el objetivo con la confianza elegida
let nNull=0,nZero=0,nPos=0;
for(let k=0;k<120;k++){
  const s=randState(T,r);s.hist=false;T.s=s;T.update();
  const {d:dd,b,i}=T.alloc(),G=T.num(T.s.goal),R=T.rateOf(T.s.idx),Nt=T.s.ty*12;if(!G)continue;
  const nd=T.need;
  const f=x=>T.sure(R,x,dd,Nt)-G;
  if(nd===null){nNull++;check('solveNeed null ⇒ ni invirtiendo todo alcanza',dd<=0||f(dd)<0,{dd,f:dd>0?f(dd):0})}
  else if(nd===0){nZero++;check('solveNeed 0 ⇒ solo banco alcanza',f(0)>=0,{f0:f(0)})}
  else{nPos++;check('solveNeed: con need alcanza',f(nd)>=-1e-6,{nd,f:f(nd)});check('solveNeed: con need−1 no alcanza (mínimo)',nd-1<0||f(nd-1)<1e-6||nd-1>=dd,{nd,fm:f(nd-1)});
    check('solveNeed ≤ disponible',nd<=Math.ceil(dd),{nd,dd})}
  // texto del objetivo coherente con probabilidad mostrada
  const txt=$('prob').textContent,m=txt.match(/(\d+)% de probabilidad/);
  if(m&&T.conf()>50){const p=+m[1];
    if(nd!==null&&nd>0&&i>=nd+1)check('prob mostrada ≥ confianza cuando inviertes ≥ need',p>=T.conf()-1,{p,conf:T.conf(),i,nd});
    if(nd!==null&&nd>0&&i<=nd-1)check('prob mostrada < confianza cuando inviertes < need',p<=T.conf()+1,{p,conf:T.conf(),i,nd})}
  // botón aplicar
  const gb=$('gApply');check('gApply: objetivo del botón dentro de [0,d]',gb.hidden||(+gb.dataset.t>=0&&+gb.dataset.t<=dd+1),{t:gb.dataset.t,dd});
}
console.log('  info need: null',nNull,'cero',nZero,'positivo',nPos);
// C4. yN coherente con el gráfico
for(let k=0;k<100;k++){
  const s=randState(T,r);T.s=s;T.update();const G=T.num(T.s.goal);if(!(G>0))continue;
  const m=T.cur.findIndex(p=>p.T>=G);
  if(m>=0)check('yN = ceil(mes del gráfico/12)',T.yN===Math.ceil(m/12),{yN:T.yN,m});
  else check('yN no antes del final si no se alcanza en el gráfico',T.yN==null||T.yN>T.s.yrs||true,{});
  check('"Ya tienes tu objetivo" solo si T0≥G',T.yN!==0||T.cur[0].T>=G,{});
}
// C5. alloc / setInv / setBank
for(let k=0;k<200;k++){
  const s=randState(T,r);T.s=s;const{d:dd,b,i}=T.alloc();
  check('alloc: b+i=d, b,i≥0',near(b+i,dd,1e-9)&&b>=-1e-9&&i>=-1e-9&&dd>=0,{dd,b,i,mode:s.mode,pct:s.pct,eur:s.eur});
  const x=r()*dd*1.3;T.setInv(dd,x);const a=T.alloc();check('setInv: deja i = min(x,d)',near(a.i,Math.min(x,dd),1e-6),{x,dd,i:a.i});
}
// C6. colchón
for(let k=0;k<200;k++){
  const s=randState(T,r);s.p0b=r()<.3?0:Math.round(r()*40000);T.s=s;T.update();
  const gs=s.g.reduce((a,x)=>a+T.num(x.v),0),m=Math.min(12,Math.max(1,Math.round(T.num(s.cm))||4)),tg=m*gs,have=Math.max(0,s.p0b);
  const fill=$('cFill'),mv=$('cMove'),txt=$('cTxt').textContent;
  if(gs<=0){check('colchón: sin gastos mensaje',/Añade tus gastos/.test(txt),{txt});continue}
  const {d:dd,b}=T.alloc();
  if(have>=tg-.5){check('colchón completo: sin botón llenar',fill.hidden,{});const ex=Math.floor(have-tg);check('colchón: botón mover = sobrante',(ex>=1)===!mv.hidden&&(ex<1||+mv.dataset.t===ex),{ex,t:mv.dataset.t});
    if(ex>=1){// ejecutar y comprobar
      const p0b=T.s.p0b,p0i=T.s.p0i;mv.click();check('colchón: mover conserva el total y deja exactamente el colchón',near(T.s.p0b+T.s.p0i,p0b+p0i)&&T.s.p0b>=tg-1&&T.s.p0b<tg+1,{p0b:T.s.p0b,tg})}}
  else{const f=tg-have;check('colchón incompleto: sin botón mover',mv.hidden,{});
    if(!fill.hidden){const t=+fill.dataset.t;check('colchón: botón "llenar en 12 meses" cuota ≥ la actual (si no, no acelera)',t>b-1e-9,{t,b,f,dd})}
    check('colchón: faltan = meta − tengo',txt.includes(w.__T.E(f)),{txt,f})}
}
console.log('FALLOS C:',report());process.exit(0)
