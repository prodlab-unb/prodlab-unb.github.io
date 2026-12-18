/**
 * Painel da equipe PRODLab — diagnóstico de restaurantes (MM-Rest / ROAD-Rest V1.0).
 *
 * Telas: Restaurantes · Autoavaliações · Exportar dados · e, dentro de cada restaurante,
 * Ficha → Visita → Resultados → Relatório (plano, recado, revisar e baixar o PDF).
 *
 * Os cálculos são todos do motor (src/services/roadRestEngine.js); esta tela só mostra.
 * Salvamento: cópia local imediata (funciona sem internet) + envio automático ao Supabase.
 */
import CFG from '../config/mmiRestData.js';
import { autoavaliacaoSimples as SIMPLES } from '../config/autoavaliacaoSimples.js';
import { avaliarRestaurante } from '../services/roadRestEngine.js';
import * as S from '../services/storage.js';

// ---------------- Constantes ----------------
const ORIENTADOR = 'Prof. Mario de Oliveira Andrade';
const DIM = {
  A1: { curto: 'Direção', simples: 'Direção e planejamento' },
  A2: { curto: 'Cardápio', simples: 'Cardápio e custos' },
  A3: { curto: 'Estoque', simples: 'Compras e estoque' },
  A4: { curto: 'Produção', simples: 'Produção e higiene' },
  A5: { curto: 'Vendas', simples: 'Vendas e pedidos' },
  A6: { curto: 'Atendimento', simples: 'Atendimento ao cliente' },
  A7: { curto: 'Recursos', simples: 'Pessoas e estrutura' },
  A8: { curto: 'Indicadores', simples: 'Números e melhorias' }
};
const VERM = '#B4443E', LAR = '#D9893B', AM = '#E8C46A', VERDE = '#5BA89A', NEUTRO = '#B9CCE8';
const FAIXAS = [
  { de: 0, ate: 0.75, rot: 'Muito incipiente', cor: VERM },
  { de: 0.75, ate: 1.5, rot: 'Predominantemente informal', cor: LAR },
  { de: 1.5, ate: 2.25, rot: 'Em estruturação', cor: AM },
  { de: 2.25, ate: 3, rot: 'Gerenciada', cor: VERDE }
];
const CLASSES = [
  { rot: 'Muito alta', cor: VERM, dot: 'd-verm' },
  { rot: 'Alta', cor: LAR, dot: 'd-lar' },
  { rot: 'Média', cor: AM, dot: 'd-am' },
  { rot: 'Baixa', cor: VERDE, dot: 'd-verde' }
];
const DOT_CLASSE = Object.fromEntries(CLASSES.map((c) => [c.rot, c.dot]));
const EVID = [['OBS', 'Vi com meus olhos'], ['ENT', 'O entrevistado contou'], ['DOC', 'Vi um documento ou registro'], ['SIS', 'Vi no sistema ou no computador']];
const IMPACTO = [[1, 'Baixo'], [2, 'Médio'], [3, 'Alto']];
const PRAZOS = CFG.horizontes.map((h) => h.id);
// Nomes das práticas em linguagem simples, só para o PDF que vai ao dono.
const NOME_SIMPLES = {
  'A1.1': 'Saber quem é o seu cliente e o que diferencia o restaurante', 'A1.2': 'Ter metas para o restaurante', 'A1.3': 'Deixar claro quem decide e quem cuida de cada tarefa',
  'A2.1': 'Cardápio que combina com o cliente e com a cozinha', 'A2.2': 'Receita e porção definidas para cada prato', 'A2.3': 'Usar custo e lucro para decidir o cardápio',
  'A3.1': 'Planejar as compras e escolher bem os fornecedores', 'A3.2': 'Conferir e guardar direito a mercadoria que chega', 'A3.3': 'Controlar estoque, validade e perdas',
  'A4.1': 'Planejar a produção do dia', 'A4.2': 'Pratos sempre iguais', 'A4.3': 'Higiene e segurança dos alimentos',
  'A5.1': 'Informações do restaurante certas em todos os canais', 'A5.2': 'Controlar reservas, filas e lotação', 'A5.3': 'Pedidos chegando claros na cozinha',
  'A6.1': 'Um jeito padrão de receber e atender o cliente', 'A6.2': 'Saber resolver reclamações e pedidos especiais', 'A6.3': 'Pagamento, despedida e entrega organizados',
  'A7.1': 'Equipe no tamanho certo e treinada', 'A7.2': 'Espaço e equipamentos em dia', 'A7.3': 'Controlar dinheiro, desperdício e riscos',
  'A8.1': 'Acompanhar os números do restaurante', 'A8.2': 'Descobrir a causa dos problemas que se repetem', 'A8.3': 'Conferir se as melhorias deram certo'
};
const nomeSimples = (p) => NOME_SIMPLES[p.id] || p.nome;
// Faixas com nomes simples para o PDF
const FAIXA_SIMPLES = { 'Muito incipiente': 'Começando', 'Predominantemente informal': 'Informal', 'Em estruturação': 'Se organizando', 'Gerenciada': 'Organizada' };
const CUSTOS = ['Sem custo', 'Custo baixo', 'Custo médio', 'Custo alto'];
// 5W2H + indicador. k = campo salvo; t = rótulo; tipo: area (texto longo), linha, prazo, custo
const CAMPOS_5W2H = [
  { k: 'oque', t: 'O quê', d: 'o que fazer', tipo: 'area', larga: true },
  { k: 'porque', t: 'Por quê', d: 'problema que resolve', tipo: 'area' },
  { k: 'onde', t: 'Onde', d: 'parte do restaurante', tipo: 'linha' },
  { k: 'quem', t: 'Quem', d: 'responsável', tipo: 'linha' },
  { k: 'prazo', t: 'Quando', d: 'prazo', tipo: 'prazo' },
  { k: 'como', t: 'Como', d: 'os passos', tipo: 'area', larga: true },
  { k: 'quanto', t: 'Quanto', d: 'custo', tipo: 'custo' },
  { k: 'medir', t: 'Como saber se deu certo', d: 'indicador', tipo: 'area' }
];
const ORDEM_PDF = [['porque', 'larga'], ['onde', ''], ['quem', ''], ['prazo', ''], ['como', 'larga'], ['quanto', ''], ['medir', 'dupla']];
const acaoVazia = (extra = {}) => ({ oque: '', porque: '', onde: '', quem: '', prazo: PRAZOS[0], como: '', quanto: CUSTOS[0], medir: '', ia: false, autor: '', pessoas: [], ...extra });
// Origem da ação ('ia', 'metodo' ou '' quando a equipe escreveu) e quem mexeu nela (bolinhas com a inicial).
const euNoPainel = () => ({ nome: String(st.nome || '').trim() || String(st.sessao?.user?.email || '').split('@')[0] || 'Equipe', email: String(st.sessao?.user?.email || '') });
function autorDe(a) {
  if (a.autor === 'ia' || a.ia) return 'ia';
  if (a.autor === 'metodo') return 'metodo';
  if (!a.autor && a.pratica && PRAT[a.pratica] && a.oque === PRAT[a.pratica].acaoSugerida) return 'metodo';
  return '';
}
function projetoDa(pid) {
  const dim = String(pid).split('.')[0]; const d = (CFG.dimensoes || []).find((x) => x.id === dim);
  const pr = d && (CFG.projetos || []).find((x) => x.id === d.projeto);
  return pr ? { id: pr.id, nome: pr.nome, foco: pr.foco } : null;
}
const ROT_FONTE_PERFIL = { tipo: 'tipo de negócio', idade: 'funciona há', funcionarios: 'funcionários', lugares: 'lugares', publico: 'público', ferramentas: 'ferramentas', numeros: 'números que acompanha', apoio: 'apoio de fora', maiorCusto: 'maior custo' };
const ROT_FONTE_FECHAR = { desafio: 'maior desafio', funcionaBem: 'o que funciona bem', maisTrabalho: 'o que dá mais trabalho' };
function rotuloFonte(f) {
  const [tipo, k] = String(f).split(':');
  if (tipo === 'pratica') { const n = resp(k)?.nota; return `Prática ${k}${typeof n === 'number' && n < 3 ? ` · nota ${n} → ${n + 1}` : ''}`; }
  if (tipo === 'metodo') return `Ação de referência do método (${k})`;
  if (tipo === 'anotacao') return `Sua anotação da visita (${k})`;
  if (tipo === 'projeto') { const pr = (CFG.projetos || []).find((x) => x.id === k); return `Projeto ${k}${pr ? ' · ' + pr.nome : ''}`; }
  if (tipo === 'perfil') { const v = diag.perfil?.[k]; const t = Array.isArray(v) ? v.join(', ') : String(v ?? ''); return `Perfil: ${ROT_FONTE_PERFIL[k] || k}${t ? ' (' + (t.length > 40 ? t.slice(0, 40) + '…' : t) + ')' : ''}`; }
  if (tipo === 'fechar') return `Para fechar: ${ROT_FONTE_FECHAR[k] || k}`;
  return f;
}
function marcarPessoa(a) {
  const eu = euNoPainel(); const agora = new Date().toISOString();
  a.pessoas = Array.isArray(a.pessoas) ? a.pessoas : [];
  const ja = a.pessoas.find((p) => (eu.email && p.email === eu.email) || (!eu.email && p.nome === eu.nome));
  if (ja) { ja.quando = agora; ja.nome = eu.nome; return false; }
  a.pessoas.push({ ...eu, quando: agora }); return true;
}
const quandoTxt = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às'); };
function htmlAutoria(a) {
  const o = autorDe(a);
  const origem = o === 'ia' ? '<span class="orig"><span aria-hidden="true">✦</span> Escrita pela IA</span>' : o === 'metodo' ? '<span class="orig"><span aria-hidden="true">◇</span> Escrita pelo método</span>' : '';
  const lista = a.pessoas || [];
  const bolas = lista.map((p, k) => {
    const tip = `<b>${esc(p.nome)}</b>${p.email ? '<br>' + esc(p.email) : ''}${p.quando ? '<br>última alteração em ' + esc(quandoTxt(p.quando)) : ''}`;
    return `<span class="av-p" style="z-index:${lista.length - k}" tabindex="0" data-tip="${esc(tip)}" aria-label="${esc(p.nome)}${p.email ? ', ' + esc(p.email) : ''}">${esc((p.nome || '?')[0].toUpperCase())}</span>`;
  }).join('');
  return origem + (bolas ? `<span class="bolas">${bolas}</span>` : '');
}
const PRAT = Object.fromEntries(CFG.praticas.map((p) => [p.id, p]));
const PROJ = Object.fromEntries(CFG.projetos.map((p) => [p.id, p]));
const CHAVE_RECOLHIDO = 'prodlab_lado_recolhido';

// ---------------- Estado ----------------
const st = { supa: null, sessao: null, nome: '', autos: [], filtro: 'todos', busca: '', erroSync: false, ultimaSync: 0, rotaAnterior: '' };
let diag = null;
let R = null;
let tSync = null;

// ---------------- Utilidades ----------------
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, c = 2) => (n === null || n === undefined || Number.isNaN(n) ? '—' : Number(n).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }));
const dataCurta = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().slice(0, 2).join('/') : '');
const dataLonga = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '');
const primeiro = (nome) => String(nome || '').trim().split(/\s+/)[0] || '';
const faixaDe = (m) => FAIXAS.find((f) => m < f.ate) || FAIXAS[3];
const temNota = (r) => r && r.nota !== undefined && r.nota !== null && r.nota !== '';
const contaVisita = (d) => CFG.praticas.filter((p) => temNota(d.respostas?.[p.id])).length;

function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), ms);
}

function marca(cor = '#081326', alt = 30) {
  return `<svg viewBox="-12 4 364 104" style="height:${alt}px" role="img" aria-label="PRODLab"><defs><linearGradient id="mE" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7DB0F5"/><stop offset="1" stop-color="#2B57A0"/></linearGradient><linearGradient id="mD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FEADF"/><stop offset="1" stop-color="#14928A"/></linearGradient></defs><g fill="none" stroke="${cor}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(-16 0)"><path d="M14 98V44"/><circle cx="34" cy="64" r="20"/><path d="M68 84V62a20 20 0 0 1 20-20"/></g><g transform="translate(16 0)"><circle cx="164" cy="64" r="20"/><path d="M184 84V24a10 10 0 0 1 20 0v60"/><circle cx="242" cy="64" r="20"/><path d="M262 44v40"/><path d="M284 14v70"/><circle cx="304" cy="64" r="20"/></g></g><g transform="translate(116 65) scale(.95)"><path d="M-2.5 -3 C-11 -26 -33 -30 -34 -16 C-35 -4 -18 0 -2.5 -0.5Z" fill="url(#mE)"/><path d="M-2.5 1 C-15 2 -27 11 -22 20 C-17 27 -6 18 -2.5 5Z" fill="url(#mE)"/><path d="M2.5 -3 C11 -26 33 -30 34 -16 C35 -4 18 0 2.5 -0.5Z" fill="url(#mD)"/><path d="M2.5 1 C15 2 27 11 22 20 C17 27 6 18 2.5 5Z" fill="url(#mD)"/><rect x="-3.2" y="-13" width="6.4" height="27" rx="3.2" fill="#2B4E8C"/></g></svg>`;
}

const info = (txt) => `<button type="button" class="i" data-tip="${esc(txt)}" aria-label="O que é isto? ${esc(txt)}">i</button>`;

// ---------------- Dados e salvamento ----------------
function locais() { return S.listarLocais(); }
function recalcular() { R = avaliarRestaurante(CFG, diag.respostas); }
function resp(id) { if (!diag.respostas[id]) diag.respostas[id] = {}; return diag.respostas[id]; }

function alterado(d = diag) {
  d.pendente = true;
  S.salvarLocal(d);
  clearTimeout(tSync);
  tSync = setTimeout(enviarPendentes, 1500);
}

