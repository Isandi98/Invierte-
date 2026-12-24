// Ejecuta todas las pruebas; falla si alguna imprime "FAIL" o termina con error. Uso: npm test
const {spawnSync}=require('child_process'),fs=require('fs'),path=require('path');
const files=fs.readdirSync(__dirname).filter(f=>/^\d.*\.js$/.test(f)).sort();
let bad=0;
for(const f of files){
  const args=f.startsWith('5-')?[1,2,3,4,5,6].map(String):[null];
  for(const a of args){
    const r=spawnSync(process.execPath,[path.join(__dirname,f),...(a?[a,'100']:[])],{encoding:'utf8',timeout:600000});
    const out=(r.stdout||'')+(r.stderr||''),fail=r.status!==0||/^\s+FAIL /m.test(out);
    console.log((fail?'✗ ':'✓ ')+f+(a?' semilla '+a:''));
    if(fail){bad++;console.log(out.split('\n').filter(l=>/FAIL|^\s+\{/.test(l)||r.status).slice(0,12).join('\n'))}
  }
}
process.exit(bad?1:0);
