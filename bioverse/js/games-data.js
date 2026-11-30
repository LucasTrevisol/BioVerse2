/* Dados dos 5 jogos. Para adicionar um jogo: incluir um item aqui e criar games/<id>/<id>.js */
window.BV = window.BV || {};
BV.games = BV.games || {};
BV.CATS = ["Aventura", "Simulação", "Estratégia", "RPG", "Arcade"];
BV.GAMES = [
  { id: "energia-vital", nome: "Missão: Energia Vital", genero: "Plataforma 2D e aventura", cat: "Aventura", acc: "#34d399",
    desc: "Explore cenários, colete moléculas e descubra a importância dos carboidratos para o funcionamento dos seres vivos.",
    longa: "Guie um explorador por florestas de cristal e cavernas energéticas. No caminho, cada cristal coletado revela como os carboidratos fornecem energia, guardam reservas e dão estrutura aos seres vivos.",
    obj: "Reconhecer a função energética (glicose), de reserva (amido e glicogênio) e estrutural (celulose) dos carboidratos." },
  { id: "laboratorio-molecular", nome: "Laboratório Molecular", genero: "Simulador científico", cat: "Simulação", acc: "#22d3ee",
    desc: "Entre em um laboratório molecular, analise substâncias e descubra os diferentes tipos de carboidratos.",
    longa: "Assuma o papel de cientista em um laboratório futurista. Escolha amostras na bancada, rode análises e consulte o painel holográfico para conhecer fórmula, classificação, função e fontes de cada molécula.",
    obj: "Classificar carboidratos em monossacarídeos, dissacarídeos e polissacarídeos e relacionar cada um a sua função e a seus alimentos." },
  { id: "defesa-organismo", nome: "Defesa do Organismo", genero: "Tower Defense e estratégia", cat: "Estratégia", acc: "#fb923c",
    desc: "Desenvolva estratégias, administre recursos e proteja o organismo em desafios que exploram a importância dos carboidratos.",
    longa: "Posicione estruturas ao longo do caminho, gerencie recursos limitados e proteja o organismo de invasores fictícios. A ideia é lúdica: representa a importância da energia e da estrutura, sem tratar carboidratos como armas do sistema imune.",
    obj: "Compreender, de forma lúdica, que energia e estrutura dependem de carboidratos e que recursos precisam ser administrados." },
  { id: "batalha-molecular", nome: "Batalha Molecular", genero: "RPG e batalhas por turnos", cat: "RPG", acc: "#a78bfa",
    desc: "Escolha suas moléculas, prepare suas estratégias e enfrente adversários em batalhas inspiradas no universo das biomoléculas.",
    longa: "Cinco carboidratos ganham vida como personagens: Glicose, Sacarose, Amido, Glicogênio e Celulose. Cada um tem atributos e habilidades fictícias inspiradas em sua função, e as batalhas acontecem por turnos.",
    obj: "Associar cada carboidrato a sua classificação e função biológica por meio de personagens." },
  { id: "space-mission", nome: "Space Mission: Carbohydrate", genero: "Arcade espacial e tiro", cat: "Arcade", acc: "#818cf8",
    desc: "Pilote sua nave, explore planetas desconhecidos e enfrente desafios científicos em uma aventura espacial.",
    longa: "Comande uma nave por nebulosas e planetas, colete moléculas flutuantes e supere desafios científicos. Cada planeta será dedicado a um tipo de carboidrato.",
    obj: "Fixar nomes e classificações de carboidratos em uma experiência rápida de arcade." }
];
