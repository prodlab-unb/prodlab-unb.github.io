/**
 * Versão em linguagem simples do instrumento MM-Rest para AUTOAVALIAÇÃO (preenchida pelo dono).
 *
 * Regras da adaptação (registradas no relatório):
 *  - Mesma prática, mesmo objeto: cada pergunta mede o mesmo que a pergunta original.
 *  - Cada opção corresponde a exatamente UM nível da rubrica original (0, 1, 2 ou 3).
 *  - Linguagem do dia a dia, na voz do restaurante ("a gente"), sem termos técnicos.
 *  - O respondente vê só a versão adaptada; o texto original fica com a equipe (mmiRestData.js).
 *  - A nota oficial de cada prática continua sendo dada na visita técnica, com evidências.
 */
export const autoavaliacaoSimples = {
  'A1.1': {
    pergunta: 'Vocês sabem dizer quem é o seu cliente e o que faz o restaurante ser diferente dos outros?',
    opcoes: {
      0: 'Ainda não pensamos nisso',
      1: 'A gente sabe explicar, mas nunca foi definido',
      2: 'Está definido e combina com o cardápio, o ambiente e a divulgação',
      3: 'Está bem definido e guia os preços, o atendimento e as decisões'
    }
  },
  'A1.2': {
    pergunta: 'O restaurante tem objetivos ou metas (de vendas, custos, crescimento…)?',
    opcoes: {
      0: 'Não temos objetivos definidos',
      1: 'Temos ideias do que queremos, mas só na cabeça',
      2: 'Temos algumas metas ou planos definidos',
      3: 'Temos metas, acompanhamos de tempos em tempos e decidimos com base nelas'
    }
  },
  'A1.3': {
    pergunta: 'Está claro quem decide e quem é responsável por cada atividade principal?',
    opcoes: {
      0: 'Não está claro, cada dia é de um jeito',
      1: 'Cada um sabe o que fazer, mas quase tudo passa pelo dono ou gerente',
      2: 'As funções e responsabilidades principais estão claras para todos',
      3: 'Está claro e existe rotina para combinar e acompanhar o trabalho'
    }
  },
  'A2.1': {
    pergunta: 'O cardápio combina com o tipo de restaurante, com o cliente e com o que a cozinha dá conta de fazer?',
    opcoes: {
      0: 'Não muito, o cardápio foi sendo montado sem um plano',
      1: 'Combina, mas decidimos mais pela intuição',
      2: 'Montamos pensando no cliente, nos ingredientes e no que a cozinha consegue fazer',
      3: 'Revisamos o cardápio olhando vendas, clientes, custos e capacidade'
    }
  },
  'A2.2': {
    pergunta: 'Os pratos e bebidas principais têm receita, porção ou ficha técnica definidas?',
    opcoes: {
      0: 'Não, cada um faz de um jeito',
      1: 'O jeito certo é passado de boca, pela experiência',
      2: 'Os itens principais têm receita ou porção escrita',
      3: 'Temos fichas técnicas atualizadas e usamos no preparo, nas compras e no custo'
    }
  },
  'A2.3': {
    pergunta: 'Vocês usam custo, preço, lucro e vendas para decidir o cardápio?',
    opcoes: {
      0: 'Não calculamos o custo dos pratos',
      1: 'O preço é definido pela experiência ou pela concorrência',
      2: 'Calculamos o custo e acompanhamos um pouco as vendas ou o lucro',
      3: 'Analisamos custo, vendas, lucro e o que mais sai para decidir o cardápio'
    }
  },
  'A3.1': {
    pergunta: 'As compras são planejadas e os fornecedores escolhidos com critério?',
    opcoes: {
      0: 'Compramos quando falta, sem critério para escolher fornecedor',
      1: 'Compramos dos de sempre, pela experiência e pelo que parece faltar',
      2: 'Levamos em conta quantidade, preço, qualidade e prazo de entrega',
      3: 'Planejamos pelo consumo e pelo estoque e avaliamos os fornecedores'
    }
  },
  'A3.2': {
    pergunta: 'Quando a mercadoria chega, ela é conferida e guardada do jeito certo?',
    opcoes: {
      0: 'Não temos rotina para conferir ou guardar',
      1: 'Conferimos, mas depende de quem recebe',
      2: 'Conferimos quantidade, qualidade e validade e temos regras para guardar',
      3: 'Registramos a conferência e controlamos identificação, validade e condições'
    }
  },
  'A3.3': {
    pergunta: 'Vocês controlam o estoque, as validades e o que se perde?',
    opcoes: {
      0: 'Não temos controle de estoque, validade ou perdas',
      1: 'Controlamos olhando ou de memória',
      2: 'Usamos planilha, caderno ou sistema e contamos de tempos em tempos',
      3: 'Acompanhamos e analisamos perdas e validades para corrigir os problemas'
    }
  },
  'A4.1': {
    pergunta: 'A produção e o pré-preparo do dia são planejados pelo movimento esperado?',
    opcoes: {
      0: 'Vamos fazendo conforme o dia acontece',
      1: 'A equipe se organiza pela experiência e pelo movimento que imagina',
      2: 'Usamos o histórico, as reservas ou o dia da semana para definir quantidades',
      3: 'Planejamos sempre e ajustamos pela demanda, estoque e desperdício'
    }
  },
  'A4.2': {
    pergunta: 'Os pratos saem sempre iguais (receita, porção, preparo, tempo e apresentação)?',
    opcoes: {
      0: 'Depende muito de quem prepara',
      1: 'A equipe conhece o padrão, mas nada está escrito',
      2: 'Temos referências claras de receita, porção, preparo e apresentação',
      3: 'Usamos esses padrões, conferimos e corrigimos quando algo sai diferente'
    }
  },
  'A4.3': {
    pergunta: 'Existem cuidados de higiene e segurança dos alimentos que todos seguem?',
    opcoes: {
      0: 'Ainda faltam cuidados importantes de higiene e organização',
      1: 'Existem cuidados, mas dependem dos hábitos de cada pessoa',
      2: 'Temos procedimentos de higiene, temperatura, separação e limpeza',
      3: 'Controlamos sempre e, quando algo sai errado, corrigimos na hora'
    }
  },
  'A5.1': {
    pergunta: 'As informações do restaurante (cardápio, horário, preço) estão certas e atualizadas em todos os canais?',
    opcoes: {
      0: 'As informações nem sempre batem, ninguém cuida disso',
      1: 'Usamos os canais, mas atualizamos quando lembramos',
      2: 'Cardápio, horários e preços estão sempre certos e atualizados',
      3: 'Acompanhamos os resultados de cada canal e ajustamos a divulgação e a oferta'
    }
  },
  'A5.2': {
    pergunta: 'Reservas, filas e lotação do salão (ou dos pedidos) são controladas?',
    opcoes: {
      0: 'Não temos controle de reservas, filas ou lotação',
      1: 'Depende da experiência de quem está atendendo',
      2: 'Anotamos reservas e filas e temos regras combinadas',
      3: 'Usamos os dados de reservas, ocupação e espera para planejar equipe e produção'
    }
  },
  'A5.3': {
    pergunta: 'Os pedidos chegam à cozinha de forma clara e completa?',
    opcoes: {
      0: 'Os pedidos são passados de boca ou no improviso',
      1: 'Temos comanda, mas erros e dúvidas acontecem bastante',
      2: 'Temos um jeito padrão de anotar e enviar o pedido',
      3: 'Pedido, mudanças e restrições ficam registrados e acompanhados até a entrega'
    }
  },
  'A6.1': {
    pergunta: 'Existe um jeito padrão de receber e atender o cliente?',
    opcoes: {
      0: 'O atendimento é desorganizado, sem padrão',
      1: 'Depende do jeito de cada funcionário',
      2: 'Seguimos uma sequência parecida para receber, orientar e servir',
      3: 'Treinamos o padrão, acompanhamos e levamos em conta a opinião do cliente'
    }
  },
  'A6.2': {
    pergunta: 'Quando aparece reclamação, restrição alimentar ou pedido especial, vocês sabem como resolver?',
    opcoes: {
      0: 'Não temos um jeito definido de resolver',
      1: 'Resolvemos caso a caso, quem estiver ali resolve',
      2: 'Temos orientação clara de quem anota e quem resolve',
      3: 'Registramos, analisamos e usamos para não acontecer de novo'
    }
  },
  'A6.3': {
    pergunta: 'O pagamento, a despedida, a retirada ou a entrega acontecem de forma organizada?',
    opcoes: {
      0: 'Acontecem falhas com frequência, não tem padrão',
      1: 'Funciona pela experiência da equipe',
      2: 'Temos rotina clara e registros para pagamento e fechamento',
      3: 'Acompanhamos tempo, erros ou satisfação e usamos para melhorar'
    }
  },
  'A7.1': {
    pergunta: 'A equipe tem o tamanho certo e as pessoas são orientadas e treinadas?',
    opcoes: {
      0: 'As funções não são claras e faltam habilidades importantes',
      1: 'As pessoas aprendem na prática, com orientação informal',
      2: 'As funções são claras e temos treinamento ou orientação organizada',
      3: 'Acompanhamos desempenho, treinamento e tamanho da equipe com frequência'
    }
  },
  'A7.2': {
    pergunta: 'Espaço, equipamentos e sistemas estão adequados e com manutenção em dia?',
    opcoes: {
      0: 'Há problemas importantes que se repetem sem controle',
      1: 'Resolvemos quando quebra ou dá problema',
      2: 'Temos um controle básico de manutenção e do que precisamos',
      3: 'Planejamos a manutenção e acompanhamos os equipamentos mais importantes'
    }
  },
  'A7.3': {
    pergunta: 'Vocês controlam o dinheiro, o desperdício e os riscos do dia a dia?',
    opcoes: {
      0: 'Não temos esses controles',
      1: 'Temos alguns cuidados soltos, sem rotina',
      2: 'Temos controles regulares de dinheiro, desperdício e boas práticas',
      3: 'Usamos esses controles para reduzir riscos, custos e desperdício'
    }
  },
  'A8.1': {
    pergunta: 'Vocês acompanham os números do restaurante, como vendas, custos, perdas e satisfação dos clientes, e usam esses números para tomar decisões?',
    opcoes: {
      0: 'Não acompanhamos nenhum número do restaurante',
      1: 'Sabemos alguns números de cabeça, principalmente o faturamento ou as vendas',
      2: 'Anotamos e conferimos de tempos em tempos números como vendas, custos, perdas ou satisfação dos clientes',
      3: 'Esses números têm metas ou valores de referência e usamos sempre na hora de decidir'
    }
  },
  'A8.2': {
    pergunta: 'Quando um problema se repete, vocês anotam, conversam e procuram a causa?',
    opcoes: {
      0: 'Resolvemos na hora e seguimos em frente',
      1: 'Sabemos quais problemas se repetem, mas não paramos para analisar',
      2: 'Anotamos os problemas importantes e conversamos sobre a causa',
      3: 'Temos um método para achar a causa, priorizar e definir ações'
    }
  },
  'A8.3': {
    pergunta: 'Quando vocês mudam algo para melhorar, conferem se deu certo e mantêm o que funcionou?',
    opcoes: {
      0: 'Não costumamos fazer melhorias',
      1: 'Mudamos de vez em quando, mas sem conferir depois',
      2: 'Planejamos as melhorias e conferimos o resultado de algumas',
      3: 'Conferimos o resultado e o que funcionou vira o novo padrão'
    }
  }
};

export default autoavaliacaoSimples;
