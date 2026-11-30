# Arquitetura e modelo de dados

## Escolha tecnológica

A versão de demonstração usa **Python, Tkinter/ttk e SQLite**. No computador da apresentação, o grupo pode trocar de perfil e percorrer o circuito completo, mesmo sem ligação à Internet. Os formulários, as regras e as consultas SQL podem ser lidos separadamente. Esta opção cabe no módulo de Suporte de 15 horas, em que o fluxo funcional vale 40% da avaliação.

| Opção considerada | Quando faz sentido para o grupo | Custo que influencia a escolha |
| --- | --- | --- |
| **Python + Tkinter + SQLite** | Demonstrar o processo num único computador, com janelas e dados persistentes. | É preciso dispor de Python com Tk. A base local pertence àquela instalação. |
| **C# + WPF + SQLite** | Toda a equipa trabalha em Windows e quer praticar C# e XAML. | WPF implica Windows. Se o grupo ainda está a aprender XAML, tem menos tempo para testar o circuito. |
| **Cliente web + API + base de dados central** | Colaboradores, gestores e TI precisam de usar postos diferentes em simultâneo. | Para a entrega de 15 horas acrescenta arranque de serviços, comunicação e configuração de rede. |

Referências técnicas da comparação. [Tkinter](https://docs.python.org/3/library/tkinter.html) · [SQLite em Python](https://docs.python.org/3/library/sqlite3.html) · [Usos de SQLite](https://www.sqlite.org/whentouse.html) · [WPF](https://learn.microsoft.com/dotnet/desktop/wpf/overview/).

## Camadas

| Camada | Ficheiros | Exemplo concreto |
| --- | --- | --- |
| Apresentação | [ui.py](../accessflow/ui.py) | O gestor seleciona o pedido e introduz a justificação ao clicar em **Rejeitar**. |
| Lógica | [workflow.py](../accessflow/workflow.py) | Antes de gravar, confirma o perfil, a equipa, o estado pendente e o limite de 500 caracteres da justificação. A demo de terminal chama as mesmas operações. |
| Dados | [db.py](../accessflow/db.py) e [schema.sql](../accessflow/schema.sql) | Uma transação grava a decisão, o gestor e a hora UTC. As chaves estrangeiras ligam o pedido às contas e à aplicação. |

## Estados e permissões

```mermaid
stateDiagram-v2
    direction TB
    state "Concluído" as Concluido
    [*] --> Pendente: Colaborador submete
    Pendente --> Aprovado: Gestor aprova
    Pendente --> Rejeitado: Gestor justifica a recusa
    Aprovado --> Concluido: TI confirma
    Rejeitado --> [*]
    Concluido --> [*]
```

| Perfil | Pode consultar | Pode alterar |
| --- | --- | --- |
| Colaborador | Os próprios pedidos, incluindo o motivo de rejeição e o histórico. | Submeter um pedido para uma aplicação ativa, com um tipo autorizado e um motivo de 1 a 500 caracteres. |
| Gestor | Os pedidos dos colaboradores associados à sua conta. | Decidir uma única vez cada pedido pendente da equipa. A rejeição exige 1 a 500 caracteres após retirar espaços nas extremidades. |
| TI | Os pedidos aprovados e os já concluídos. | Confirmar a atribuição simulada de um pedido aprovado. |
| Admin | Contas, equipas e catálogo, incluindo os registos inativos. | Criar contas e aplicações, escolher os tipos de acesso na criação da aplicação e ativar ou desativar registos. |

**Aprovado** significa que o gestor deu autorização. **Concluído** significa que TI registou a atribuição. Os estados finais são **Rejeitado** e **Concluído**. Um novo nível de acesso exige um novo pedido. A lógica verifica o âmbito também quando recebe diretamente o número do pedido.

## Modelo físico

| Entidade do CVDA | Tabela | Campos e relações principais |
| --- | --- | --- |
| Roles | `role` | `name` (PK). Uma linha por perfil. |
| Colaborador | `user_account` | `id` (PK), `login` e `email` únicos, `name`, `password_hash`, `active`, `role` (FK), `manager_id` (FK para outra conta). |
| Aplicação | `application` | `id` (PK), `name` único, `access_types`, `active`. A lista de tipos permitidos é escolhida entre Leitura, Edição e Administração. |
| Estado-Pedido | `request_status` | `name` (PK). Reúne os quatro estados. |
| Pedido | `access_request` | `id` (PK), `owner_id`, `reason`, `status`, `created_at`, `decided_by`, `decided_at`, `rejection_reason`, `completed_by`, `completed_at`. O estado e os intervenientes são chaves estrangeiras. |
| Pedido Aplicação | `request_application` | `request_id` (PK/FK), `application_id` (FK), `access_type`. A aplicação pode aparecer em muitos pedidos. Cada pedido desta versão tem uma aplicação. |

O modelo conceptual PL04 admite várias linhas de aplicação por pedido. O formulário da PL05 pede uma só aplicação e um só tipo. A chave primária de `request_application` concretiza esta escolha e a submissão grava as duas tabelas na mesma transação.

## Como se reconstrói o histórico

Um pedido aprovado e concluído tem três intervenções. A submissão vem de `owner_id` e `created_at`. A decisão vem de `decided_by` e `decided_at`. A conclusão vem de `completed_by` e `completed_at`. No percurso de rejeição há duas intervenções e a justificação fica no próprio pedido. As transições só avançam e cada etapa ocorre no máximo uma vez. Assim, cabe o histórico exigido nas seis entidades da PL04/PL05.

O serviço inicia a transação de escrita antes de consultar o estado. Se dois gestores ou duas janelas tentarem decidir o mesmo pedido ao mesmo tempo, a segunda operação lê a decisão já gravada. A desativação de uma aplicação retira-a do formulário e conserva o histórico dos pedidos existentes.

## Limites desta versão

A demonstração funciona numa instalação local, com uma conta em sessão por janela e dados fictícios. O controlo por perfil aplica-se às operações da aplicação. Quem tiver acesso direto ao ficheiro SQLite pode alterá-lo. A distribuição pelos postos da organização, a disponibilidade durante o horário de trabalho (RNF04) e o provisionamento em sistemas externos ficam para uma implementação posterior. Se forem necessários vários postos, a mesma lógica de domínio pode passar para um serviço central.
