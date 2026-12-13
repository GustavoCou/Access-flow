# AccessFlow — Relatório final de desenvolvimento

**Support & Eng. Stream - Academia Natixis | 26PRT48INAT04**  
**Projeto de Application Support Engineering**  
Formador: Sérgio Rebelo  
Elementos do grupo: Catarina Figueiredo, Daniela Bastos, Filipe Cruz e Gustavo Couto  
12 de dezembro de 2026

## 1. Enquadramento e objetivos

O AccessFlow é uma aplicação de gestão de pedidos de acesso a aplicações internas. Surge na continuidade do trabalho desenvolvido em CVDA, no qual analisámos os requisitos, modelámos os dados e definimos as interfaces e o fluxo de aprovação. Neste módulo procurámos transformar esse desenho num protótipo funcional, centralizando a submissão, decisão e acompanhamento dos pedidos.

O objetivo principal foi permitir que um colaborador solicite acesso com um motivo, que o gestor decida o pedido e que o colaborador consulte o resultado. Acrescentámos a conclusão por IT, simulando a atribuição do acesso, e funcionalidades de gestão do catálogo. A solução não efetua a atribuição real de permissões em sistemas externos.

- [Repositório GitHub](https://github.com/GustavoCou/Access-flow)
- [Quadro de trabalho](https://github.com/users/GustavoCou/projects/8)
- [Aplicação disponibilizada online](https://accessflow.gushub.net/#pedidos)

## 2. Âmbito funcional

| Perfil | Funcionalidades |
|---|---|
| Colaborador | Iniciar sessão, selecionar uma ou várias aplicações, justificar e submeter pedidos, consultar os próprios pedidos. |
| Gestor | Consultar pedidos pendentes da sua equipa, aprovar ou rejeitar com justificação obrigatória na rejeição. |
| IT | Consultar pedidos aprovados, registar a conclusão simulada, criar e desativar aplicações. |
| Administrador | Criar e desativar aplicações; eliminação de pedidos prevista na API, mas com limitação de integração identificada em QA. |

```mermaid
flowchart TD
 A[Colaborador submete pedido] --> B[Pendente]
 B --> C{Decisão do gestor}
 C -->|Aprovar| D[Aprovado]
 C -->|Rejeitar com justificação| E[Rejeitado]
 D --> F[IT conclui atribuição simulada]
 F --> G[Concluído]
 E --> H[Colaborador consulta resultado]
 G --> H
```

A aplicação valida a presença de aplicações e motivo, impede a repetição de identificadores de aplicações no mesmo pedido e controla as transições de estado. A rejeição é final; um novo acesso pode ser solicitado através de outro pedido.

## 3. Tecnologias e arquitetura

| Tecnologia | Finalidade e justificação |
|---|---|
| HTML, CSS, JavaScript nativo | Interface web sem necessidade de framework complexo. |
| Bootstrap / Bootswatch Flatly | Componentes visuais e adaptação a diferentes ecrãs. |
| Node.js, Express 5 e TypeScript | API REST, organização modular e tipagem do código. |
| Sequelize 6, mysql2 | Modelação relacional, consultas e migrações. |
| Zod | Validação dos dados recebidos pela API. |
| MySQL 8.4 | Persistência relacional e integridade referencial. |
| Docker e Docker Compose | Ambiente reproduzível e integração dos serviços. |
| Nginx | Serviço de ficheiros estáticos e encaminhamento de `/api/` para o backend. |
| Python | Script auxiliar de configuração do frontend; não é o backend final. |
| VS Code, Git, GitHub | Desenvolvimento, controlo de versões e colaboração. |

A escolha de uma aplicação com frontend e backend separados permitiu desenvolver componentes em paralelo e aplicar competências técnicas adquiridas na formação. O Compose da branch `to-merge` define três serviços e um volume persistente.

```mermaid
flowchart LR
 U[Navegador] --> F[Frontend / Nginx]
 F -->|REST JSON /api| B[Backend Express / TypeScript]
 B -->|Sequelize| D[(MySQL 8.4)]
 D --- V[(mysql_data)]
```

Localmente, o frontend é publicado na porta 8080, o backend na porta 3000 (loopback por defeito) e o MySQL na porta 3307 do anfitrião. Entre contentores, o backend usa `db:3306`. O Compose inclui verificações de saúde do MySQL e do backend; o backend aguarda a disponibilidade da base de dados. A disponibilização online por HTTPS foi comunicada pelo grupo em 8 de dezembro. Não foi verificada a correspondência exata entre o código publicado e o ZIP integrado.

## 4. Modelo de dados

Mantivemos as seis entidades de CVDA. A estrutura abaixo corresponde à migração `Backend/migrations/20261201000200-create-accessflow.ts` da branch `to-merge`, e não a uma proposta de modelo futuro.

| Tabela | Campos principais (além de `id`, `created_at`, `updated_at`) |
|---|---|
| `roles` | `nome`, `descricao` |
| `colaborador` | `nome`, `username`, `password`, `gestor_id`, `role_id` |
| `estado_pedido` | `nome`, `descricao` |
| `pedido` | `colaborador_id`, `motivo_pedido`, `estado_id`, `justificacao`, `completed_at` |
| `aplicacao` | `nome`, `descricao`, `ativo` |
| `pedido_aplicacao` | `pedido_id`, `aplicacao_id` |

```mermaid
erDiagram
 ROLES ||--o{ COLABORADOR : define
 COLABORADOR o|--o{ COLABORADOR : gere
 COLABORADOR ||--o{ PEDIDO : submete
 ESTADO_PEDIDO ||--o{ PEDIDO : classifica
 PEDIDO ||--o{ PEDIDO_APLICACAO : contem
 APLICACAO ||--o{ PEDIDO_APLICACAO : integra
```

As chaves primárias são BIGINT autoincrementais. As chaves estrangeiras asseguram a ligação entre entidades; a tabela associativa permite pedidos com várias aplicações. O `username` é único. A eliminação de um pedido elimina as associações correspondentes; a desativação de uma aplicação preserva referências anteriores. O campo `password` guarda um hash scrypt com salt, mapeado no modelo como `passwordHash`, e é excluído da serialização JSON.

As migrações incluem dados fictícios: quatro perfis, quatro estados, seis contas distribuídas por duas equipas e aplicações de demonstração. O volume `mysql_data` permite manter os dados após reinícios.

### 4.1. Evolução relativamente a CVDA

| Aspeto | Implementação e impacto |
|---|---|
| Modelo relacional | Mantidas as seis entidades e a associação entre pedidos e aplicações. |
| Formulário | Seleção de várias aplicações, concretizando a relação muitos-para-muitos. |
| Tipo de acesso | Não existe campo específico na migração final; o pedido identifica aplicações, não níveis de permissão. |
| Histórico | A PL05 previa autores e datas de cada etapa. A implementação guarda submissão, última atualização, estado, justificação e data de conclusão, mas não guarda explicitamente os autores e datas de todas as decisões. |
| Administração | Gestão completa de utilizadores e edição de aplicações ficaram incompletas segundo QA. |
| Tecnologia | O documento inicial mencionava Python e Node.js; o backend integrado utiliza Node.js/TypeScript. |

Estas diferenças refletem a implementação observada. Não dispomos de uma justificação específica registada para cada simplificação; a prioridade geral do enunciado foi o fluxo funcional principal. O requisito de histórico completo (quem fez o quê e quando) encontra-se apenas parcialmente satisfeito.

## 5. Organização e trabalho em equipa

Adotámos uma abordagem Agile leve, com backlog e acompanhamento visual em GitHub Projects. O quadro `AccessFlow - Inicialização` (#8), na vista `Sprint 1`, utiliza os estados Todo, In Progress e Done. A designação da vista não comprova a realização de todas as cerimónias Scrum; a prática documentada corresponde à gestão visual de tarefas por Kanban.

| Elemento | Responsabilidades principais |
|---|---|
| Catarina Figueiredo | Esboços, planeamento e execução de QA, registo de defeitos. |
| Daniela Bastos | Esboços, relatório, documentação e guião de apresentação. |
| Filipe Cruz | Desenvolvimento frontend/backend. |
| Gustavo Couto | Backend, base de dados, Docker e disponibilização online. |

A distribuição final segue `Docs/Fluxo_de_trabalho.md`. A análise de requisitos, integração, resolução de problemas e preparação da entrega são responsabilidades partilhadas. O WhatsApp foi utilizado para coordenar alterações, comunicar endpoints e resultados e gerir dependências entre desenvolvimento e testes.

### 5.1. Backlog e quadro de trabalho

Em 12/12/2026, o quadro apresentava 13 itens: 4 Todo, 3 In Progress e 6 Done. A tabela seguinte reproduz exemplos visíveis nas capturas; não constitui uma lista integral nem uma classificação de prioridades inventada.

| Issue | Tarefa | Estado observado |
|---|---|---|
| #2 | UC-1 Autenticação | Done |
| #4 | UC-2 Submeter pedido | Done |
| #8 | UC-5 Registar conclusão | Done |
| #16 | Implementação Docker | Done |
| #13 | Documentação | In Progress |
| #14 | Teste e validação | In Progress |
| #15 | Apresentação | In Progress |
| #17–#19 | Defeitos de QA visíveis no quadro | Todo |

A prioridade funcional foi assegurar o percurso do pedido antes das funcionalidades complementares. As capturas não permitem confirmar uma classificação formal de prioridade para cada item. Os estados são um retrato do quadro, não uma certificação de conclusão técnica.

![Vista de tabela do backlog](evidencias/backlog.webp)

*Figura 1 — Backlog, responsáveis e estados no GitHub Projects, 12/12/2026.*

![Quadro Kanban](evidencias/kanban.webp)

*Figura 2 — Quadro Kanban, 12/12/2026.*

### 5.2. Controlo de versões

| Branch | Conteúdo observado nos ZIPs |
|---|---|
| `main` | Documentação e estrutura inicial. |
| `fluxodetrabalho` | Organização e metodologia de trabalho. |
| `gustavo` | Backend e base de dados. |
| `frontend` | Interface e integração com API. |
| `QA-` | Plano e registo de testes. |
| `to-merge` | Versão integrada com frontend, backend e Compose. |

O trabalho em branches permitiu separar componentes e preparar a integração. O grupo discutiu aguardar a conclusão dos testes antes de integrar na `main`. Não foi confirmado o merge final nem o commit exato em produção.

## 6. Registo de desenvolvimento e decisões

| Data | Evidência e evolução |
|---|---|
| 02/12 | Atualização do documento de fluxo de trabalho; comunicação da existência de dados mínimos na base de dados. |
| 06/12 | Comunicação de alterações aos endpoints de pedidos e disponibilização de uma segunda conta de colaborador para integração. |
| 07/12 | Atualizações do frontend e backend; confirmação de gestão do catálogo por IT e administrador; verificação da separação de equipas; preparação do plano de 21 testes na branch QA. |
| 08/12 | Decisão de aguardar os testes antes do merge; configuração Docker; comunicação do endereço HTTPS da aplicação. |
| 09/12 | Conclusão da execução de QA, registo dos resultados e criação de issues com defeitos. |
| 12/12 | Recolha das evidências do quadro e preparação do relatório final. |

A comunicação entre frontend e backend permitiu alinhar os contratos da API. A criação de issues próprias para os defeitos tornou possível separar a conclusão do fluxo principal das melhorias e correções pendentes.

## 7. Testes e validação

A execução formal de QA foi realizada por Catarina Figueiredo em 09/12/2026, nas branches `gustavo` (backend) e `frontend`, em ambiente local com MySQL 8.4 em Docker, Node.js v26.14.0, Chrome DevTools e PowerShell. A fonte é `Docs_QA/Registo_de_Testes.md`.

| Indicador | Resultado |
|---|---:|
| Casos planeados | 21 |
| Executados | 20 |
| Passaram | 17 |
| Falharam | 3 |
| Bloqueados | 1 |
| Taxa de sucesso entre executados | 85% (17/20) |
| Sucesso sobre total planeado | 81,0% (17/21) |

| Casos | Cenários | Resultado |
|---|---|---|
| TC-01 | Inicialização, build, migrações e testes automatizados | Falhou |
| TC-02 a TC-06 | Comunicação API, login, logout e catálogo | Passaram |
| TC-07 a TC-09 | Criação, validação e consulta de pedidos por perfil | Passaram |
| TC-10 a TC-14 | Aprovação, rejeição, justificação, conclusão e consulta do resultado | Passaram |
| TC-15 | Gestão de utilizadores | Bloqueado |
| TC-16 | Criação/edição de aplicações | Falhou (edição indisponível) |
| TC-17 | Campos vazios e duplicados | Falhou (nome duplicado) |
| TC-18 a TC-21 | Permissões e transições testadas, responsividade, respostas JSON e persistência | Passaram |

O percurso principal foi demonstrado: o pedido #1, com duas aplicações, passou de Pendente a Aprovado e Concluído; o pedido #2 foi rejeitado com justificação, consultável pelo colaborador. Os testes confirmaram também persistência após reinício e ausência de password/hash nas respostas de login.

### 7.1. Defeitos identificados

| Issue | Gravidade registada | Problema | Estado no registo QA |
|---|---|---|---|
| [#17](https://github.com/GustavoCou/Access-flow/issues/17) | Crítica | Propriedade `ativo` em falta na compilação TypeScript; referência a `compose.local.yml` inexistente. | Aberta |
| [#18](https://github.com/GustavoCou/Access-flow/issues/18) | Alta | Gestão de utilizadores indisponível; eliminação de pedido bloqueada na integração testada. | Aberta |
| [#19](https://github.com/GustavoCou/Access-flow/issues/19) | Média | Edição de aplicações existentes indisponível. | Aberta |
| [#20](https://github.com/GustavoCou/Access-flow/issues/20) | Média | Criação de aplicações com nomes duplicados. | Aberta |

O desenvolvimento foi dado por terminado pelo grupo, mas não existe nos materiais analisados um registo de reexecução integral dos testes sobre a versão integrada. Assim, não classificamos estes defeitos como corrigidos sem evidência. A revisão do código também não substitui testes de execução.

## 8. Utilização de IA generativa

Nesta fase foi utilizada IA como apoio à organização e redação do relatório, cruzamento do código, documentação, registo de QA e evidências do quadro, bem como identificação de discrepâncias entre planeamento e implementação.

| Utilização | Decisão/validação |
|---|---|
| Apoio à documentação final | Estruturar o relatório segundo os critérios de avaliação e confrontar as descrições com os ficheiros reais. |
| Revisão do modelo e arquitetura | Basear os diagramas na migração e no Compose da versão integrada, em vez de reproduzir automaticamente o modelo planeado. |
| Síntese de QA | Preservar os resultados registados, distinguir falhas e bloqueios e não presumir correções. |

## 9. Instruções de instalação e utilização

### 9.1. Execução local da versão integrada

Pré-requisitos: Git, Docker Desktop com Docker Compose e acesso ao repositório. Os comandos seguintes são uma proposta baseada no `compose.yml` e nos Dockerfiles de `to-merge`, não uma nova execução validada. Em Git Bash:

```bash
git clone -b to-merge https://github.com/GustavoCou/Access-flow.git
cd Access-flow
cp .env.example .env
```

Configurar no `.env` os valores de `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` e, opcionalmente, `API_PORT`. Não publicar credenciais reais. Em seguida:

```bash
docker compose up -d --build
docker compose ps
docker compose logs backend
curl http://127.0.0.1:3000/health
```

O Dockerfile do backend prevê a execução de migrações antes do arranque. O resultado esperado do endpoint de saúde é `{"status":"ok"}`. Abrir `http://localhost:8080` no navegador. Se a porta da API tiver sido alterada, ajustar o comando de verificação. A referência a `compose.local.yml` no README do backend não corresponde aos ficheiros fornecidos; por isso, os comandos acima usam apenas o Compose existente.

Para parar os serviços sem apagar o volume:

```bash
docker compose down
```

### 9.2. Demonstração funcional

1. Iniciar sessão com uma conta fictícia de colaborador (`colaborador` ou `colaborador2`), usando as credenciais de demonstração disponibilizadas pela equipa.
2. Abrir Novo pedido, selecionar aplicações disponíveis, preencher o motivo e submeter. Registar o número do pedido.
3. Terminar sessão e entrar com o gestor correspondente (`gestor` ou `gestor2`). Consultar os pedidos por decidir e aprovar.
4. Entrar como `it`, localizar o pedido aprovado e concluir a atribuição simulada.
5. Regressar à conta do colaborador e confirmar o estado Concluído.
6. Criar outro pedido e repetir o percurso com rejeição justificada, confirmando o resultado na conta do colaborador.

O catálogo pode ser consultado e gerido por IT e administrador conforme as operações disponíveis. A demonstração deve utilizar exclusivamente dados fictícios.

### 9.3. Organização dos ficheiros

```text
Access-flow/
├── Backend/       # API, modelos, migrações, testes e Dockerfile
├── Frontend/      # Interface, configuração e Nginx
├── Docs/          # Enunciados e fluxo de trabalho
├── Docs_QA/       # Plano e registo de testes (branch QA-)
├── compose.yml
├── .env.example
└── README.md
```

## 10. Limitações e melhorias futuras

Para além dos defeitos de QA, a revisão estática da versão integrada identificou limitações relevantes para uma eventual utilização real. As rotas de decisão e conclusão não recebem uma identidade autenticada do autor no controlador; a listagem e outras operações utilizam identificadores fornecidos pelo cliente. As validações de perfil observadas em QA não comprovam autorização robusta em todos os endpoints. O protótipo não deve ser tratado como sistema de produção.

| Melhoria | Benefício |
|---|---|
| Registar autor e data de cada transição numa estrutura de histórico | Cumprir integralmente o requisito de rastreabilidade. |
| Sessões/tokens e autorização no servidor em todas as operações | Impedir ações indevidas e garantir identidade do autor. |
| Completar gestão de utilizadores e edição de aplicações | Aproximar a implementação dos requisitos de CVDA. |
| Restrição de unicidade adequada no catálogo | Evitar duplicados. |
| Rever exposição da porta MySQL, CORS e credenciais demo | Reforçar segurança de uma futura instalação. |
| Corrigir build e executar testes de regressão na versão integrada | Confirmar reprodutibilidade e resolução dos defeitos. |
| Implementar tipos de acesso e integração real com sistemas externos | Evoluir da simulação para gestão efetiva de permissões. |

## 11. Conclusão

O AccessFlow permitiu concretizar o desenho desenvolvido em CVDA numa aplicação web com interface, API e base de dados relacional. A utilização de Docker, GitHub e gestão visual do trabalho favoreceu a integração das componentes e a colaboração da equipa. Os testes documentados demonstraram o funcionamento do percurso principal, incluindo submissão, aprovação, rejeição, conclusão e consulta do resultado.

O projeto constitui um protótipo funcional com limitações identificadas, em particular no histórico completo, nas funcionalidades administrativas, na autorização e na validação final da versão integrada. A identificação transparente destes pontos permite orientar a evolução futura sem confundir uma demonstração académica com uma solução pronta para produção.

## 12. Referências e evidências

- Sérgio Rebelo, *DEVPROJ — Projeto de Desenvolvimento de Solução*, Academia Natixis / CESAE Digital.
- Sérgio Rebelo, *DEVPROJ SUP — PL01 Grupo 1*, Academia Natixis / CESAE Digital.
- Sérgio Rebelo, *Metodologia Agile e Reunião de Grupo*, CESAE Digital.
- Grupo 1, CVDA — PL04 e PL05, novembro de 2026.
- [Repositório Access-flow](https://github.com/GustavoCou/Access-flow), snapshots das seis branches fornecidos em ZIP.
- [Fluxo de trabalho](https://github.com/GustavoCou/Access-flow/blob/to-merge/Docs/Fluxo_de_trabalho.md).
- [Plano de testes](https://github.com/GustavoCou/Access-flow/blob/QA-/Docs_QA/plano_testes.md) e [Registo de testes](https://github.com/GustavoCou/Access-flow/blob/QA-/Docs_QA/Registo_de_Testes.md).
- [GitHub Projects #8](https://github.com/users/GustavoCou/projects/8), capturas de 12/12/2026.
- Comunicação interna da equipa, WhatsApp, dezembro de 2026 (fonte de cronologia; não publicada por privacidade).
