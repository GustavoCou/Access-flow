# AccessFlow · Frontend

Abra `public/index.html` por duplo clique no Chrome e entre com uma conta de demonstração da API alojada. Mantenha os ficheiros de `public/` juntos. A interface comunica diretamente com `http://mc.gushub.net:3000/api/` e precisa de ligação à Internet.

No teste de 6 de dezembro de 2026, o login, a consulta e a submissão funcionaram a partir do ficheiro local. O pedido #13 foi submetido pelo colaborador e apareceu como **Pendente** tanto em **Os meus pedidos** como em **Pedidos da equipa**. A resposta CORS do servidor autorizava `GET`, `POST` e `PUT`. Em 7 de dezembro, verificámos que a API alojada já autorizava `PATCH` e `DELETE` por CORS.

### Demonstração verificada em 6 de dezembro de 2026

O colaborador entra, abre **Novo pedido**, escolhe aplicações e indica o motivo. O gestor abre **Pedidos da equipa** para aprovar ou recusar. A recusa exige justificação. TI abre **Pedidos a concluir** e confirma a atribuição simulada. Em **Os meus pedidos**, o colaborador consulta o resultado. Com a conta de demonstração `admin`, introduza o número do pedido em **Apagar pedido** e confirme a eliminação definitiva. A API atual permite a eliminação individual e restringe a listagem do administrador.

No Chrome, usando as contas da coleção Insomnia da aula e a API alojada, o pedido de teste #11 terminou rejeitado com a justificação visível ao colaborador. O pedido #12 passou pela aprovação do gestor e terminou concluído por TI. A validação incluiu o catálogo com quatro aplicações, a entrada dos quatro perfis e o formulário em largura de 390 px. O histórico de eventos fica para uma fase posterior.

Os percursos dos pedidos #11 e #12 foram testados com um encaminhamento local que foi entretanto retirado. A interface usa JavaScript nativo e o tema [Flatly do Bootswatch](https://bootswatch.com/flatly/) para Bootstrap 5.3.8, distribuído sob a licença MIT.
