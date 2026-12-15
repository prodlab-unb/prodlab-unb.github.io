/**
 * Motor determinístico do diagnóstico MM-Rest / IDM-Rest / MMI-Rest / ROAD-Rest V1.0
 *
 * Reproduz as regras da planilha "IDM_Rest_Diagnostico_Visita_Tecnica.xlsx":
 *  - Nota 0–3 ou N/A (N/A não entra em médias nem na cobertura)
 *  - Prioridade = (3 − Nota) × Impacto × Fator crítico (1,25 para práticas críticas)
 *    → só é calculada quando Nota e Impacto foram preenchidos
 *  - Classificação: ≤2,5 Baixa | ≤5 Média | ≤7,5 Alta | >7,5 Muito alta
 *  - Alerta crítico: prática crítica com nota ≤ 1
 *  - Maturidade da dimensão = média das práticas avaliadas
 *  - Maturidade global = média das dimensões avaliadas
 *  - Interpretação: <0,75 Muito incipiente | <1,5 Predominantemente informal | <2,25 Em estruturação | ≥2,25 Gerenciada
 *  - Portfólio: Prioritário (dimensão <1,5 ou crítica com nota ≤1) | Relevante (<2,25) | Aperfeiçoamento (≥2,25)
 *
 * Não tem dependências: funciona no navegador e no Node (testes em tests/engine.test.mjs).
 */

export const FATOR_CRITICO = 1.25;
export const COBERTURA_RECOMENDADA = 0.8;

const INTERPRETACAO_PADRAO = [
  { ate: 0.75, rotulo: 'Muito incipiente' },
  { ate: 1.5, rotulo: 'Predominantemente informal' },
  { ate: 2.25, rotulo: 'Em estruturação' },
  { ate: Infinity, rotulo: 'Gerenciada' }
];

const arred = (n, casas = 2) => (n === null || n === undefined ? null : Number(Number(n).toFixed(casas)));
const media = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

/** Converte o valor digitado em 0–3, 'N/A' ou null (não preenchido). */
export function normalizarNota(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  if (typeof valor === 'string' && valor.trim().toUpperCase() === 'N/A') return 'N/A';
  const n = Number(valor);
  if (!Number.isFinite(n)) return null;
  return Math.min(3, Math.max(0, Math.round(n)));
}

export function normalizarImpacto(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  const n = Number(valor);
  if (!Number.isFinite(n) || n < 1) return null;
  return Math.min(3, Math.round(n));
}

/** Aceita ['OBS','ENT'], 'OBS + ENT', 'OBS,ENT' ou undefined. */
export function normalizarEvidencias(valor) {
  if (!valor) return [];
  const lista = Array.isArray(valor) ? valor : String(valor).split(/[+,;/\s]+/);
  const validas = ['OBS', 'ENT', 'DOC', 'SIS'];
  return [...new Set(lista.map((v) => String(v).trim().toUpperCase()).filter((v) => validas.includes(v)))];
}

export function calcularPrioridade(nota, impacto, critica) {
  if (typeof nota !== 'number' || impacto === null) return null;
  return Math.max(0, (3 - nota) * impacto * (critica ? FATOR_CRITICO : 1));
}

export function classificarPrioridade(score) {
  if (score === null || score === undefined) return null;
  if (score <= 2.5) return 'Baixa';
  if (score <= 5) return 'Média';
  if (score <= 7.5) return 'Alta';
  return 'Muito alta';
}

export function interpretarMaturidade(valor, faixas = INTERPRETACAO_PADRAO) {
  if (valor === null || valor === undefined) return 'Não avaliado';
  return (faixas.find((f) => valor < f.ate) || faixas[faixas.length - 1]).rotulo;
}

function extrairConfig(config) {
  const c = config && (config.MMI_REST_CONFIG || config.default || config);
  if (!c || !Array.isArray(c.praticas) || c.praticas.length === 0) {
    throw new Error('Configuração MMI-Rest inválida: lista de práticas ausente.');
  }
  return c;
}

/**
 * @param {object} config  MMI_REST_CONFIG (src/config/mmiRestData.js)
 * @param {object} respostas  { 'A1.1': { nota, impacto, evidencias, observacao, acao, horizonte, status }, ... }
 */
