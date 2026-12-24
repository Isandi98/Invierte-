const {load,rng,check,near,report}=require('./lib');
const d=load(),w=d.window,T=w.__T;
// ---------- A. Nómina ----------
// referencia independiente (escrita desde cero): IRPF 2026 con las tablas y reglas descritas en el README
function refNet(g,reg,age,rentM){
  const ssBase=Math.min(g,61214.4);let ss=ssBase*0.065;
  const M=61214.4;const sol=(Math.max(0,Math.min(g,1.1*M)-M)*0.0115+Math.max(0,Math.min(g,1.5*M)-1.1*M)*0.0125+Math.max(0,g-1.5*M)*0.0146)*4.7/28.3;ss+=sol;
  let rn=Math.max(0,g-ss-2000),red=0;
  if(rn<=14852)red=7302;else if(rn<=17673.52)red=7302-1.75*(rn-14852);else if(rn<=19747.5)red=2364.34-1.14*(rn-17673.52);
  const base=Math.max(0,rn-red);
  const tab=(x,S)=>{let t=0,lo=0;for(const[hi,r]of S){if(x>lo)t+=(Math.min(x,hi)-lo)*r;lo=hi}return t};
  const estat=[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[300000,.225],[1e18,.245]];
  const aut=reg==='cat'?[[12500,.095],[22000,.125],[33000,.16],[53000,.19],[90000,.215],[120000,.235],[175000,.245],[1e18,.255]]:[[13362.22,.085],[19004.63,.107],[35425.68,.128],[57320.40,.174],[1e18,.205]];
  const mA=reg==='cat'?5550:5956.65;
  const ce=tab(base,estat)-tab(Math.min(base,5550),estat),ca=tab(base,aut)-tab(Math.min(base,mA),aut);
  const rent=12*rentM;let dA=0;
  if(rent>0){if(reg==='cat'){if(age<=35&&base-Math.min(base,5550)<=30000)dA=Math.min(500,.1*rent)}else if(age<40&&base<=26414.22&&rent>.2*base)dA=Math.min(1237.2,.3*rent)}
  dA=Math.min(dA,ca);
  const d61=Math.min(g<=17094?590.89:Math.max(0,590.89-.2*(g-17094)),Math.max(0,ce+ca-dA));
  const irpf=Math.max(0,ce+ca-dA-d61);return{ss,irpf,net:g-ss-irpf,base,red}}
let prev={mad:null,cat:null};
for(const reg of['mad','cat']){T.s.reg=reg;T.s.g=[{n:'Alquiler',v:0}];
 for(const age of[25,45]){T.s.age=age;
  let last=-1;
  for(let g=0;g<=400000;g+=g<40000?100:(g<130000?500:2500)){
    const a=T.netFromGross(g),b=refNet(g,reg,age,0);
    check('nómina: coincide con referencia independiente (sin alquiler)',near(a.net,b.net,1e-6)&&near(a.irpf,b.irpf,1e-6),{reg,age,g,app:a.net,ref:b.net});
    check('nómina: net≤bruto, irpf≥0, ss≥0',a.net<=g+1e-9&&a.irpf>=0&&a.ss>=0,{g});
    check('nómina: neto + SS + IRPF = bruto',near(a.net+a.ss+a.irpf,g,1e-6),{g});
    // monotonía: más bruto nunca debe dar menos neto
    if(age===25)check('nómina: el neto nunca baja al subir el bruto (monótono)',a.net>=last-1e-6,{reg,g,net:a.net,last});
    if(age===25)last=a.net;
    check('nómina: irpf ≤ cuota íntegra (nunca negativa la deducción)',a.irpf<=a.ce+a.ca+1e-9,{g});
  }}}
// con alquiler
for(const reg of['mad','cat'])for(const age of[30,36,39,40,50])for(const g of[12000,16000,20000,26000,30000,40000,60000])for(const rent of[300,600,850,1500]){
  T.s.reg=reg;T.s.age=age;T.s.g=[{n:'Alquiler',v:rent}];const a=T.netFromGross(g),b=refNet(g,reg,age,rent);
  check('nómina: con alquiler coincide con referencia',near(a.net,b.net,1e-6),{reg,age,g,rent,app:a.net,ref:b.net});
  const a0=refNet(g,reg,age,0);check('nómina: el alquiler nunca sube el IRPF',b.irpf<=a0.irpf+1e-9,{reg,age,g,rent});}
// escalones: salto de marginal > 100% ?
for(const reg of['mad','cat']){T.s.reg=reg;T.s.g=[];T.s.age=45;let worst=0,wg=0;
  for(let g=8000;g<130000;g+=10){const m=(T.netFromGross(g+10).net-T.netFromGross(g).net)/10;if(1-m>worst){worst=1-m;wg=g}}
  console.log('  info marginal máximo ('+reg+'):',(worst*100).toFixed(1)+'% en bruto',wg)}
// puntos clave
T.s.reg='mad';T.s.g=[{n:'Alquiler',v:850}];T.s.age=35;
for(const g of[15000,24000,32000,60000,100000]){const f=T.netFromGross(g);console.log('  nómina Madrid 35a alq850',g,'→ neto/mes',(f.net/12).toFixed(0),'irpf',f.irpf.toFixed(0),'ss',f.ss.toFixed(0),'tipo',(100*f.irpf/g).toFixed(1)+'%')}
console.log('FALLOS A:',report());process.exit(0)
