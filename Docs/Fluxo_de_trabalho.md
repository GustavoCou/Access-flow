# AccessFlow --- Fluxo de Trabalho e Organização do Projeto

> **Projeto:** AccessFlow --- Sistema de Gestão de Pedidos de Acesso\
> **Equipa:** Catarina Figueiredo, Daniela Bastos, Filipe Cruz e Gustavo
> Couto\
> **Repositório:** GitHub\
> **Estado do documento:** versão inicial --- a atualizar sempre que
> existam alterações relevantes

## 1. Objetivo

Este documento descreve a organização do trabalho da equipa no
desenvolvimento do AccessFlow - Sistema de Pedidos de Acesso a Aplicações 

A organização segue as orientações do projeto de desenvolvimento: manter
um backlog reduzido, utilizar um quadro de trabalho visível, organizar a
documentação e testar e validar a solução.

## 2. Tecnologias da solução

As tecnologias identificadas pela equipa para o desenvolvimento do
AccessFlow são:

  -----------------------------------------------------------------------
  Componente              Tecnologia              Utilização
  ----------------------- ----------------------- -----------------------
  Backend                 Python                  Desenvolvimento da
                                                  lógica e
                                                  funcionalidades do
                                                  servidor, de acordo com
                                                  a arquitetura definida
                                                  pela equipa.

  Backend                 Node.js e Express.js    Desenvolvimento dos
                                                  serviços e
                                                  funcionalidades do
                                                  servidor.

  Base de dados           MySQL                   Armazenamento e gestão
                                                  dos dados da aplicação.

  Ambiente da base de     Docker                  Execução do MySQL num
  dados                                           contentor, para e facilitar a sua integração
                                                  uniformizar o ambiente
                                                  de desenvolvimento.

  Frontend                HTML                    Estruturação das
                                                  páginas e dos elementos
                                                  da interface.

  Frontend                Bootstrap               Estilização e
                                                  construção de
                                                  componentes responsivos
                                                  da interface.
  -----------------------------------------------------------------------

## 3. Ferramentas de trabalho

  -----------------------------------------------------------------------
  Ferramenta                          Finalidade
  ----------------------------------- -----------------------------------
  Visual Studio Code (VS Code)        Editor de código e ambiente de
                                      desenvolvimento utilizado pela
                                      equipa.

  Git                                 Controlo de versões e registo das
                                      alterações ao código e à
                                      documentação.

  GitHub                              Alojamento do repositório, partilha
                                      de código e colaboração entre os
                                      elementos da equipa.

  GitHub Projects                     Organização do backlog e
                                      acompanhamento visual das tarefas.

  Docker                              Gestão do contentor utilizado para
                                      executar a base de dados MySQL.
  -----------------------------------------------------------------------

O código-fonte e a documentação do projeto são mantidos no repositório
GitHub, permitindo centralizar o trabalho e acompanhar a evolução da
solução.

## 4. Metodologia de gestão do trabalho

 **GitHub Projects** como ferramenta de gestão visual
do trabalho, através de um backlog reduzido e de um quadro simples.

### 4.1. Organização do quadro

O quadro está dividido em três estados:

  -----------------------------------------------------------------------
  Estado                              Significado
  ----------------------------------- -----------------------------------
  **Todo**                            Tarefas identificadas e por
                                      iniciar.

  **In Progress**                     Tarefas que estão atualmente a ser
                                      desenvolvidas ou executadas.

  **Done**                            Tarefas concluídas e verificadas.
  -----------------------------------------------------------------------

Cada tarefa deve ter um título claro, uma descrição objetiva e, sempre
que aplicável, uma referência ao caso de utilização ou requisito a
que diz respeito.

### 4.2. Gestão das tarefas

-   As tarefas são registadas no backlog do GitHub Projects.
-   O trabalho é acompanhado através da atualização do estado de cada
    tarefa.
-   As tarefas devem ser suficientemente específicas para que a equipa
    compreenda o resultado esperado.
-   Quando uma tarefa depende de outra, essa dependência deve ser
    identificada.
-   As tarefas só devem passar para **Done** quando o trabalho estiver
    concluído e, quando aplicável, validado.
-   Os defeitos identificados durante os testes devem ser registados
    separadamente, através de issues próprias, e relacionados com a
    funcionalidade correspondente.

## 5. Distribuição de responsabilidades

A distribuição de responsabilidades procura organizar o desenvolvimento
das funcionalidades e as atividades de apoio ao projeto. A colaboração
entre os elementos mantém-se necessária ao longo de todo o trabalho.

  -----------------------------------------------------------------------
  Elemento                            Responsabilidades principais
  ----------------------------------- -----------------------------------
  **Filipe Cruz**                     Desenvolvimento do Frontend/backend
                                      
                                    .

  **Gustavo Couto**                   Desenvolvimento do Backend e base de dados/Docker
                                      

  **Catarina Figueiredo**             Preparação de esboços e apoio à
                                      definição e execução dos testes da
                                      solução (QA).

  **Daniela Bastos**                  Preparação de esboços e elaboração
                                      do guião de apresentação e relatório.
  -----------------------------------------------------------------------

### 5.1. Responsabilidades partilhadas

Todos os elementos da equipa participam nas seguintes atividades:

-   Análise e validação dos requisitos;
-   Integração dos diferentes componentes da solução;
-   Identificação e resolução de problemas;
-   Revisão do trabalho desenvolvido;
-   Preparação e realização da entrega e apresentação final.

A distribuição apresentada identifica as responsabilidades principais,
não impedindo a colaboração ou o apoio entre elementos sempre que
necessário.

## 6. Testes e validação

A solução será testada e validada ao longo do desenvolvimento, com
especial atenção ao funcionamento do fluxo principal do AccessFlow.

As atividades de QA incluem:

-   Definição de cenários e casos de teste com base nos requisitos e
    casos de utilização;
-   Verificação do comportamento esperado das funcionalidades;
-   Registo dos resultados dos testes;
-   Identificação e documentação de defeitos;
-   Repetição dos testes relevantes após a correção de problemas.

 Os defeitos/erros identificados devem
ser registados no GitHub para permitir o seu acompanhamento pela equipa.

## 7. Organização e partilha da documentação

A documentação do projeto é mantida no repositório GitHub, numa
estrutura organizada e acessível a todos os elementos.

A pasta `docs/` destina-se a reunir documentos de apoio ao projeto, tais
como:

-   Documentação de requisitos e decisões relevantes;
-   Plano e casos de teste;
-   Registos e resultados de validação;
-   Instruções de utilização e outros documentos de apoio à entrega.

## 8. Atualização do fluxo de trabalho

Este documento representa a organização de trabalho definida pela equipa
nesta fase do projeto. Deve ser atualizado quando existirem alterações
relevantes nas tecnologias, responsabilidades, ferramentas ou
metodologia de gestão.

------------------------------------------------------------------------

*Documento de organização interna do projeto AccessFlow.*
