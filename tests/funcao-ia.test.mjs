// Testa a função da IA (supabase/functions/gerar-minuta) sem Supabase nem Gemini de verdade.
// Confere: quem não é da equipe é barrado, fontes inventadas são descartadas,
// o "por que abriu aqui" nunca vai para a IA e prazo/custo fora da lista são corrigidos.
import { transformSync } from 'esbuild';
import fs from 'fs';
import os from 'os';
import path from 'path';

let ok = 0, falhas = 0;
const chk = (c, msg) => { if (c) ok++; else falhas++; console.log((c ? 'OK    ' : 'FALHA ') + msg); };

let handler; let ultimoPrompt = ''; let equipe = [{ email: 'Equipe@unb.br ' }];
globalThis.Deno = { env: { get: (k) => ({ SUPABASE_URL: 'u', SUPABASE_SERVICE_ROLE_KEY: 'k', GEMINI_API_KEY: 'g' })[k] }, serve: (h) => { handler = h; } };
globalThis.createClient = () => ({
  auth: { getUser: async (t) => (t === 'valido' ? { data: { user: { email: 'equipe@unb.br' } } } : t === 'fora' ? { data: { user: { email: 'intruso@x.com' } } } : { error: { message: 'jwt' }, data: {} }) },
  from: () => ({ select: async () => ({ data: equipe }) })
});
globalThis.fetch = async (_url, opt) => {
  ultimoPrompt = JSON.parse(opt.body).contents[0].parts[0].text;
  const acoes = [{ pratica: 'A4.1', oque: 'Anotar os pratos que acabaram', prazo: 'amanhã', quanto: 'caro', fontes: ['pratica:A4.1', 'perfil:ferramentas', 'inventada:x', 'fechar:desafio', 'perfil:porque', 'pratica:A4.1'] }];
  return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify({ acoes }) }] } }] }) };
};

const fonte = fs.readFileSync(new URL('../supabase/functions/gerar-minuta/index.ts', import.meta.url), 'utf8').replace(/^import .*$/gm, '');
const arq = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fn-')), 'fn.mjs');
fs.writeFileSync(arq, transformSync(fonte, { loader: 'ts', format: 'esm' }).code);
await import(arq);

const pedido = (token, corpo) => ({ method: 'POST', headers: { get: (h) => (h.toLowerCase() === 'authorization' && token ? 'Bearer ' + token : null) }, json: async () => corpo });
const corpo = {
  praticas: [{ id: 'A4.1', nome: 'Planejamento', area: 'Produção', nota: 2, impacto: 3, critica: true, situacaoAtual: 'a', proximoNivel: 'b', observado: 'sempre falta', acaoReferencia: 'c', projeto: { id: 'PR04', nome: 'Produção', foco: 'f' } }],
  perfil: { tipo: 'Restaurante', ferramentas: ['Sistema de caixa', 'iFood'], porque: 'TEXTO-PRIVADO' },
  abertas: { desafio: 'mão de obra' }
};

chk((await handler(pedido(null, corpo))).status === 401, 'sem login: 401');
chk((await handler(pedido('expirado', corpo))).status === 401, 'login inválido: 401');
chk((await handler(pedido('fora', corpo))).status === 403, 'e-mail fora da equipe: 403');

const r = await handler(pedido('valido', corpo)); const j = await r.json();
chk(r.status === 200 && j.acoes?.length === 1, 'equipe (e-mail com maiúscula e espaço na tabela) recebe as ações');
const a = j.acoes[0];
chk(JSON.stringify(a.fontes) === JSON.stringify(['pratica:A4.1', 'perfil:ferramentas', 'fechar:desafio']), 'fontes inventadas e repetidas são descartadas');
chk(a.prazo === 'Curto prazo' && a.quanto === 'Sem custo', 'prazo e custo fora da lista são corrigidos');
chk(!ultimoPrompt.includes('TEXTO-PRIVADO'), '"por que abriu aqui" não vai para a IA');
chk(ultimoPrompt.includes('[perfil:ferramentas]') && ultimoPrompt.includes('PR04') && ultimoPrompt.includes('mão de obra'), 'perfil, projeto e "para fechar" vão para a IA');

console.log(`${ok}/${ok + falhas} OK`);
process.exit(falhas ? 1 : 0);
