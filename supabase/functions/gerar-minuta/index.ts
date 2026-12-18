// Supabase Edge Function: gerar-minuta
// Escreve a minuta do plano de ação (IA Gemini) a partir das maiores lacunas do diagnóstico.
//
// - Só responde para quem está logado E está na tabela `equipe` (função eh_equipe, ver seguranca_v2.sql).
// - A chave do Gemini fica só aqui, como segredo do Supabase (GEMINI_API_KEY). Nunca vai para o site.
// - O painel não envia nome do restaurante nem de pessoas.
//
// Segredos (Supabase → Edge Functions → Secrets):
//   GEMINI_API_KEY  (obrigatório)
//   GEMINI_MODEL    (opcional, padrão gemini-3.5-flash)

import { createClient } from 'jsr:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

type Pratica = {
  id: string; nome: string; area: string; nota: number; impacto: number | null; critica: boolean;
  situacaoAtual: string; proximoNivel: string; observado: string; acaoReferencia: string;
  projeto?: { id: string; nome: string; foco: string };
};

const corta = (v: unknown, n: number) => String(v ?? '').slice(0, n);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ erro: 'use POST' }, 405);

  // 1) Quem está pedindo é da equipe?
  //    Confere o usuário direto no Supabase (a partir do token do login) e depois
  //    procura o e-mail na tabela equipe com a chave de servidor (nunca sai daqui).
  const auth = req.headers.get('Authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return json({ erro: 'faça login no painel' }, 401);

  const url = Deno.env.get('SUPABASE_URL')!;
  const chaveServidor = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!chaveServidor) return json({ erro: 'chave de servidor indisponível na função' }, 500);
  const admin = createClient(url, chaveServidor, { auth: { persistSession: false, autoRefreshToken: false } });

  const { data: quem, error: errUser } = await admin.auth.getUser(token);
  const email = (quem?.user?.email ?? '').trim().toLowerCase();
  if (errUser || !email) return json({ erro: 'login expirado: saia e entre de novo no painel' }, 401);

  const { data: membros, error: errEquipe } = await admin.from('equipe').select('email');
  if (errEquipe) return json({ erro: 'não foi possível conferir o acesso: ' + errEquipe.message }, 500);
  const ehEquipe = (membros ?? []).some((m: { email: string }) => String(m.email ?? '').trim().toLowerCase() === email);
  if (!ehEquipe) return json({ erro: `o e-mail ${email} não está na tabela equipe` }, 403);

  // 2) Entrada
  const chave = Deno.env.get('GEMINI_API_KEY');
  if (!chave) return json({ erro: 'GEMINI_API_KEY não configurada no Supabase' }, 500);
  const modelo = Deno.env.get('GEMINI_MODEL') || 'gemini-3.5-flash';

  let corpo: { praticas?: Pratica[]; prazos?: string[]; custos?: string[]; perfil?: Record<string, unknown>; abertas?: Record<string, unknown> };
  try { corpo = await req.json(); } catch { return json({ erro: 'corpo inválido' }, 400); }
  const praticas = (corpo.praticas ?? []).slice(0, 3);
  const prazos = (corpo.prazos ?? ['Curto prazo', 'Médio prazo', 'Posterior']).slice(0, 5).map((p) => corta(p, 30));
  const custos = (corpo.custos ?? ['Sem custo', 'Custo baixo', 'Custo médio', 'Custo alto']).slice(0, 5).map((p) => corta(p, 30));
  if (!praticas.length) return json({ erro: 'nenhuma prática enviada' }, 400);

  // Contexto do restaurante (sem nome, endereço ou pessoas) e lista de fontes que a IA pode citar.
  const ROT_PERFIL: Record<string, string> = { tipo: 'tipo de negócio', idade: 'funciona há', funcionarios: 'funcionários', lugares: 'lugares no salão', publico: 'público principal', ferramentas: 'ferramentas que usa', numeros: 'números que acompanha', apoio: 'apoio de fora', maiorCusto: 'maior custo fora pessoal e insumos' };
  const ROT_FECHAR: Record<string, string> = { desafio: 'maior desafio hoje', funcionaBem: 'o que funciona bem', maisTrabalho: 'o que dá mais trabalho' };
  const valor = (v: unknown) => Array.isArray(v) ? v.map((x) => corta(x, 40)).slice(0, 8).join(', ') : corta(v, 80);
  const perfil = Object.entries(ROT_PERFIL).map(([k, r]) => [k, r, valor(corpo.perfil?.[k])]).filter(([, , v]) => v);
  const fechar = Object.entries(ROT_FECHAR).map(([k, r]) => [k, r, corta(corpo.abertas?.[k], 400).trim()]).filter(([, , v]) => v);
  const fontesOk = new Set<string>();
  praticas.forEach((p) => {
    const id = corta(p.id, 8); fontesOk.add('pratica:' + id); fontesOk.add('metodo:' + id);
    if (String(p.observado ?? '').trim()) fontesOk.add('anotacao:' + id);
    if (p.projeto?.id) fontesOk.add('projeto:' + corta(p.projeto.id, 6));
  });
  perfil.forEach(([k]) => fontesOk.add('perfil:' + k));
  fechar.forEach(([k]) => fontesOk.add('fechar:' + k));

  const lista = praticas.map((p) => `- [${corta(p.id, 8)}] ${corta(p.nome, 120)} (área: ${corta(p.area, 60)})
  nota atual ${Number(p.nota)} de 3${p.critica ? ' (prática crítica)' : ''}; peso para o restaurante: ${p.impacto ?? 'não informado'} de 3
  como está hoje: ${corta(p.situacaoAtual, 300)}
  próximo nível: ${corta(p.proximoNivel, 300)}
  o que a equipe observou: ${corta(p.observado, 600) || 'sem anotação'}
  ação de referência do método: ${corta(p.acaoReferencia, 300)}${p.projeto?.id ? `
  projeto do método: ${corta(p.projeto.id, 6)} · ${corta(p.projeto.nome, 80)} (${corta(p.projeto.foco, 160)})` : ''}`).join('\n');
  const blocoPerfil = perfil.length ? perfil.map(([k, r, v]) => `- [perfil:${k}] ${r}: ${v}`).join('\n') : '- sem perfil preenchido';
  const blocoFechar = fechar.length ? fechar.map(([k, r, v]) => `- [fechar:${k}] ${r}: ${v}`).join('\n') : '- sem respostas';

  const prompt = `Você ajuda estudantes de Engenharia da Universidade de Brasília a escrever o plano de ação de um pequeno restaurante, depois de uma visita de diagnóstico.

Lacunas escolhidas pela equipe:
${lista}

Perfil do restaurante (informado na visita):
${blocoPerfil}

O que o restaurante respondeu no fim da visita:
${blocoFechar}

Escreva de 1 a 2 ações para cada lacuna (no máximo 6 no total), no formato 5W2H. Regras:
- Português do Brasil, linguagem simples, para o dono do restaurante ler. Sem siglas e sem termos técnicos.
- "oque": a ação, começando com um verbo, em uma frase curta (até 20 palavras).
- "porque": o problema que a ação resolve, ligado ao que a equipe observou (uma frase).
- "onde": a parte do restaurante (por exemplo: cozinha, estoque, salão, caixa, delivery).
- "quem": a função responsável no restaurante (por exemplo: dono, gerente, cozinheiro responsável). Nunca invente nomes de pessoas.
- "prazo": exatamente um destes: ${prazos.join(' | ')}.
- "como": de 2 a 4 passos curtos, separados por ponto e vírgula.
- "quanto": exatamente um destes: ${custos.join(' | ')}. Solução mínima e barata primeiro: checklist, caderno ou planilha simples, quadro na parede, combinado com a equipe, treinamento rápido. Nada de comprar sistema.
- "medir": um jeito simples de saber se deu certo (ex.: "lista usada 4 semanas seguidas").
- "pratica": o código entre colchetes da lacuna.
- Use o que a equipe observou. Não invente números nem fatos.
- Aproveite primeiro o que o restaurante já tem (ferramentas, números que acompanha, apoio de fora) antes de sugerir algo novo.
- Respeite o porte do restaurante (número de funcionários): nada de soluções grandes para negócios pequenos.
- Se o maior desafio informado tiver relação com a lacuna, a ação deve ajudar nele.
- "fontes": lista com as fontes que você realmente usou nessa ação, escolhidas SÓ entre estas: ${[...fontesOk].join(', ')}. Use pratica:CÓDIGO para a nota e as rubricas, metodo:CÓDIGO para a ação de referência, anotacao:CÓDIGO para o que a equipe observou, projeto:CÓDIGO para o projeto do método, perfil:CAMPO e fechar:CAMPO para o contexto do restaurante.

Responda só com JSON no formato {"acoes":[{"pratica":"A3.2","oque":"...","porque":"...","onde":"...","quem":"...","prazo":"Curto prazo","como":"...","quanto":"Sem custo","medir":"...","fontes":["pratica:A3.2","anotacao:A3.2"]}]}`;

  // 3) Gemini
  let resp: Response;
  try {
    resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 12000 }
      })
    });
  } catch (e) {
    return json({ erro: 'sem conexão com o Gemini: ' + String(e) }, 502);
  }
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) return json({ erro: 'Gemini: ' + (dados?.error?.message ?? resp.status) }, 502);

  const texto: string = (dados?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('');
  let saida: { acoes?: unknown[] };
  try { saida = JSON.parse(texto.replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { return json({ erro: 'a IA respondeu num formato inesperado, tente de novo' }, 502); }

  const acoes = (Array.isArray(saida?.acoes) ? saida.acoes : []).slice(0, 6).map((a) => {
    const x = a as Record<string, unknown>;
    return {
      pratica: corta(x.pratica, 8),
      oque: corta(x.oque, 300),
      porque: corta(x.porque, 300),
      onde: corta(x.onde, 100),
      quem: corta(x.quem, 100),
      prazo: prazos.includes(String(x.prazo)) ? String(x.prazo) : prazos[0],
      como: corta(x.como, 500),
      quanto: custos.includes(String(x.quanto)) ? String(x.quanto) : custos[0],
      medir: corta(x.medir, 200),
      fontes: (Array.isArray(x.fontes) ? x.fontes : []).map((f) => corta(f, 30)).filter((f) => fontesOk.has(f)).filter((f, i, l) => l.indexOf(f) === i).slice(0, 8)
    };
  }).filter((a) => a.oque);

  return json({ acoes, modelo });
});
