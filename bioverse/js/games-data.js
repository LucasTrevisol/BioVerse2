/* Dados dos 5 jogos. Para adicionar um jogo: incluir um item aqui e criar games/<id>/<id>.js */
window.BV = window.BV || {};
BV.games = BV.games || {};
BV.GAMES = [
  { id: "laboratorio-molecular", nome: "Laboratório Molecular", genero: "Simulador científico", cat: "Simulação", acc: "#22d3ee",
    desc: "Entre em um laboratório molecular, analise amostras e descubra as biomoléculas: carboidratos, lipídios, proteínas e ácidos nucleicos.",
    longa: "Assuma o papel de cientista em um laboratório futurista. Escolha amostras na bancada, rode análises e consulte o painel holográfico para conhecer a composição, a função e a origem de 12 substâncias. Depois de cada análise, responda ao desafio do cientista e, no fim, abra o resumo \"O que você aprendeu?\".",
    obj: "Reconhecer as quatro classes de biomoléculas (carboidratos, lipídios, proteínas e ácidos nucleicos), suas unidades básicas e suas funções." }
];
BV.CATS = [...new Set(BV.GAMES.map(g => g.cat))];
