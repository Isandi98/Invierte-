const {load,rng,check,near,report}=require('./lib');
const d=load(),w=d.window,T=w.__T,$=i=>w.document.getElementById(i);
const seed=+process.argv[2]||1,r=rng(seed);const U=(a,b)=>a+(b-a)*r(),I=(a,b)=>Math.floor(U(a,b+1)),P=a=>a[I(0,a.length-1)];
const ev=(el,t)=>el.dispatchEvent(new w.Event(t,{bubbles:true}));
const setv=(id,v,t='input')=>{const e=$(id);if(!e)return;e.value=v;ev(e,t)};
const click=id=>{const e=$(id);if(e&&!e.disabled)e.click()};
const num=()=>P(['',0,1,10,100,250,400,999,2400,5000,20000,100000,1e6,-5,U(0,3000).toFixed(2),U(0,100).toFixed(1)]);
const acts=[
 ()=>setv('sal',num()),()=>setv('gross',P([0,5000,12000,17094,20000,32000,61214,90000,400000,'',-1])),()=>click('sMG'),()=>click('sMN'),
 ()=>{const k=I(0,Math.max(0,T.s.g.length-1));setv('gv'+k,num())},()=>{const k=I(0,Math.max(0,T.s.g.length-1));setv('gn'+k,P(['Alquiler','alquiler casa','Comida','<b>x</b>','']))},
 ()=>click('addG'),()=>{if(T.s.g.length){const k=I(0,T.s.g.length-1);const b=w.document.querySelector(`[data-del="${k}"]`);b&&b.click()}},
 ()=>setv('slider',I(0,100)),()=>setv('inB',num()),()=>setv('inI',num()),
 ()=>click('rMad'),()=>click('rCat'),()=>click('wmO'),()=>click('wmY'),()=>click('wkG'),()=>click('wkN'),
 ()=>setv('wdA',num()),()=>setv('wdS',num()),()=>setv('wdY',P([0,40,60,67,70,95,99,'',-3]),'change'),()=>setv('wdYS',I(30,95)),
 ()=>click('mEur'),()=>click('mPct'),()=>{const c=w.document.querySelectorAll('.chip');c.length&&c[I(0,c.length-1)].click()},
 ()=>click('iPrev'),()=>click('iFix'),()=>click('dfrB'),()=>setv('age',P([16,20,35,50,79,80,90,'',5]),'change'),()=>setv('ret',P([17,40,60,67,80,99,'',10]),'change'),
 ()=>setv('start',P([2020,2026,2027,2030,2050,2100,'',0]),'change'),()=>setv('goal',P([0,1,5000,250000,1e7,'',-5])),()=>setv('bankR',P([0,1.15,5,'',-2,100])),
 ()=>setv('fee',P([0,.2,2,'',-1,50])),()=>click('c50'),()=>click('c80'),()=>click('c90'),()=>setv('idxR',P([-5,0,6.5,15,'',100])),()=>setv('idxR2',P([-5,0,6.5,15,''])),
 ()=>setv('p0b',num()),()=>setv('p0i',num()),()=>setv('ir',P([0,2.3,10,'',-1])),()=>setv('cm',P([0,1,4,12,30,'',-2])),
 ()=>{const e=$(P(['infl','tax','idxC']));e.checked=!e.checked;ev(e,'change')},()=>click('gApply'),()=>click('cFill'),()=>click('cMove'),()=>{if(r()<.07)click('resetAll')},
];
const BAD=/NaN|undefined|Infinity|\[object|-0 €|-0%|null/;
function inspect(step,last){
  const body=w.document.querySelector('main').textContent+w.document.querySelector('.bar').textContent;const m=body.match(BAD);
  if(m){const i=body.indexOf(m[0]);check('UI: sin NaN/undefined/Infinity/null en pantalla',false,{seed,step,last,m:m[0],ctx:body.slice(Math.max(0,i-80),i+40)})}else check('UI: sin NaN/undefined/Infinity/null en pantalla',true);
  const html=w.document.querySelector('main').innerHTML;
  check('UI: sin NaN en atributos (anchos, valores)',!/(width|value|data-t|x|y|height)="[^"]*NaN/.test(html)&&!/style="[^"]*NaN/.test(html),{seed,step,last});
  const s=T.s;if(w.__errs&&0)return;
  const D=s.sal-s.g.reduce((a,g)=>a+T.num(g.v),0);
  check('UI: disponible mostrado = sueldo − gastos',$('disp').textContent.replace(/\s/g,'')===(T.E(D)).replace(/\s/g,''),{seed,step,last,disp:$('disp').textContent,D});
  const a=T.alloc();check('UI: banco+inversión = disponible',near(a.b+a.i,a.d,1e-6)&&a.b>=-1e-9&&a.i>=-1e-9,{seed,step,last,a});
  check('UI: edades coherentes (ret>edad, ty≥1)',s.ret>s.age&&s.ty>=1&&s.age>=16&&s.age<=80,{seed,step,last,age:s.age,ret:s.ret,ty:s.ty});
  check('UI: tabla anual tiene yrs filas y la última = patrimonio',w.document.querySelectorAll('#tbl tbody tr').length===s.yrs,{seed,step,last,n:w.document.querySelectorAll('#tbl tbody tr').length,yrs:s.yrs});
  check('UI: barra inferior = K(patrimonio)',$('bTot').textContent===T.K(T.cur[T.N].T),{seed,step,last,b:$('bTot').textContent,t:T.K(T.cur[T.N].T)});
  const p=T.cur[T.N];check('serie: T=B+I y B=aportado+ganado',near(p.T,p.B+p.I,1e-6,1e-9)&&near(p.B,p.bc+p.bi,1e-6,1e-9)&&near(p.I,p.ic+p.ig,1e-6,1e-9),{seed,step,last});
  check('serie: sin NaN',T.cur.every(q=>isFinite(q.T)&&isFinite(q.B)&&isFinite(q.I)),{seed,step,last});
  check('serie: banco y capital nunca negativos',T.cur.every(q=>q.B>=-1e-6&&q.I>=-1e-6),{seed,step,last,min:Math.min(...T.cur.map(q=>q.B))});
  const sl=$('slider');check('UI: slider dentro de rango',+sl.value>=+sl.min&&+sl.value<=+sl.max+1e-9,{seed,step,last,v:sl.value,max:sl.max});
  const ws=$('wdS');check('UI: slider retirada dentro de rango',+ws.value<=+ws.max,{seed,step,last});
  const wy=$('wdY');check('UI: edad de retirada dentro de [a0+1,95]',+wy.value>=+wy.min&&+wy.value<=95,{seed,step,last,v:wy.value,min:wy.min});
  const wd=T.wdCalc(a.b,a.i);check('retirada: sin NaN en filas',wd.rows.every(x=>isFinite(x.S)&&isFinite(x.tax)&&isFinite(x.left)&&isFinite(x.net)),{seed,step,last});
  check('retirada: edad ≥ edad al empezar +1',wd.age>wd.a0,{seed,step,last});
}
const N=+process.argv[3]||60;let last='boot';
for(let k=0;k<N;k++){const a=P(acts);last=a.toString().slice(6,70);try{a()}catch(e){check('UI: acción sin excepción',false,{seed,step:k,last,e:e.message})}
  if(d.errs.length){check('UI: sin errores JS',false,{seed,step:k,last,errs:d.errs.splice(0)})}else check('UI: sin errores JS',true);
  try{inspect(k,last)}catch(e){check('inspect sin excepción',false,{seed,step:k,last,e:e.stack.split('\n').slice(0,3).join('|')})}}
const bad=report();console.log('seed',seed,'FALLOS F:',bad);process.exit(0)
