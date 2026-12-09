# ElectroLab

Laboratório virtual de eletrostática para Física III, desenvolvido com React, TypeScript, Vite e Canvas API.

**[Acessar simulador](https://giovanaandrade1.github.io/ElectroLab/)**

## Objetivo

Visualizar a interação entre cargas pontuais no vácuo e relacionar as equações físicas ao movimento observado na tela.

## Funcionalidades

- Cinco experimentos: dipolo, repulsão, três cargas, quadrupolo e carga de prova.
- Adição, remoção e arraste de partículas; ajuste de carga e massa.
- Movimento autônomo, pausa, reinício e controle temporal.
- Campo elétrico, vetores de força e velocidade, trajetórias e mapa de potencial.
- Indicadores de tempo, força, velocidade, aceleração e energias.
- Resolução matemática de distância, Lei de Coulomb e Segunda Lei de Newton.

## Organização do código

| Arquivo | Responsabilidade |
| --- | --- |
| src/main.tsx | Interface, estados, eventos e ciclo de simulação |
| src/physics.ts | Modelo das partículas e equações físicas |
| src/canvas.ts | Desenho das camadas e vetores |
| src/MathPanel.tsx | Resolução matemática |
| src/physics.test.ts | Testes unitários |
| src/style.css | Estilos |
| vite.config.ts | Configuração de publicação |
| .github/workflows/pages.yml | Testes, build e deploy |

## Executar localmente

Requer Node.js 22.

```bash
npm install
npm run dev
npm test
npm run build
```

## Modelo físico

- Lei de Coulomb: F = k |q1 q2| / r².
- Segunda Lei de Newton: a = F/m.
- Campo elétrico: E = F/q.
- Potencial: V = kQ/r.
- Energia cinética: Ec = mv²/2.

As grandezas são calculadas em unidades SI. A escala visual é de 100 pixels por metro. O movimento é aproximado em pequenos passos temporais. O modelo usa massas ilustrativas, não inclui colisões ou radiação e interrompe o movimento próximo das bordas ou de outras partículas.

## Qualidade e publicação

Vitest verifica forças de atração e repulsão, ação e reação, energia potencial e partículas fixas. O GitHub Actions executa os testes e o build antes de publicar a pasta dist no GitHub Pages. A fonte de publicação deve estar configurada como GitHub Actions.
