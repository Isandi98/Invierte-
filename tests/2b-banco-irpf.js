const {load,rng,check,near,report}=require('./lib');
const d=load(),w=d.window,T=w.__T,r=rng(11);
const tax=g=>{let t=0,lo=0;for(const[h,rr]of[[6000,.19],[50000,.21],[200000,.23],[300000,.27],[1e18,.3]]){if(g>lo)t+=(Math.min(g,h)-lo)*rr;lo=h}return t};
for(let k=0;k<150;k++){
  const s=structuredClone(T.DEF);s.tax=true;s.infl=r()<.5;s.idxC=r()<.5;s.infMode=r()<.5?'fix':'prev';s.ir=+(r()*4).toFixed(1);s.bank=+(0.5+r()*4).toFixed(2);s.p0b=Math.round(r()*500000);s.start=2027;s.age=30;s.ret=30+1+Math.floor(r()*30);T.s=s;T.update();
  const bk=Math.round(r()*3000),n=T.s.ty*12,rb=Math.pow(1+s.bank/100,1/12)-1;let fi=1,B=s.p0b,yi=0;const ref=[];
  for(let m=1;m<=n;m++){fi*=Math.pow(1+T.infAt(T.BY()+Math.floor((m-1)/12))/100,1/12);const ib=B*rb;yi+=ib;B+=ib+bk*(s.idxC?fi:1);if(m%12===0){const t=tax(yi);ref.push({i:yi/(s.infl?fi:1),t:t/(s.infl?fi:1)});B-=t;yi=0}}
  const by=T.bankYears(bk);
  check('bankYears: nº de años',by.length===ref.length,{a:by.length,b:ref.length});
  check('bankYears: intereses y IRPF por año = referencia',by.every((x,j)=>near(x.i,ref[j].i,1e-6,1e-9)&&near(x.t,ref[j].t,1e-6,1e-9)),{});
}
console.log('FALLOS B2:',report());process.exit(0)
