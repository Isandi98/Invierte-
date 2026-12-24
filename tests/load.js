const fs=require('fs'),{JSDOM}=require('jsdom');
const SRC=require('path').join(__dirname,'..','www','index.html');
module.exports=function load(src=SRC,ls){
  let html=fs.readFileSync(src,'utf8').replace(/<link[^>]*fonts[^>]*>/g,'');
  const expose=`window.__T={sim,netFromGross,taxOn,scaleTax,solveNeed,mcSorted,mcQ,drawdown,retState,saveTax,sale,sellFIFO,wdCalc,alloc,disp,update,cushion,infAt,rateOf,sure,taxPlan,bankYears,goal,results,setInv,setBank,BR,SG,SM,SC,REG,DEF,IDX,SPE,SPU,CPI,FXE,FORE,get s(){return s},set s(v){s=v},get N(){return N},get cur(){return cur},get need(){return need},get yN(){return yN},BY,NOW,START0,num,E,K,conf,geo,get Y1(){return Y1}};
`;
  html=html.replace('/* ---------- boot ---------- */',expose+'/* ---------- boot ---------- */');
  const errs=[];
  const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://localhost/',pretendToBeVisual:true,
    beforeParse(w){if(ls)for(const[k,v]of Object.entries(ls))w.localStorage.setItem(k,v);w.structuredClone=globalThis.structuredClone;w.fetch=()=>Promise.reject(new Error('offline'));
      w.ResizeObserver=class{observe(){}};w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));
      w.HTMLElement.prototype.setPointerCapture=()=>{};}});
  dom.errs=errs;return dom;
}
