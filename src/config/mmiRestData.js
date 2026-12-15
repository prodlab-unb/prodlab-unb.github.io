/**
 * MM-Rest / IDM-Rest / MMI-Rest V1.0
 * Base de dados oficial extraída das planilhas e rubricas do ProdLab/UnB.
 */

export const MMI_REST_CONFIG = {
  versoes: { mmRest: 'V1.0', idmRest: 'V1.0', mmiRest: 'V1.0' },
  tiposEvidencia: ['OBS', 'ENT', 'DOC', 'SIS'],
  dimensoes: [
    { id: 'A1', nome: 'Dirigir e planejar o restaurante', projeto: 'PR01' },
    { id: 'A2', nome: 'Desenvolver cardápio e proposta de valor', projeto: 'PR02' },
    { id: 'A3', nome: 'Gerenciar suprimentos e estoques', projeto: 'PR03' },
    { id: 'A4', nome: 'Planejar e executar a produção', projeto: 'PR04' },
    { id: 'A5', nome: 'Comercializar e receber pedidos', projeto: 'PR05' },
    { id: 'A6', nome: 'Atender e servir clientes', projeto: 'PR06' },
    { id: 'A7', nome: 'Gerenciar recursos e infraestrutura', projeto: 'PR07' },
    { id: 'A8', nome: 'Controlar desempenho e promover melhorias', projeto: 'PR08' }
  ],
  escala: {
    0: 'Não identificado',
    1: 'Informal',
    2: 'Estruturado',
    3: 'Gerenciado',
    'N/A': 'Não avaliado / não se aplica'
  },
  // Faixas usadas na planilha IDM-Rest (Dashboard e Sintese_Relatorio)
  interpretacao: [
    { ate: 0.75, rotulo: 'Muito incipiente' },
    { ate: 1.5, rotulo: 'Predominantemente informal' },
    { ate: 2.25, rotulo: 'Em estruturação' },
    { ate: Infinity, rotulo: 'Gerenciada' }
  ],
  horizontes: [
    { id: 'Curto prazo', descricao: 'Até ~3 meses: checklist, ficha, treinamento, reorganização, procedimento.' },
    { id: 'Médio prazo', descricao: '3–6 meses: revisão de cardápio, sistema de estoque, programa de treinamento, manutenção preventiva.' },
    { id: 'Posterior', descricao: 'Depende da estabilização de outros processos: integração de sistemas, dashboards, mudanças físicas.' }
  ],
  statusAcao: ['Não iniciada', 'Planejada', 'Em andamento', 'Concluída'],
  // Portfólio PR01–PR08 (aba Portfolio da planilha / ROAD-Rest)
  projetos: [
    { id: 'PR01', dimensao: 'A1', nome: 'Direção e organização da gestão', foco: 'Organizar conceito, metas, papéis e coordenação.' },
    { id: 'PR02', dimensao: 'A2', nome: 'Cardápio, fichas técnicas e custos', foco: 'Padronizar produtos e melhorar decisões sobre custos e mix.' },
    { id: 'PR03', dimensao: 'A3', nome: 'Compras, estoque e perdas', foco: 'Estruturar fornecedores, recebimento, estoque e perdas.' },
    { id: 'PR04', dimensao: 'A4', nome: 'Produção, qualidade e higiene', foco: 'Planejar e padronizar produção, qualidade e segurança.' },
    { id: 'PR05', dimensao: 'A5', nome: 'Vendas, reservas e pedidos', foco: 'Organizar canais, capacidade, comandas e transmissão dos pedidos.' },
    { id: 'PR06', dimensao: 'A6', nome: 'Atendimento e experiência do cliente', foco: 'Padronizar serviço e tratamento de solicitações e problemas.' },
    { id: 'PR07', dimensao: 'A7', nome: 'Pessoas, infraestrutura e recursos', foco: 'Desenvolver pessoas e assegurar recursos físicos e tecnológicos.' },
    { id: 'PR08', dimensao: 'A8', nome: 'Indicadores e melhoria contínua', foco: 'Medir desempenho, analisar problemas e sustentar melhorias.' }
  ],
  // Ondas do ROAD-Rest V1.0
  ondas: [
    { id: 1, nome: 'Onda 1 — Organizar os fundamentos', objetivo: 'Criar fundamentos mínimos de gestão e controle.', projetos: ['PR01', 'PR02', 'PR03', 'PR07'],
      gate: 'Responsabilidades claras, itens prioritários do cardápio padronizados, estoque com controle básico, recebimento organizado, recursos críticos identificados e registros básicos existentes (práticas fundamentais em nível 2).' },
    { id: 2, nome: 'Onda 2 — Padronizar a operação', objetivo: 'Transformar práticas informais em rotinas repetíveis.', projetos: ['PR02', 'PR03', 'PR04', 'PR05', 'PR06', 'PR07'],
      gate: 'Padrão de produção, higiene mínima, pedido rastreável, rotina de atendimento, tratamento de reclamações e práticas essenciais documentadas.' },
    { id: 3, nome: 'Onda 3 — Integrar os processos', objetivo: 'Conectar cardápio, estoque, produção, pedidos e atendimento.', projetos: ['PR02', 'PR03', 'PR04', 'PR05', 'PR06', 'PR07'],
      gate: 'Compras consideram estoque e produção; produção considera demanda; pedidos chegam corretamente à cozinha; ocorrências retornam à gestão; vendas influenciam o cardápio.' },
    { id: 4, nome: 'Onda 4 — Medir e melhorar', objetivo: 'Utilizar dados, problemas e resultados para aprender.', projetos: ['PR08'],
      gate: 'Poucos indicadores acompanhados, problemas registrados, causas analisadas, ações acompanhadas e padrões atualizados.' }
  ],
  // Indicadores sugeridos no ROAD-Rest, por dimensão (A1 e A8 completados para o formulário)
  indicadoresSugeridos: {
    A1: ['metas atingidas no mês', 'reuniões de coordenação realizadas'],
    A2: ['itens mais vendidos', 'itens menos vendidos', 'margem por item', 'custo dos alimentos (CMV)'],
    A3: ['valor das perdas/semana', 'rupturas de estoque', 'produtos vencidos'],
    A4: ['desperdício', 'retrabalho', 'tempo de preparo'],
    A5: ['faturamento', 'ticket médio', 'número de clientes', 'erros de pedido'],
    A6: ['tempo de espera', 'reclamações', 'satisfação'],
    A7: ['custo dos alimentos', 'receita', 'margem', 'horas de treinamento'],
    A8: ['ações concluídas no prazo', 'problemas registrados e tratados']
  },
  regraDidatica: 'Diagnosticar 24 práticas → selecionar 5 lacunas → escolher 3 melhorias → posicioná-las no roadmap. Antes de sugerir ERP, BI ou automação, priorizar checklist, ficha técnica, quadro visual, planilha, treinamento, rotina ou reorganização de processo.',
  dependencias: [
    { nome: 'Cardápio → Compras/Estoque', origem: 'PR02', destino: 'PR03', texto: 'Fichas técnicas ajudam a determinar ingredientes, quantidades e padrões de compra.' },
    { nome: 'Estoque → Produção', origem: 'PR03', destino: 'PR04', texto: 'Planejamento da produção depende de disponibilidade confiável de insumos.' },
    { nome: 'Pedidos → Produção → Atendimento', origem: 'PR05', destino: 'PR04 / PR06', texto: 'A informação do pedido precisa chegar corretamente à cozinha e retornar ao serviço.' },
    { nome: 'Processos → Indicadores', origem: 'PR01–PR07', destino: 'PR08', texto: 'Indicadores úteis dependem de registros gerados por processos minimamente organizados.' }
  ],
  praticas: [
    {
        "id": "A1.1",
        "dimensao": "A1",
        "nome": "Identidade e posicionamento",
        "pergunta": "O restaurante possui público, conceito e proposta de valor claramente identificáveis?",
        "oQueProcurar": "conceito; público-alvo; cardápio; comunicação visual; redes sociais",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR01",
        "acaoSugerida": "Definir ou explicitar público, conceito, diferenciais e proposta de valor.",
        "rubricas": {
            "0": "Não é possível identificar público-alvo, proposta ou posicionamento.",
            "1": "Proprietário/equipe explicam informalmente o conceito e o público pretendido.",
            "2": "Conceito, público e proposta estão relativamente definidos e coerentes com cardápio, ambiente e comunicação.",
            "3": "Posicionamento é claramente definido e orienta cardápio, preços, atendimento e decisões.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A1.2",
        "dimensao": "A1",
        "nome": "Objetivos e planejamento",
        "pergunta": "Existem objetivos, metas ou planejamento para a operação e os resultados?",
        "oQueProcurar": "metas; orçamento; planos; previsão de movimento; reuniões",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR01",
        "acaoSugerida": "Definir poucas metas de vendas, custos, qualidade e operação e acompanhá-las periodicamente.",
        "rubricas": {
            "0": "Não foram identificados objetivos ou planejamento.",
            "1": "Objetivos existem apenas de maneira informal.",
            "2": "Existem algumas metas ou planos definidos para vendas, custos, equipe, operação ou crescimento.",
            "3": "Objetivos e metas são acompanhados periodicamente e utilizados para orientar decisões.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A1.3",
        "dimensao": "A1",
        "nome": "Coordenação e responsabilidades",
        "pergunta": "Está claro quem decide e quem responde pelas principais atividades?",
        "oQueProcurar": "responsáveis por cozinha, compras, estoque, atendimento, caixa e gestão",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR01",
        "acaoSugerida": "Criar quadro simples de responsabilidades e rotina de coordenação.",
        "rubricas": {
            "0": "Responsabilidades são confusas ou indefinidas.",
            "1": "As pessoas sabem informalmente o que fazer, com grande dependência do proprietário/gerente.",
            "2": "Funções e responsabilidades principais são claramente reconhecidas.",
            "3": "Responsabilidades, autoridades e rotinas de coordenação são claras e acompanhadas.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A2.1",
        "dimensao": "A2",
        "nome": "Coerência do cardápio",
        "pergunta": "O cardápio é coerente com o conceito, o público e a capacidade operacional?",
        "oQueProcurar": "cardápio; mix; itens mais vendidos; capacidade; disponibilidade de insumos",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR02",
        "acaoSugerida": "Revisar o mix do cardápio considerando público, operação, vendas e capacidade.",
        "rubricas": {
            "0": "O cardápio parece desconectado do conceito ou da capacidade operacional.",
            "1": "Há coerência geral, mas decisões são principalmente intuitivas.",
            "2": "Público, conceito, insumos e capacidade são considerados na composição do cardápio.",
            "3": "O cardápio é analisado e ajustado segundo vendas, clientes, capacidade, custos e posicionamento.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A2.2",
        "dimensao": "A2",
        "nome": "Padronização dos produtos",
        "pergunta": "Os principais pratos e bebidas possuem receitas, porções ou fichas técnicas padronizadas?",
        "oQueProcurar": "fichas técnicas; receitas; porções; fotos; padrão de apresentação",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR02",
        "acaoSugerida": "Criar ou revisar fichas técnicas, porcionamento e padrões de apresentação.",
        "rubricas": {
            "0": "Não há padrão identificável de receita ou porção.",
            "1": "Padrões são transmitidos principalmente verbalmente ou pela experiência.",
            "2": "Existem fichas, receitas, porções ou padrões documentados para os itens mais importantes.",
            "3": "Fichas técnicas são atualizadas e usadas em produção, treinamento, compras e custos.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A2.3",
        "dimensao": "A2",
        "nome": "Custos, preços e desempenho",
        "pergunta": "Custos, preços, margem e vendas são considerados nas decisões sobre o cardápio?",
        "oQueProcurar": "custo da preparação; CMV; preços; margem; vendas por item",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR02",
        "acaoSugerida": "Calcular custos dos itens prioritários e analisar margem e popularidade.",
        "rubricas": {
            "0": "Não há cálculo de custo ou análise dos itens.",
            "1": "Preços são definidos principalmente por experiência, concorrência ou percepção.",
            "2": "Há cálculo de custo e algum acompanhamento de vendas ou margem.",
            "3": "Custos, vendas, margem e popularidade são analisados e usados para decisões do cardápio.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A3.1",
        "dimensao": "A3",
        "nome": "Compras e fornecedores",
        "pergunta": "As compras são planejadas e os fornecedores avaliados segundo critérios definidos?",
        "oQueProcurar": "lista de fornecedores; pedidos; cotações; frequência de compra; critérios",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR03",
        "acaoSugerida": "Organizar fornecedores e criar rotina simples de planejamento de compras.",
        "rubricas": {
            "0": "Compras são essencialmente emergenciais e sem critérios para fornecedores.",
            "1": "A compra utiliza experiência, fornecedores habituais e percepção de necessidade.",
            "2": "Quantidades, preços, qualidade e prazos são considerados de forma estruturada.",
            "3": "Compras são planejadas com base em consumo/estoque e fornecedores avaliados por desempenho.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A3.2",
        "dimensao": "A3",
        "nome": "Recebimento e armazenamento",
        "pergunta": "Os produtos são conferidos no recebimento e armazenados adequadamente?",
        "oQueProcurar": "quantidade; qualidade; validade; temperatura; embalagens; segregação",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR03",
        "acaoSugerida": "Implantar checklist de recebimento e regras visuais de armazenamento.",
        "rubricas": {
            "0": "Não há rotina clara de conferência ou armazenamento.",
            "1": "A conferência ocorre informalmente e depende de quem recebe.",
            "2": "Quantidade, qualidade, validade e condições são conferidas e há regras de armazenamento.",
            "3": "Conferência é registrada e armazenamento controla sistematicamente identificação, validade e condições.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A3.3",
        "dimensao": "A3",
        "nome": "Estoque, validade e perdas",
        "pergunta": "Existe controle de estoque, validade, consumo e perdas?",
        "oQueProcurar": "inventário; planilha/sistema; etiquetas; validade; registro de perdas",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR03",
        "acaoSugerida": "Implantar inventário periódico, controle de validade e registro diário de perdas.",
        "rubricas": {
            "0": "Não existe controle confiável de estoque, validade ou perdas.",
            "1": "Controle é visual ou baseado na memória.",
            "2": "Existem planilhas, fichas ou sistemas e contagens periódicas.",
            "3": "Estoques são monitorados e perdas, validades e divergências analisadas para corrigir problemas.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A4.1",
        "dimensao": "A4",
        "nome": "Planejamento e mise en place",
        "pergunta": "A produção e a mise en place são planejadas conforme a demanda esperada?",
        "oQueProcurar": "reservas; histórico; lista de produção; mise en place; previsão de movimento",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR04",
        "acaoSugerida": "Criar plano diário de produção e mise en place baseado em demanda esperada.",
        "rubricas": {
            "0": "Produção ocorre predominantemente de maneira improvisada.",
            "1": "A equipe se organiza pela experiência e expectativa informal de movimento.",
            "2": "Histórico, reservas, dia da semana ou previsão orientam quantidades e mise en place.",
            "3": "Planejamento é sistemático e ajustado por demanda, estoques, capacidade e desperdícios.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A4.2",
        "dimensao": "A4",
        "nome": "Padronização da produção",
        "pergunta": "A produção segue padrões de receita, porção, técnica, tempo e apresentação?",
        "oQueProcurar": "receita; porcionamento; tempo; montagem; apresentação; conferência",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR04",
        "acaoSugerida": "Padronizar produção, porções e montagem e verificar desvios.",
        "rubricas": {
            "0": "O resultado depende fortemente de quem prepara.",
            "1": "Existe padrão conhecido informalmente pela equipe.",
            "2": "Existem referências claras de receita, porcionamento, preparo e apresentação.",
            "3": "Padrões são utilizados, verificados e corrigidos quando ocorrem desvios.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A4.3",
        "dimensao": "A4",
        "nome": "Higiene e segurança dos alimentos",
        "pergunta": "Existem práticas consistentes de higiene e segurança dos alimentos?",
        "oQueProcurar": "higiene; temperaturas; separação; limpeza; identificação; organização",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR04",
        "acaoSugerida": "Implantar checklists e controles simples de higiene, temperatura e organização.",
        "rubricas": {
            "0": "Foram observadas ausências relevantes de controle ou organização.",
            "1": "Cuidados existem, porém dependem principalmente dos hábitos individuais.",
            "2": "Existem procedimentos e práticas reconhecíveis de higiene, temperatura, separação e limpeza.",
            "3": "Controles são sistemáticos e desvios geram ação corretiva.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A5.1",
        "dimensao": "A5",
        "nome": "Comunicação e canais de venda",
        "pergunta": "Os canais de venda e comunicação possuem informações coerentes e atualizadas?",
        "oQueProcurar": "cardápio físico/digital; preços; horários; redes sociais; delivery",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR05",
        "acaoSugerida": "Padronizar e manter atualizadas as informações dos principais canais.",
        "rubricas": {
            "0": "Informações são inconsistentes ou canais não são gerenciados.",
            "1": "Canais são utilizados, mas atualizados principalmente de maneira informal.",
            "2": "Cardápios, horários, preços e informações básicas são mantidos de forma consistente.",
            "3": "O desempenho dos canais é acompanhado e utilizado para ajustar marketing, oferta e operação.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A5.2",
        "dimensao": "A5",
        "nome": "Reservas, filas e capacidade",
        "pergunta": "Reservas, filas e capacidade de atendimento são adequadamente controladas?",
        "oQueProcurar": "agenda; sistema; fila; ocupação; tempo de espera; reservas",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR05",
        "acaoSugerida": "Criar controle simples de reservas, fila e ocupação.",
        "rubricas": {
            "0": "Não existe controle identificável de reservas, filas ou capacidade.",
            "1": "O controle depende da experiência do atendente ou gerente.",
            "2": "Reservas e filas possuem registros e regras relativamente claras.",
            "3": "Dados de reservas, ocupação e espera são usados para planejar atendimento, equipe e produção.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A5.3",
        "dimensao": "A5",
        "nome": "Registro e transmissão dos pedidos",
        "pergunta": "Os pedidos chegam à produção de forma clara, completa e sem ambiguidades?",
        "oQueProcurar": "comanda; PDV; tela/impressão na cozinha; alterações; restrições",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR05",
        "acaoSugerida": "Revisar fluxo de comandas e registro de alterações e restrições.",
        "rubricas": {
            "0": "Há forte dependência de comunicação verbal ou improvisada.",
            "1": "Há comandas/registros básicos, mas erros e dúvidas podem ocorrer com frequência.",
            "2": "Existe processo padronizado de registro e envio do pedido.",
            "3": "Pedido, alterações, restrições e status são claramente registrados e acompanhados até entrega.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A6.1",
        "dimensao": "A6",
        "nome": "Recepção e serviço",
        "pergunta": "Existe um padrão perceptível de recepção, atendimento e serviço?",
        "oQueProcurar": "sequência de serviço; recepção; orientação; treinamento; salão",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR06",
        "acaoSugerida": "Definir roteiro básico de atendimento e orientar a equipe.",
        "rubricas": {
            "0": "Atendimento é desorganizado e não há padrão reconhecível.",
            "1": "Atendimento depende principalmente do estilo de cada funcionário.",
            "2": "Existe sequência relativamente consistente de recepção, orientação e serviço.",
            "3": "Padrões são treinados e acompanhados e a experiência do cliente é considerada na gestão.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A6.2",
        "dimensao": "A6",
        "nome": "Solicitações, restrições e reclamações",
        "pergunta": "Problemas, restrições alimentares e necessidades especiais são adequadamente tratados?",
        "oQueProcurar": "registro de reclamações; comunicação cozinha-salão; solução; responsável",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR06",
        "acaoSugerida": "Definir fluxo para solicitações/reclamações e registrar ocorrências relevantes.",
        "rubricas": {
            "0": "Não existe processo identificável para tratar solicitações/reclamações.",
            "1": "Problemas são resolvidos caso a caso pelo funcionário ou gerente.",
            "2": "Há orientações e responsabilidades claras para registrar e resolver situações.",
            "3": "Ocorrências são registradas, analisadas e utilizadas para evitar repetição.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A6.3",
        "dimensao": "A6",
        "nome": "Encerramento da experiência",
        "pergunta": "Pagamento, despedida, retirada ou entrega são realizados de forma organizada?",
        "oQueProcurar": "conta; pagamento; tempo; retirada; entrega; feedback",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR06",
        "acaoSugerida": "Padronizar encerramento, pagamento e solicitação de feedback.",
        "rubricas": {
            "0": "Processo apresenta falhas frequentes ou ausência de padrão.",
            "1": "Processo funciona principalmente pela experiência dos colaboradores.",
            "2": "Pagamentos e encerramento possuem rotina clara e registros adequados.",
            "3": "Tempo, erros, satisfação ou ocorrências são monitorados e usados para melhorar.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A7.1",
        "dimensao": "A7",
        "nome": "Pessoas e competências",
        "pergunta": "A equipe está adequadamente dimensionada, orientada e capacitada?",
        "oQueProcurar": "funções; escala; treinamento; integração; competências; sobrecarga",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR07",
        "acaoSugerida": "Clarificar funções e estruturar treinamento para atividades críticas.",
        "rubricas": {
            "0": "Funções e responsabilidades são pouco definidas e faltam competências importantes.",
            "1": "As pessoas aprendem principalmente pela prática e orientação informal.",
            "2": "Funções estão claras e existem treinamentos ou orientações estruturadas.",
            "3": "Competências, desempenho, treinamento e dimensionamento são acompanhados sistematicamente.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A7.2",
        "dimensao": "A7",
        "nome": "Instalações, equipamentos e tecnologia",
        "pergunta": "Instalações, equipamentos e sistemas são adequados e mantidos em condições de uso?",
        "oQueProcurar": "equipamentos críticos; manutenção; falhas; PDV; rede; instalações",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR07",
        "acaoSugerida": "Identificar recursos críticos e implantar rotina básica de manutenção preventiva.",
        "rubricas": {
            "0": "Há inadequações relevantes ou falhas recorrentes sem controle.",
            "1": "Problemas são resolvidos principalmente quando ocorrem.",
            "2": "Há controle básico de manutenção, condições de uso e sistemas necessários.",
            "3": "Manutenção, disponibilidade e desempenho dos recursos críticos são planejados e acompanhados.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A7.3",
        "dimensao": "A7",
        "nome": "Recursos, segurança e sustentabilidade",
        "pergunta": "Há controles básicos sobre recursos financeiros, desperdícios e riscos da operação?",
        "oQueProcurar": "caixa; custos; resíduos; desperdícios; acidentes; boas práticas",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR07",
        "acaoSugerida": "Organizar controles básicos de recursos, desperdícios e riscos.",
        "rubricas": {
            "0": "Controles essenciais de recursos, desperdícios ou riscos não foram identificados.",
            "1": "Existem práticas isoladas e predominantemente informais.",
            "2": "Existem controles regulares sobre recursos, boas práticas e desperdícios.",
            "3": "Esses controles produzem informações usadas para reduzir riscos, custos e desperdícios.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A8.1",
        "dimensao": "A8",
        "nome": "Indicadores básicos",
        "pergunta": "O restaurante acompanha indicadores de desempenho e utiliza essas informações nas decisões?",
        "oQueProcurar": "vendas; ticket; custos; perdas; tempo; reclamações; produtividade",
        "critica": true,
        "fatorCritico": 1.25,
        "projeto": "PR08",
        "acaoSugerida": "Criar painel simples com 5 a 8 indicadores e rotina periódica de análise.",
        "rubricas": {
            "0": "Não foram identificados indicadores.",
            "1": "Alguns números são conhecidos informalmente, principalmente faturamento ou vendas.",
            "2": "Existem controles periódicos de vendas, custos, perdas, satisfação ou outros indicadores.",
            "3": "Indicadores possuem metas/referências e são utilizados regularmente nas decisões.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A8.2",
        "dimensao": "A8",
        "nome": "Análise de problemas",
        "pergunta": "Problemas recorrentes são registrados, discutidos e suas causas investigadas?",
        "oQueProcurar": "ocorrências; reuniões; Pareto; causa; ação corretiva",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR08",
        "acaoSugerida": "Registrar problemas recorrentes e aplicar análise simples de causa.",
        "rubricas": {
            "0": "Problemas apenas são resolvidos quando surgem.",
            "1": "Gestores reconhecem problemas recorrentes, mas sem análise estruturada.",
            "2": "Ocorrências importantes são registradas e discutidas para identificar causas.",
            "3": "Há método sistemático para analisar causas, priorizar problemas e definir ações.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    },
    {
        "id": "A8.3",
        "dimensao": "A8",
        "nome": "Melhoria e aprendizagem",
        "pergunta": "As melhorias implantadas são verificadas e incorporadas às rotinas quando funcionam?",
        "oQueProcurar": "planos de ação; resultados; procedimentos revisados; treinamento",
        "critica": false,
        "fatorCritico": 1.0,
        "projeto": "PR08",
        "acaoSugerida": "Acompanhar ações, verificar resultados e atualizar padrões quando a melhoria funcionar.",
        "rubricas": {
            "0": "Não foram identificadas práticas de melhoria.",
            "1": "Mudanças são realizadas pontualmente, sem acompanhamento posterior.",
            "2": "Melhorias são planejadas e algumas têm resultados acompanhados.",
            "3": "Melhorias são avaliadas, resultados verificados e práticas bem-sucedidas incorporadas aos padrões.",
            "N/A": "Não avaliado ou não se aplica à realidade do estabelecimento."
        }
    }
]
};

export default MMI_REST_CONFIG;
