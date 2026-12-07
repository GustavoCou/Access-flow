# Plano de Testes (QA) — AccessFlow

**Projeto:** AccessFlow — Sistema de Gestão de Pedidos de Acesso  
**Contexto:** Projeto Académico (CESAE)  
**Responsável QA:** Catarina Figueiredo  

---

## 1. Objetivo e Âmbito
Este plano define os testes a executar no **AccessFlow** para validar o funcionamento da aplicação entre o frontend, a API e a base de dados MySQL, garantindo que o fluxo de pedidos e as permissões de cada perfil funcionam como esperado.

**Funcionalidades incluídas:**
* Arranque do ambiente, base de dados e ligação entre frontend e API.
* Autenticação e encerramento de sessão.
* Consulta do catálogo de aplicações e criação de pedidos.
* Aprovação, recusa e conclusão de pedidos.
* Gestão de utilizadores (Administrador) e gestão do catálogo de aplicações (Administrador e IT).
* Bloqueio de acessos não autorizados e transições de estado inválidas na API.
* Persistência de dados, segurança das respostas e responsividade da interface.

---

## 2. Fluxos a Validar

### Fluxo Principal (Aprovação e Conclusão)
1. O **Colaborador** inicia sessão, consulta o catálogo e submete um pedido com uma ou mais aplicações e um motivo (estado: **Pendente**).
2. O **Gestor** consulta os pedidos pendentes da sua equipa e aprova o pedido (estado: **Aprovado**).
3. A equipa de **IT** consulta os pedidos aprovados e marca o pedido como concluído (estado: **Concluído**).
4. O **Colaborador** consulta o estado atualizado na sua lista.

### Fluxo Alternativo (Recusa)
1. O **Gestor** recusa um pedido pendente, preenchendo obrigatoriamente uma justificação (estado: **Rejeitado**).
2. O **Colaborador** vê o estado rejeitado e a justificação apresentada pelo gestor.

### Fluxo de Administração e Catálogo
1. O **Administrador** cria ou edita utilizadores (definindo perfil e gestor associado) e gere as aplicações do catálogo.
2. O **IT** também pode adicionar ou editar aplicações no catálogo.

---

## 3. Perfis e Regras de Acesso

| Perfil | O que pode fazer | O que deve ser bloqueado |
|---|---|---|
| **Colaborador** | Criar pedidos e consultar apenas os seus próprios pedidos. | Ver pedidos de colegas; aprovar, recusar ou concluir pedidos; gerir utilizadores ou catálogo. |
| **Gestor** | Consultar e decidir (aprovar/recusar) pedidos pendentes da sua equipa. | Decidir pedidos de colaboradores fora da sua equipa; concluir pedidos; gerir utilizadores ou catálogo. |
| **IT** | Consultar pedidos aprovados, marcá-los como concluídos e adicionar/gerir aplicações no catálogo. | Criar pedidos; aprovar ou recusar pedidos pendentes; gerir utilizadores. |
| **Administrador** | Gerir utilizadores (criação/edição/perfis) e gerir o catálogo de aplicações. | Aprovar pedidos em lugar do gestor ou concluir pedidos em lugar de IT (salvo regra explícita da equipa). |

---

## 4. Dados Mínimos para Teste
* **2 Colaboradores** associados ao mesmo Gestor (para confirmar que um não vê os pedidos do outro).
* **1 Gestor** com a equipa associadas (e, se possível, um pedido de outra equipa para testar bloqueios).
* **1 Utilizador de IT** e **1 Administrador**.
* **Pelo menos 3 aplicações** ativas no catálogo.

---

## 5. Casos de Teste

### 5.1 Ambiente e Autenticação
| ID | Cenário | Resultado esperado | Prioridade |
|---|---|---|---|
| TC-01 | Iniciar MySQL, aplicar migrações/seeds e correr `npm test` | Base de dados criada sem erros, testes unitários passam e `/health` responde operacional. | Alta |
| TC-02 | Iniciar frontend e confirmar comunicação com a API | Aplicação carrega sem erros de rede ou bloqueios de CORS (`GET`, `POST`, `PATCH`, `PUT`/`DELETE`). | Alta |
| TC-03 | Login com credenciais válidas (**Colaborador, Gestor, IT e Administrador**) | Acesso permitido e redirecionamento para a área correspondente a cada perfil. | Alta |
| TC-04 | Login com palavra-passe incorreta, utilizador inexistente ou campos vazios | Acesso recusado com mensagem de erro clara, sem expor informação interna. | Alta |
| TC-05 | Terminar sessão (Logout) | A sessão termina, regressa ao login e impede acesso direto às páginas protegidas. | Média |

