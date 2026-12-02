/* Dados dos jogos. Para adicionar um jogo: incluir um item aqui e criar games/<id>/<id>.js */
window.BV = window.BV || {};
BV.games = BV.games || {};
BV.GAMES = [
  { id: "laboratorio-molecular", nome: "Laboratório Molecular", genero: "Simulador científico", cat: "Simulação", acc: "#22d3ee",
    desc: "Entre em um laboratório molecular, analise amostras e descubra as biomoléculas: carboidratos, lipídios, proteínas e ácidos nucleicos.",
    longa: "Assuma o papel de cientista em um laboratório futurista. Escolha amostras na bancada, rode análises e consulte o painel holográfico para conhecer a composição, a função e a origem de 12 substâncias. Depois de cada análise, responda ao desafio do cientista e, no fim, abra o resumo \"O que você aprendeu?\".",
    obj: "Reconhecer as quatro classes de biomoléculas (carboidratos, lipídios, proteínas e ácidos nucleicos), suas unidades básicas e suas funções." },
  { id: "supermercado-dos-carboidratos", nome: "Supermercado dos Carboidratos", genero: "Quiz de ação", cat: "Quiz", acc: "#16a34a",
    desc: "Corra pelas prateleiras e classifique os alimentos: amido, açúcar, lactose ou fibra? Valem pontos e velocidade.",
    longa: "Você trabalha em um supermercado e precisa organizar os alimentos nas categorias certas de carboidratos (amido, açúcar, lactose e fibra) antes que o tempo acabe. Acertos rendem pontos e a sua melhor pontuação fica salva.",
    obj: "Identificar o tipo de carboidrato predominante em alimentos do dia a dia e relacionar cada um à sua função e origem." },
  { id: "desafio-do-conhecimento", nome: "Desafio do Conhecimento", genero: "Quiz multiplayer", mp: true, cat: "Quiz", acc: "#4f46e5",
    desc: "15 perguntas de Biologia e Química em 6 minutos. Jogue sozinho ou crie uma sala e desafie seus colegas.",
    longa: "Responda perguntas sobre ciclo do nitrogênio, fotossíntese, células, biomoléculas, tabela periódica, ligações e reações. Depois de cada resposta, uma explicação didática aparece enquanto o cronômetro fica pausado.",
    obj: "Revisar conteúdos de Biologia e Química do Ensino Médio e aprender com a explicação de cada resposta." }
];
BV.CATS = [...new Set(BV.GAMES.map(g => g.cat))];
