# Registo de Testes (QA) — AccessFlow

## 1. Informação da Execução
- **Responsável:** Catarina Figueiredo
- **Data de execução:** 09/12/2026
- **Branches testadas:** Backend `gustavo` | Frontend `frontend`
- **Commit do Frontend:** `8156459`
- **Ambiente:** Local — Docker MySQL 8.4, Backend Node.js v26.14.0 e Frontend local
- **Ferramentas:** Chrome DevTools, PowerShell (testes REST API) e Docker

## 2. Legenda de Estados
- **PASSOU:** O comportamento corresponde ao resultado esperado.
- **FALHOU:** O comportamento não corresponde ao esperado; foi criada Issue no GitHub.
- **BLOQUEADO:** Não foi possível executar o teste devido à ausência de funcionalidade ou a um bloqueio.
- **NÃO EXECUTADO:** Teste ainda por realizar.

## 3. Tabela de Resultados

| ID | Cenário | Resultado observado | Estado | Issue GitHub |
|---|---|---|---|---|
| TC-01 | Inicialização do MySQL, migrações/seeds e testes automatizados | MySQL iniciou e `/health` respondeu `{"status":"ok"}`. Contudo, `npm run build`, `npm test` e `npm run db:migrate` falharam na compilação TypeScript: falta a propriedade obrigatória `ativo` em `integration/models.mysql.ts:29`. O README também referencia `compose.local.yml`, que não existe na branch testada. | **FALHOU** | [#17](https://github.com/GustavoCou/Access-flow/issues/17) |
| TC-02 | Inicialização do frontend e comunicação com a API | Frontend respondeu com HTTP 200 e comunicou com a API local sem erros de rede ou CORS. | **PASSOU** | — |
| TC-03 | Login válido (Colaborador, Gestor, IT e Administrador) | Os quatro perfis conseguiram iniciar sessão e aceder às respetivas áreas. | **PASSOU** | — |
| TC-04 | Login com credenciais inválidas ou campos vazios | Os campos vazios foram bloqueados e as credenciais inválidas foram rejeitadas com mensagem adequada. | **PASSOU** | — |
| TC-05 | Terminar sessão (Logout) | O logout funcionou nos quatro perfis testados. | **PASSOU** | — |
| TC-06 | Consultar catálogo de aplicações | Foram apresentadas as aplicações ativas: GitLab (Demo), Jira (Demo), Nextcloud (Demo) e VPN (Demo). | **PASSOU** | — |
| TC-07 | Criar pedido válido com várias aplicações e motivo | Foi criado o Pedido #1 com duas aplicações e motivo; ficou no estado Pendente. | **PASSOU** | — |
| TC-08 | Submeter pedido sem aplicações ou sem motivo | A submissão foi impedida e foram apresentadas validações. | **PASSOU** | — |
| TC-09 | Consultar pedidos por perfil | Colaboradores visualizaram apenas os próprios pedidos; Gestores visualizaram pedidos pendentes da respetiva equipa; IT visualizou apenas pedidos aprovados. | **PASSOU** | — |
| TC-10 | Gestor aprova pedido pendente | O Gestor aprovou o Pedido #1; este deixou de aparecer nas decisões pendentes e ficou disponível para IT. | **PASSOU** | — |
| TC-11 | Gestor rejeita pedido com justificação | O Gestor 2 rejeitou o Pedido #2; o estado passou a Rejeitado e a justificação ficou registada no histórico da equipa. | **PASSOU** | — |
| TC-12 | Gestor tenta rejeitar pedido sem justificação | A operação foi bloqueada quando a justificação estava vazia. | **PASSOU** | — |
| TC-13 | IT conclui pedido aprovado | IT concluiu o Pedido #1; o estado passou a Concluído e foi registada a data de conclusão. | **PASSOU** | — |
| TC-14 | Colaborador consulta pedido concluído ou rejeitado | O colaborador visualizou o Pedido #1 como Concluído, com data; o segundo colaborador visualizou o Pedido #2 como Rejeitado, com justificação. | **PASSOU** | — |
| TC-15 | Administrador cria ou edita utilizadores | Não foi encontrada interface nem API para criar/editar utilizadores, atribuir perfil ou associar gestor. A área de Administração disponibiliza apenas Aplicações e Apagar pedido; a operação de eliminação verificada também foi bloqueada pela API. | **BLOQUEADO** | [#18](https://github.com/GustavoCou/Access-flow/issues/18) |
| TC-16 | Administrador ou IT adiciona/edita aplicação | Administrador e IT conseguiram criar e desativar aplicações, mas não editar uma aplicação existente. | **FALHOU** | [#19](https://github.com/GustavoCou/Access-flow/issues/19) |
| TC-17 | Validar campos vazios e valores duplicados | Campos vazios foram bloqueados, mas foi possível criar uma segunda aplicação com o nome GitLab (Demo). | **FALHOU** | [#20](https://github.com/GustavoCou/Access-flow/issues/20) |
| TC-18 | Validar permissões e transições de estado na API | A API rejeitou uma aprovação não autorizada (HTTP 400) e impediu IT de concluir um pedido rejeitado (HTTP 409, `INVALID_PEDIDO_TRANSITION`). | **PASSOU** | — |
| TC-19 | Validar permissões de gestão na API | A API bloqueou criação de aplicações sem autenticação (HTTP 400) e por Colaborador (HTTP 403, `APLICACAO_ROLE_FORBIDDEN`). | **PASSOU** | — |
| TC-20 | Verificar responsividade da interface | Interface verificada a 1280 px, 768 px e 375 px; sem sobreposição de elementos ou scroll horizontal. | **PASSOU** | — |
| TC-21 | Verificar segurança das respostas JSON e persistência no MySQL | As respostas JSON de login não expuseram password/hash. Pedidos e aplicações mantiveram-se na base de dados após reinício. | **PASSOU** | — |

## 4. Erros/Bugs — GitHub Issues

| Issue | Teste | Resumo do problema | Gravidade | Estado |
|---|---|---|---|---|
| [#17](https://github.com/GustavoCou/Access-flow/issues/17) | TC-01 | Erro de compilação TypeScript bloqueia build, testes e migrações; ficheiro `compose.local.yml` referenciado no README não encontrado. | Crítica | Aberta |
| [#18](https://github.com/GustavoCou/Access-flow/issues/18) | TC-15 | Gestão de utilizadores não disponível para Administrador. | Alta | Aberta |
| [#19](https://github.com/GustavoCou/Access-flow/issues/19) | TC-16 | Não é possível editar aplicações existentes. | Média | Aberta |
| [#20](https://github.com/GustavoCou/Access-flow/issues/20) | TC-17 | Catálogo permite criar aplicações com nomes duplicados. | Média | Aberta |

## 5. Resumo da Execução
- **Total de testes:** 21
- **Executados:** 20
- **Passaram:** 17
- **Falharam:** 3
- **Bloqueados:** 1
- **Issues criadas:** 4

> Nota: TC-15 foi classificado como Bloqueado porque a funcionalidade necessária para executar o cenário não está disponível. A limitação foi registada na Issue #18.
