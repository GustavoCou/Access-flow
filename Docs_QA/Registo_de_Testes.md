# Registo de Testes (QA) — AccessFlow

## 1. Informação da Execução
* **Responsável:** Catarina Figueiredo
* **Data de execução:** *(DD/MM/YYYY)*
* **Branch / Commit testado:** *(ex.: main / commit)*
* **Ambiente:** Local (Docker MySQL + Backend Node.js + Frontend)
* **Ferramentas:** Chrome / Insomnia

---

## 2. Legenda de Estados
* **PASSOU:** O comportamento corresponde ao resultado esperado.
* **FALHOU:** O comportamento não corresponde ao esperado (criada Issue no GitHub).
* **BLOQUEADO:** Não foi possível executar por falta de funcionalidade ou erro de ambiente.
* **NÃO EXECUTADO:** Teste ainda por realizar.

---

## 3. Tabela de Resultados

| ID | Cenário | Resultado esperado | Resultado observado | Estado | Issue GitHub |
|---|---|---|---|---|---|
| TC-01 | Iniciar MySQL, aplicar migrações/seeds e correr `npm test` | BD criada sem erros, testes passam e `/health` responde | A preencher | Não executado | — |
| TC-02 | Iniciar frontend e confirmar comunicação com a API | Carrega sem erros de rede ou CORS | A preencher | Não executado | — |
| TC-03 | Login válido (Colaborador, Gestor, IT e Administrador) | Entra e abre área correspondente a cada perfil | A preencher | Não executado | — |
| TC-04 | Login com password errada, utilizador inexistente ou vazio | Acesso recusado com mensagem clara | A preencher | Não executado | — |
| TC-05 | Terminar sessão (Logout) | Sessão termina e bloqueia rotas protegidas | A preencher | Não executado | — |
| TC-06 | Consultar catálogo de aplicações | Lista aplicações ativas com nome e descrição | A preencher | Não executado | — |
| TC-07 | Criar pedido válido (1 ou várias aplicações + motivo) | Pedido criado com aplicações associadas e estado **Pendente** | A preencher | Não executado | — |
| TC-08 | Submeter pedido sem aplicações ou sem motivo | Submissão impedida com aviso de validação | A preencher | Não executado | — |
| TC-09 | Consultar pedidos por perfil (Colaborador, Gestor e IT) | Cada perfil vê apenas os pedidos permitidos pela sua regra | A preencher | Não executado | — |
| TC-10 | Gestor aprova pedido pendente | Estado passa de **Pendente** para **Aprovado** | A preencher | Não executado | — |
| TC-11 | Gestor recusa pedido pendente com justificação | Estado passa a **Rejeitado** e guarda justificação | A preencher | Não executado | — |
| TC-12 | Gestor tenta recusar pedido sem justificação | Bloqueia ação e exige justificação obrigatória | A preencher | Não executado | — |
| TC-13 | IT marca pedido aprovado como concluído | Estado passa de **Aprovado** para **Concluído** com data | A preencher | Não executado | — |
| TC-14 | Colaborador vê pedido concluído ou rejeitado | Mostra estado final (**Concluído** / **Rejeitado** com justificação) | A preencher | Não executado | — |
| TC-15 | **Administrador** cria ou edita utilizador (perfil e gestor) | Utilizador guardado e login funciona com perfil atribuído | A preencher | Não executado | — |
| TC-16 | **Administrador ou IT** adiciona/edita aplicação no catálogo | Aplicação guardada e visível no catálogo dos colaboradores | A preencher | Não executado | — |
| TC-17 | Guardar utilizador ou aplicação com dados vazios/duplicados | Operação bloqueada com aviso de validação | A preencher | Não executado | — |
| TC-18 | Validar permissões e estados de pedidos na API (Insomnia) | API bloqueia ações não autorizadas (`403`/`401`/estado inválido) | A preencher | Não executado | — |
| TC-19 | Validar permissões de gestão na API (Insomnia) | Bloqueia gestão de utilizadores (não-Admin) e catálogo (Colab/Gestor) | A preencher | Não executado | — |
| TC-20 | Verificar responsividade da interface | Elementos adaptam-se ao ecrã | A preencher | Não executado | — |
| TC-21 | Verificar segurança das respostas JSON e persistência no MySQL | Nenhuma resposta expõe passwords/hashes e dados mantêm-se após reinício | A preencher | Não executado | — |

---

## 4. Erros/bugs (GitHub Issues)

| Issue | Teste | Resumo do problema | Gravidade | Estado |
|---|---|---|---|---|
| #— | TC-— | A preencher | Crítica / Alta / Média / Baixa | Aberta / Corrigida |

---

## 5. Resumo da Execução
* **Total de testes:** 21
* **Executados:** 0
* **Passaram:** 0
* **Falharam:** 0
* **Bloqueados:** 0