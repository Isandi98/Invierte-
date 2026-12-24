const {load,rng,check,near,report,randState}=require('./lib');
const d=load(),w=d.window,T=w.__T,r=rng(42),$=i=>w.document.getElementById(i);
const U=(a,b)=>a+(b-a)*r(),I=(a,b)=>Math.floor(U(a,b+1)),P=a=>a[I(0,a.length-1)];
let pos=0,tot=0;
for(let k=0;k<(+process.argv[2]||40);k++){
  const s=structuredClone(T.DEF);Object.assign(s,{salMode:'net',sal:I(1800,5000),g:[{n:'x',v:I(300,1500)}],mode:'eur',eur:I(0,600),p0b:I(0,20000),p0i:I(0,20000),age:I(22,50),conf:P([50,80,90]),infl:r()<.7,idxC:r()<.5,tax:r()<.7,goal:0});s.ret=s.age+I(8,40);
  T.s=s;T.update();const mid=T.cur[T.N].T;T.s.goal=Math.round(mid*U(.4,1.8)/1000)*1000;T.update();
  const{d:dd,i}=T.alloc(),G=T.s.goal,R=T.rateOf(T.s.idx),Nt=T.s.ty*12,nd=T.need,f=x=>T.sure(R,x,dd,Nt)-G;tot++;
  if(nd>0){pos++;check('need>0: alcanza con need',f(nd)>=-1e-6,{nd,G});check('need>0: need−1 no alcanza',f(nd-1)<1e-6,{nd,f:f(nd-1)});
    const m=$('gMsg').textContent,exp=Math.abs(nd-i)<1?'llega justo':nd<i?'Vas sobrado':'No llegas';check('mensaje coherente (need vs inviertes)',m.includes(exp),{m,nd,i});
    const pm=+$('prob').textContent.match(/(\d+)% de prob/)[1];
    if(T.conf()>50&&i>nd+1)check('prob ≥ confianza si inviertes más que need',pm>=T.conf()-1,{pm,conf:T.conf(),i,nd});
    if(T.conf()>50&&i<nd-1)check('prob < confianza si inviertes menos que need',pm<=T.conf()+1,{pm,conf:T.conf(),i,nd});
    const gb=$('gApply');if(!gb.hidden){const t=+gb.dataset.t;gb.click();const a=T.alloc();check('gApply: tras aplicar inviertes need (o todo lo libre)',Math.abs(a.i-t)<=1.01,{t,i:a.i});
      const pm2=+$('prob').textContent.match(/(\d+)% de prob/)[1];check('gApply: tras aplicar prob ≥ confianza',T.conf()<=50||pm2>=T.conf()-1,{pm2,conf:T.conf()});
      check('gApply: tras aplicar el botón desaparece',$('gApply').hidden,{})}}
}
console.log('  info casos need>0:',pos,'de',tot);
// horizontes largos (edad 16 → 80 = 64 años) y borde
for(const[age,ret,start]of[[16,80,2026],[16,80,2066],[79,80,2026],[79,80,2050],[35,36,2030],[30,95,2027],[16,17,2026]]){
  const s=structuredClone(T.DEF);Object.assign(s,{age,ret,start,goal:3e6,conf:80});T.s=s;T.update();
  const t=T.s;check('límites: ty≥1, start≤ret−edad, serie finita',t.ty>=1&&t.start-2026<=t.ret-1-t.age&&T.cur.every(q=>isFinite(q.T)),{age,ret,start,ty:t.ty,st:t.start});
  check('límites: gráfica = horizonte de la meta (N = ty×12)',T.N===t.ty*12,{N:T.N,ty:t.ty});
  const fin=T.cur[T.N].T,mc=T.mcSorted(T.rateOf(t.idx),T.alloc().i,T.alloc().b,t.ty*12);
  check('límites: mediana MC cercana al determinista (mismo horizonte)',fin>0&&Math.abs(mc[200]/fin-1)<.6,{fin,med:mc[200],ty:t.ty});
  const wy=$('wdY');check('límites: edad de retirada dentro de rango [min≤max]',+wy.min<=+wy.max&&+wy.value>=+wy.min,{min:wy.min,max:wy.max,v:wy.value});
  check('límites: sin NaN en pantalla',!/NaN|undefined|Infinity/.test(w.document.querySelector('main').textContent),{age,ret,start});
}
console.log('FALLOS H:',report());process.exit(0)