### 5.2 Catálogo e Pedidos (Colaborador, Gestor e IT)
| ID | Cenário | Resultado esperado | Prioridade |
|---|---|---|---|
| TC-06 | Consultar catálogo de aplicações disponíveis | Lista apresenta as aplicações ativas com nome e descrição. | Alta |
| TC-07 | Criar pedido válido com uma ou várias aplicações e motivo | Pedido criado com sucesso, com todas as aplicações associadas (sem duplicados) e estado **Pendente**. | Alta |
| TC-08 | Tentar submeter pedido sem aplicações selecionadas ou sem motivo | Submissão impedida com aviso de validação nos campos obrigatórios. | Alta |
| TC-09 | Consultar pedidos por perfil (**Colaborador**, **Gestor** e **IT**) | Colaborador vê apenas os seus; Gestor vê **Pendente** da sua equipa; IT vê **Aprovado**. | Alta |
| TC-10 | Gestor aprova um pedido pendente | Estado do pedido passa de **Pendente** para **Aprovado**. | Alta |
| TC-11 | Gestor recusa um pedido pendente com justificação | Estado passa a **Rejeitado** e a justificação fica guardada. | Alta |
| TC-12 | Gestor tenta recusar um pedido sem preencher justificação | Aplicação bloqueia a recusa e exige uma justificação obrigatória. | Alta |
| TC-13 | IT marca um pedido aprovado como concluído | Estado passa de **Aprovado** para **Concluído** e regista a data de conclusão. | Alta |
| TC-14 | Colaborador consulta pedido após conclusão ou recusa | Mostra o estado final (**Concluído** ou **Rejeitado** com a justificação visível). | Alta |

### 5.3 Administração e Gestão de Catálogo
| ID | Cenário | Resultado esperado | Prioridade |
|---|---|---|---|
| TC-15 | **Administrador** cria ou edita um utilizador (perfil e gestor associado) | Utilizador guardado no MySQL e consegue fazer login com as permissões atribuídas. | Alta |
| TC-16 | **Administrador ou IT** adiciona/edita uma aplicação no catálogo | Aplicação guardada e apresentada de imediato no catálogo dos colaboradores. | Alta |
| TC-17 | Tentar guardar utilizador ou aplicação com campos vazios ou duplicados | Operação bloqueada com mensagem de validação clara (ex.: email ou aplicação duplicada). | Média |

### 5.4 Permissões na API, Interface e Segurança
| ID | Cenário | Resultado esperado | Prioridade |
|---|---|---|---|
| TC-18 | Validar permissões de pedidos na API (via Insomnia): Colaborador/IT a aprovar, Gestor fora da equipa, ou IT a concluir pedido não aprovado | API bloqueia todas as ações não autorizadas (`403 Forbidden` / `401` / erro de estado) sem alterar dados. | Crítica |
| TC-19 | Validar permissões de gestão na API (via Insomnia): perfil não-Admin a gerir utilizadores ou Colaborador/Gestor a gerir catálogo | API recusa o acesso (`403 Forbidden` / `401`) e impede alterações. | Crítica |
| TC-20 | Verificar responsividade da interface em diferentes resoluções (desktop, tablet e smartphone) | Elementos adaptam-se ao tamanho do ecrã; menus, tabelas, formulários e botões permanecem acessíveis, sem sobreposições ou scroll horizontal indesejado. | Alta |
| TC-21 | Verificar segurança das respostas JSON e persistência no MySQL | Nenhuma resposta expõe passwords ou hashes e os dados mantêm-se após reiniciar a aplicação. | Alta |

---

## 6. Registo de Defeitos e Critérios de Conclusão
* **Ferramentas:** Navegador (Chrome/Edge), Insomnia, Docker / MySQL e GitHub Issues.
* **Defeitos:** Cada teste com estado **FALHOU** origina uma Issue no GitHub com passos para reproduzir, resultado esperado vs. obtido, captura de ecrã e gravidade (**Crítica, Alta, Média ou Baixa**).
* **Conclusão:** Os testes ficam concluídos quando todos os casos **Críticos** e de prioridade **Alta** estiverem executados, o fluxo principal e o de recusa funcionarem sem bloqueios e os defeitos críticos/altos estiverem corrigidos e retestados.