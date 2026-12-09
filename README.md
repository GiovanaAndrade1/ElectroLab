# ElectroLab

Laboratório virtual de eletrostática para Física III. Simula cargas pontuais no vácuo, atração, repulsão, campos elétricos, potencial e movimento de partículas.

## Executar

Requer Node.js 20.19+ ou 22.12+.

```bash
npm install
npm run dev
npm test
npm run build
```

## Experimentos

Dipolo, repulsão, três cargas, quadrupolo e carga de prova. Selecione uma partícula para editar carga e massa; arraste com a simulação pausada. Inicie para observar trajetórias. O painel apresenta distância, Lei de Coulomb e Segunda Lei de Newton.

## Tecnologias

React, TypeScript, Vite, Canvas e Vitest. Sem backend.

## Modelo físico

F = k |q1 q2| / r²; a = F/m; E = F/q; V = kQ/r. Unidades SI. O motor aproxima o movimento em pequenos passos temporais; massas ilustrativas, sem colisões ou radiação. A simulação para perto de outras cargas ou nas bordas. Não representa um experimento de alta precisão.
