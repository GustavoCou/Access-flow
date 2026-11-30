# AccessFlow

Aplicação de desktop para gerir pedidos de acesso a aplicações internas. O colaborador indica de que acesso precisa e porquê. O gestor da equipa decide, TI confirma a atribuição simulada e o colaborador pode consultar o resultado e o histórico.

**Projeto académico · Grupo 1 · Desenvolvimento de Projeto de Suporte**

![Demonstração da aplicação. Ana pede acesso, Rui decide e Inês conclui a atribuição aprovada.](docs/media/demonstracao.gif)

## Executar no Windows

Extrai o ZIP desta versão ou abre o repositório clonado. Na pasta que contém `README.md` e `accessflow/`, abre o PowerShell. A versão de referência é **Python 3.12**, com Tkinter e SQLite. O projeto usa a biblioteca padrão de Python.

```powershell
py -3 -m accessflow
```

Entra com **`ana`** e a palavra-passe **`Demo-Acesso1!`**. Escolhe **Novo pedido**, seleciona **Atlas BI** e **Leitura** e escreve o motivo. Anota o número que aparece depois de submeteres. Termina a sessão e entra como **`rui`** para decidir esse pedido.

Em Linux ou macOS, o comando é `python3 -m accessflow`, a partir de uma sessão gráfica. Para verificar a instalação de Tk, corre `py -3 -m tkinter` no Windows ou `python3 -m tkinter` em Linux/macOS. Em Debian/Ubuntu com o Python do sistema, instala o componente gráfico com `sudo apt install python3-tk` se estiver em falta.

## Contas de demonstração

Os nomes e as aplicações são fictícios. Todas as contas iniciais usam `Demo-Acesso1!`. O início de sessão também aceita o email de teste, por exemplo `ana@example.test`.

| Utilizador | Perfil | O que experimentar |
| --- | --- | --- |
| `ana` | Colaborador | Pedir acesso e consultar os próprios pedidos. |
| `rui` | Gestor de Ana | Aprovar um pedido da equipa e rejeitar outro com justificação. |
| `ines` | Responsável de TI | Selecionar um pedido aprovado e concluir a atribuição simulada. |
| `admin` | Administrador | Criar contas, definir os tipos de acesso de uma nova aplicação e ativar ou desativar registos. |
| `leo` e `sofia` | Colaborador e respetiva gestora | Verificar que cada colaborador e cada gestor veem apenas os pedidos do seu âmbito. |

No primeiro arranque, a aplicação cria seis contas e três aplicações. A lista de pedidos começa vazia. O ficheiro `~/.accessflow/accessflow.db` guarda o trabalho entre sessões. No Windows, fica em `.accessflow\accessflow.db` dentro da pasta pessoal. Para um novo ensaio, escolhe um nome de ficheiro que ainda não exista.

```powershell
py -3 -m accessflow --db ensaio-01.db
```

## Demonstração e testes

A demo de terminal executa os dois percursos numa base temporária e imprime a ação, o autor e a data de cada etapa. Funciona também em máquinas sem ambiente gráfico.

```powershell
py -3 -m accessflow --demo
py -3 -m unittest discover -s tests -v
```

Em Linux/macOS, substitui `py -3` por `python3`. Os três testes que abrem janelas requerem uma sessão gráfica. A atribuição de acesso existe apenas no protótipo. Cada ficheiro SQLite representa uma instalação local.

## Documentação

| Para quê | Material |
| --- | --- |
| Preparar a apresentação de 12 minutos e repetir os dois percursos | [Guião de demonstração](docs/demonstracao.md) · [Guia ilustrado em PDF](docs/guia-demonstracao.pdf) |
| Justificar a tecnologia e explicar as seis entidades, as permissões e as transições | [Arquitetura e modelo de dados](docs/arquitetura.md) |
| Reproduzir os testes e consultar os resultados medidos | [Testes e validação](docs/validacao.md) |
| Organizar as 15 horas, acompanhar o quadro e registar as decisões e o uso de IA | [Registo de desenvolvimento](docs/desenvolvimento.md) |
| Consultar os requisitos do módulo e do grupo | [Enunciado geral](Ficheirostrabalho/DEVPROJ_Projeto_SUP.pdf) · [Enunciado do Grupo 1](Ficheirostrabalho/DEVPROJ_SUP_G1.pdf) |

O código está em [accessflow/](accessflow/) e os testes em [tests/](tests/). O repositório inclui a [licença Apache 2.0](LICENSE).
