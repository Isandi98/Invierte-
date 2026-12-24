const {load,rng,check,near,report,randState}=require('./lib');
const d=load(),w=d.window,T=w.__T,r=rng(3),$=i=>w.document.getElementById(i);
const U=(a,b)=>a+(b-a)*r(),I=(a,b)=>Math.floor(U(a,b+1)),P=a=>a[I(0,a.length-1)];
const mk=o=>{const s=structuredClone(T.DEF);Object.assign(s,{salMode:'net',sal:3000,g:[{n:'x',v:1200}],mode:'eur',eur:300,p0b:0,p0i:0,age:30,ret:60,start:2027,goal:0},o);return s};
const run=s=>{T.s=s;T.update();const{b,i,d:dd}=T.alloc();return{b,i,dd,fin:T.cur[T.N],cur:T.cur,N:T.N}};
const NS=+process.argv[2]||10;
// E1
{const s=mk({infl:true,idxC:true,tax:false,bank:0,fee:.2,age:30,ret:50,mode:'eur',eur:0});const o=run(s);
 const path=y0=>({r:6.5,ret:Array.from({length:61},(_,k)=>T.SPE[y0+k]),inf:Array.from({length:61},(_,k)=>T.CPI[y0+k])});
 for(let y=1960;y<=T.Y1-T.s.yrs+1;y+=7){let fi=1,I_=0;const n=T.s.yrs*12;for(let m=1;m<=n;m++){const k=Math.floor((m-1)/12);fi*=Math.pow(1+T.CPI[y+k]/100,1/12);const ri=Math.pow((1+T.SPE[y+k]/100)*(1-.002),1/12)-1;I_=I_*(1+ri)+o.i*fi}
  const a=T.sim(path(y),o.i,o.b,T.N)[T.N].T;check('histórico: ventana = referencia independiente',near(a,I_/fi,1e-4,1e-9),{y,app:a,ref:I_/fi})}
 console.log('  ranges():',$('range').textContent.slice(0,220))}
// E2
for(const old of[{},{v:2,sal:2000,g:[{n:'a',v:100}],mode:'pct',pct:30,yrs:15},{v:5,gross:30000,idx:'ibex',rates:{sp:8}},{v:12,reg:'cat'},{v:14,bank:2,p0b:'x'}]){
  const dd=load(undefined,{'invierte.v1':JSON.stringify(old)});const t=dd.window.__T,bd=dd.window.document.querySelector('main').textContent;
  check('migración: arranca sin errores',dd.errs.length===0,{old,errs:dd.errs});check('migración: sin NaN en pantalla',!/NaN|undefined|Infinity/.test(bd),{old});
  check('migración: ty ≥1 y serie finita',t.s.ty>=1&&t.cur.every(q=>isFinite(q.T)),{old})}
for(const bad of['{{{','null','"x"','[1,2]','{"g":null}','{"g":[null]}','{"rates":null,"v":15}','{"sal":"abc","v":15}']){
  let dd;try{dd=load(undefined,{'invierte.v1':bad})}catch(e){check('estado corrupto no rompe el arranque',false,{bad,e:e.message});continue}
  check('estado corrupto: arranca sin errores JS',dd.errs.length===0,{bad,errs:dd.errs.slice(0,2)})}
// E3
for(let k=0;k<NS*4;k++){const s=mk({salMode:'net',sal:Math.round(U(1000,6000)),g:[{n:'x',v:Math.round(U(0,900))}],mode:'eur',eur:Math.round(U(0,2500))});run(s);
  const before=T.alloc();$('mPct').click();const mid=T.alloc();$('mEur').click();const after=T.alloc();
  check('€→%→€: el reparto banco/inversión no se mueve (±0,5% del disponible)',Math.abs(mid.b-before.b)<=before.d*.005+.5&&Math.abs(after.b-before.b)<=before.d*.005+.5,{before,mid,after})}
// E4
const dir=(name,base,mut,sel,sign)=>{for(let k=0;k<NS;k++){const b=base(),a=structuredClone(b);mut(a,k);const x=sel(run(b)),y=sel(run(a));
  const ok=sign>0?y>=x-1e-6*Math.max(1,Math.abs(x)):y<=x+1e-6*Math.max(1,Math.abs(x));check('sensibilidad: '+name,ok,{k,x,y});}};
const B=()=>mk({sal:Math.round(U(1800,4500)),g:[{n:'x',v:Math.round(U(300,1200))}],eur:Math.round(U(0,500)),age:30,ret:30+I(10,35),p0b:Math.round(U(0,20000)),p0i:Math.round(U(0,20000)),infl:r()<.7,idxC:r()<.5,tax:r()<.7,goal:0,fee:.2});
const fin=o=>o.fin.T;
dir('más rentabilidad ⇒ más patrimonio',B,a=>{a.rates.sp+=1.5},fin,1);
dir('más comisión ⇒ menos patrimonio',B,a=>{a.fee+=.5},fin,-1);
dir('más interés banco ⇒ más saldo banco',B,a=>{a.bank+=1},o=>o.fin.B,1);
dir('más años ⇒ más patrimonio',B,a=>{a.ret+=3},fin,1);
dir('más gastos ⇒ menos disponible',B,a=>{a.g[0].v+=200},o=>o.dd,-1);
dir('más sueldo neto ⇒ más disponible',B,a=>{a.sal+=300},o=>o.dd,1);
dir('más ahorro inicial inversión ⇒ más patrimonio',B,a=>{a.p0i+=5000},fin,1);
dir('más ahorro inicial banco ⇒ más patrimonio',B,a=>{a.p0b+=5000},fin,1);
dir('empezar más tarde ⇒ menos patrimonio',B,a=>{a.start+=3},fin,-1);
dir('impuestos OFF ⇒ saldo banco ≥ ON',()=>({...B(),tax:true}),a=>{a.tax=false},o=>o.fin.B,1);
dir('retrasar el inicio no cambia el disponible',B,a=>{a.start+=3},o=>o.dd,1);
dir('más inflación fija ⇒ menos patrimonio real (aportación fija)',()=>({...B(),infl:true,idxC:false,infMode:'fix',ir:2}),a=>{a.ir=5},fin,-1);
dir('más bruto ⇒ más disponible',()=>({...B(),salMode:'gross',gross:Math.round(U(14000,90000)),eur:0}),a=>{a.gross+=3000},o=>o.dd,1);
{let n=0;const v=x=>x==null?1e12:x;for(let k=0;k<NS;k++){const b=B();b.goal=Math.round(U(30000,400000));b.conf=50;const a=structuredClone(b);a.goal=b.goal*1.5;run(b);const n1=T.need;run(a);const n2=T.need;
  check('sensibilidad: objetivo mayor ⇒ inversión necesaria ≥',v(n2)>=v(n1),{n1,n2});if(n1>0)n++;
  const c=structuredClone(b);c.conf=90;run(c);const n3=T.need;check('sensibilidad: más confianza ⇒ inversión necesaria ≥',v(n3)>=v(n1)-1,{n1,n3})}console.log('  info casos con need>0:',n)}
console.log('FALLOS G:',report());process.exit(0)
