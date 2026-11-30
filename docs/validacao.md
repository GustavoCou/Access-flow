# Testes e validação

A 30 de novembro de 2026, a suíte concluiu **13 testes com sucesso** em Linux, com **Python 3.12.14, Tcl/Tk 9.0.4 e SQLite 3.53.1**. Dez testes exercitam as regras e a persistência. Três abrem as janelas da aplicação e acionam os mesmos controlos usados na apresentação. A execução com validação gráfica demorou cerca de 4,5 segundos. O ensaio presencial no computador da sala continua por fazer.

## Reproduzir

Na raiz, executar `py -3 -m unittest discover -s tests -v` em Windows ou `python3 -m unittest discover -s tests -v` em Linux/macOS. Cada cenário usa ficheiros temporários e contas fictícias. Para executar os treze, a sessão precisa de conseguir abrir uma janela Tk. Em terminais sem ambiente gráfico, os três testes de interface surgem como `skipped`.

| Requisito | Ensaio | Resultado observado |
| --- | --- | --- |
| UC01 / RF01 / RNF02 | Entrar com o email, tentar palavra-passe errada, desativar a conta e reutilizar uma sessão. | A conta ativa entra. Credenciais erradas, nova entrada da conta inativa e operações da sessão anterior são recusadas. |
| UC02 / RF02–03 | Submeter com aplicação ativa, tipo autorizado e motivo. Testar motivo em branco, 500 e 501 caracteres e uma aplicação entretanto desativada. | São aceites 500 caracteres. O motivo vazio, o excesso e as combinações inválidas são recusados. |
| UC03–04 / RNG01 e RNG05 | Consultar listas e pedir diretamente o detalhe de um número de outra equipa. Tentar decidir com outra gestora. | O colaborador vê só os seus pedidos. Cada gestor vê e decide apenas os da sua equipa. |
| UC04 / RNG03 | Confirmar a rejeição com caixa vazia. Repetir com texto e voltar como colaborador. | A primeira tentativa mantém **Pendente**. A segunda mostra **Rejeitado**, o autor, a hora e o texto da recusa. |
| UC05 / RNG02 e RNG04 | Tentar concluir antes da aprovação, concluir depois, repetir a operação e tentar reabrir uma rejeição. | Só um pedido aprovado passa a **Concluído**. Os dois estados finais impedem novas decisões. |
| RF08 / RNF03 | Fechar a ligação à base e voltar a abrir o mesmo ficheiro depois dos três passos. | A sequência **Ana → Rui → Inês** e as três datas continuam disponíveis. |
| UC06 / RF07 | Criar uma aplicação e uma conta, iniciar sessão com essa conta e pedir o novo acesso. | O catálogo e as credenciais ficam utilizáveis. O gestor atribuído vê o novo pedido. |
| Integridade | Provocar uma falha entre criar o pedido e ligá-lo à aplicação, e fazer duas ligações tentarem decidir o mesmo pedido. | A primeira operação é revertida por inteiro. No segundo ensaio apenas uma decisão fica gravada. |
| RNF01 | Abrir a lista de um gestor com 100 pedidos e acionar **Atualizar**. | O teste gráfico verifica que a atualização termina em menos de 3 segundos e que a tabela contém as 100 linhas. |

### Medição da lista

Numa medição adicional no mesmo ambiente local, fizeram-se **10 atualizações** com uma lista de **100 pedidos**, já com a sessão do gestor aberta. Mediu-se desde acionar **Atualizar** até a janela processar o redesenho. A mediana foi **2,09 ms** e o máximo **2,34 ms**. O tempo de arranque e o início de sessão ficam fora deste ensaio. O grupo pode repetir o teste de interface no portátil da apresentação.

### Problema encontrado na validação

Com um pedido aprovado na fila de TI, a tabela mostrava a linha, mas o detalhe e o botão **Concluir atribuição** só apareciam depois de a selecionar manualmente. A causa era o identificador vazio, que Tk interpretava como a raiz da tabela. A correção seleciona a primeira linha visível quando inexiste seleção anterior. O teste gráfico dos dois percursos entra como TI e conclui o pedido logo após abrir a fila.

[Código dos testes de regras e dados](../tests/test_workflow.py) · [Código dos testes de interface](../tests/test_desktop.py)