export function avaliarRestaurante(config, respostas = {}) {
  const cfg = extrairConfig(config);
  const faixas = (cfg.interpretacao || INTERPRETACAO_PADRAO).map((f) => ({ ...f, ate: f.ate ?? Infinity }));
  const resp = respostas || {};

  // 1. Práticas
  const praticas = cfg.praticas.map((p) => {
    const r = resp[p.id] || {};
    const nota = normalizarNota(r.nota);
    const impacto = normalizarImpacto(r.impacto);
    const evidencias = normalizarEvidencias(r.evidencias ?? r.tipoEvidencia ?? r.evidencia);
    const critica = Boolean(p.critica);
    const prioridade = calcularPrioridade(nota, impacto, critica);
    return {
      id: p.id,
      dimensao: p.dimensao,
      nome: p.nome,
      projeto: p.projeto,
      critica,
      fatorCritico: critica ? FATOR_CRITICO : 1,
      nota,
      avaliada: typeof nota === 'number',
      impacto,
      evidencias,
      observacao: r.observacao || '',
      acao: r.acao || p.acaoSugerida || '',
      horizonte: r.horizonte || '',
      status: r.status || 'Não iniciada',
      prioridade: arred(prioridade),
      classificacao: classificarPrioridade(prioridade),
      alertaCritico: critica && typeof nota === 'number' && nota <= 1,
      ehLacuna: typeof nota === 'number' && nota < 3,
      semEvidencia: typeof nota === 'number' && evidencias.length === 0
    };
  });

  const avaliadas = praticas.filter((p) => p.avaliada);

  // 2. Dimensões
  const dimensoes = cfg.dimensoes.map((d) => {
    const notas = avaliadas.filter((p) => p.dimensao === d.id).map((p) => p.nota);
    const m = media(notas);
    return {
      codigo: d.id,
      nome: d.nome,
      projeto: d.projeto,
      media: arred(m),
      avaliadas: notas.length,
      total: praticas.filter((p) => p.dimensao === d.id).length,
      interpretacao: interpretarMaturidade(m, faixas)
    };
  });

  const mediasDim = dimensoes.filter((d) => d.media !== null).map((d) => d.media);
  const globalBruta = media(mediasDim);
  const maturidadeGlobal = arred(globalBruta);

  const coberturaFracao = praticas.length ? avaliadas.length / praticas.length : 0;
  const cobertura = Math.round(coberturaFracao * 100);
  let statusCobertura = 'Satisfatória';
  if (coberturaFracao < 0.5) statusCobertura = 'Insuficiente';
  else if (coberturaFracao < COBERTURA_RECOMENDADA) statusCobertura = 'Com ressalvas';

  // 3. Lacunas priorizadas
  const lacunas = praticas
    .filter((p) => p.prioridade !== null && p.prioridade > 0)
    .sort((a, b) => b.prioridade - a.prioridade || (b.critica - a.critica) || a.id.localeCompare(b.id));

  const alertasCriticos = praticas.filter((p) => p.alertaCritico);

  // 4. Portfólio PR01–PR08
  const projetosCfg = cfg.projetos || cfg.dimensoes.map((d) => ({ id: d.projeto, dimensao: d.id, nome: d.nome, foco: '' }));
  const portfolio = projetosCfg.map((pr) => {
    const dim = dimensoes.find((d) => d.codigo === pr.dimensao);
    const doProjeto = praticas.filter((p) => p.dimensao === pr.dimensao);
    const comPrioridade = doProjeto.filter((p) => p.prioridade !== null);
    const temCriticaBaixa = doProjeto.some((p) => p.alertaCritico);
    let situacao = 'Não avaliado';
    if (dim && dim.media !== null) {
      if (dim.media < 1.5 || temCriticaBaixa) situacao = 'Prioritário';
      else if (dim.media < 2.25) situacao = 'Relevante';
      else situacao = 'Aperfeiçoamento';
    }
    const acumulada = comPrioridade.reduce((s, p) => s + p.prioridade, 0);
    return {
      projeto: pr.id,
      nome: pr.nome,
      dimensao: pr.dimensao,
      foco: pr.foco,
      maturidade: dim ? dim.media : null,
      avaliadas: dim ? dim.avaliadas : 0,
      lacunas: doProjeto.filter((p) => p.ehLacuna).length,
      prioridadeAcumulada: arred(acumulada),
      prioridadeMedia: comPrioridade.length ? arred(acumulada / comPrioridade.length) : null,
      situacao
    };
  });

  // 5. Onda sugerida (orientativa, a partir das regras do ROAD-Rest)
  const ondaSugerida = sugerirOnda(praticas, dimensoes, cfg);

  // 6. Avisos de qualidade do diagnóstico
  const avisos = [];
  if (avaliadas.length === 0) avisos.push('Nenhuma prática avaliada ainda.');
  else if (coberturaFracao < COBERTURA_RECOMENDADA) {
    avisos.push(`Cobertura de ${cobertura}% — recomenda-se ≥80% (20 de 24 práticas) para conclusões gerais.`);
  }
  const semEvid = praticas.filter((p) => p.semEvidencia);
  if (semEvid.length) avisos.push(`${semEvid.length} prática(s) com nota sem evidência registrada: ${semEvid.map((p) => p.id).join(', ')}.`);
  const semImpacto = praticas.filter((p) => p.ehLacuna && p.impacto === null);
  if (semImpacto.length) avisos.push(`${semImpacto.length} lacuna(s) sem impacto atribuído (não entram na priorização): ${semImpacto.map((p) => p.id).join(', ')}.`);
  const notaAltaSoEntrevista = praticas.filter((p) => p.avaliada && p.nota >= 2 && p.evidencias.length === 1 && p.evidencias[0] === 'ENT');
  if (notaAltaSoEntrevista.length) {
    avisos.push(`Nota ≥2 sustentada só por entrevista em: ${notaAltaSoEntrevista.map((p) => p.id).join(', ')}. Se possível, confirme com OBS, DOC ou SIS.`);
  }

  // Campos de compatibilidade com a versão anterior do painel
  const top5Lacunas = lacunas.slice(0, 5).map((l) => ({
    ...l,
    notaObtida: l.nota,
    scorePrioridade: l.prioridade,
    classificacaoPrioridade: l.classificacao
  }));

  return {
    maturidadeGlobal,
    interpretacaoGlobal: interpretarMaturidade(globalBruta, faixas),
    cobertura,
    statusCobertura,
    praticasAvaliadas: avaliadas.length,
    totalPraticas: praticas.length,
    totalAlertasCriticos: alertasCriticos.length,
    alertasCriticos,
    lacunasAltaPrioridade: lacunas.filter((l) => l.classificacao === 'Alta' || l.classificacao === 'Muito alta').length,
    perfilDimensoes: dimensoes,
    dimensoes,
    praticas,
    lacunas,
    top5Lacunas,
    portfolio,
    ondaSugerida,
    avisos
  };
}