async function enviarPendentes() {
  if (!st.supa || !st.sessao) return;
  const pend = locais().filter((d) => d.pendente && String(d.ficha?.nome || '').trim());
  let falhou = false; let semRede = false;
  for (const d of pend) {
    try {
      const copia = JSON.parse(JSON.stringify(d)); copia.pendente = false;
      await S.salvarRemoto(st.supa, copia);
      const atual = locais().find((x) => x.id === d.id) || d;
      atual.remoteId = copia.remoteId;
      if (atual.atualizadoEm === d.atualizadoEm) atual.pendente = false;
      S.gravarLocalBruto(atual);
      if (diag && diag.id === atual.id) { diag.remoteId = atual.remoteId; if (diag.atualizadoEm === d.atualizadoEm) diag.pendente = false; }
    } catch (e) { falhou = true; semRede = semRede || navigator.onLine === false || /fetch|network|internet/i.test(String(e?.message || e)); console.warn('Falha ao enviar ao banco', e); }
  }
  st.erroSync = falhou; st.semRede = semRede;
  atualizarBanner();
  if (falhou) { clearTimeout(tSync); tSync = setTimeout(enviarPendentes, 20000); }
}

function atualizarBanner() {
  const el = $('#slotOffline'); if (!el) return;
  if (!st.erroSync) { el.innerHTML = ''; return; }
  el.innerHTML = navigator.onLine === false || st.semRede
    ? '<div class="offline" role="status">Sem internet. O que você preencher fica guardado neste computador e vai pro banco quando a conexão voltar.</div>'
    : '<div class="offline" role="status">Não deu para salvar no banco agora. O que você preencher fica guardado neste computador e o envio é tentado de novo sozinho.</div>';
}

/** Traz as visitas da equipe e as autoavaliações do banco; liga cada autoavaliação ao seu restaurante. */
async function sincronizar(forcar = false) {
  if (!st.supa || !st.sessao) return;
  if (!forcar && Date.now() - st.ultimaSync < 10000) return;
  st.ultimaSync = Date.now();
  let linhas;
  try { linhas = await S.listarRemotos(st.supa, 1000); } catch (e) { st.erroSync = true; atualizarBanner(); return; }
  const lista = locais();
  for (const l of linhas.filter((x) => x.dados && x.dados.respostas)) {
    const rd = S.deLinhaRemota(l); rd.pendente = false;
    const loc = lista.find((x) => x.id === rd.id || x.remoteId === l.id);
    if (!loc) S.gravarLocalBruto(rd);
    else if (!loc.pendente && !(diag && diag.id === loc.id) && (rd.atualizadoEm || '') > (loc.atualizadoEm || '')) S.gravarLocalBruto({ ...rd, id: loc.id });
  }
  st.autos = linhas.filter((x) => !x.dados);
  for (const l of st.autos) {
    const ref = S.refDaLinha(l);
    const d = ref && (diag && diag.id === ref ? diag : locais().find((x) => x.id === ref));
    if (d && !d.autoavaliacao) { d.autoavaliacao = S.deLinhaRemota(l).autoavaliacao; alterado(d); }
  }
  enviarPendentes();
  const r = lerRota();
  if (r.tela === 'restaurantes' || r.tela === 'autoavaliacoes') render();
}

// ---------------- Rotas ----------------
function lerRota() {
  const [a, b, c, d] = location.hash.replace(/^#\/?/, '').split('/');
  if (a === 'r' && b) return { tela: 'rest', id: decodeURIComponent(b), etapa: c || 'ficha', sub: d };
  if (a === 'autoavaliacoes' || a === 'exportar') return { tela: a };
  return { tela: 'restaurantes' };
}
function ir(h) { if (location.hash === '#/' + h) render(); else location.hash = '#/' + h; }

function render() {
  esconderTip();
  const app = $('#app');
  if (st.supa && !st.sessao) { app.innerHTML = telaLogin(); return; }
  const r = lerRota();
  const chave = location.hash;
  let corpo;
  if (r.tela === 'rest') corpo = telaRest(r);
  else if (r.tela === 'autoavaliacoes') corpo = telaAutos();
  else if (r.tela === 'exportar') corpo = telaExportar();
  else corpo = telaLista();
  const aba = r.tela === 'rest' ? 'restaurantes' : r.tela;
  if (r.tela !== 'rest') sincronizar();
  app.innerHTML = topo(aba) + '<div id="slotOffline"></div>' + corpo;
  atualizarBanner();
  if (r.tela === 'rest' && diag) depoisDeRenderRest(r);
  if (r.tela === 'autoavaliacoes') desenharQR('#qrGeral', linkGeral());
  // Em troca de tela, leva o foco ao título (leitores de tela) e volta ao topo
  const base = chave.split('/').slice(0, 4).join('/');
  if (base !== st.rotaAnterior) { window.scrollTo(0, 0); $('main h1')?.setAttribute('tabindex', '-1'); if (st.rotaAnterior) $('main h1')?.focus({ preventScroll: true }); }
  st.rotaAnterior = base;
  document.title = (r.tela === 'rest' && diag ? (diag.ficha.nome || 'Restaurante') : { restaurantes: 'Restaurantes', autoavaliacoes: 'Autoavaliações', exportar: 'Exportar dados' }[r.tela]) + ' • Painel PRODLab';
}

// ---------------- Login ----------------
function telaLogin() {
  return `<main class="login"><form class="card" id="fLogin" style="text-align:center" novalidate>
    <a href="../" aria-label="PRODLab: voltar para a página inicial">${marca('#081326', 44)}</a>
    <h1 style="margin:1.2rem 0 1.2rem;font-size:1.3rem">Painel da equipe</h1>
    <div style="text-align:left">
      <label class="campo"><span>E-mail</span><input class="inp" id="loginEmail" type="email" autocomplete="username" required></label>
      <label class="campo"><span>Senha</span><input class="inp" id="loginSenha" type="password" autocomplete="current-password" required></label>
    </div>
    <p class="erro" id="loginErro" role="alert"></p>
    <button class="btn" style="width:100%">Entrar</button>
    <a class="voltar-site" href="../">‹ Voltar para o site</a>
  </form></main>`;
}

// ---------------- Topo ----------------
function topo(aba) {
  const abas = [['restaurantes', 'Restaurantes'], ['autoavaliacoes', 'Autoavaliações'], ['exportar', 'Exportar dados']];
  const email = st.sessao?.user?.email || '';
  const links = abas.map(([k, t]) => `<a href="#/${k}" class="${k === aba ? 'on' : ''}" ${k === aba ? 'aria-current="page"' : ''}>${t}</a>`).join('');
  return `<header class="topo">
    <button class="logo" data-ir="restaurantes" aria-label="PRODLab: ir para Restaurantes">${marca()}</button>
    <nav class="abas" aria-label="Seções do painel">${links}</nav>
    <div class="dir"><button class="btn peq" data-acao="novo">+ Novo restaurante</button>
      ${st.sessao ? `<span class="div" aria-hidden="true"></span><button class="perfil" data-acao="perfil" aria-expanded="false" aria-controls="menuPerfil"><span class="av" aria-hidden="true">${esc((st.nome || email || '?')[0].toUpperCase())}</span>${esc(primeiro(st.nome) || email)} ▾</button>` : ''}
    </div>
    <button class="hamb" data-acao="menu" aria-label="Abrir menu" aria-expanded="false" aria-controls="menuMob">☰</button>
  </header>
  <div class="menu-perfil" id="menuPerfil" hidden>
    <b>${esc(st.nome)}</b><div class="sub">${esc(email)}</div>
    <label class="campo" style="margin-top:.8rem"><span>Seu nome (aparece em "Quem visitou" e no PDF)</span><input class="inp" data-nome-usuario value="${esc(st.nome)}"></label>
    <div style="display:flex;gap:.5rem;align-items:center"><button class="btn cont peq" data-acao="sair">Sair</button><a class="btn cont peq" href="../">Ver o site</a></div>
  </div>
  <div class="menu-mob" id="menuMob" hidden><nav aria-label="Menu">
    ${links.replaceAll('<a ', '<a data-fecha ')}
    <button class="it" data-acao="novo">+ Novo restaurante</button>
    ${st.sessao ? `<div style="border-top:1px solid var(--linha);margin-top:.4rem;padding:.8rem .6rem 0"><b>${esc(st.nome)}</b><div class="sub">${esc(email)}</div>
      <label class="campo" style="margin-top:.6rem"><span>Seu nome</span><input class="inp" data-nome-usuario value="${esc(st.nome)}"></label></div>
      ` : ''}
    <a href="../">Ver o site</a>
    ${st.sessao ? '<button class="it" data-acao="sair">Sair</button>' : ''}
  </nav></div>`;
}

// ---------------- Restaurantes ----------------
function statusAuto(d) {
  if (d.autoavaliacao) return ['Recebida', 'd-verde'];
  if (d.linkEnviado) return ['Aguardando', 'd-lar'];
  return ['Não enviada', 'd-cinza'];
}
const rotVisita = (n) => (n === 24 ? 'Completa' : n === 0 ? 'Não iniciada' : `${n} de 24`);

function telaLista() {
  const todos = locais().sort((a, b) => (b.ficha?.dataVisita || '').localeCompare(a.ficha?.dataVisita || '') || (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''));
  const emAnd = todos.filter((d) => { const n = contaVisita(d); return n > 0 && n < 24; });
  const agu = todos.filter((d) => !d.autoavaliacao);
  let lista = st.filtro === 'andamento' ? emAnd : st.filtro === 'aguardando' ? agu : todos;
  const q = st.busca.trim().toLowerCase();
  if (q) lista = lista.filter((d) => String(d.ficha?.nome || '').toLowerCase().includes(q));
  const pill = (k, t, n) => `<button class="pill ${st.filtro === k ? 'on' : ''}" data-filtro="${k}" aria-pressed="${st.filtro === k}">${t} (${n})</button>`;
  const linhas = lista.map((d) => {
    const n = contaVisita(d); const [sa, sc] = statusAuto(d);
    const sub = [dataCurta(d.ficha?.dataVisita), primeiro(d.ficha?.equipe)].filter(Boolean).join(' · ');
    return { d, n, sa, sc, sub, nome: d.ficha?.nome || 'Sem nome', href: `#/r/${encodeURIComponent(d.id)}/ficha` };
  });
  return `<main class="pag" id="conteudo">
    <div class="cab"><h1>Restaurantes</h1><button class="btn" id="nm" style="display:none" data-acao="novo">+ Novo restaurante</button></div>
    <div class="filtros" role="group" aria-label="Filtrar">${pill('todos', 'Todos', todos.length)}${pill('andamento', 'Visita em andamento', emAnd.length)}${pill('aguardando', 'Aguardando autoavaliação', agu.length)}
      <input class="inp busca" type="search" placeholder="Buscar restaurante" aria-label="Buscar restaurante" data-busca value="${esc(st.busca)}"></div>
    ${!todos.length ? `<div class="card vazio-txt">Nenhum restaurante ainda. Clique em <b>+ Novo restaurante</b> para começar.</div>` : !linhas.length ? `<div class="card vazio-txt">Nenhum restaurante neste filtro.</div>` : `
    <div class="card tabela" style="padding:.4rem .6rem"><table class="t"><thead><tr><th scope="col">Restaurante</th><th scope="col">Visita</th><th scope="col">Autoavaliação</th><th scope="col"><span class="sr">Ações</span></th></tr></thead><tbody>
      ${linhas.map((x) => `<tr><td><b>${esc(x.nome)}</b><div class="sub">${esc(x.sub)}</div></td>
        <td><span class="barra" aria-hidden="true"><i style="width:${(x.n / 24) * 100}%"></i></span>${rotVisita(x.n)}</td>
        <td><span class="dot ${x.sc}" aria-hidden="true"></span>${x.sa}</td>
        <td style="text-align:right"><a class="btn cont peq" href="${x.href}" aria-label="Abrir ${esc(x.nome)}">Abrir</a></td></tr>`).join('')}
    </tbody></table></div>
    <div class="lista-cards">${linhas.map((x) => `<div class="card lc"><div><b>${esc(x.nome)}</b><div class="sub">${esc(x.sub)}</div></div><a class="btn cont peq" href="${x.href}" aria-label="Abrir ${esc(x.nome)}">Abrir</a>
      <div style="grid-column:1/-1;display:flex;align-items:center;gap:.6rem"><span class="barra" style="flex:1" aria-hidden="true"><i style="width:${(x.n / 24) * 100}%"></i></span><span style="font-size:.88rem;white-space:nowrap">Visita: ${rotVisita(x.n)}</span></div>
      <div style="grid-column:1/-1;font-size:.9rem"><span class="dot ${x.sc}" aria-hidden="true"></span>Autoavaliação: ${x.sa}</div></div>`).join('')}</div>`}
  </main>`;
}

// ---------------- Autoavaliações ----------------
function ligadaA(l) {
  return locais().find((d) => d.autoavaliacao && d.autoavaliacao.origemId === l.id) || null;
}
function linkGeral() { const u = new URL('../responder/', location.href); u.search = ''; u.hash = ''; return u.toString(); }

function telaAutos() {
  if (!st.supa) return `<main class="pag"><h1>Autoavaliações</h1><div class="card vazio-txt">O banco de dados não está configurado neste computador.</div></main>`;
  const rows = [...st.autos].sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
  const quando = (l) => (l.created_at ? new Date(l.created_at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' ·').replace(':', 'h') : '');
  const todos = rows.map((l) => {
    const d = ligadaA(l);
    return { l, d, nome: l.nome_restaurante || 'Sem nome', q: quando(l), sit: d ? ['Ligada à visita', 'd-verde'] : ['Sem visita (QR do banner)', 'd-lar'] };
  });
  const sem = todos.filter((x) => !x.d); const lig = todos.filter((x) => x.d);
  const f = ['todas', 'sem', 'ligadas'].includes(st.filtroAuto) ? st.filtroAuto : 'todas';
  const it = f === 'sem' ? sem : f === 'ligadas' ? lig : todos;
  const pill = (k, t, n) => `<button class="pill ${f === k ? 'on' : ''}" data-filtro-auto="${k}" aria-pressed="${f === k}">${t} (${n})</button>`;
  const ver = (x) => `<button class="btn cont peq" data-acao="verAuto" data-i="${x.l.id}">Ver respostas</button>`;
  const seg = (x) => (x.d
    ? `<a class="btn cont peq" href="#/r/${encodeURIComponent(x.d.id)}/ficha">Abrir restaurante</a>`
    : `<button class="btn peq" data-acao="ligarAuto" data-i="${x.l.id}">Ligar a um restaurante</button>`);
  const tabela = !rows.length ? `<div class="card vazio-txt">Nenhuma autoavaliação recebida ainda.</div>` : !it.length ? `<div class="card vazio-txt">Nenhuma autoavaliação neste filtro.</div>` : `
    <div class="card tabela" style="padding:.4rem .6rem"><table class="t"><thead><tr><th scope="col">Recebida em</th><th scope="col">Restaurante</th><th scope="col">Situação</th><th scope="col"><span class="sr">Ações</span></th></tr></thead><tbody>
      ${it.map((x) => `<tr><td style="white-space:nowrap">${esc(x.q)}</td><td><b>${esc(x.nome)}</b>${x.d && x.d.ficha?.nome && x.d.ficha.nome !== x.nome ? `<div class="sub">ligada a ${esc(x.d.ficha.nome)}</div>` : ''}</td><td><span class="dot ${x.sit[1]}" aria-hidden="true"></span>${x.sit[0]}</td>
        <td><div class="acoes-auto">${ver(x)}${seg(x)}</div></td></tr>`).join('')}
    </tbody></table></div>
    <div class="lista-cards">${it.map((x) => `<div class="card lc"><div><b>${esc(x.nome)}</b><div class="sub">${esc(x.q)}</div></div><span></span>
      <div style="grid-column:1/-1;font-size:.9rem"><span class="dot ${x.sit[1]}" aria-hidden="true"></span>${x.sit[0]}</div>
      <div class="acoes-auto" style="grid-column:1/-1">${ver(x)}${seg(x)}</div></div>`).join('')}</div>`;
  return `<main class="pag"><h1>Autoavaliações</h1>
    <p class="sub" style="margin-bottom:1rem">Respostas que os donos enviaram pelo formulário. As que chegam pelo link de um restaurante já se ligam sozinhas; as do QR do banner você liga aqui.</p>
    <div class="autos-g"><div>
      <div class="filtros" role="group" aria-label="Filtrar">${pill('todas', 'Todas', todos.length)}${pill('sem', 'Sem visita', sem.length)}${pill('ligadas', 'Ligadas', lig.length)}</div>
      ${tabela}</div>
      <aside class="card geral" aria-labelledby="hGeral"><h2 id="hGeral">Link geral do formulário</h2>
        <div class="qr" id="qrGeral" role="img" aria-label="QR code do formulário geral"></div>
        <p>Para o banner, cartazes e redes sociais. Quem responde por aqui aparece nesta lista como <b>Sem visita</b>.</p>
        <button class="btn cont" data-acao="copiarGeral" style="width:100%">Copiar link</button></aside>
    </div></main>`;
}

function respostasCruas(l) {
  let r = l.respostas; if (typeof r === 'string') { try { r = JSON.parse(r); } catch { r = {}; } }
  return r || {};
}

function abrirDialogo(html, classe = '') {
  let dlg = $('#dlg'); if (dlg) dlg.remove();
  document.body.insertAdjacentHTML('beforeend', `<dialog id="dlg" class="${classe}" aria-labelledby="dlgTit">${html}</dialog>`);
  dlg = $('#dlg'); dlg.showModal();
  dlg.addEventListener('close', () => dlg.remove());
  return dlg;
}

function verAuto(id) {
  const l = st.autos.find((x) => String(x.id) === String(id)); if (!l) return;
  const r = respostasCruas(l);
  const notas = S.deLinhaRemota(l).autoavaliacao.notas;
  const extra = [['Quem respondeu', r._respondente?.texto], ['WhatsApp', r._contato?.texto], ['Comentário', r._comentario?.texto]].filter((x) => x[1]);
  abrirDialogo(`<div class="dc"><h1 id="dlgTit" style="font-size:1.2rem">${esc(l.nome_restaurante || 'Sem nome')}</h1>
    ${extra.map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join('')}
    <ul class="resp-dono">${CFG.praticas.map((p) => { const n = notas[p.id]; const s = SIMPLES[p.id];
      const txt = n === undefined ? '<i>Sem resposta</i>' : (n === 'N/A' ? 'Não sei / não se aplica' : esc(s?.opcoes?.[n] ?? n));
      return `<li><div class="cod">${p.id} · ${esc(p.nome)}</div><div style="font-weight:700">${esc(s?.pergunta || p.pergunta)}</div><div>${txt}</div></li>`; }).join('')}</ul></div>
    <div class="df"><button class="btn" data-fechar>Fechar</button></div>`);
}

function ligarAuto(id) {
  const l = st.autos.find((x) => String(x.id) === String(id)); if (!l) return;
  const opts = locais().sort((a, b) => String(a.ficha?.nome).localeCompare(String(b.ficha?.nome)));
  if (!opts.length) return toast('Crie o restaurante primeiro (+ Novo restaurante).', 4000);
  abrirDialogo(`<form method="dialog" id="fLigar" data-linha="${l.id}"><div class="dc"><h1 id="dlgTit" style="font-size:1.2rem">Ligar a um restaurante</h1>
    <p>Resposta enviada como <b>${esc(l.nome_restaurante || 'Sem nome')}</b>. De qual restaurante ela é?</p>
    <label class="campo"><span>Restaurante</span><select class="inp" id="selLigar">${opts.map((d) => `<option value="${esc(d.id)}">${esc(d.ficha?.nome || 'Sem nome')}${d.autoavaliacao ? ' (já tem autoavaliação)' : ''}</option>`).join('')}</select></label></div>
    <div class="df"><button class="btn cont" value="cancelar" type="button" data-fechar>Cancelar</button><button class="btn" value="ok">Ligar</button></div></form>`);
}

// ---------------- Exportar ----------------
function telaExportar() {
  const lista = locais(); const comAuto = lista.filter((d) => d.autoavaliacao).length;
  const ult = localStorage.getItem('prodlab_ultima_copia');
  return `<main class="pag"><h1>Exportar dados</h1>
    <p class="sub" style="margin-bottom:1rem">${lista.length} restaurante(s) neste computador · ${comAuto} com autoavaliação do dono.</p>
    <div class="exp">
      <section class="card"><h2>Planilha de todos</h2><p>Para analisar no Excel ou no Google Planilhas.</p>
        <ul class="lista-exp"><li>Uma linha por restaurante</li><li>As 24 notas, o peso e a prioridade de cada prática</li><li>A média das 8 áreas e a maturidade global</li><li>As respostas do dono</li><li>Nomes trocados por códigos (R01, R02…)</li></ul>
        <button class="btn" data-acao="csv">Baixar CSV</button></section>
      <section class="card"><h2>Cópia de segurança</h2><p>Tudo o que está neste computador, para guardar fora do banco.</p>
        <ul class="lista-exp"><li>Ficha, foto, visita, plano e recado</li><li>Com os nomes dos restaurantes: guarde em lugar seguro</li><li>Dá pra trazer de volta em "Importar"</li></ul>
        <p class="sub" style="margin:0 0 .8rem">${ult ? 'Última cópia: ' + new Date(ult).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' ·') : 'Nenhuma cópia baixada ainda.'}</p>
        <button class="btn cont" data-acao="json">Baixar JSON</button></section>
      <section class="card"><h2>Importar</h2><p>Trazer de volta uma cópia de segurança.</p>
        <ul class="lista-exp"><li>Aceita o arquivo .json baixado aqui</li><li>Restaurantes que já existem são atualizados</li><li>Depois de importar, tudo vai sozinho pro banco</li></ul>
        <label class="btn cont">Escolher arquivo<input type="file" accept=".json,application/json" data-importar hidden></label></section>
    </div></main>`;
}

function baixar(nome, conteudo, tipo) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo })); a.download = nome;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

