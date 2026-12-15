// Compara o motor com a planilha IDM-Rest recalculada no LibreOffice (6 cenários aleatórios).
// Rodar: npm test
import fs from 'fs';
import { fileURLToPath } from 'url'; import path from 'path';
const aqui=path.dirname(fileURLToPath(import.meta.url)); const repo=path.join(aqui,'..');
const {default:cfg}=await import(repo+'/src/config/mmiRestData.js');
const {avaliarRestaurante}=await import(repo+'/src/services/roadRestEngine.js');
const casos=JSON.parse(fs.readFileSync(path.join(aqui,'fixtures/casos.json')));const pl=JSON.parse(fs.readFileSync(path.join(aqui,'fixtures/esperado_planilha.json')));
let erros=0,checks=0;const eq=(a,b,msg)=>{checks++;const na=(a===null||a===''||a===undefined)?null:a, nb=(b===null||b===''||b===undefined)?null:b;
 const ok= (typeof na==='number'&&typeof nb==='number')?Math.abs(na-nb)<0.011:na===nb; if(!ok){erros++;if(erros<25)console.log('DIFF',msg,'motor=',na,'planilha=',nb);}};
casos.forEach((c,i)=>{const r=avaliarRestaurante(cfg,c);const p=pl[i];
 r.praticas.forEach(x=>{const [pri,cl,al]=p.pr[x.id];eq(x.prioridade,pri,`c${i} ${x.id} prio`);eq(x.classificacao,cl,`c${i} ${x.id} class`);eq(x.alertaCritico?'ATENÇÃO':null,al,`c${i} ${x.id} alerta`)});
 r.dimensoes.forEach(d=>{const [m,n,it]=p.dims[d.codigo];eq(d.media,m,`c${i} ${d.codigo} media`);eq(d.avaliadas,n,`c${i} ${d.codigo} n`);eq(d.interpretacao,it,`c${i} ${d.codigo} interp`)});
 r.portfolio.forEach(x=>{const [m,acc,sit]=p.port[x.projeto];eq(x.maturidade,m,`c${i} ${x.projeto} mat`);eq(x.prioridadeAcumulada,acc,`c${i} ${x.projeto} acc`);eq(x.situacao,sit,`c${i} ${x.projeto} sit`)});
 eq(r.maturidadeGlobal,p.g.global,`c${i} global`);eq(r.cobertura/100,Math.round(p.g.cob*100)/100,`c${i} cob`);eq(r.praticasAvaliadas,p.g.aval,`c${i} aval`);eq(r.totalAlertasCriticos,p.g.alert,`c${i} alert`);eq(r.lacunasAltaPrioridade,p.g.alta,`c${i} alta`);eq(r.interpretacaoGlobal,p.g.interp,`c${i} interp`);
});
console.log(`${checks} verificações, ${erros} diferenças`); if(erros) process.exit(1);
