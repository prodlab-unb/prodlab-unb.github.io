/**
 * Armazenamento dos diagnósticos.
 *  - Local (sempre): localStorage do navegador, vários restaurantes.
 *  - Supabase (opcional): tabela `diagnosticos` (ver supabase/migracao_v1.sql).
 *
 * Funciona sem internet/Supabase: tudo fica salvo no navegador e pode ser exportado em JSON.
 */

const CHAVE_LISTA = 'prodlab_diagnosticos_v1';
const CHAVE_ATIVO = 'prodlab_diagnostico_ativo_v1';
export const VERSAO_DADOS = '1.0';

export function novoId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function novoDiagnostico(parcial = {}) {
  const agora = new Date().toISOString();
  return {
    id: novoId(),
    remoteId: null,
    versao: VERSAO_DADOS,
    origem: 'visita',
    criadoEm: agora,
    atualizadoEm: agora,
    ficha: {
      nome: '', regiao: '', endereco: '', dataVisita: agora.slice(0, 10), equipe: '',
      entrevistados: '', funcao: '', tipo: [], tipoOutro: '', funcionarios: '', lugares: '',
      canais: [], canalOutro: '', descricao: '', consentimento: false, anonimizar: true
    },
    respostas: {},
    autoavaliacao: null,
    sintese: {
      pontosFortes: [{}, {}, {}],
      problemas: {},
      melhorias: [{}, {}, {}],
      conclusao: ''
    },
    devolutivaIA: '',
    ...parcial
  };
}

// ---------- Local ----------
function ler(chave, padrao) {
  try { const v = localStorage.getItem(chave); return v ? JSON.parse(v) : padrao; } catch { return padrao; }
}
function gravar(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); return true; } catch (e) { console.warn('localStorage indisponível', e); return false; }
}

export function listarLocais() {
  const lista = ler(CHAVE_LISTA, []);
  return Array.isArray(lista) ? lista.sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || '')) : [];
}

export function salvarLocal(diag) {
  diag.atualizadoEm = new Date().toISOString();
  const lista = ler(CHAVE_LISTA, []).filter((d) => d.id !== diag.id);
  lista.push(diag);
  gravar(CHAVE_LISTA, lista);
  gravar(CHAVE_ATIVO, diag.id);
}

/** Grava sem mexer na data de atualização (usado ao trazer cópias do banco). */
export function gravarLocalBruto(diag) {
  const lista = ler(CHAVE_LISTA, []).filter((d) => d.id !== diag.id);
  lista.push(diag);
  return gravar(CHAVE_LISTA, lista);
}

export function excluirLocal(id) {
  gravar(CHAVE_LISTA, ler(CHAVE_LISTA, []).filter((d) => d.id !== id));
}

export function idAtivo() { return ler(CHAVE_ATIVO, null); }
export function definirAtivo(id) { gravar(CHAVE_ATIVO, id); }

// ---------- Arquivo JSON ----------
export function exportarJSON(diag) {
  const nome = (diag.ficha?.nome || 'diagnostico').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase();
  const blob = new Blob([JSON.stringify(diag, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `diagnostico_${nome || 'restaurante'}_${(diag.ficha?.dataVisita || '').replaceAll('-', '')}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function importarJSON(texto) {
  const obj = JSON.parse(texto);
  if (!obj || typeof obj !== 'object' || !obj.respostas) throw new Error('Arquivo não parece ser um diagnóstico do ProdLab.');
  const base = novoDiagnostico();
  return {
    ...base, ...obj,
    id: obj.id || base.id,
    ficha: { ...base.ficha, ...(obj.ficha || {}) },
    sintese: { ...base.sintese, ...(obj.sintese || {}) }
  };
}

// ---------- Supabase (opcional) ----------
export function criarClienteSupabase() {
  const cfg = window.APP_CONFIG || {};
  const url = (cfg.SUPABASE_URL || window.SUPABASE_CONFIG?.URL || '').split('/rest/v1')[0].replace(/\/+$/, '');
  const chave = cfg.SUPABASE_ANON_KEY || window.SUPABASE_CONFIG?.ANON_KEY || '';
  if (!window.supabase || !url || !chave || url.includes('SEU_PROJETO') || url.includes('xyzcompany') || chave.includes('sua_chave')) return null;
  return window.supabase.createClient(url, chave);
}

/** Converte o diagnóstico para a linha da tabela. `respostas` mantém o formato antigo (compatível). */
function paraLinha(diag) {
  return {
    nome_restaurante: diag.ficha?.nome || 'Sem nome',
    regiao: diag.ficha?.regiao || '',
    respostas: diag.respostas,
    origem: diag.origem || 'visita',
    dados: diag
  };
}

export async function salvarRemoto(cliente, diag) {
  if (!cliente) throw new Error('Supabase não configurado.');
  const linha = paraLinha(diag);
  const tentar = async (payload) => {
    if (diag.remoteId) return cliente.from('diagnosticos').update(payload).eq('id', diag.remoteId).select();
    return cliente.from('diagnosticos').insert([payload]).select();
  };
  let { data, error } = await tentar(linha);
  // Tabela antiga, sem as colunas novas: salva só o básico e avisa
  if (error && /column|coluna|schema cache/i.test(error.message || '')) {
    ({ data, error } = await tentar({ nome_restaurante: linha.nome_restaurante, regiao: linha.regiao, respostas: linha.respostas }));
    if (!error) console.warn('Tabela sem as colunas `dados`/`origem`. Rode supabase/migracao_v1.sql para salvar o diagnóstico completo.');
  }
  if (error) throw error;
  if (data && data[0]?.id !== undefined) diag.remoteId = data[0].id;
  return diag;
}

export async function listarRemotos(cliente, limite = 100) {
  const { data, error } = await cliente.from('diagnosticos').select('*').order('created_at', { ascending: false }).limit(limite);
  if (error) throw error;
  return data || [];
}

/** Identificador do diagnóstico que gerou o link da autoavaliação (campo `_ref`). */
export function refDaLinha(linha) {
  let resp = linha.respostas;
  if (typeof resp === 'string') { try { resp = JSON.parse(resp); } catch { return null; } }
  return resp?._ref?.texto || null;
}

/** Converte uma linha do Supabase (versão nova ou antiga/autoavaliação) num diagnóstico editável. */
export function deLinhaRemota(linha) {
  if (linha.dados && linha.dados.respostas) {
    const d = importarJSON(JSON.stringify(linha.dados));
    d.remoteId = linha.id;
    return d;
  }
  // Registro antigo ou autoavaliação do formulário público: vira referência, não nota
  let resp = linha.respostas;
  if (typeof resp === 'string') { try { resp = JSON.parse(resp); } catch { resp = {}; } }
  const auto = {};
  Object.entries(resp || {}).forEach(([id, v]) => {
    const nota = v && typeof v === 'object' ? v.nota : v;
    if (!id.startsWith('_') && nota !== undefined && nota !== null && nota !== '') auto[id] = nota;
  });
  const d = novoDiagnostico();
  d.ficha.nome = linha.nome_restaurante || '';
  d.ficha.regiao = linha.regiao || '';
  if (resp?._respondente?.texto) d.ficha.entrevistados = resp._respondente.texto;
  d.autoavaliacao = { origemId: linha.id, data: linha.created_at, notas: auto };
  return d;
}
