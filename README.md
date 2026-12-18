# PRODLab · Diagnóstico de gestão de restaurantes

Sistema do **PRODLab, Laboratório de Produção da FCTE/UnB**, para diagnosticar a gestão de pequenos restaurantes e entregar um plano de ação ao empreendedor, sem custo para ele.

| | Endereço |
|---|---|
| Site | https://prodlab-unb.github.io/ |
| Painel da equipe (login) | https://prodlab-unb.github.io/intern/painel.html |
| Questionário do dono | https://prodlab-unb.github.io/responder/ |

## Como funciona

1. **Questionário.** O dono responde 24 perguntas em linguagem simples, pelo celular. Ele recebe o link pelo WhatsApp ao marcar a visita ou lê o QR code no dia.
2. **Visita.** A equipe avalia as mesmas 24 práticas com as rubricas originais do método, marcando como confirmou cada nota (observação, entrevista, documento ou sistema). A resposta do dono aparece ao lado, só como referência.
3. **Resultados.** O painel calcula a maturidade de cada área, as lacunas e as prioridades.
4. **Relatório.** A equipe monta o plano de ação (com apoio de IA, sempre revisado), escreve um recado e baixa o PDF de 3 páginas para entregar ao restaurante.

## Método

O sistema aplica o instrumento **MM-Rest / IDM-Rest / MMI-Rest / ROAD-Rest V1.0**: 24 práticas de gestão em 8 áreas (A1 a A8), derivadas do modelo de referência IDEF0 de gestão de restaurantes.

| Item | Regra |
|---|---|
| Escala | 0 não identificado · 1 informal · 2 estruturado · 3 gerenciado · N/A não avaliado |
| Maturidade | média das práticas de cada área; a global é a média das 8 áreas. N/A não entra na conta |
| Interpretação | abaixo de 0,75 Muito incipiente · até 1,5 Predominantemente informal · até 2,25 Em estruturação · acima Gerenciada |
| Prioridade | (3 − nota) × impacto (1 a 3) × 1,25 nas 12 práticas críticas |
| Classes | até 2,5 Baixa · até 5 Média · até 7,5 Alta · acima Muito alta |
| Cobertura | recomenda-se pelo menos 80% (20 de 24 práticas) para conclusões gerais |
| Plano | projetos PR01 a PR08, organizados em 4 ondas: Organizar, Padronizar, Integrar, Medir e melhorar |

As perguntas do questionário do dono são uma adaptação, uma para uma, das rubricas originais. A correspondência está em `src/config/autoavaliacaoSimples.js`.

O motor de cálculo é conferido contra a planilha original do método: `npm test` faz 756 verificações.

## Inteligência artificial

A IA (Gemini) **não dá notas**. Ela só escreve uma minuta de ações no formato 5W2H (o quê, por quê, onde, quem, quando, como, quanto custa e como saber se deu certo) para as 3 maiores lacunas; cada ação chega marcada "IA · revisar" e a equipe revisa antes de ir para o PDF. O nome do restaurante e de pessoas não é enviado.

A chamada passa por uma Edge Function do Supabase (`supabase/functions/gerar-minuta`), que só atende quem está logado e cadastrado na equipe. A chave do Gemini fica guardada como segredo no Supabase e nunca vai para o site nem para o GitHub.

## Dados e privacidade

- O questionário público só consegue **enviar** respostas; não lê nada.
- Ler e editar exige login de alguém cadastrado na tabela `equipe`. Novos cadastros pelo site estão desligados.
- O painel salva tudo na hora no navegador e envia sozinho para o banco. Sem internet, ele avisa e envia quando a conexão voltar.
- A planilha exportada troca o nome dos restaurantes por códigos (R01, R02…).
- O dono autoriza o uso dos dados para fins acadêmicos antes de enviar o questionário, e a equipe registra a autorização na ficha da visita.

## Estrutura

```text
index.html                       página inicial do PRODLab
site/animacao.html               animação da borboleta (abertura do site)
responder/index.html             questionário do dono
intern/painel.html, painel.css   painel da equipe
src/config/mmiRestData.js        24 práticas, rubricas, projetos e ondas (fonte única do método)
src/config/autoavaliacaoSimples.js  perguntas do dono em linguagem simples
src/services/roadRestEngine.js   motor de cálculo
src/services/storage.js          navegador e Supabase
src/ui/painel.js                 telas do painel
supabase/                        banco (SQL) e função da IA
tests/                           conferência do motor contra a planilha
public/index.html                redireciona para responder/ (mantém QR codes antigos funcionando)
```

## Rodar no computador

```bash
npm install
npm run dev
npm test
```

O `npm run dev` abre o painel em `http://localhost:5173/intern/painel.html`. Para usar o banco localmente, copie `public/configExample.js` para `config.js` na raiz e preencha a URL e a chave anon do Supabase (esse arquivo não vai para o GitHub).

## Testes

A cada envio para a branch `main`, o GitHub roda os testes antes de publicar. Se algum falhar, o site não é atualizado.

| Teste | O que confere | Comando |
|---|---|---|
| Motor de cálculo | 756 verificações contra a planilha original do método | `npm test` |
| Função da IA | Quem não é da equipe é barrado, fontes inventadas são descartadas, dados privados não vão para a IA | `npm test` |
| Painel, ponta a ponta | Um robô usa o painel como uma pessoa (login, ficha, visita, resultados, plano, PDF e celular) e verifica a acessibilidade de cada tela. Supabase e Gemini são simulados | `npm run test:e2e` |

Para rodar o teste do painel no computador: `pip install playwright` e `python -m playwright install chromium`. Os prints ficam em `tests/saida/`.

## Publicar

O site é publicado no GitHub Pages a cada envio para a `main` (`.github/workflows/publicar.yml`). Configuração feita uma vez:

1. **Supabase, SQL Editor:** rodar `supabase/migracao_v1.sql` e depois `supabase/seguranca_v2.sql`, com os e-mails da equipe.
2. **Supabase, Authentication:** criar o usuário de cada pessoa da equipe e desligar novos cadastros.
3. **GitHub, Settings → Secrets and variables → Actions:** criar `SUPABASE_URL` e `SUPABASE_ANON_KEY`.
4. **GitHub, Settings → Pages:** escolher *GitHub Actions* como origem.
5. **IA:** em *Supabase → Edge Functions → Secrets*, criar `GEMINI_API_KEY` (e, se quiser trocar o modelo, `GEMINI_MODEL`). Depois publicar a função `gerar-minuta` com o código de `supabase/functions/gerar-minuta/index.ts`.

## Próximos passos

- Perfis de estudante e coordenador, com página de perfil.
- Recuperação de senha no login.
- Botão para excluir restaurantes, só para a coordenação.
- Área do cliente, para o restaurante ver o relatório online.
- E-mail de contato do laboratório.

## Limites

É um instrumento acadêmico e gerencial. Não substitui vigilância sanitária, auditoria ou fiscalização. Marcar N/A é melhor do que inventar uma nota.

## Equipe

Yasmin Sousa Abdon · orientação do Prof. Mario de Oliveira Andrade

PRODLab · Laboratório de Produção · FCTE/UnB
