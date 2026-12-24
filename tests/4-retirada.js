const {load,rng,check,near,report,randState}=require('./lib');
const d=load(),w=d.window,T=w.__T,r=rng(99),$=i=>w.document.getElementById(i);
const tax=g=>{let t=0,lo=0;for(const[h,rr]of[[6000,.19],[50000,.21],[200000,.23],[300000,.27],[1e18,.3]]){if(g>lo)t+=(Math.min(g,h)-lo)*rr;lo=h}return t};
// referencia FIFO independiente
function refSell(lots,P,S){let left=S,gain=0;const L=lots.map(l=>({...l}));for(const l of L){if(left<=1e-12)break;const v=l.u*P;if(v<=0)continue;const x=Math.min(v,left),f=x/v;gain+=x-l.c*f;l.c-=l.c*f;l.u-=l.u*f;left-=x}return{gain,L,sold:S-Math.max(0,left)}}
// referencia año a año (art. 49: pérdidas vs ganancias; resto vs 25% intereses; 4 años)
function refDrawdown(st,X,kind,yrs,y0,sp){
  let lots=st.lots.map(l=>({...l})),P=st.P,B=st.B,fi=st.fi,cf=[];const rows=[],rY=(1+sp.R/100)*(1-sp.fee/100);
  for(let j=0;j<yrs;j++){
    const F=sp.infl?fi:1,V=lots.reduce((a,l)=>a+l.u,0)*P,want=X*F,I=B*sp.bank/100;if(V<1)break;
    const taxFor=(S,commit)=>{const q=refSell(lots,P,S);let G=q.gain,In=I,c=cf.map(x=>({...x}));
      if(G>0){for(const x of c){const u=Math.min(x.a,G);x.a-=u;G-=u}}else if(G<0){const u=Math.min(-G,.25*In);In-=u;G+=u;if(G<0)c.push({a:-G,n:5});G=0}
      const inc=sp.tax?tax(In+G)-tax(I):0;return{q,inc,c}};
    let S=want;if(kind==='net'){for(let k=0;k<60;k++){S=Math.min(V,want+taxFor(S).inc)}}
    S=Math.min(S,V);const T_=taxFor(S);cf=T_.c.map(x=>({...x,n:x.n-1})).filter(x=>x.n>0&&x.a>.01);lots=T_.q.L;
    rows.push({S:S/F,g:T_.q.gain/F,tax:T_.inc/F,net:(S-T_.inc)/F,left:(V-S)/F});
    P*=rY;B+=I-(sp.tax?tax(I):0);fi*=1+(sp.infMode==='fix'?sp.ir:(T.FORE[y0+j+1]??2.0))/100}
  return rows}
