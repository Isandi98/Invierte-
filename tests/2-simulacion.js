const {load,rng,check,near,report,randState}=require('./lib');
const d=load(),w=d.window,T=w.__T;
const base=()=>{const s=structuredClone(T.DEF);s.tax=false;s.infl=false;s.idxC=false;s.fee=0;s.infMode='fix';s.ir=0;s.start=2027;return s};
// B1. forma cerrada sin impuestos ni inflación
const r=rng(7);
for(let k=0;k<200;k++){
  const s=base();s.p0b=Math.round(r()*50000);s.p0i=Math.round(r()*50000);s.bank=+(r()*5).toFixed(2);s.fee=+(r()*1).toFixed(2);
  T.s=s;const R=r()*12-1,inv=Math.round(r()*2000),bk=Math.round(r()*1500),n=1+Math.floor(r()*40)*12;
  const o=T.sim(R,inv,bk,n)[n];
  const ri=Math.pow((1+R/100)*(1-s.fee/100),1/12)-1,rb=Math.pow(1+s.bank/100,1/12)-1;
  const fv=(p0,c,i)=>i===0?p0+c*n:p0*Math.pow(1+i,n)+c*(Math.pow(1+i,n)-1)/i;
  check('sim: forma cerrada inversión (sin imp./infl.)',near(o.I,fv(s.p0i,inv,ri),1e-4,1e-9),{R,inv,n,app:o.I,ref:fv(s.p0i,inv,ri)});
  check('sim: forma cerrada banco',near(o.B,fv(s.p0b,bk,rb),1e-4,1e-9),{n,app:o.B,ref:fv(s.p0b,bk,rb)});
  check('sim: aportado = p0 + cuotas',near(o.bc,s.p0b+bk*n)&&near(o.ic,s.p0i+inv*n),{});
  check('sim: ganado = valor − aportado',near(o.bi,o.B-o.bc)&&near(o.ig,o.I-o.ic)&&near(o.T,o.B+o.I),{});
}
// B2. inflación: valores reales = nominal/fi; aportación indexada ⇒ aportado real constante
for(let k=0;k<100;k++){
  const s=base();s.infl=true;s.idxC=true;s.infMode=r()<.5?'fix':'prev';s.ir=+(r()*6).toFixed(1);s.p0b=1000;s.p0i=2000;T.s=s;
  const n=12*(1+Math.floor(r()*30)),inv=300,bk=200,o=T.sim(5,inv,bk,n)[n];
  check('sim: infl+indexada ⇒ aportado real = p0 + cuota×meses',near(o.bc,1000+bk*n,1e-6)&&near(o.ic,2000+inv*n,1e-6),{n,bc:o.bc,ic:o.ic});
  // referencia independiente: simular en nominal y deflactar al final
  let fi=1,B=1000,I=2000;const ri=Math.pow(1.05,1/12)-1,rb=Math.pow(1+s.bank/100,1/12)-1;
  for(let m=1;m<=n;m++){const y=Math.floor((m-1)/12);fi*=Math.pow(1+T.infAt(2027+y)/100,1/12);B=B*(1+rb)+bk*fi;I=I*(1+ri)+inv*fi}
  check('sim: referencia nominal deflactada (infl+indexada)',near(o.T,(B+I)/fi,1e-6,1e-9),{n,app:o.T,ref:(B+I)/fi});
  // sin indexar: aportación nominal fija
  s.idxC=false;T.s=s;const o2=T.sim(5,inv,bk,n)[n];fi=1;B=1000;I=2000;
  for(let m=1;m<=n;m++){const y=Math.floor((m-1)/12);fi*=Math.pow(1+T.infAt(2027+y)/100,1/12);B=B*(1+rb)+bk;I=I*(1+ri)+inv}
  check('sim: referencia nominal deflactada (infl, sin indexar)',near(o2.T,(B+I)/fi,1e-6,1e-9),{n});
  check('sim: sin indexar aporta menos real que indexada',o2.T<=o.T+1e-9,{});
}
// B3. impuestos sobre intereses: referencia independiente (tributa cada año al cierre de diciembre)
for(let k=0;k<100;k++){
  const s=base();s.tax=true;s.infl=r()<.5;s.idxC=r()<.5;s.infMode='fix';s.ir=+(r()*4).toFixed(1);s.bank=+(0.5+r()*4).toFixed(2);s.p0b=Math.round(r()*400000);T.s=s;
  const n=12*(1+Math.floor(r()*25)),bk=Math.round(r()*3000),rb=Math.pow(1+s.bank/100,1/12)-1;
  let fi=1,B=s.p0b,yi=0;
  for(let m=1;m<=n;m++){const y=Math.floor((m-1)/12);fi*=Math.pow(1+s.ir/100,1/12);const ib=B*rb;yi+=ib;B+=ib+bk*(s.idxC?fi:1);
    if(m%12===0){let t=0;const br=[[6000,.19],[50000,.21],[200000,.23],[300000,.27],[1e18,.3]];let lo=0;for(const[h,rr]of br){if(yi>lo)t+=(Math.min(yi,h)-lo)*rr;lo=h}B-=t;yi=0}}
  const o=T.sim(0,0,bk,n)[n];
  check('sim: banco con IRPF anual coincide con referencia',near(o.B,B/(s.infl?fi:1),1e-5,1e-9),{n,app:o.B,ref:B/(s.infl?fi:1)});
}
// B4. sim vs retState (misma cartera al jubilarte)
for(let k=0;k<150;k++){
  const s=randState(T,r);s.hist=false;T.s=s;T.update();
  const n=T.s.ty*12,R=T.rateOf(T.s.idx),{d,b,i}=T.alloc();
  if(n>720)continue;
  const o=T.sim(R,i,b,n)[n],st=T.retState(R,i,b,n),f=T.s.infl?st.fi:1;
  check('retState = sim: inversión a la jubilación',near(st.I/f,o.I,1e-4,1e-8),{app:st.I/f,sim:o.I,s:[n,R,i,b]});
  check('retState = sim: banco a la jubilación',near(st.B/f,o.B,1e-4,1e-8),{app:st.B/f,sim:o.B});
  check('retState = sim: inflación acumulada',near(f,o.f,1e-9),{});
  // aportado FIFO: suma de bases = ic en nominal
  const c=st.lots.reduce((a,l)=>a+l.c,0);
  check('retState: suma de bases de lotes = aportado nominal',c>=0&&(T.s.idxC||near(c,T.s.p0i+i*n,1e-6)),{c});
}
console.log('FALLOS B:',report());process.exit(0)
