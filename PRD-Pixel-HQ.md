# PRD - Product Requirements Document

**Pixel HQ** — Visual Multi-Agent Orchestration HQ  
**Versão:** MVP v0.1  
**Data:** Junho 2026  
**Autor:** Grok para Tai D. Salles

---

## 1. Visão do Produto

Pixel HQ é uma aplicação desktop standalone que transforma a gestão de agentes de IA de múltiplas ferramentas (Claude Code, Cursor, Grok, Codex, etc.) em uma experiência visual e interativa no estilo de management simulation games.

Cada ferramenta de IA funciona como um **departamento** dentro de um escritório pixel art. Os agentes aparecem como personagens que podem ser clicados e arrastados com o mouse entre departamentos para delegar tarefas e contextos de forma divertida, clara e produtiva.

**Tagline:**  
“Gerencie seus agentes de IA como se estivesse construindo um império — visual, interativo e viciante.”

---

## 2. Objetivos

- Tornar a orquestração de múltiplos agentes de diferentes backends **visível e controlável** via interface gráfica com mouse.
- Reduzir o atrito cognitivo de trabalhar com vários agentes simultaneamente.
- Adicionar camada de diversão (game feel) sem perder utilidade como ferramenta de produtividade.
- Servir como hub central para workflows de codificação, pesquisa e criação de conteúdo.

---

## 3. Usuários Alvo (MVP)

- Desenvolvedores que usam múltiplas ferramentas de coding com IA ao mesmo tempo.
- Criadores de conteúdo que rodam agentes em paralelo (pesquisa + roteiro + código + posting).
- Usuários avançados de setups locais de IA que querem visualização bonita e controle dos agentes.

---

## 4. Funcionalidades do MVP

### Core Features (Prioridade Alta)

| ID  | Funcionalidade                         | Descrição                                                                                                     | Status MVP |
| --- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------- |
| 1   | Escritório com Múltiplos Departamentos | Interface principal com vários departamentos temáticos (Claude Code Dept, Cursor Dept, Grok Local Dept, etc.) | Sim        |
| 2   | Spawn Automático de Agentes            | Ao detectar nova sessão em ferramenta suportada, spawna personagem no departamento correspondente             | Sim        |
| 3   | Drag & Drop de Agentes                 | Clicar e arrastar agente para outro departamento. Ele caminha até lá e é reatribuído                          | Sim        |
| 4   | Detecção de Agentes (2+ backends)      | Suporte inicial via File Watcher (JSONL) + HTTP Hooks (reaproveitar código do repo original)                  | Sim        |
| 5   | Estados Visuais dos Agentes            | Idle, Walking, Typing, Reading, Waiting (estender o que já existe)                                            | Sim        |
| 6   | Persistência de Estado                 | Salvar múltiplos departamentos + posição e estado dos agentes                                                 | Sim        |
| 7   | Menu Contextual no Agente              | Clique no personagem abre opções rápidas (Delegar, Ver histórico, Pausar, Mover)                              | Sim        |

### Funcionalidades Fora do Escopo do MVP

- Kanban visual com tarefas físicas
- Múltiplos escritórios completos
- Integração com OBS (Browser Source)
- Sistema de Roles visuais nos agentes
- Token usage / cost bars
- Temas avançados por departamento
- Histórico completo de ações por agente

---

## 5. Fluxo Principal do Usuário (MVP)

1. Usuário abre o **Pixel HQ**.
2. O escritório já possui 3 departamentos padrão: **Claude Code**, **Cursor** e **Grok Local**.
3. Usuário abre o Claude Code no terminal → automaticamente aparece um novo personagem pixel no departamento “Claude Code”.
4. Usuário decide realocar esse agente para trabalhar no contexto do Cursor → clica e arrasta o personagem até o departamento Cursor.
5. O agente caminha visualmente até o novo departamento + recebe novo contexto.
6. Usuário clica no agente para ver últimas ações ou dar comandos rápidos via menu contextual.

---

## 6. Requisitos Técnicos

### Stack Recomendado

- **Base**: Fork do repositório https://github.com/pixel-agents-hq/pixel-agents (já possui Canvas 2D, React, AgentRuntime e standalone hardening recente)
- **Frontend**: React 19 + Vite + Canvas 2D (reaproveitar `webview-ui/`)
- **Desktop Shell**: **Tauri v2** (melhor escolha para performance nativa + sistema de arquivos)
- **Persistência inicial**: Arquivo JSON simples (`hq-state.json`)
- **Comunicação com agentes**:
  - File Watcher para transcripts JSONL
  - HTTP local hooks (já implementado no repo original)
- **Linguagem backend**: Rust (via Tauri) ou TypeScript

### Requisitos de Sistema (MVP)

- Windows 10/11, macOS, Linux
- Node.js + Rust toolchain para build
- VS Code (apenas durante desenvolvimento)

---

## 7. Escopo MVP - O que codar primeiro (próximas 48h)

### Fase 1 (Hoje / Amanhã)

1. Forkar o repositório oficial
2. Criar branch `pixel-hq-mvp`
3. Configurar Tauri + extrair o Canvas/React para rodar standalone
4. Implementar conceito básico de **Departamentos** (em vez de um único grid)
5. Fazer o **Drag & Drop** entre departamentos funcionar com animação de caminhada (usar pathfinding já existente)
6. Implementar persistência básica de múltiplos departamentos

### Fase 2 (Próximos dias)

7. Adicionar detecção simples de Claude Code via file watcher
8. Implementar menu contextual ao clicar no agente
9. Melhorar feedback visual durante o drag (highlight, partículas, linha tracejada)

---

## 8. Métricas de Sucesso do MVP

- Consegue spawnar agentes de pelo menos **2 ferramentas** diferentes automaticamente
- Consegue arrastar um agente de um departamento para outro com animação funcional
- Estado persiste corretamente após fechar e reabrir a aplicação
- A experiência é percebida como **divertida** e útil (não só funcional)

---

## 9. Riscos e Suposições

**Suposições:**

- O usuário aceita começar com detecção via file watcher + HTTP hooks
- O foco inicial é em Claude Code + Cursor (ou Grok local)
- O usuário prefere uma experiência visual mesmo que a detecção de ações ainda seja heurística no início

**Riscos:**

- Heurística de detecção de ações pode gerar falsos positivos (já conhecido no repo original)
- Performance com muitos agentes simultâneos (mitigar com otimização do Canvas)

---

## 10. Próximos Passos Após MVP

- Adicionar sistema de Kanban visual
- Suporte a mais backends (Codex, Continue.dev, Ollama, etc.)
- Múltiplos escritórios
- Integração com OBS para streaming
- Sistema de roles e stats visuais nos agentes

---

**Documento criado por Grok • Junho 2026**  
**Pronto para uso imediato no desenvolvimento**