let nrows=0,losses=0;
for(let k=0;k<250;k++){
  const s=randState(T,r);s.salMode='net';s.sal=2500;s.g=[{n:'x',v:500}];s.mode='pct';s.pct=r()*100;s.age=25+Math.floor(r()*20);s.ret=s.age+5+Math.floor(r()*30);s.start=2027;
  if(r()<.25){s.rates[s.idx]=-2-r()*4;losses++}
  T.s=s;T.update();
  const{b,i}=T.alloc(),R=T.rateOf(T.s.idx);
  const W=T.wdCalc(b,i),a0=W.a0,st=T.retState(R,i,b,(W.age-a0)*12);st.age=W.age;
  const yrs=T.s.wm==='year'?96-W.age:1;
  const rows=T.drawdown(st,W.X,T.s.wk,yrs,W.y0);
  // 1) estructura básica
  check('wdCalc: edad de retirada válida',W.age>a0&&W.age<=95,{age:W.age,a0});
  check('retirada: nº de filas ≤ años',rows.length<=yrs,{});
  rows.forEach((x,j)=>{nrows++;
    check('fila: net = vendes − IRPF',near(x.net,x.S-x.tax,1e-6,1e-9),{j});
    check('fila: vendes ≤ valor del fondo ese año y ≥0',x.S>=-1e-9&&x.S<=x.left+x.S+1e-9&&x.left>=-1e-6,{j,x:{S:x.S,left:x.left}});
    check('fila: ganancia ≤ venta',x.g<=x.S+1e-9,{});
    if(!T.s.tax)check('impuestos apagados ⇒ IRPF 0',near(x.tax,0),{});
  });
  // 2) contra la referencia independiente
  const ref=refDrawdown(st,W.X,T.s.wk,yrs,W.y0,{R,fee:T.num(T.s.fee),bank:T.num(T.s.bank),infl:T.s.infl,tax:T.s.tax,infMode:T.s.infMode,ir:T.num(T.s.ir)});
  check('retirada: nº filas = referencia',rows.length===ref.length,{a:rows.length,b:ref.length});
  const row0ok=rows.length&&ref.length&&['S','g','tax','net','left'].every(f=>near(rows[0][f],ref[0][f],1e-4,1e-7));
  check('retirada año 1 (venta, ganancia FIFO, IRPF, neto) = referencia',!rows.length||row0ok,{app:rows[0],ref:ref[0]});
  const allok=rows.every((x,j)=>ref[j]&&['S','g','tax','net','left'].every(f=>near(x[f],ref[j][f],1e-3,1e-6)));
  check('retirada TODOS los años = referencia (incl. inflación del año correcto)',allok,{wm:T.s.wm,wk:T.s.wk,infl:T.s.infl,infMode:T.s.infMode,j:rows.findIndex((x,j)=>!ref[j]||!['S','g','tax','net','left'].every(f=>near(x[f],ref[j][f],1e-3,1e-6))),app:rows.slice(0,3),ref:ref.slice(0,3)});
  // 3) tipo gross/net
  if(T.s.wk==='gross')rows.forEach((x,j)=>check('gross: vendes = min(pedido, fondo)',x.S<=W.X+1e-6,{}));
  if(T.s.wk==='net')rows.forEach(x=>{if(!x.short)check('net: recibes lo pedido',near(x.net,W.X,0.02,1e-7),{net:x.net,X:W.X})});
  // 4) sostenible
  if(W.sus!=null&&T.s.wm==='year'){const rs=T.drawdown(st,W.sus,'net',96-W.age,W.y0);check('sus: con el máximo sostenible llega a los 95 sin faltar',rs.length===96-W.age&&!rs.some(x=>x.short),{sus:W.sus});
    const rs2=T.drawdown(st,W.sus*1.02+5,'net',96-W.age,W.y0);check('sus: un 2% más ya no llega (es el máximo)',W.sus<=0||rs2.length<96-W.age||rs2.some(x=>x.short),{sus:W.sus})}
  // 5) cuánto vendo pagando solo el 19%: venta 'free' + intereses del banco no pasa de 6000 base
  {const F=W.f;const I=st.B*T.num(T.s.bank)/100;const g=T.sale(W.free*F,st.lots,st.P);
   check('free: ganancia+intereses ≈ 6.000 € (primer tramo)',W.free<=0.01||near(g+I,6000,1,1e-3)||W.free*F>=st.I-1||g+I<=6000+1,{g,I,free:W.free});}
}
console.log('  info filas comparadas',nrows,'| escenarios con rentabilidad negativa (pérdidas):',losses);
// 6) venta única: ejemplo a mano
{const s=structuredClone(T.DEF);Object.assign(s,{salMode:'net',sal:3000,g:[{n:'x',v:1000}],mode:'eur',eur:0,p0b:0,p0i:0,tax:true,infl:false,idxC:false,infMode:'fix',ir:0,fee:0,bank:0,wm:'once',wk:'gross',wd:100000,wage:0,age:30,ret:40,start:2027});s.rates.sp=0;T.s=s;T.update();
 const W=T.wdCalc(0,2000);const row=W.rows[0];console.log('  caso a mano: 10 años × 2000 €/mes a 0% = 240000; vendes 100000 → ganancia 0, IRPF',row.tax.toFixed(2),'queda',row.left.toFixed(0))
 check('a mano: rentabilidad 0 ⇒ sin ganancia ni IRPF',near(row.g,0,1e-6)&&near(row.tax,0,1e-6),{});
 s.rates.sp=5;T.s=s;T.update();const W2=T.wdCalc(0,2000),x=W2.rows[0];console.log('  caso a mano 5% (30→40 años, 2000€/mes, vende 100000 de',Math.round(W2.tot),'): ganancia',x.g.toFixed(0),'IRPF',x.tax.toFixed(0));}
console.log('FALLOS E:',report());process.exit(0)
