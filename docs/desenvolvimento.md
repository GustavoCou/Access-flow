# Registo de desenvolvimento

## Organização do trabalho

O enunciado de **DEVPROJ SUP** atribui **15 horas** a este módulo. A estimativa de 48 horas por pessoa da PL05 pertencia ao planeamento anterior de CVDA. O roteiro abaixo reparte as **15 horas de sessão** e pode ser ajustado pelo grupo.

A proposta é usar **Kanban**. Uma tarefa só passa para concluída depois de outra pessoa conseguir reproduzir o resultado. Um limite inicial de duas tarefas em curso permite concentrar a equipa no circuito inteiro. No início de cada sessão, reservar cinco minutos para atualizar o quadro, combinar quem pega no próximo cartão e identificar um bloqueio.

| Tempo de sessão | Prioridade | Trabalho | Responsabilidade proposta | Critério de saída |
| --- | --- | --- | --- | --- |
| 0–2 h | Alta | Fechar o âmbito e experimentar o arranque no portátil do grupo. | Coordenação e integração | As quatro contas abrem o painel previsto. |
| 2–7 h | Alta | Rever a submissão, a decisão por equipa e as duas filas. | Lógica e dados, com revisão de interface | Dois pedidos criados na janela chegam aos destinos corretos. |
| 7–10 h | Alta | Testar recusas, persistência e visibilidade entre equipas. | Testes, com apoio de lógica e dados | Um segundo elemento reproduz os resultados da matriz de testes. |
| 10–12 h | Média | Rever contas, catálogo, modelo e registo das decisões. | Interface e documentação | O catálogo novo aparece ao colaborador e o modelo explica o histórico. |
| 12–15 h | Alta | Ensaiar a apresentação, corrigir dificuldades e recolher a validação do grupo. | Todo o grupo | Apresentação entre 10 e 15 minutos com os dois percursos visíveis. |

## Quadro inicial para a revisão do grupo

Este quadro retrata o estado da proposta técnica de 30 de novembro. A distribuição pessoal das tarefas, as reuniões e a aceitação final serão registadas pelos participantes que as realizarem.

| A fazer | Em curso | Concluído na proposta |
| --- | --- | --- |
| Escolher quem apresenta cada perfil e quem regista os resultados. | — | Criar as seis entidades, os dados fictícios e os quatro perfis. |
| Repetir os testes no computador da apresentação. | — | Implementar e testar a submissão, a aprovação, a rejeição fundamentada, a conclusão e o histórico. |
| Ensaiar os 12 minutos e registar o tempo real. | — | Disponibilizar a administração de contas e aplicações, o README, as instruções e o guia ilustrado. |
| Recolher a revisão dos colegas e a decisão sobre a integração. | — | Verificar a separação das equipas, a escrita concorrente e a persistência. |

Para manter evidência de colaboração, ao mover um cartão acrescentar o nome de quem o executou, a data e uma ligação para o commit, revisão ou resultado do ensaio.

## Decisões e utilização de IA

O protótipo, a demonstração, os testes e a documentação desta proposta foram preparados com assistência de IA (ChatGPT/Codex). As validações técnicas descritas abaixo foram executadas sobre a proposta. A aceitação da tecnologia e a validação em sala cabem ao grupo.

| Decisão | Contributo da IA | Como se verificou | Estado |
| --- | --- | --- | --- |
| Adotar Python/Tkinter/SQLite para o ensaio de desktop. | Leu o enunciado e o trabalho de CVDA, comparou a opção local com WPF e uma aplicação web, e preparou o protótipo. | Arranque de Tk, autenticação nos quatro perfis e execução da demonstração de terminal. | Implementada na proposta, escolha do grupo em aberto. |
| Conservar as seis entidades e representar uma aplicação por pedido. | Traduziu a PL04 e o formulário da PL05 em SQL. | A submissão e a associação são atómicas. Uma falha induzida deixa a base sem pedidos incompletos. | Testada. |
| Reconstruir o histórico com os campos de cada etapa. | Implementou o registo da ação, autor e hora, incluindo a justificação da recusa. | Reabertura da base e comparação dos históricos de um pedido concluído e de outro rejeitado. | Testada. |
| Corrigir a seleção inicial na fila de TI. | Identificou o caso durante o ensaio das janelas e corrigiu o carregamento da tabela. | O teste gráfico entra como TI e conclui o pedido selecionado automaticamente. | Correção testada. |
| Preparar material de apresentação. | Redigiu o guião e produziu as imagens a partir de uma execução com dados fictícios. | Os dois resultados foram reproduzidos na interface e comparados com a demo de terminal. | Material pronto para ensaio do grupo. |

## Melhorias para outra fase

A primeira melhoria para uso em vários postos seria colocar a autorização e a base de dados num serviço central. Se o grupo passar a representar devoluções para correção ou reaberturas, uma tabela de eventos permitirá registar as várias visitas ao mesmo estado. Ambas as alterações mexem no âmbito atual e justificam uma nova revisão do modelo.

[Enunciado do módulo](../Ficheirostrabalho/DEVPROJ_Projeto_SUP.pdf) · [Enunciado do Grupo 1](../Ficheirostrabalho/DEVPROJ_SUP_G1.pdf) · [Resultados dos testes](validacao.md)
