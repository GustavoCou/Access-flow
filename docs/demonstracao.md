# Guião de demonstração

**Duração prevista de 12 minutos.** A história acompanha a Ana, que precisa de consultar um relatório de vendas e pede um nível de acesso excessivo ao CRM. Usa a mesma janela para trocar de conta. Todos os nomes e aplicações são fictícios.

[Descarregar o guia ilustrado em PDF](guia-demonstracao.pdf) · [Ver a demonstração animada](media/demonstracao.gif)

## Preparar o ensaio

1. Na raiz do projeto, abre `py -3 -m accessflow --db ensaio-01.db` no Windows ou `python3 -m accessflow --db ensaio-01.db` em Linux/macOS. Usa um nome de ficheiro novo se quiseres começar com a lista vazia.
2. A palavra-passe de todas as contas iniciais é `Demo-Acesso1!`. Prepara os utilizadores `ana`, `rui` e `ines`. Guarda `sofia` e `admin` para as verificações finais.
3. Anota os números dos dois pedidos criados. Numa base nova são **#1** e **#2**. Numa base já usada, segue os números apresentados pela janela.

## O que mostrar

| Tempo | Perfil e ação | O que o público deve conseguir verificar |
| --- | --- | --- |
| 00–01 min | Apresentar o problema. Antes do AccessFlow, o pedido, a decisão e a confirmação de TI seguiam por email. | O objetivo é responder a duas perguntas concretas. Quem tem o pedido agora? Quem tomou a última decisão? |
| 01–03 min | `ana` abre **Novo pedido**, escolhe **Atlas BI / Leitura**, escreve «Preciso de consultar o relatório semanal de vendas.» e clica em **Submeter**. Cria outro para **Nexo CRM / Administração** com «Preciso de consultar as fichas dos clientes da minha carteira.» | Os dois pedidos aparecem como **Pendente**. Selecionar um deles mostra a hora UTC e o nome de Ana. |
| 03–05 min | Terminar sessão. `rui` abre **Pedidos da equipa**, seleciona o número do **Atlas BI** e clica em **Aprovar**. | O estado muda para **Aprovado**. O novo evento identifica Rui. O acesso ainda aguarda TI. |
| 05–07 min | Ainda como `rui`, selecionar **Nexo CRM**, clicar em **Rejeitar** e tentar confirmar com a caixa vazia. Depois escrever «A consulta de fichas de cliente só exige Leitura. Submete um novo pedido com esse tipo de acesso.» e confirmar. | A primeira tentativa pede uma justificação. A segunda fecha o pedido como **Rejeitado**. |
| 07–08 min | `ines` abre **Atribuição de acessos**, filtra por **Aprovado**, seleciona **Atlas BI** e clica em **Concluir atribuição**. Mudar o filtro para **Concluído**. | TI vê o Atlas BI. O pedido recusado fica fora da sua fila. A conclusão regista Inês e a hora. |
| 08–09 min | `ana` regressa a **Os meus pedidos**. Abrir o detalhe do primeiro número e depois o do segundo. | No primeiro aparecem **Ana, Rui e Inês**. No segundo aparecem **Ana, Rui** e a justificação completa. |
| 09–10 min | Entrar como `sofia`, gestora de outra equipa. Depois, como `admin`, abrir o separador **Aplicações**. | Os pedidos de Ana ficam fora da lista de Sofia. O administrador pode gerir o catálogo. |
| 10–12 min | Explicar a escolha do desktop, as seis entidades e a correção descrita no registo de desenvolvimento. Terminar com a limitação de usar um só computador e a melhoria para vários postos. | O grupo consegue relacionar uma decisão de desenho, um teste e uma melhoria com o que acabou de demonstrar. |

## Resultado esperado numa base nova

| Pedido | Percurso | Resultado visível para Ana |
| --- | --- | --- |
| #1 · Atlas BI · Leitura | Submetido por Ana Silva, aprovado por Rui Costa, concluído por Inês Rocha | **Concluído** e três intervenções datadas. |
| #2 · Nexo CRM · Administração | Submetido por Ana Silva, rejeitado por Rui Costa | **Rejeitado**, duas intervenções datadas e motivo da recusa. |

Se o projetor ou a sessão gráfica estiver indisponível, corre `py -3 -m accessflow --demo` ou `python3 -m accessflow --demo`. O terminal reproduz os percursos com as regras reais e cria uma base temporária diferente em cada execução. Para retomar um ensaio gráfico, volta a abrir o mesmo ficheiro com `--db`.
