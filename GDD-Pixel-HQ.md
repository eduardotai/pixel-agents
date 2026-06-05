# GDD - Game Design Document

**Pixel HQ** — Management Sim de Agentes de IA  
**Versão:** MVP v0.1  
**Data:** Junho 2026  
**Autor:** Grok para Tai D. Salles

---

## 1. High Concept

**Pixel HQ** é um management simulation game com propósito de produtividade.

O jogador gerencia um escritório pixel art onde cada ferramenta de IA (Claude Code, Cursor, Grok, Codex, etc.) representa um **departamento**. Agentes de IA aparecem como personagens pixel que podem ser contratados (spawnados automaticamente) e realocados arrastando com o mouse entre departamentos.

O jogo transforma a tarefa chata de gerenciar múltiplos agentes de diferentes ferramentas em uma experiência visual, interativa e satisfatória, similar a jogos como _PC Building Simulator_ ou _RimWorld_ / _The Sims_, mas aplicado ao fluxo de trabalho de desenvolvimento com IA.

**Gênero:** Management / Simulation + Productivity Tool  
**Tom:** Satisfatório, levemente viciante, profissional mas divertido  
**Core Fantasy:** “Eu sou o CEO de um escritório de agentes de IA super produtivos”

---

## 2. Pilares de Diversão

| Pilar                        | Descrição                                                                     | Como entregar no MVP                   |
| ---------------------------- | ----------------------------------------------------------------------------- | -------------------------------------- |
| **Agency Visual**            | Ver o agente realmente se movendo e trabalhando dá sensação forte de controle | Animação de caminhada + estados claros |
| **Drag & Drop Satisfatório** | Uma das mecânicas mais viciantes de management games                          | Drag fluido + feedback visual forte    |
| **Overview Instantâneo**     | Em um único olhar entender o que todos os agentes estão fazendo               | Layout claro + estados visuais         |
| **Progressão Visual**        | Agentes trabalhando e sendo realocados gera dopamina                          | Animações de chegada + speech bubbles  |
| **Redução de Atrito**        | Em vez de gerenciar via terminal, gerenciar como se estivesse jogando         | Interação 100% via mouse + visual      |

---

## 3. Mecânicas Principais (MVP)

### 3.1 Drag & Drop de Agentes (Mecânica Core)

**Como funciona:**

- O jogador pressiona e segura o botão esquerdo do mouse em cima de um agente.
- O agente é “pego” (fica semi-transparente ou com efeito de brilho).
- Enquanto arrasta, aparece uma linha tracejada ou partículas conectando o agente ao cursor.
- O departamento de destino fica destacado (borda ou overlay).
- Ao soltar o botão:
  - O agente começa a **caminhar** fisicamente até o novo departamento (usando pathfinding BFS já existente no repo).
  - Ao chegar, executa pequena animação de “chegada” + speech bubble “Transferido para [Departamento]”.

**Regras:**

- Agente só pode ser movido para departamentos válidos.
- Durante o movimento automático, o agente fica no estado `Walking`.
- O sistema atualiza o `departmentId` do agente ao final do trajeto.

### 3.2 Spawn Automático de Agentes

- Cada ferramenta suportada = um departamento fixo (pelo menos no MVP).
- Quando o backend detecta nova sessão (via file watcher ou HTTP hook), um novo personagem é spawnado no departamento correspondente.
- Animação de entrada: personagem aparece com efeito de fade-in ou “saindo de uma porta”.

### 3.3 Interação com Clique (Menu Contextual)

Clicar com o botão esquerdo em um agente abre um menu (pode ser radial ou lista vertical):

Opções do menu (MVP):

- **Ver últimas ações** → abre painel lateral com histórico recente
- **Delegar tarefa rápida** → opções simples como “Focar em refatoração”, “Pesquisar X”, “Escrever testes”
- **Pausar / Retomar** agente
- **Mover manualmente** → ativa modo drag
- **Ver detalhes** → abre inspector completo do agente

### 3.4 Estados dos Agentes

Estados visuais já existentes no repo que devem ser mantidos e estendidos:

- **Idle** — Agente parado na cadeira
- **Walking** — Movendo-se entre departamentos ou dentro do escritório
- **Typing / Coding** — Digitando (animação de mãos no teclado)
- **Reading / Analyzing** — Lendo (animação de cabeça virada para tela)
- **Waiting** — Aguardando input do usuário (speech bubble aparece)

---

## 4. Loop Central do Jogador

