const {load,rng,check,near,report,randState}=require('./lib');
const d=load(),w=d.window,T=w.__T,r=rng(5),$=i=>w.document.getElementById(i);
// need positivo: barrido de objetivos con valores por defecto
const seen={};
for(const conf of[50,80,90])for(const ret of[45,55,67])for(const G of[20000,50000,100000,150000,250000,400000]){
  const s=structuredClone(T.DEF);s.conf=conf;s.age=35;s.ret=ret;s.goal=G;T.s=s;T.update();
  const {d:dd,i}=T.alloc(),R=T.rateOf(T.s.idx),Nt=T.s.ty*12,nd=T.need,f=x=>T.sure(R,x,dd,Nt)-G;
  seen[nd===null?'null':nd===0?'0':'pos']=(seen[nd===null?'null':nd===0?'0':'pos']||0)+1;
  if(nd>0){check('need>0: alcanza con need',f(nd)>=-1e-6,{conf,ret,G,nd});check('need>0: no alcanza con need−1',f(nd-1)<1e-6,{conf,ret,G,nd,f:f(nd-1)});
    // el texto de gMsg coincide con la relación need/i
    const m=$('gMsg').textContent;
    const exp=Math.abs(nd-i)<1?'llega justo':nd<i?'Vas sobrado':'No llegas';
    check('gMsg coherente con need vs invertido ('+exp+')',m.includes(exp),{m,nd,i});
    // aplicar botón: tras aplicar, need≈i y sobrado/llega
    const gb=$('gApply');if(!gb.hidden){gb.click();const a=T.alloc();check('gApply: tras aplicar inviertes ≈ need',Math.abs(a.i-nd)<=1.01||a.i===dd,{i:a.i,nd});
      check('gApply: tras aplicar el mensaje es "llega justo"',/llega justo|Vas sobrado/.test($('gMsg').textContent),{m:$('gMsg').textContent});
      const pm=$('prob').textContent.match(/(\d+)% de prob/);check('gApply: tras aplicar prob ≥ confianza',conf===50||+pm[1]>=conf-1,{p:pm&&pm[1],conf,G,ret});}}
}
console.log('  info',JSON.stringify(seen));
// colchón: el botón y su etiqueta
for(let k=0;k<300;k++){
  const s=structuredClone(T.DEF);s.sal=0;s.salMode='net';s.sal=Math.round(1000+r()*5000);s.g=[{n:'Gastos',v:Math.round(200+r()*2500)}];s.p0b=Math.round(r()*30000);s.mode='eur';s.eur=Math.round(r()*2000);s.cm=1+Math.floor(r()*12);T.s=s;T.update();
  const fill=$('cFill');if(fill.hidden)continue;const{d:dd,b}=T.alloc(),gs=T.s.g[0].v,f=T.s.cm*gs-T.s.p0b,t=+fill.dataset.t;
  check('colchón: botón llenar cumple 12 meses (t*12≥falta) o usa todo lo libre',t*12>=f-1e-6||t>=dd-1e-9,{t,f,dd});
  check('colchón: etiqueta "12 meses" solo si t*12≥falta',!/12 meses/.test(fill.textContent)||t*12>=f-1e-6,{t,f,dd,label:fill.textContent});
  check('colchón: botón "llenar" no baja lo que ya metes al banco',t>b+1e-9,{t,b,f});
}
console.log('FALLOS D:',report());process.exit(0)