function sugerirOnda(praticas, dimensoes, cfg) {
  const avaliadas = praticas.filter((p) => p.avaliada);
  const ondas = cfg.ondas || [];
  const pegar = (id, motivo) => {
    const o = ondas.find((x) => x.id === id) || { id, nome: `Onda ${id}` };
    return { id, nome: o.nome, objetivo: o.objetivo || '', motivo };
  };
  if (avaliadas.length === 0) return null;

  const baixas = avaliadas.filter((p) => p.nota <= 1).length;
  const dimMedia = (cod) => (dimensoes.find((d) => d.codigo === cod) || {}).media;
  const fundamentos = ['A1', 'A2', 'A3', 'A7'];
  const operacao = ['A4', 'A5', 'A6'];

  const criticasFund = praticas.filter((p) => fundamentos.includes(p.dimensao) && p.alertaCritico);
  if (baixas / avaliadas.length >= 0.5 || criticasFund.length) {
    const motivos = [];
    if (baixas / avaliadas.length >= 0.5) motivos.push(`${baixas} de ${avaliadas.length} práticas com nota 0–1`);
    if (criticasFund.length) motivos.push(`práticas críticas de fundamento com nota ≤1 (${criticasFund.map((p) => p.id).join(', ')})`);
    return pegar(1, `Predominam lacunas de fundamento: ${motivos.join('; ')}.`);
  }
  const criticasOp = praticas.filter((p) => operacao.includes(p.dimensao) && p.alertaCritico);
  const opBaixa = operacao.filter((d) => dimMedia(d) !== null && dimMedia(d) < 2);
  if (criticasOp.length || opBaixa.length) {
    return pegar(2, `Operação ainda pouco padronizada (${[...criticasOp.map((p) => p.id), ...opBaixa].join(', ')}).`);
  }
  const a8 = dimMedia('A8');
  const abaixoDe225 = dimensoes.filter((d) => d.media !== null && d.media < 2.25 && d.codigo !== 'A8').map((d) => d.codigo);
  if (abaixoDe225.length) {
    return pegar(3, `Fundamentos e operação estruturados; falta integrar processos (${abaixoDe225.join(', ')} abaixo de 2,25).`);
  }
  return pegar(4, a8 !== null && a8 < 2.25
    ? 'Processos estruturados e integrados; o próximo passo é medir e melhorar (A8 abaixo de 2,25).'
    : 'Restaurante maduro: manter indicadores e ciclo de melhoria.');
}