1. Abre ferramenta de IA (Claude Code, Cursor, etc.)
2. Novo agente spawna automaticamente no departamento correspondente
3. Jogador observa o que o agente está fazendo visualmente
4. Decide se mantém, realoca (drag) ou dá nova instrução (clique + menu)
5. Vê o agente caminhar até o novo local e começar a trabalhar
6. Repete o ciclo → sensação de estar gerenciando um time de verdade

---

## 5. Design de Interação com Mouse

**Princípios:**

- O drag & drop deve ser a ação mais fluida e satisfatória possível.
- Feedback visual constante durante todas as interações.
- Baixa latência entre ação do mouse e resposta visual.

**Especificações:**

- **Hover em agente** → cursor muda + leve highlight no personagem
- **Drag**:
  - Agente fica com efeito de “sendo carregado”
  - Linha tracejada ou partículas seguem o mouse
  - Departamentos de destino ficam com borda brilhante
- **Drop válido** → agente inicia animação de caminhada
- **Drop inválido** → agente volta para posição original com animação de “volta”
- **Clique simples** → abre menu contextual imediatamente

---

## 6. Estilo Visual e Arte

### Direção de Arte (MVP)

- Manter o estilo pixel art clean e charmoso do repositório original.
- Usar o sistema modular de assets já existente (`manifest.json` + sprites).
- Recomendação para MVP: usar os 6 personagens já existentes e criar variações sutis por departamento (ex: cor de roupa diferente).

### Elementos Visuais Importantes

- **Departamentos**: Devem ter identidade visual clara (cores de parede/piso diferentes, mobiliário temático).
- **Animações**:
  - Caminhada fluida (já existe)
  - Chegada no novo departamento (pequena animação de “sentar” ou “cumprimento”)
  - Typing / Reading (manter as existentes)
- **Feedback**:
  - Partículas sutis durante drag
  - Speech bubbles com texto real do status do agente
  - Highlight nos departamentos durante drag

### Recomendação de Assets para MVP

- 3 departamentos com visual distinto (pode começar com variações de cor + alguns móveis diferentes)
- Manter o grid e sistema de pathfinding já implementado

---

## 7. Experiência do Jogador (Player Experience)

**Emoções desejadas:**

- **Controle** — “Eu estou no comando dos meus agentes”
- **Satisfação** — Ver o agente caminhar e se realocar é prazeroso
- **Clareza** — Entender o que está acontecendo em todos os agentes de um olhar
- **Diversão** — Não parece trabalho chato de gerenciar LLMs

**Anti-padrões a evitar no MVP:**

- Agente travando durante o drag
- Falta de feedback visual claro
- Menu contextual confuso ou com muitas opções

---

## 8. Elementos de Gamificação (MVP e Pós-MVP)

**No MVP:**

- Animação de caminhada satisfatória
- Speech bubbles com status
- Animação de chegada ao novo departamento
- Persistência de “agentes que você já usou”

**Pós-MVP (sugestões):**

- Sistema leve de XP por agente (“Agent Level”)
- Conquistas (“Primeira realocação”, “10 agentes ativos”, etc.)
- Histórico visual de tarefas completadas por agente
- “Agent of the Day” com visual destacado

---

## 9. Especificações Técnicas para Implementação

### Modelo de Dados (sugestão)

```ts
interface Department {
  id: string;
  name: string;
  color: string;
  bounds: { x: number; y: number; width: number; height: number };
}

interface Agent {
  id: string;
  characterId: string;           // qual sprite usar
  currentDepartmentId: string;
  position: { x: number; y: number };
  state: 'idle' | 'walking' | 'typing' | 'reading' | 'waiting';
  lastActions: Action[];
  backendSource: 'claude-code' | 'cursor' | 'grok-local' | ...;
}
```

### Pontos Críticos de Implementação

1. O sistema de **departamentos** deve ser uma evolução do sistema atual de seats/positions.
2. O `AgentStateStore` precisa suportar `departmentId` e atualização de posição durante o drag.
3. O pathfinding precisa funcionar entre zonas de diferentes departamentos.
4. Persistência deve salvar o array de departamentos + estado completo dos agentes.

---

## 10. Resumo para Desenvolvimento

**MVP Focado em:**

- Múltiplos departamentos
- Drag & Drop fluido com animação de caminhada
- Spawn automático via detecção
- Menu contextual básico
- Persistência

**O que mais gera “game feel” no MVP:**

- Animação de caminhada do agente após o drop
- Feedback visual forte durante o drag (highlight + partículas)
- Speech bubbles aparecendo no momento certo

---

**Documento criado por Grok • Junho 2026**  
**Totalmente alinhado com a visão de arrastar agentes entre departamentos e tornar o processo divertido**
