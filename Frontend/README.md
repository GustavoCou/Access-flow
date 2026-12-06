# AccessFlow · Frontend

Os ficheiros de `public/` constituem a interface estática e usam diretamente `http://mc.gushub.net:3000/api/`. Para a disponibilizar com a configuração atual da API, a equipa pode servir esse diretório no mesmo protocolo, domínio e porta da API. O endereço de publicação da interface está por definir.

Abrir `index.html` por duplo clique permite ver a interface. O navegador bloqueia o login porque a API não autoriza pedidos dessa origem por CORS. Para servir a interface noutro endereço, a API terá de permitir essa origem. Uma interface publicada em HTTPS também precisa de uma API acessível por HTTPS.

### Demonstração verificada em 6 de dezembro de 2026

O colaborador entra, abre **Novo pedido**, escolhe aplicações e indica o motivo. O gestor abre **Pedidos da equipa** para aprovar ou recusar. A recusa exige justificação. TI abre **Pedidos a concluir** e confirma a atribuição simulada. Em **Os meus pedidos**, o colaborador consulta o resultado. O perfil Administrador recebe uma indicação de que a API não disponibiliza operações administrativas.

No Chrome, usando as contas da coleção Insomnia da aula e a API alojada, o pedido de teste #11 terminou rejeitado com a justificação visível ao colaborador. O pedido #12 passou pela aprovação do gestor e terminou concluído por TI. A validação incluiu o catálogo com quatro aplicações, a entrada dos quatro perfis e o formulário em largura de 390 px. O histórico de eventos fica para uma fase posterior.

A validação acima foi feita com um encaminhamento local que foi entretanto retirado. A publicação estática na origem da API aguarda validação. A interface usa JavaScript nativo e o tema [Flatly do Bootswatch](https://bootswatch.com/flatly/) para Bootstrap 5.3.8, distribuído sob a licença MIT.
