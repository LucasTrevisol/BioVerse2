# BIOVERSE

## Rodar localmente
    npm install
    npm start
Abra http://localhost:3000 em dois navegadores (ou uma aba anônima) para testar o multiplayer.

## Hospedar (ex.: Render, Railway)
- Tipo: Web Service (Node)
- Build: `npm install`   Start: `npm start`
- A porta vem da variável PORT (já tratada em server.js)
- Teste: abra /health (deve responder "ok")
- Planos gratuitos podem "dormir" por inatividade: abra o endereço alguns minutos antes da aula.

## Estrutura
- server.js: salas, lobby, equipes, Quiz Battle (servidor valida respostas, pontos e tempo)
- server/questions.js: banco de perguntas do servidor
- public/: index.html (plataforma) e multiplayer.js (cliente)

## Jogos prontos
- Laboratório Molecular (individual), Supermercado dos Carboidratos (individual)
- Quiz Battle (multiplayer), Escape Room: O Código da Glicose (individual e cooperativo)
