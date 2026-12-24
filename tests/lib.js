const load=require('./load');
// seeded rng
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const fails={},passes={};
function check(name,ok,detail){if(ok){passes[name]=(passes[name]||0)+1}else{(fails[name]=fails[name]||[]).push(detail)}}
function near(a,b,tol=1e-6,rel=1e-9){return Math.abs(a-b)<=tol+rel*Math.max(Math.abs(a),Math.abs(b))}
function report(){let bad=0;for(const k of Object.keys(passes))if(!fails[k])console.log('  ok   ',k,'×'+passes[k]);
  for(const k of Object.keys(fails)){bad++;console.log('  FAIL ',k,'('+fails[k].length+' fallos, '+(passes[k]||0)+' ok)');for(const d of fails[k].slice(0,3))console.log('        ',typeof d==='string'?d:JSON.stringify(d))}
  return bad}
function randState(T,r){
  const U=(a,b)=>a+(b-a)*r(),I=(a,b)=>Math.floor(U(a,b+1)),P=a=>a[I(0,a.length-1)];
  const s=structuredClone(T.DEF);
  s.salMode=P(['gross','net']);s.gross=P([0,8000,15000,18000,24000,32000,45000,61214,70000,120000,300000,U(0,150000)]);s.sal=P([0,900,1500,2400,6000,U(0,9000)]);
  s.reg=P(['mad','cat']);s.age=I(16,80);s.ret=I(s.age+1,Math.min(80,s.age+50)+ (r()<.1?10:0));s.start=r()<.5?0:I(2026,2040);
  const names=['Alquiler','Comida','Ocio','Coche','Seguro','x'];s.g=Array.from({length:I(0,8)},()=>({n:P(names),v:P([0,20,100,350,850,U(0,2000)])}));
  s.mode=P(['pct','eur']);s.pct=P([0,1,40,50,100,U(0,100)]);s.eur=P([0,100,400,U(0,3000)]);
  s.idx=P(['sp','msci','ndx','ibex']);for(const k of ['sp','msci','ndx','ibex'])s.rates[k]=P([0,2,5,6.5,8,12,U(-2,15)]);
  s.fee=P([0,.2,1,U(0,2)]);s.conf=P([50,80,90,60]);s.bank=P([0,.5,1.15,3,U(0,6)]);s.p0b=P([0,3000,20000,U(0,200000)]);s.p0i=P([0,5000,U(0,300000)]);
  s.infl=r()<.7;s.infMode=P(['prev','fix']);s.ir=P([0,2.3,5,U(0,8)]);s.tax=r()<.75;s.idxC=r()<.6;
  s.goal=P([0,1000,100000,250000,1e6,U(0,3e6)]);s.cm=P([1,4,12,U(0,20)]);s.wd=P([0,5000,20000,U(0,200000)]);s.wage=P([0,0,s.ret,s.ret+5,U(20,95)]);
  s.wm=P(['once','year']);s.wk=P(['gross','net']);
  return s}
module.exports={load,rng,check,near,report,randState,fails,passes};