function exportarCSV() {
  const lista = locais().sort((a, b) => (a.criadoEm || '').localeCompare(b.criadoEm || ''));
  const cab = ['codigo', 'data_visita', 'maturidade_global', 'interpretacao', 'cobertura_pct', ...CFG.dimensoes.map((d) => d.id),
    ...CFG.praticas.map((p) => p.id), ...CFG.praticas.map((p) => 'impacto_' + p.id), ...CFG.praticas.map((p) => 'prioridade_' + p.id), ...CFG.praticas.map((p) => 'dono_' + p.id)];
  const linhas = lista.map((d, i) => {
    const r = avaliarRestaurante(CFG, d.respostas);
    const dono = d.autoavaliacao?.notas || {};
    return ['R' + String(i + 1).padStart(2, '0'), d.ficha?.dataVisita, r.maturidadeGlobal, r.interpretacaoGlobal, r.cobertura, ...r.dimensoes.map((x) => x.media),
      ...r.praticas.map((p) => (p.nota === null ? '' : p.nota)), ...r.praticas.map((p) => p.impacto), ...r.praticas.map((p) => p.prioridade), ...CFG.praticas.map((p) => dono[p.id])];
  });
  const cel = (v) => { const t = v === null || v === undefined ? '' : String(v).replace('.', ','); return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  baixar('diagnosticos_prodlab.csv', '﻿' + [cab, ...linhas].map((l) => l.map(cel).join(';')).join('\n'), 'text/csv');
}

function importar(arq) {
  arq.text().then((txt) => {
    try {
      const obj = JSON.parse(txt);
      const itens = Array.isArray(obj) ? obj : [obj];
      let n = 0;
      for (const x of itens) { const d = S.importarJSON(JSON.stringify(x)); d.pendente = true; S.gravarLocalBruto(d); n++; }
      enviarPendentes(); toast(`${n} restaurante(s) importado(s)`); ir('restaurantes');
    } catch (e) { toast('Não consegui ler o arquivo: ' + e.message, 5000); }
  });
}

// ---------------- Restaurante: moldura ----------------
function etapasFeitas(d) {
  const n = contaVisita(d);
  const r = avaliarRestaurante(CFG, d.respostas);
  return {
    ficha: !!(String(d.ficha?.nome || '').trim() && d.ficha?.consentimento),
    visita: n === 24,
    resultados: n > 0 && r.praticas.every((p) => !p.ehLacuna || p.impacto !== null),
    relatorio: !!d.pdfBaixado
  };
}

function fotoHTML(d) {
  return d.ficha?.foto ? `<img src="${esc(d.ficha.foto)}" alt="">` : `<span aria-hidden="true">${esc((d.ficha?.nome || '?').trim()[0]?.toUpperCase() || '?')}</span>`;
}

function passos(atual, feitos, id) {
  const P = [['ficha', 'Ficha'], ['visita', 'Visita'], ['resultados', 'Resultados'], ['relatorio', 'Relatório']];
  return `<ul class="passos">${P.map(([k, t], i) => `<li class="${k === atual ? 'on' : ''} ${feitos[k] ? 'feito' : ''}"><a href="#/r/${encodeURIComponent(id)}/${k}" ${k === atual ? 'aria-current="step"' : ''}><span class="num" aria-hidden="true">${feitos[k] ? '✓' : i + 1}</span><span class="rot">${t}</span>${feitos[k] ? '<span class="sr"> (feito)</span>' : ''}</a></li>`).join('')}</ul>`;
}

function telaRest(r) {
  diag = locais().find((d) => d.id === r.id) || null;
  if (!diag) return `<main class="pag"><h1>Restaurante não encontrado</h1><p>Ele pode ter sido criado em outro computador. <a href="#/restaurantes">Voltar para Restaurantes</a></p></main>`;
  diag.plano = diag.plano || { projetos: null, acoes: [] };
  if (!String(diag.ficha.equipe || '').trim() && st.nome) { diag.ficha.equipe = st.nome; alterado(); }
  recalcular();
  const feitos = etapasFeitas(diag);
  const recolhido = localStorage.getItem(CHAVE_RECOLHIDO) === '1';
  const nome = diag.ficha.nome || 'Sem nome';
  const conteudo = { ficha: telaFicha, visita: telaVisita, resultados: telaResultados, relatorio: telaRelatorio }[r.etapa] || telaFicha;
  return `<nav class="etapas-mob" aria-label="Etapas do restaurante"><div class="l1"><a class="volta" href="#/restaurantes" aria-label="Voltar para Restaurantes">‹</a><span class="foto">${fotoHTML(diag)}</span><b>${esc(nome)}</b></div>${passos(r.etapa, feitos, diag.id)}</nav>
  <div class="rest ${recolhido ? 'recolhido' : ''}">
    <aside class="lado" aria-label="Restaurante">
      <button class="rec" data-acao="recolher" aria-label="${recolhido ? 'Abrir' : 'Recolher'} a barra lateral" aria-expanded="${!recolhido}">${recolhido ? '»' : '«'}</button>
      <div class="foto">${fotoHTML(diag)}</div><div class="nome">${esc(nome)}</div><div class="bairro">${esc(enderecoCurto(diag.ficha.endereco))}</div>
      ${passos(r.etapa, feitos, diag.id)}
    </aside>
    <main class="mi" id="conteudo"><div class="migalha"><a href="#/restaurantes">Restaurantes</a> › ${esc(nome)}</div>${conteudo(r)}</main>
  </div>`;
}
const enderecoCurto = (e) => String(e || '').split(',').slice(0, 2).join(',').trim();

function depoisDeRenderRest(r) {
  if (r.etapa === 'ficha' || !r.etapa) desenharQR();
  if (r.etapa === 'relatorio' && (r.sub || 'plano') === 'revisar') desenharMiniaturas();
}

// ---------------- Ficha ----------------
function linkAuto(d = diag) {
  const u = new URL('../responder/', location.href);
  u.search = ''; u.hash = '';
  if (d.ficha.nome) u.searchParams.set('r', d.ficha.nome);
  if (d.ficha.regiao) u.searchParams.set('regiao', d.ficha.regiao);
  u.searchParams.set('ref', d.id);
  return u.toString();
}
function linkZap() {
  const msg = `Olá! Aqui é ${primeiro(diag.ficha.equipe) || 'a equipe'}, do PRODLab da Universidade de Brasília. Antes da nossa visita, você pode responder este questionário sobre a gestão do restaurante? É só tocar no link: ${linkAuto()}`;
  return 'https://wa.me/?text=' + encodeURIComponent(msg);
}

function mapaHTML(end) {
  return end && end.trim().length > 4
    ? `<div class="mapa com"><iframe title="Mapa: ${esc(end)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(end)}&output=embed"></iframe></div>
       <a style="display:inline-block;margin-top:.5rem;font-size:.88rem;font-weight:700" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(end)}">Abrir no Google Maps ↗</a>`
    : `<div class="mapa vazio">Digite o endereço para ver o mapa.</div>`;
}

function telaFicha() {
  const f = diag.ficha; const [sa, sc] = statusAuto(diag);
  const quando = diag.autoavaliacao?.data ? ' em ' + dataCurta(diag.autoavaliacao.data) : '';
  return `<h1 style="margin-bottom:1rem">Ficha</h1>
  <div class="g2">
    <section class="card" aria-labelledby="hId"><h2 id="hId">Identificação</h2>
      <label class="campo"><span>Nome do restaurante</span><input class="inp" data-f="nome" value="${esc(f.nome)}" autocomplete="off"></label>
      <div class="duas-f" style="display:grid;grid-template-columns:1fr 1fr;gap:.8rem">
        <label class="campo"><span>Data da visita</span><input class="inp" type="date" data-f="dataVisita" value="${esc(f.dataVisita)}"></label>
        <label class="campo"><span>Quem visitou</span><input class="inp" data-f="equipe" value="${esc(f.equipe)}"></label>
      </div>
      <label class="chk"><input type="checkbox" data-fb="consentimento" ${f.consentimento ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span>O responsável autorizou o diagnóstico e o uso dos dados para fins acadêmicos e de extensão.</span></label>
    </section>
    <section class="card" aria-labelledby="hLoc"><h2 id="hLoc">Localização</h2>
      <label class="campo"><span>Endereço <span style="display:inline;font-weight:400">(opcional)</span></span><input class="inp" data-f="endereco" value="${esc(f.endereco)}" placeholder="Ex.: Setor Leste Quadra 12, Gama – DF"></label>
      <div id="slotMapa">${mapaHTML(f.endereco)}</div>
      <div class="fotobox"><span class="foto">${fotoHTML(diag)}</span><div style="flex:1;font-size:.88rem"><b>Foto do restaurante</b> <span style="font-weight:400">(opcional)</span></div>
        ${f.foto ? '<button class="link" data-acao="tirarFoto" style="margin-right:.6rem">remover</button>' : ''}
        <label class="btn cont peq">${f.foto ? 'Trocar foto' : 'Adicionar foto'}<input type="file" accept="image/*" data-foto hidden></label></div>
    </section>
  </div>
  <section class="card" aria-labelledby="hAuto"><h2 id="hAuto">Autoavaliação</h2>
    <div class="auto"><div class="qr" id="qr" role="img" aria-label="QR code do questionário deste restaurante"></div>
      <div><p><b>Questionário que o restaurante responde sobre a própria gestão.</b></p>
        <ol><li>Ao marcar a visita, envie o link pelo WhatsApp.</li><li>Se ele ainda não respondeu, mostre o QR antes da entrevista.</li></ol>
        <div><span class="dot ${sc}" aria-hidden="true"></span>${sa}${sa === 'Recebida' ? quando : ''}</div>
        <div class="pf-campo" style="margin-top:.7rem"><span class="pf-rot" id="rotQuem">Quem respondeu</span>${chipsHTML('ficha', 'quemRespondeu', ['Dono', 'Sócio', 'Gerente', 'RH', 'Outro'], false, 'rotQuem')}</div></div>
      <div class="bts"><a class="btn zap" href="${esc(linkZap())}" target="_blank" rel="noopener" data-acao="enviouLink"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 21 3l-8.5 18-2.2-7.3L3 11.5Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>Enviar pelo WhatsApp</a>
        <button class="btn cont" data-acao="copiarLink">Copiar link</button></div>
    </div>
  </section>
  <div class="rodape-acao"><a class="btn" href="#/r/${encodeURIComponent(diag.id)}/visita${visitaIniciada() ? '' : '/n1'}">${visitaIniciada() ? 'Continuar a visita ›' : 'Começar a visita ›'}</a></div>`;
}

function desenharQR(sel = '#qr', link) {
  const el = $(sel); if (!el) return;
  if (!window.qrcode) { el.textContent = 'QR indisponível'; return; }
  const q = window.qrcode(0, 'M'); q.addData(link || linkAuto()); q.make();
  el.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  const svg = el.querySelector('svg'); if (svg) { svg.setAttribute('width', '126'); svg.setAttribute('height', '126'); svg.setAttribute('aria-hidden', 'true'); }
}

function reduzirFoto(arq) {
  return new Promise((ok, falha) => {
    const img = new Image(); const url = URL.createObjectURL(arq);
    img.onload = () => {
      const lado = 400; const s = Math.min(1, lado / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => falha(new Error('imagem inválida')); img.src = url;
  });
}

// ---------------- Visita ----------------
function iVisita(r) { const i = Number(r.sub); return r.sub !== undefined && r.sub !== '' && Number.isInteger(i) && i >= 0 && i < 24 ? i : (diag.ultimaPergunta ?? 0); }

// "Conhecer o negócio" (antes das práticas) e "Para fechar" (depois): perguntas de contexto, sem nota.
const PERFIL_TELAS = [
  { id: 'n1', tit: 'Me conta um pouco do restaurante', dica: 'Comece por aqui: é uma conversa leve que quebra o gelo.', campos: [
    ['tipo', 'Tipo de negócio', ['Restaurante', 'Lanchonete', 'Padaria', 'Pizzaria', 'Trailer', 'Outro'], false],
    ['idade', 'Funciona há', ['menos de 1 ano', '1 a 3 anos', '3 a 5 anos', '5 a 10 anos', 'mais de 10 anos'], false],
    ['funcionarios', 'Quantos funcionários', ['até 5', '6 a 15', '16 a 30', '31 a 60', 'mais de 60'], false],
    ['lugares', 'Lugares no salão', 'numero'] ] },
  { id: 'n2', tit: 'Quem é o público e por que aqui?', dica: 'Ajuda a entender o posicionamento antes das práticas de direção e cardápio.', campos: [
    ['publico', 'Público principal', ['Famílias', 'Almoço de quem trabalha', 'Casais', 'Jovens', 'Delivery', 'Turistas', 'Outro'], true],
    ['porque', 'Por que abriu aqui?', 'texto'] ] },
  { id: 'n3', tit: 'Ferramentas, números e apoio', dica: 'Se citarem um sistema ou planilha, peça para ver: vira evidência nas práticas.', campos: [
    ['ferramentas', 'Ferramentas que usa', ['Caderno', 'Planilha', 'Sistema de caixa', 'iFood', '99Food', 'WhatsApp', 'Outro'], true],
    ['numeros', 'Números que acompanha', ['Faturamento', 'Ticket médio', 'Custo dos pratos', 'Perdas', 'Avaliações online', 'Rotatividade', 'Nenhum'], true],
    ['apoio', 'Apoio de fora', ['Contador', 'Consultoria', 'Jurídico', 'Nutricionista', 'Nenhum'], true],
    ['maiorCusto', 'Maior custo, fora pessoal e insumos', ['Aluguel', 'Energia', 'Gás', 'Impostos', 'Embalagens', 'Outro'], false] ] },
];
const ABERTAS = [['desafio', 'Qual é o maior desafio do restaurante hoje?'], ['funcionaBem', 'O que funciona bem e vocês não querem perder?'], ['maisTrabalho', 'O que dá mais trabalho no dia a dia?']];
const perfilOk = (t) => t.campos.every(([k, , op]) => { const v = diag.perfil?.[k]; return op === 'numero' ? true : Array.isArray(v) ? v.length > 0 : !!String(v || '').trim(); });
const visitaIniciada = () => !!(diag.perfil && Object.keys(diag.perfil).length) || CFG.praticas.some((p) => temNota(diag.respostas[p.id]));
function chipsHTML(onde, k, opcoes, multi, rotId) {
  const alvo = onde === 'ficha' ? diag.ficha : (diag.perfil || {});
  const v = alvo[k]; const sel = (o) => (multi ? (Array.isArray(v) && v.includes(o)) : v === o);
  return `<div class="chips" role="group" aria-labelledby="${rotId}">${opcoes.map((o) => `<button type="button" class="chip-op${sel(o) ? ' on' : ''}" data-pf="${k}" data-onde="${onde}" data-v="${esc(o)}" ${multi ? 'data-multi="1"' : ''} aria-pressed="${sel(o)}">${esc(o)}</button>`).join('')}</div>`;
}
function progVisita(atual) {
  const id = encodeURIComponent(diag.id);
  const pf = PERFIL_TELAS.map((t) => `<button class="seg${atual === t.id ? ' a' : perfilOk(t) ? ' f' : ''}" data-iv="${t.id}" aria-label="Conhecer o negócio: ${esc(t.tit)}${perfilOk(t) ? ' (respondida)' : ''}" ${atual === t.id ? 'aria-current="step"' : ''}></button>`).join('');
  const fimOk = ABERTAS.some(([k]) => String(diag.abertas?.[k] || '').trim());
  return `<div class="prog-v">
    <div class="grupo-v"><span class="rot-v${String(atual).startsWith('n') ? ' on' : ''}">Conhecer o negócio</span><div class="pontos segs" role="group" aria-label="Conhecer o negócio">${pf}</div></div>
    <span class="sep-v" aria-hidden="true">|</span>
    <div class="grupo-v"><span class="rot-v${typeof atual === 'number' ? ' on' : ''}">Práticas</span><div class="pontos" id="pontosPrat" role="group" aria-label="Ir para a pergunta">${pontosVisita(typeof atual === 'number' ? atual : -1)}</div></div>
    <span class="sep-v" aria-hidden="true">|</span>
    <div class="grupo-v"><span class="rot-v${atual === 'fim' ? ' on' : ''}">Para fechar</span><div class="pontos segs"><button class="seg${atual === 'fim' ? ' a' : fimOk ? ' f' : ''}" data-iv="fim" aria-label="Para fechar: perguntas abertas" ${atual === 'fim' ? 'aria-current="step"' : ''}></button></div></div>
  </div>`;
}
function telaPerfil(t, k) {
  const id = encodeURIComponent(diag.id);
  const campo = ([c, rot, op, multi]) => {
    const rid = 'rot-' + c;
    if (op === 'numero') return `<label class="pf-campo"><span class="pf-rot">${rot} <small>(opcional)</small></span><input class="inp" type="number" min="0" inputmode="numeric" data-pft="${c}" value="${esc(diag.perfil?.[c] ?? '')}" style="max-width:160px"></label>`;
    if (op === 'texto') return `<label class="pf-campo"><span class="pf-rot">${rot} <small>(uma frase)</small></span><input class="inp" data-pft="${c}" value="${esc(diag.perfil?.[c] ?? '')}" maxlength="200"></label>`;
    return `<div class="pf-campo"><span class="pf-rot" id="${rid}">${rot}${multi ? ' <small>(pode marcar mais de um)</small>' : ''}</span>${chipsHTML('perfil', c, op, multi, rid)}</div>`;
  };
  return `<h1>Visita</h1>${progVisita(t.id)}
  <section class="card">
    <div class="cod">Conhecer o negócio · ${k + 1} de 3</div>
    <h2 class="perg" style="text-transform:none;letter-spacing:0;display:block">${esc(t.tit)}</h2>
    <div class="obs"><b>Dica:</b> ${esc(t.dica)}</div>
    ${t.campos.map(campo).join('')}
  </section>
  <div class="navv">${k > 0 ? `<a class="btn cont" href="#/r/${id}/visita/${PERFIL_TELAS[k - 1].id}">‹ Anterior</a>` : `<a class="btn cont" href="#/r/${id}/ficha">‹ Ficha</a>`}
    <a class="btn" href="#/r/${id}/visita/${k < 2 ? PERFIL_TELAS[k + 1].id : 0}">${k < 2 ? 'Próxima ›' : 'Ir para as práticas ›'}</a></div>`;
}
function telaFechamento() {
  const id = encodeURIComponent(diag.id);
  return `<h1>Visita</h1>${progVisita('fim')}
  <section class="card">
    <div class="cod">Para fechar</div>
    <h2 class="perg" style="text-transform:none;letter-spacing:0;display:block">Três perguntas abertas</h2>
    <div class="obs"><b>Dica:</b> anote com as palavras da pessoa. Essas respostas ajudam a escrever o plano de ação.</div>
    ${ABERTAS.map(([k, q]) => `<label class="pf-campo"><span class="pf-rot">${esc(q)}</span><textarea class="inp" data-ab="${k}" rows="2">${esc(diag.abertas?.[k] || '')}</textarea></label>`).join('')}
  </section>
  <div class="navv"><a class="btn cont" href="#/r/${id}/visita/23">‹ Anterior</a><a class="btn" href="#/r/${id}/resultados">Ver resultados ›</a></div>`;
}

function pontosVisita(i) {
  return CFG.praticas.map((p, k) => `<button class="${k === i ? 'a' : temNota(diag.respostas[p.id]) ? 'f' : ''}" data-iv="${k}" aria-label="Pergunta ${k + 1}: ${esc(p.nome)}${temNota(diag.respostas[p.id]) ? ' (respondida)' : ''}" ${k === i ? 'aria-current="step"' : ''}></button>`).join('');
}

function telaVisita(r) {
  const kPf = PERFIL_TELAS.findIndex((t) => t.id === r.sub);
  if (kPf >= 0) return telaPerfil(PERFIL_TELAS[kPf], kPf);
  if (r.sub === 'fim') return telaFechamento();
  if ((r.sub === undefined || r.sub === '') && !visitaIniciada()) return telaPerfil(PERFIL_TELAS[0], 0);
  const i = iVisita(r); diag.ultimaPergunta = i;
  const p = CFG.praticas[i]; const x = diag.respostas[p.id] || {};
  const dono = diag.autoavaliacao?.notas?.[p.id];
  const notaAtual = temNota(x) ? String(x.nota) : '';
  const ev = x.evidencias || [];
  const ultimo = i === 23;
  return `<h1>Visita</h1>
  ${progVisita(i)}<div class="sub" style="margin:-.4rem 0 .8rem"><b>Pergunta ${i + 1} de 24</b> · ${DIM[p.dimensao].simples}</div>
  <section class="card">
    <div class="cod">${p.id} · ${esc(p.nome)}</div>
    <h2 class="perg" id="pergTit" style="text-transform:none;letter-spacing:0;display:block">${esc(p.pergunta)}</h2>
    <div class="obs"><b>O que observar:</b> ${esc(p.oQueProcurar)}</div>
    <div role="radiogroup" aria-labelledby="pergTit">
    ${['0', '1', '2', '3', 'N/A'].map((k) => { const doDono = dono !== undefined && String(dono) === k; return `<label class="op${doDono ? ' do-dono' : ''}"><input type="radio" name="nota" value="${k}" data-nota="${p.id}" ${notaAtual === k ? 'checked' : ''}><span class="rad" aria-hidden="true"></span><span class="niv">${k}</span><span>${esc(p.rubricas[k])}</span>${doDono ? '<span class="dono"><span>Autoavaliação</span></span>' : ''}</label>`; }).join('')}
    </div>
    <fieldset style="border:0;padding:0;margin:1rem 0 0"><legend style="font-weight:700;margin-bottom:.4rem">Como você confirmou? <span style="font-weight:400">(marque todas que valem)</span></legend>
      <div class="conf">${EVID.map(([k, t]) => `<label class="chk"><input type="checkbox" value="${k}" data-ev="${p.id}" ${ev.includes(k) ? 'checked' : ''}><span class="box" aria-hidden="true"></span>${t}</label>`).join('')}</div></fieldset>
    <label class="campo" style="margin:0"><span>O que você encontrou?</span><textarea class="inp" data-obs="${p.id}" aria-describedby="dicaObs">${esc(x.observacao || '')}</textarea></label>
    <p class="dica-obs" id="dicaObs">Evite nomes de pessoas: esta anotação pode ser usada pela IA para escrever o plano.</p>
  </section>
  <div class="navv"><a class="btn cont" href="#/r/${encodeURIComponent(diag.id)}/visita/${i > 0 ? i - 1 : 'n3'}">‹ Anterior</a>
    ${ultimo ? `<a class="btn" href="#/r/${encodeURIComponent(diag.id)}/visita/fim">Para fechar ›</a>` : `<a class="btn" href="#/r/${encodeURIComponent(diag.id)}/visita/${i + 1}">Próxima ›</a>`}</div>`;
}

// ---------------- Resultados ----------------
function radarSVG() {
  const D = R.dimensoes; const cx = 210, cy = 180, raio = 118;
  const pt = (i, v) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / D.length; return [cx + Math.cos(a) * raio * v / 3, cy + Math.sin(a) * raio * v / 3]; };
  let s = `<svg viewBox="0 0 420 360" role="img" aria-label="Gráfico radar da maturidade por área">`;
  [1, 2, 3].forEach((l) => (s += `<polygon points="${D.map((_, i) => pt(i, l).join(',')).join(' ')}" fill="none" stroke="#E3EAF4"/>`));
  D.forEach((d, i) => {
    const [x, y] = pt(i, 3.55); const [ex, ey] = pt(i, 3);
    s += `<line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" stroke="#E3EAF4"/><text x="${x}" y="${y}" font-size="12.5" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="#081326">${DIM[d.codigo].curto}</text>`;
  });
  const val = (d) => (d.media === null ? 0 : d.media);
  s += `<polygon points="${D.map((d, i) => pt(i, val(d)).join(',')).join(' ')}" fill="rgba(44,90,160,.18)" stroke="#2C5AA0" stroke-width="2.5"/>`;
  D.forEach((d, i) => {
    const [x, y] = pt(i, val(d));
    const prat = R.praticas.filter((p) => p.dimensao === d.codigo).map((p) => `${p.id} ${esc(p.nome)}: <b>${p.nota ?? '—'}</b>`).join('<br>');
    const tip = `<b>${DIM[d.codigo].simples} · ${d.media === null ? 'sem nota' : fmt(d.media)}</b><br>${prat}`;
    s += `<circle cx="${x}" cy="${y}" r="5" fill="#2C5AA0"/><circle cx="${x}" cy="${y}" r="11" fill="transparent" role="img" data-tip="${esc(tip)}" tabindex="0" aria-label="${esc(DIM[d.codigo].simples)}: ${d.media === null ? 'sem nota' : fmt(d.media)}"/>`;
  });
  return s + '</svg>';
}

const ordemCrit = (p) => (p.alertaCritico ? 0 : typeof p.nota === 'number' && p.nota >= 2 ? 1 : 2);

function telaResultados() {
  const href = (e) => `#/r/${encodeURIComponent(diag.id)}/${e}`;
  if (!R.praticas.some((p) => temNota(diag.respostas[p.id]))) {
    return `<h1 style="margin-bottom:1rem">Resultados</h1><div class="card vazio-txt">Os resultados aparecem quando a visita começar. <a href="${href('visita')}">Ir para a visita</a></div>`;
  }
  const m = R.maturidadeGlobal ?? 0; const fx = faixaDe(m); const iFx = FAIXAS.indexOf(fx); const prox = FAIXAS[iFx + 1];
  const tipMat = `<b>${fx.rot}</b>: de ${fmt(fx.de)} a ${fmt(fx.ate - 0.01)}.${prox ? `<br>Faltam ${fmt(prox.de - m)} para "${prox.rot}".` : ''}`;
  const naoAval = R.praticas.filter((p) => p.nota === 'N/A');
  const semResp = R.praticas.filter((p) => !temNota(diag.respostas[p.id]));
  const tipCob = [naoAval.length ? `<b>N/A:</b><br>${naoAval.map((p) => `${p.id} ${esc(p.nome)}`).join('<br>')}` : 'Nenhuma prática marcada como N/A.', semResp.length ? `<b>${semResp.length} ainda sem resposta</b>` : ''].filter(Boolean).join('<br>');
  const criticas = R.praticas.filter((p) => p.critica);
  const alertas = criticas.filter((p) => p.alertaCritico);
  const lac = R.praticas.filter((p) => p.ehLacuna);
  const porClasse = CLASSES.map((c) => ({ ...c, n: lac.filter((p) => p.classificacao === c.rot).length }));
  const semImp = lac.filter((p) => p.impacto === null).length;
  const tipLac = lac.length ? lac.slice().sort((a, b) => (b.prioridade ?? -1) - (a.prioridade ?? -1)).map((p) => `${p.id} ${esc(p.nome)}: ${p.prioridade === null ? 'sem peso' : 'índice ' + fmt(p.prioridade, 1)}`).join('<br>') : 'Nenhuma lacuna.';
  const top = R.lacunas.filter((p) => p.prioridade !== null).slice(0, 5);
  const imp = lac.slice().sort((a, b) => a.nota - b.nota || a.id.localeCompare(b.id));
  return `<h1 style="margin-bottom:1rem">Resultados</h1>
  <div class="gres">
    <section class="card"><h2>Maturidade global ${info('Média das 8 áreas, de 0 a 3. As práticas marcadas N/A não entram na conta.')}</h2>
      <b style="font-size:1.05rem">${fx.rot}</b>
      <div class="blocos" data-tip="${esc(tipMat)}" tabindex="0" aria-label="Maturidade ${fmt(m)} de 3, faixa ${fx.rot}">${FAIXAS.map((f, k) => `<i style="${k === iFx ? `background:${f.cor}` : ''}"></i>`).join('')}<span class="pino" style="left:${(m / 3) * 100}%">${fmt(m)}</span></div>
      <div class="escala" aria-hidden="true"><span>0</span><span>3</span></div></section>
    <section class="card"><h2>Cobertura ${info('Quantas das 24 práticas receberam nota (N/A não conta). O método recomenda pelo menos 80% (20 de 24) para tirar conclusões gerais.')}</h2>
      <div class="anel" data-tip="${esc(tipCob)}" tabindex="0"><svg width="56" height="56" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="#E3EAF4" stroke-width="5"/><circle cx="18" cy="18" r="15" fill="none" stroke="${R.cobertura >= 80 ? VERDE : LAR}" stroke-width="5" stroke-dasharray="${(R.cobertura / 100) * 94.25} 94.25" transform="rotate(-90 18 18)"/></svg><b>${R.praticasAvaliadas} de 24</b></div></section>
    <section class="card"><h2>Críticas com nota 0 ou 1 ${info('As 12 práticas críticas pesam 25% a mais na prioridade. Nota 0 ou 1 numa delas é um alerta.')}</h2>
      <div class="big-crit"><span class="x">${alertas.length} em alerta</span> de ${criticas.length}</div>
      <div class="seg12" role="img" aria-label="${alertas.length} práticas críticas com nota 0 ou 1, ${criticas.filter((p) => typeof p.nota === 'number' && p.nota >= 2).length} com nota 2 ou 3, ${criticas.filter((p) => typeof p.nota !== 'number').length} sem nota ou N/A">${criticas.slice().sort((a, b) => ordemCrit(a) - ordemCrit(b)).map((p) => `<i class="${p.alertaCritico ? 'r' : typeof p.nota === 'number' && p.nota >= 2 ? 'v' : ''}" data-tip="${esc(`${p.id} ${p.nome}: ${typeof p.nota === 'number' ? 'nota ' + p.nota : p.nota === 'N/A' ? 'N/A' : 'sem nota'}`)}"></i>`).join('')}</div>
      ${alertas.length ? `<ul class="lst-crit">${alertas.slice().sort((a, b) => a.nota - b.nota).slice(0, 3).map((p) => `<li><span>${esc(p.nome)}</span><span class="nt">nota ${p.nota}</span></li>`).join('')}</ul>${alertas.length > 3 ? `<div class="mais-crit" data-tip="${esc(alertas.slice().sort((a, b) => a.nota - b.nota).slice(3).map((p) => `${p.nome}: nota ${p.nota}`).join('<br>'))}" tabindex="0">+ ${alertas.length - 3} prática${alertas.length - 3 > 1 ? 's' : ''}</div>` : ''}` : '<p class="sub" style="margin:.6rem 0 0">Nenhuma prática crítica com nota 0 ou 1.</p>'}</section>
    <section class="card"><h2>Lacunas priorizadas ${info('Lacuna é toda prática com nota menor que 3. As cores mostram a classe de prioridade de cada uma.')}</h2>
      <b>${lac.length} no plano</b>
      <div class="empil" data-tip="${esc(tipLac)}" tabindex="0">${porClasse.map((c) => (c.n ? `<i style="flex:${c.n};background:${c.cor}"></i>` : '')).join('')}${semImp ? `<i style="flex:${semImp};background:${NEUTRO}"></i>` : ''}</div>
      <div class="leg">${porClasse.map((c) => `<span><span class="dot ${c.dot}" aria-hidden="true"></span>${c.rot}: ${c.n}</span>`).join('')}${semImp ? `<span><span class="dot d-cinza" aria-hidden="true"></span>Sem peso: ${semImp}</span>` : ''}</div></section>
  </div>
  <div class="g-rd">
    <section class="card radar"><h2>Maturidade por dimensão ${info('Média de cada área (0 a 3). Passe o mouse ou toque nos pontos para ver as notas das 3 práticas.')}</h2>${radarSVG()}</section>
    <section class="card"><h2>Prioridades ${info('Índice = (3 − nota) × peso × 1,25 se a prática for crítica. Até 2,5 Baixa · até 5 Média · até 7,5 Alta · acima Muito alta.')}</h2>
      ${top.length ? `<ol class="prio">${top.map((p, k) => `<li><span class="n" aria-hidden="true">${k + 1}</span><div><b>${esc(p.nome)}</b><div class="ix">índice ${fmt(p.prioridade, 1)} · ${p.projeto}</div></div><span class="cl"><span class="dot ${DOT_CLASSE[p.classificacao]}" aria-hidden="true"></span>${p.classificacao}</span></li>`).join('')}</ol>`
        : `<p class="sub">${lac.length ? 'Marque o peso das lacunas logo abaixo para calcular as prioridades.' : 'Nenhuma lacuna: todas as práticas avaliadas estão com nota 3.'}</p>`}</section>
  </div>
  ${imp.length ? `<section class="card" style="margin-bottom:1rem"><h2>Quanto cada lacuna pesa no restaurante ${info('É o "impacto" do método: o quanto essa falha atrapalha este restaurante. Baixo = 1, Médio = 2, Alto = 3.')}</h2>
    <p class="sub">Preencha depois da visita. Sem isso, a prioridade não é calculada.</p>
    <ul class="prio imp">${imp.map((p) => `<li><span><b>${esc(p.nome)}</b> <span class="sub">· nota ${p.nota}</span></span><span class="seg" role="group" aria-label="Peso de ${esc(p.nome)}">${IMPACTO.map(([v, t]) => `<button type="button" data-imp="${p.id}" data-v="${v}" aria-pressed="${p.impacto === v}">${t}</button>`).join('')}</span></li>`).join('')}</ul></section>` : ''}
  <details class="card"><summary>Como ler estes resultados</summary><dl>
    <dt>Maturidade global</dt><dd>Média das 8 áreas, numa escala de 0 a 3. Cada área é a média das suas 3 práticas.</dd>
    <dt>Faixas</dt><dd>Abaixo de 0,75: Muito incipiente · até 1,5: Predominantemente informal · até 2,25: Em estruturação · acima: Gerenciada.</dd>
    <dt>Cobertura</dt><dd>Práticas com nota (N/A não conta). Com menos de 80% o diagnóstico vale só para as áreas vistas.</dd>
    <dt>Práticas críticas</dt><dd>12 práticas que sustentam o restaurante (segurança do alimento, custos, estoque…). Pesam 1,25 na prioridade. Nota 0 ou 1 numa delas é um alerta.</dd>
    <dt>Lacuna</dt><dd>Toda prática com nota 0, 1 ou 2.</dd>
    <dt>Peso (impacto)</dt><dd>O quanto a lacuna atrapalha este restaurante: Baixo (1), Médio (2) ou Alto (3). Quem visitou decide.</dd>
    <dt>Prioridade</dt><dd>(3 − nota) × peso × 1,25 se crítica. Até 2,5 Baixa · até 5 Média · até 7,5 Alta · acima de 7,5 Muito alta.</dd>
  </dl></details>
  <div class="rodape-acao"><a class="btn" href="${href('relatorio')}">Ir para o relatório ›</a></div>`;
}

// ---------------- Relatório ----------------
function projetosPadrao() {
  const base = R.lacunas.slice(0, 3).map((p) => p.projeto);
  return [...new Set(base)];
}
function projetosPlano() { return diag.plano.projetos ?? projetosPadrao(); }
function lacunasPlano() {
  const pj = projetosPlano();
  return R.lacunas.filter((p) => pj.includes(p.projeto)).sort((a, b) => (b.prioridade ?? -1) - (a.prioridade ?? -1) || a.nota - b.nota);
}

function telaRelatorio(r) {
  const sub = ['plano', 'recado', 'revisar'].includes(r.sub) ? r.sub : 'plano';
  const tab = (k, t) => `<button role="tab" aria-selected="${k === sub}" data-tab="${k}">${t}</button>`;
  const corpo = { plano: abaPlano, recado: abaRecado, revisar: abaRevisar }[sub]();
  return `<h1>Relatório</h1><div class="tabs" role="tablist">${tab('plano', '1. Plano de ação')}${tab('recado', '2. Recado')}${tab('revisar', '3. Revisar e baixar')}</div><div role="tabpanel">${corpo}</div>`;
}

function abaPlano() {
  const comLacuna = CFG.projetos.filter((pj) => R.lacunas.some((p) => p.projeto === pj.id));
  const sel = projetosPlano();
  const acoes = diag.plano.acoes;
  return `<div class="banner-ia"><div style="flex:1"><b>✦ Minuta do plano com IA</b><p>Escreve as ações a partir das 3 maiores lacunas dos projetos marcados. Você revisa e edita antes de ir pro PDF.</p></div><button class="btn ia" data-acao="ia">Gerar minuta</button></div>
  <div id="iaMsg"></div>
  <section class="card" style="margin-bottom:1rem"><h2>Projetos no plano</h2>
    ${comLacuna.length ? `<div class="projs">${comLacuna.map((pj) => `<label class="chk"><input type="checkbox" data-proj="${pj.id}" ${sel.includes(pj.id) ? 'checked' : ''}><span class="box" aria-hidden="true"></span>${pj.id} · ${esc(pj.nome)}</label>`).join('')}</div>` : '<p class="sub">Sem lacunas ainda.</p>'}</section>
  <section class="card"><h2>Ações · 5W2H ${info('Cada ação responde: o quê, por quê, onde, quem, quando, como e quanto custa, mais como saber se deu certo.')}</h2>
    ${acoes.length ? acoes.map((a, i) => `<div class="acao-c">
      <div class="acao-topo"><div><b>Ação ${i + 1}</b><div class="autoria" data-autoria="${i}">${htmlAutoria(a)}</div></div><button type="button" class="remover" data-remover="${i}" aria-label="Remover ação ${i + 1}">×</button></div>
      <div class="acao-g">${CAMPOS_5W2H.map((c) => `<label class="${c.larga ? 'larga' : ''}"><span class="rot-c">${c.t} <span>· ${c.d}</span></span>${
        c.tipo === 'prazo' ? `<select class="inp" data-acao-i="${i}" data-k="prazo">${PRAZOS.map((p) => `<option ${a.prazo === p ? 'selected' : ''}>${p}</option>`).join('')}</select>`
        : c.tipo === 'custo' ? `<select class="inp" data-acao-i="${i}" data-k="quanto">${CUSTOS.map((p) => `<option ${(a.quanto || CUSTOS[0]) === p ? 'selected' : ''}>${p}</option>`).join('')}</select>`
        : c.tipo === 'linha' ? `<input class="inp" data-acao-i="${i}" data-k="${c.k}" value="${esc(a[c.k] || '')}">`
        : `<textarea class="inp" rows="2" data-acao-i="${i}" data-k="${c.k}">${esc(a[c.k] || '')}</textarea>`}</label>`).join('')}</div>${autorDe(a) === 'ia' && (a.fontes || []).length ? `<div class="fontes-ia"><b>A IA usou:</b>${a.fontes.map((f) => `<span>${esc(rotuloFonte(f))}</span>`).join('')}</div>` : ''}</div>`).join('') : '<p class="sub" style="padding:.6rem 0">Nenhuma ação ainda. Gere a minuta com a IA ou adicione à mão.</p>'}
    <button class="btn cont peq" style="margin-top:.8rem" data-acao="addAcao">+ Adicionar ação</button></section>`;
}

const INICIOS = () => [`Foi um prazer conhecer o ${diag.ficha.nome || 'restaurante'}. `, 'O que mais chamou atenção foi ', 'Sugerimos começar por '];
function abaRecado() {
  const t = diag.recado || '';
  return `<div class="rec-g"><section class="card"><h2><label for="txtRecado">Recado para o dono</label></h2>
    <div class="inicios" aria-label="Começos de frase">${INICIOS().map((s, i) => `<button type="button" data-inicio="${i}">${esc(s.trim())}…</button>`).join('')}</div>
    <textarea class="inp" id="txtRecado" maxlength="600" style="min-height:170px" data-recado>${esc(t)}</textarea>
    <div class="sub" style="text-align:right" id="contRecado" aria-live="polite">${t.length} de 600</div>
    <p style="margin-top:.6rem;font-size:.9rem"><b>Assinatura:</b> ${esc(diag.ficha.equipe || 'quem visitou')} · ${ORIENTADOR}</p></section>
    <section class="card"><h2>Como aparece no PDF</h2><div class="folha" id="previaRecado">${previaRecado()}</div></section></div>`;
}
function previaRecado() {
  return `<b style="color:var(--navy)">Um recado da equipe</b><p style="margin-top:.4rem;white-space:pre-wrap">${esc(diag.recado || '…')}</p><p style="margin:0">— ${esc(diag.ficha.equipe || '')}<br>— ${ORIENTADOR}</p>`;
}

function verificacoes() {
  const h = (e, s) => `#/r/${encodeURIComponent(diag.id)}/${e}${s !== undefined ? '/' + s : ''}`;
  const semEv = R.praticas.filter((p) => p.semEvidencia);
  const semImp = R.praticas.filter((p) => p.ehLacuna && p.impacto === null);
  const iaPend = diag.plano.acoes.filter((a) => autorDe(a) && !(a.pessoas || []).length).length;
  return [
    [R.cobertura >= 80, `Cobertura de ${R.cobertura}% (mínimo 80%)`, R.cobertura >= 80 ? '' : h('visita')],
    [!!diag.autoavaliacao, diag.autoavaliacao ? 'Autoavaliação recebida' : 'Autoavaliação ainda não chegou', diag.autoavaliacao ? '' : h('ficha')],
    [semImp.length === 0, semImp.length ? `${semImp.length} lacuna(s) sem peso marcado` : 'Todas as lacunas com peso', semImp.length ? h('resultados') : ''],
    [diag.plano.acoes.length > 0, diag.plano.acoes.length ? `${diag.plano.acoes.length} ação(ões) no plano` : 'Nenhuma ação no plano', diag.plano.acoes.length ? '' : h('relatorio', 'plano')],
    [iaPend === 0, iaPend ? `${iaPend} ação(ões) da IA ou do método ainda sem edição da equipe` : 'Todas as ações passaram pela equipe', iaPend ? h('relatorio', 'plano') : ''],
    [semEv.length === 0, semEv.length ? `${semEv.length} prática(s) sem evidência marcada` : 'Todas as notas com evidência', semEv.length ? h('visita', CFG.praticas.findIndex((p) => p.id === semEv[0].id)) : ''],
    [!!String(diag.recado || '').trim(), diag.recado ? 'Recado escrito' : 'Recado ainda vazio', diag.recado ? '' : h('relatorio', 'recado')]
  ];
}

function abaRevisar() {
  return `<div class="rec-g"><section class="card"><h2>Antes de baixar</h2><ul class="checks">
    ${verificacoes().map(([ok, t, link]) => `<li><span class="${ok ? 'ok' : 'av2'}" aria-hidden="true">${ok ? '✓' : '!'}</span><span>${t}</span>${link ? `<a style="margin-left:auto" href="${link}">corrigir</a>` : ''}</li>`).join('')}
  </ul><p class="sub" style="margin-top:.8rem">Os avisos não impedem de baixar.</p></section>
  <section class="card"><h2>PDF · ${paginasPDF().length} páginas</h2><div class="miniat" id="miniat">${paginasPDF().map(() => '<div class="pg"></div>').join('')}</div>
    <div style="display:flex;gap:.6rem;margin-top:1rem;flex-wrap:wrap"><button class="btn cont" data-acao="telaCheia">Abrir em tela cheia</button><button class="btn" data-acao="pdf" id="btnPDF">Baixar PDF</button></div></section></div>`;
}

function desenharMiniaturas() {
  const caixas = $$('#miniat .pg'); if (!caixas.length) return;
  const pags = paginasPDF();
  caixas.forEach((c, i) => {
    c.innerHTML = pags[i];
    const pg = c.firstElementChild; const s = c.clientWidth / 794;
    pg.style.transform = `scale(${s})`;
  });
}

// ---------------- PDF (3 páginas A4) ----------------
function barraNivel(m, fx) {
  const iFx = FAIXAS.indexOf(fx);
  return `<div style="position:relative;margin:38px 0 6px;display:flex;gap:5px">${FAIXAS.map((f, k) => `<div style="flex:1"><div style="height:16px;border-radius:5px;background:${k === iFx ? f.cor : '#E3EAF4'}"></div><div style="font-size:10.5px;color:#1E3F73;margin-top:6px;text-align:center">${FAIXA_SIMPLES[f.rot]}</div></div>`).join('')}
    <div style="position:absolute;left:${(m / 3) * 100}%;top:-30px;transform:translateX(-50%);text-align:center;font-weight:700;font-size:13px;color:#081326">${fmt(m)}<div style="width:2px;height:22px;background:#081326;margin:2px auto 0"></div></div></div>`;
}
function rodape(n, total) { return `<div class="rod"><span>PRODLab · Laboratório de Produção · FCTE/UnB</span><span>${n} de ${total}</span></div>`; }

function paginasPDF() {
  const f = diag.ficha; const m = R.maturidadeGlobal ?? 0; const fx = faixaDe(m);
  const band = (mini, tit) => `<div class="band"><div class="mini">${mini}</div><h1>${esc(tit)}</h1><div style="color:#BFD3F2;font-size:13px">${esc(f.nome || 'Restaurante')} · visita em ${dataLonga(f.dataVisita)}</div></div>`;
  const areas = R.dimensoes.filter((d) => d.media !== null).sort((a, b) => b.media - a.media);
  const fortes = R.praticas.filter((p) => typeof p.nota === 'number' && p.nota >= 2).sort((a, b) => b.nota - a.nota).slice(0, 3);
  const atencao = R.lacunas.slice().sort((a, b) => (b.prioridade ?? -1) - (a.prioridade ?? -1) || a.nota - b.nota).slice(0, 3);
  const p1 = `<div class="pdfpg">${band('Diagnóstico de gestão', 'Como está a gestão hoje')}<div class="corpo">
    <p class="intro-pdf">Este relatório mostra como está a gestão do restaurante hoje. Ele foi feito pela equipe da UnB a partir da visita${diag.autoavaliacao ? ' e do questionário que vocês responderam' : ''}. Não é uma fiscalização: é um retrato para ajudar o negócio a crescer.</p>
    <h2 style="margin-top:18px">Nível de gestão</h2>
    <p class="expl">Uma nota de 0 a 3 para o quanto a gestão está organizada. 0 quer dizer que ainda não existe uma rotina; 3 quer dizer que é feito sempre, com registro e acompanhamento.</p>
    <div class="nivel">${FAIXA_SIMPLES[fx.rot]} · ${fmt(m)} de 3</div>${barraNivel(m, fx)}
    <h2>Como está cada área</h2>
    <p class="expl">O restaurante foi olhado em 8 áreas, com 3 pontos em cada uma. Quanto maior a barra, mais organizada está a área.</p>
    ${areas.map((d) => `<div class="area"><span>${DIM[d.codigo].simples}</span><span class="trilho"><i style="width:${(d.media / 3) * 100}%;background:${faixaDe(d.media).cor}"></i></span><b style="text-align:right">${fmt(d.media, 1)}</b></div>`).join('')}
    <div class="duas" style="margin-top:22px">
      <div class="caixa forte"><b>Pontos fortes</b><div class="expl-c">O que o restaurante já faz bem.</div>${fortes.length ? `<ul>${fortes.map((p) => `<li>${esc(nomeSimples(p))}</li>`).join('')}</ul>` : `<span>${areas[0] ? 'A área mais organizada é ' + DIM[areas[0].codigo].simples + '.' : '—'}</span>`}</div>
      <div class="caixa atencao"><b>Pontos de atenção</b><div class="expl-c">Onde melhorar faz mais diferença agora.</div>${atencao.length ? `<ul>${atencao.map((p) => `<li>${esc(nomeSimples(p))}</li>`).join('')}</ul>` : '<span>Nenhum ponto crítico encontrado.</span>'}</div>
    </div></div>${rodape(1, '{{TOTAL}}')}</div>`;
  const comeco = lacunasPlano().slice(0, 3);
  const hoje = (p) => SIMPLES[p.id]?.opcoes?.[String(p.nota)] || '';
  const proximo = (p) => SIMPLES[p.id]?.opcoes?.[String(Math.min(3, p.nota + 1))] || '';
  const visto = (p) => { const o = String(p.observacao || '').trim(); return o ? o.split(/(?<=[.!?])\s/)[0] : ''; };
  const acoes = diag.plano.acoes.filter((a) => String(a.oque || '').trim());
  const cartao = (a, i) => `<div class="acao-pdf"><div class="t"><span class="n">${i + 1}</span><b>${esc(a.oque)}</b></div>
    <div class="g">${ORDEM_PDF.map(([k, cls]) => { const c = CAMPOS_5W2H.find((x) => x.k === k); return `<div class="${cls}"><span>${c.t}</span>${esc(a[k] || '—')}</div>`; }).join('')}</div></div>`;
  const NA_P2 = 1, POR_PAG = 3;
  const grupos = [acoes.slice(0, NA_P2)];
  for (let k = NA_P2; k < acoes.length; k += POR_PAG) grupos.push(acoes.slice(k, k + POR_PAG));
  const total = 1 + grupos.length + 1;
  const pags = [p1.replace('{{TOTAL}}', total)];
  grupos.forEach((g, gi) => {
    const ini = gi === 0 ? 0 : NA_P2 + (gi - 1) * POR_PAG;
    pags.push(`<div class="pdfpg quebra">${band('Plano de ação', gi === 0 ? 'O que fazer agora' : 'O que fazer agora (continuação)')}<div class="corpo">
      ${gi === 0 ? `<h2 style="margin-top:4px">Por onde começar</h2>
      <p class="expl">Os 3 pontos que mais pesam hoje, pela nota e pelo impacto no restaurante.</p>
      ${comeco.length ? comeco.map((p, i) => `<div class="comeco"><span class="n">${i + 1}</span><div><b>${esc(nomeSimples(p))}</b>
        ${hoje(p) ? `<div class="hoje"><span>Hoje:</span> “${esc(hoje(p))}”</div>` : ''}${visto(p) ? `<div class="hoje"><span>O que vimos:</span> ${esc(visto(p))}</div>` : ''}
        ${p.nota < 3 && proximo(p) ? `<div class="hoje"><span>Próximo passo:</span> “${esc(proximo(p))}”</div>` : ''}</div></div>`).join('') : '<p>Nenhuma lacuna nos projetos escolhidos.</p>'}
      <h2>Ações</h2>
      <p class="expl">Cada ação diz o que fazer, por quê, onde, quem cuida, quando, como e quanto custa, e como saber se deu certo.</p>` : ''}
      ${g.length ? g.map((a, k) => cartao(a, ini + k)).join('') : '<p>As ações serão combinadas com a equipe.</p>'}
      ${gi === grupos.length - 1 ? '<p style="font-size:11.5px;color:#1E3F73;margin-top:10px">Ações revisadas pela equipe da UnB.</p>' : ''}</div>${rodape(2 + gi, total)}</div>`);
  });
  const p3 = `<div class="pdfpg quebra">${band('Um recado da equipe', 'Obrigada por nos receber')}<div class="corpo">
    <div class="recado">${esc(diag.recado || '')}</div>
    <div class="assin"><div><b>${esc(f.equipe || '')}</b><br>Equipe PRODLab · UnB</div><div><b>${ORIENTADOR}</b><br>Orientador · FCTE/UnB</div></div>
    <h2>Próximos passos</h2>
    <div class="passo"><span class="comeco" style="margin:0"><span class="n">1</span></span><div>Escolha uma das ações do plano para começar esta semana.</div></div>
    <div class="passo"><span class="comeco" style="margin:0"><span class="n">2</span></span><div>Daqui a 3 meses, responda de novo o questionário pelo mesmo link e veja o que mudou.</div></div>
    <div class="passo"><span class="comeco" style="margin:0"><span class="n">3</span></span><div>Fale com a equipe se tiver dúvidas ou quiser ajuda para colocar as ações em prática.</div></div>
    <div class="nota-met"><b>Como este diagnóstico foi feito.</b> A equipe avaliou 24 práticas de gestão em 8 áreas, com base no modelo MM-Rest, combinando o que viu no restaurante, a conversa com o responsável, documentos e sistemas. Cada prática recebe uma nota de 0 a 3. O resultado mostra o momento da visita; não é fiscalização nem auditoria.</div>
  </div>${rodape(total, total)}</div>`;
  pags.push(p3);
  return pags;
}

function telaCheia() {
  const pags = paginasPDF();
  const larg = Math.min(794, window.innerWidth - 32); const s = larg / 794;
  abrirDialogo(`<div class="dc">${pags.map((p) => `<div style="width:${larg}px;height:${1122 * s}px;flex:0 0 auto;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.3)"><div style="transform:scale(${s});transform-origin:0 0">${p}</div></div>`).join('')}</div>
    <div class="df" style="background:#fff"><h1 id="dlgTit" class="sr">Prévia do PDF</h1><button class="btn cont" data-fechar>Fechar</button><button class="btn" data-acao="pdf">Baixar PDF</button></div>`, 'cheia');
}

function nomeArquivo() {
  return 'diagnostico_' + (diag.ficha.nome || 'restaurante').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase() + '.pdf';
}

async function baixarPDF() {
  const alvo = $('#pdfRender');
  alvo.innerHTML = `<div class="pdfdoc" style="width:794px;background:#fff">${paginasPDF().join('')}</div>`;
  const btns = $$('[data-acao="pdf"]'); btns.forEach((b) => { b.disabled = true; b.textContent = 'Gerando PDF…'; });
  try {
    if (!window.html2pdf) throw new Error('biblioteca de PDF não carregou');
    const y = window.scrollY; window.scrollTo(0, 0);
    await new Promise((ok, falha) => window.html2pdf().set({
      margin: 0, filename: nomeArquivo(), image: { type: 'jpeg', quality: 0.95 },
      html2canvas: { scale: 2, useCORS: true, scrollX: 0, scrollY: 0 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['legacy'] }
    }).from(alvo.firstElementChild).save().then(ok, falha)).finally(() => window.scrollTo(0, y));
    diag.pdfBaixado = new Date().toISOString(); alterado();
  } catch (e) { toast('Erro ao gerar o PDF: ' + e.message, 6000); }
  finally { alvo.innerHTML = ''; btns.forEach((b) => { b.disabled = false; b.textContent = 'Baixar PDF'; }); }
}

// ---------------- IA online (Supabase Edge Function "gerar-minuta") ----------------
function msgIA(html, erro = false) { const el = $('#iaMsg'); if (el) el.innerHTML = html ? `<div class="ia-msg ${erro ? 'erro' : ''}" role="status">${html}</div>` : ''; }

async function gerarMinuta() {
  const alvo = lacunasPlano().slice(0, 3);
  if (!alvo.length) return msgIA('Marque pelo menos um projeto com lacunas.', true);
  if (!st.supa || !st.sessao) return msgIA('A IA precisa do banco conectado (entre com seu e-mail).', true);
  const btn = $('[data-acao="ia"]'); if (btn) { btn.disabled = true; btn.textContent = 'Escrevendo…'; }
  msgIA('Escrevendo a minuta… leva uns segundos.');
  // Não enviamos nome do restaurante nem de pessoas.
  const praticas = alvo.map((p) => ({
    id: p.id, nome: p.nome, area: DIM[p.dimensao].simples, nota: p.nota, impacto: p.impacto, critica: p.critica,
    situacaoAtual: PRAT[p.id].rubricas[String(p.nota)], proximoNivel: PRAT[p.id].rubricas[String(Math.min(3, p.nota + 1))],
    observado: String(p.observacao || '').slice(0, 600), acaoReferencia: PRAT[p.id].acaoSugerida,
    projeto: projetoDa(p.id)
  }));
  // Perfil e respostas abertas vão sem nome, endereço, pessoas e sem o "por que abriu aqui".
  const { porque: _semPorque, ...perfilIA } = diag.perfil || {};
  const abertasIA = diag.abertas || {};
  try {
    // Manda o token de quem está logado: sem ele, a função recebe só a chave pública e não reconhece a equipe.
    const { data: sess } = await st.supa.auth.getSession();
    const token = sess?.session?.access_token;
    if (!token) throw new Error('faça login de novo no painel');
    const { data, error } = await st.supa.functions.invoke('bright-handler', { body: { praticas, prazos: PRAZOS, custos: CUSTOS, perfil: perfilIA, abertas: abertasIA }, headers: { Authorization: `Bearer ${token}` } });
    if (error) {
      let det = ''; try { det = (await error.context?.json?.())?.erro || ''; } catch { /* sem corpo */ }
      throw new Error(det || error.message);
    }
    const novas = (data?.acoes || []).filter((a) => a && a.oque).map((a) => acaoVazia({ oque: String(a.oque), porque: String(a.porque || ''), onde: String(a.onde || ''), quem: String(a.quem || ''), prazo: PRAZOS.includes(a.prazo) ? a.prazo : PRAZOS[0], como: String(a.como || ''), quanto: CUSTOS.includes(a.quanto) ? a.quanto : CUSTOS[0], medir: String(a.medir || ''), pratica: a.pratica || '', ia: true, autor: 'ia', fontes: Array.isArray(a.fontes) ? a.fontes.slice(0, 8) : [] }));
    if (!novas.length) throw new Error('a IA não devolveu ações');
    diag.plano.acoes = [...diag.plano.acoes.filter((a) => !a.ia), ...novas];
    alterado(); render(); msgIA(`Pronto: ${novas.length} ações escritas. Revise e ajuste cada uma: ao editar, sua bolinha aparece na ação.`);
  } catch (e) {
    msgIA(`Não consegui usar a IA agora (${esc(e.message)}). <button class="link" data-acao="referencia">Usar as ações de referência do método</button>`, true);
    if (btn) { btn.disabled = false; btn.textContent = 'Gerar minuta'; }
  }
}

function acoesReferencia() {
  const novas = lacunasPlano().slice(0, 3).map((p) => acaoVazia({ oque: PRAT[p.id].acaoSugerida, porque: `Melhorar "${p.nome}" (hoje com nota ${p.nota} de 3).`, pratica: p.id, autor: 'metodo' }));
  diag.plano.acoes = [...diag.plano.acoes, ...novas]; alterado(); render();
}

// ---------------- Tooltip ----------------
function mostrarTip(el) {
  const t = $('#tip'); t.innerHTML = el.dataset.tip; t.hidden = false;
  const r = el.getBoundingClientRect(); const w = t.offsetWidth, h = t.offsetHeight;
  let x = r.left + r.width / 2 - w / 2; x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
  let y = r.bottom + 8; if (y + h > window.innerHeight - 8) y = r.top - h - 8;
  t.style.left = x + 'px'; t.style.top = Math.max(8, y) + 'px'; if (mostrarTip.alvo !== el) mostrarTip.t = Date.now(); mostrarTip.alvo = el;
}
function esconderTip() { const t = $('#tip'); if (t) t.hidden = true; mostrarTip.alvo = null; }

// ---------------- Eventos ----------------
function fecharMenus(exceto) {
  [['#menuPerfil', '[data-acao="perfil"]'], ['#menuMob', '[data-acao="menu"]']].forEach(([m, b]) => {
    if (m === exceto) return; const el = $(m); if (el) el.hidden = true; const bt = $(b); if (bt) bt.setAttribute('aria-expanded', 'false');
  });
}

function ligarEventos() {
  document.addEventListener('click', async (e) => {
    const alvo = e.target;
    // tooltip por toque
    const tipEl = alvo.closest('[data-tip]');
    if (tipEl && e.pointerType === 'touch') { if (mostrarTip.alvo === tipEl && Date.now() - (mostrarTip.t || 0) > 600) esconderTip(); else mostrarTip(tipEl); e.preventDefault(); return; }
    if (tipEl && tipEl.classList.contains('i')) { mostrarTip(tipEl); return; }
    if (!tipEl) esconderTip();
    if (!alvo.closest('#menuPerfil, #menuMob nav, [data-acao="perfil"], [data-acao="menu"]')) fecharMenus();
    if (alvo.closest('[data-fecha]')) fecharMenus();
    if (alvo.closest('[data-fechar]')) { $('#dlg')?.close(); return; }
    const t = alvo.closest('[data-acao], [data-ir], [data-filtro], [data-filtro-auto], [data-iv], [data-imp], [data-tab], [data-revisar], [data-remover], [data-inicio], [data-pf]');
    if (!t) return;
    const a = t.dataset.acao;
    if (t.dataset.ir) return ir(t.dataset.ir);
    if (t.dataset.filtro) { st.filtro = t.dataset.filtro; return render(); }
    if (t.dataset.filtroAuto) { st.filtroAuto = t.dataset.filtroAuto; return render(); }
    if (t.dataset.iv !== undefined) return ir(`r/${encodeURIComponent(diag.id)}/visita/${t.dataset.iv}`);
    if (t.dataset.pf) {
      const alvoD = t.dataset.onde === 'ficha' ? diag.ficha : (diag.perfil = diag.perfil || {});
      const k = t.dataset.pf; const v = t.dataset.v;
      if (t.dataset.multi) {
        let l = Array.isArray(alvoD[k]) ? alvoD[k].slice() : [];
        const exclusivo = v === 'Nenhum';
        l = l.includes(v) ? l.filter((x) => x !== v) : exclusivo ? [v] : [...l.filter((x) => x !== 'Nenhum'), v];
        alvoD[k] = l;
      } else alvoD[k] = alvoD[k] === v ? '' : v;
      alterado();
      t.closest('.chips').querySelectorAll('[data-pf]').forEach((b) => { const on = t.dataset.multi ? alvoD[k].includes(b.dataset.v) : alvoD[k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      const pr = $('.prog-v'); if (pr && t.dataset.onde !== 'ficha') { const novo = document.createElement('div'); novo.innerHTML = progVisita(location.hash.split('/').pop()); pr.replaceWith(novo.firstElementChild); }
      return;
    }
    if (t.dataset.tab) return ir(`r/${encodeURIComponent(diag.id)}/relatorio/${t.dataset.tab}`);
    if (t.dataset.imp) {
      resp(t.dataset.imp).impacto = Number(t.dataset.v); alterado();
      const y = window.scrollY; render(); window.scrollTo(0, y);
      $(`[data-imp="${t.dataset.imp}"][data-v="${t.dataset.v}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (t.dataset.revisar !== undefined) { const x = diag.plano.acoes[Number(t.dataset.revisar)]; x.revisada = !x.revisada; alterado(); return render(); }
    if (t.dataset.remover !== undefined) { diag.plano.acoes.splice(Number(t.dataset.remover), 1); alterado(); return render(); }
    if (t.dataset.inicio !== undefined) {
      const ta = $('#txtRecado'); const ini = INICIOS()[Number(t.dataset.inicio)];
      ta.value = (ta.value && !/\s$/.test(ta.value) ? ta.value + ' ' : ta.value) + ini; ta.value = ta.value.slice(0, 600);
      ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); return;
    }
    if (a === 'novo') {
      fecharMenus();
      const d = S.novoDiagnostico(); d.ficha.equipe = st.nome; d.ficha.anonimizar = true; d.plano = { projetos: null, acoes: [] };
      S.salvarLocal(d); return ir(`r/${encodeURIComponent(d.id)}/ficha`);
    }
    if (a === 'perfil') { const m = $('#menuPerfil'); fecharMenus('#menuPerfil'); m.hidden = !m.hidden; t.setAttribute('aria-expanded', String(!m.hidden)); return; }
    if (a === 'menu') { const m = $('#menuMob'); fecharMenus('#menuMob'); m.hidden = !m.hidden; t.setAttribute('aria-expanded', String(!m.hidden)); t.textContent = m.hidden ? '☰' : '✕'; t.setAttribute('aria-label', m.hidden ? 'Abrir menu' : 'Fechar menu'); return; }
    if (a === 'sair') { await st.supa?.auth.signOut(); st.sessao = null; location.hash = '#/restaurantes'; return render(); }
    if (a === 'recolher') { localStorage.setItem(CHAVE_RECOLHIDO, localStorage.getItem(CHAVE_RECOLHIDO) === '1' ? '0' : '1'); return render(); }
    if (a === 'copiarLink') {
      diag.linkEnviado = diag.linkEnviado || new Date().toISOString(); alterado();
      try { await navigator.clipboard.writeText(linkAuto()); toast('Link copiado'); } catch { prompt('Copie o link:', linkAuto()); }
      return render();
    }
    if (a === 'enviouLink') { diag.linkEnviado = diag.linkEnviado || new Date().toISOString(); alterado(); setTimeout(render, 300); return; }
    if (a === 'tirarFoto') { diag.ficha.foto = ''; alterado(); return render(); }
    if (a === 'verAuto') return verAuto(t.dataset.i);
    if (a === 'ligarAuto') return ligarAuto(t.dataset.i);
    if (a === 'csv') return exportarCSV();
    if (a === 'copiarGeral') { try { await navigator.clipboard.writeText(linkGeral()); toast('Link copiado'); } catch { prompt('Copie o link:', linkGeral()); } return; }
    if (a === 'json') { localStorage.setItem('prodlab_ultima_copia', new Date().toISOString()); setTimeout(render, 300); } if (a === 'json') return baixar('prodlab_copia_' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(locais(), null, 2), 'application/json');
    if (a === 'addAcao') { const n = acaoVazia(); marcarPessoa(n); diag.plano.acoes.push(n); alterado(); render(); $$('.acao-c textarea[data-k="oque"]').pop()?.focus(); return; }
    if (a === 'ia') return gerarMinuta();
    if (a === 'referencia') return acoesReferencia();
    if (a === 'pdf') return baixarPDF();
    if (a === 'telaCheia') return telaCheia();
  });

  document.addEventListener('pointerdown', (e) => { st.toque = e.pointerType === 'touch'; }, true);
  document.addEventListener('mouseover', (e) => { if (st.toque) return; const el = e.target.closest?.('[data-tip]'); if (el && mostrarTip.alvo !== el) mostrarTip(el); });
  document.addEventListener('mouseout', (e) => { if (st.toque) return; const el = e.target.closest?.('[data-tip]'); if (el && !el.contains(e.relatedTarget)) esconderTip(); });
  document.addEventListener('focusin', (e) => { if (e.target.matches?.('[data-tip]')) mostrarTip(e.target); });
  document.addEventListener('focusout', (e) => { if (e.target.matches?.('[data-tip]')) esconderTip(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { esconderTip(); fecharMenus(); } });
  window.addEventListener('scroll', () => { if (mostrarTip.alvo) esconderTip(); }, { passive: true });

  document.addEventListener('input', onEdicao);
  document.addEventListener('change', onEdicao);

  document.addEventListener('submit', async (e) => {
    if (e.target.id === 'fLogin') {
      e.preventDefault();
      const btn = e.target.querySelector('button'); btn.disabled = true; $('#loginErro').textContent = '';
      const { data, error } = await st.supa.auth.signInWithPassword({ email: $('#loginEmail').value.trim(), password: $('#loginSenha').value });
      btn.disabled = false;
      if (error) { $('#loginErro').textContent = /invalid/i.test(error.message) ? 'E-mail ou senha incorretos.' : 'Não foi possível entrar: ' + error.message; return; }
      entrou(data.session); return;
    }
    if (e.target.id === 'fLigar' && e.submitter?.value === 'ok') {
      const l = st.autos.find((x) => String(x.id) === e.target.dataset.linha); const idSel = $('#selLigar').value;
      const d = diag && diag.id === idSel ? diag : locais().find((x) => x.id === idSel);
      if (l && d) {
        if (d.autoavaliacao && d.autoavaliacao.origemId !== l.id && !confirm('Este restaurante já tem uma autoavaliação. Trocar por esta?')) return;
        d.autoavaliacao = S.deLinhaRemota(l).autoavaliacao; alterado(d); toast('Autoavaliação ligada a ' + (d.ficha.nome || 'restaurante')); setTimeout(render, 50);
      }
    }
  });

  window.addEventListener('hashchange', render);
  window.addEventListener('online', () => enviarPendentes());
  window.addEventListener('offline', () => { st.erroSync = true; st.semRede = true; atualizarBanner(); });
  let larguraAnt = window.innerWidth;
  window.addEventListener('resize', () => { if (Math.abs(window.innerWidth - larguraAnt) > 40) { larguraAnt = window.innerWidth; if (lerRota().sub === 'revisar') desenharMiniaturas(); } });
}

let tMapa, tNome;
function onEdicao(e) {
  const el = e.target;
  if (el.matches('[data-busca]')) { st.busca = el.value; if (e.type === 'input') { const pos = el.selectionStart; render(); const n = $('[data-busca]'); n.focus(); n.setSelectionRange(pos, pos); } return; }
  if (el.matches('[data-nome-usuario]')) {
    if (e.type !== 'change') return;
    st.nome = el.value.trim(); localStorage.setItem('prodlab_nome_' + (st.sessao?.user?.email || ''), st.nome); return render();
  }
  if (el.matches('[data-importar]') && e.type === 'change' && el.files?.[0]) return importar(el.files[0]);
  if (!diag) return;
  if (el.dataset.pft) { diag.perfil = diag.perfil || {}; diag.perfil[el.dataset.pft] = el.type === 'number' ? (el.value === '' ? '' : Number(el.value)) : el.value; alterado(); return; }
  if (el.dataset.ab) { diag.abertas = diag.abertas || {}; diag.abertas[el.dataset.ab] = el.value; alterado(); return; }
  if (el.dataset.f) {
    if (e.type === 'change' && el.dataset.f !== 'dataVisita') return;
    diag.ficha[el.dataset.f] = el.value; alterado();
    if (el.dataset.f === 'nome') {
      clearTimeout(tNome);
      tNome = setTimeout(() => {
        desenharQR(); const nome = diag.ficha.nome || 'Sem nome';
        $$('.lado .nome, .etapas-mob .l1 b').forEach((n) => (n.textContent = nome));
        const mg = $('.migalha'); if (mg) mg.innerHTML = `<a href="#/restaurantes">Restaurantes</a> › ${esc(nome)}`;
        if (!diag.ficha.foto) $$('.foto').forEach((f) => (f.innerHTML = fotoHTML(diag)));
        const z = $('.btn.zap'); if (z) z.href = linkZap();
      }, 400);
    }
    if (el.dataset.f === 'equipe') { const z = $('.btn.zap'); if (z) z.href = linkZap(); }
    if (el.dataset.f === 'endereco') { clearTimeout(tMapa); tMapa = setTimeout(() => { $('#slotMapa').innerHTML = mapaHTML(diag.ficha.endereco); const b = $('.lado .bairro'); if (b) b.textContent = enderecoCurto(diag.ficha.endereco); }, 900); }
    return;
  }
  if (el.dataset.fb && e.type === 'change') { diag.ficha[el.dataset.fb] = el.checked; alterado(); return; }
  if (el.matches('[data-foto]') && e.type === 'change' && el.files?.[0]) {
    reduzirFoto(el.files[0]).then((url) => { diag.ficha.foto = url; alterado(); render(); }).catch(() => toast('Não consegui ler esta imagem.'));
    return;
  }
  if (el.dataset.nota && e.type === 'change') {
    const x = resp(el.dataset.nota); x.nota = el.value === 'N/A' ? 'N/A' : Number(el.value);
    alterado(); recalcular();
    const i = CFG.praticas.findIndex((p) => p.id === el.dataset.nota);
    const pts = $('#pontosPrat'); if (pts) pts.innerHTML = pontosVisita(i);
    return;
  }
  if (el.dataset.ev && e.type === 'change') { resp(el.dataset.ev).evidencias = $$(`[data-ev="${el.dataset.ev}"]:checked`).map((c) => c.value); alterado(); return; }
  if (el.dataset.obs !== undefined && el.dataset.obs && e.type === 'input') { resp(el.dataset.obs).observacao = el.value; alterado(); return; }
  if (el.dataset.proj && e.type === 'change') { diag.plano.projetos = $$('[data-proj]:checked').map((c) => c.dataset.proj); alterado(); return; }
  if (el.dataset.acaoI !== undefined && (e.type === 'input' || el.tagName === 'SELECT')) {
    const x = diag.plano.acoes[Number(el.dataset.acaoI)]; if (!x) return;
    x[el.dataset.k] = el.value;
    marcarPessoa(x);
    const lin = $(`[data-autoria="${el.dataset.acaoI}"]`); if (lin) lin.innerHTML = htmlAutoria(x);
    alterado(); return;
  }
  if (el.matches('[data-recado]') && e.type === 'input') {
    diag.recado = el.value.slice(0, 600); alterado();
    $('#contRecado').textContent = `${diag.recado.length} de 600`; $('#previaRecado').innerHTML = previaRecado(); return;
  }
}

// ---------------- Início ----------------
function nomeDe(sessao) {
  const email = sessao?.user?.email || '';
  const salvo = localStorage.getItem('prodlab_nome_' + email);
  if (salvo) return salvo;
  const meta = sessao?.user?.user_metadata?.nome || sessao?.user?.user_metadata?.name;
  if (meta) return meta;
  return email.split('@')[0].split(/[._-]+/).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join(' ');
}

function entrou(sessao) {
  st.sessao = sessao; st.nome = nomeDe(sessao);
  render(); sincronizar(true);
}

async function iniciar() {
  st.supa = S.criarClienteSupabase();
  ligarEventos();
  if (st.supa) {
    const { data } = await st.supa.auth.getSession();
    if (data?.session) entrou(data.session); else render();
    st.supa.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_OUT') { st.sessao = null; render(); } else if (s) st.sessao = s; });
    setInterval(() => { if (st.sessao) sincronizar(); }, 60000);
  } else {
    st.nome = localStorage.getItem('prodlab_nome_') || '';
    render();
  }
}

iniciar();
