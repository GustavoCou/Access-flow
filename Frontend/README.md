# AccessFlow · Frontend

Com o Docker Desktop em execução, a partir da raiz do repositório:

```powershell
docker compose -f Frontend/compose.yaml up -d
```

Abra http://127.0.0.1:18081/ e use uma conta de demonstração da API. Para parar o servidor, execute `docker compose -f Frontend/compose.yaml down`.

O Nginx serve os ficheiros estáticos de `public/` e encaminha `/api/` para `http://mc.gushub.net:3000/api/`. A demonstração depende desse servidor e da ligação à Internet. O trajeto até à API usa HTTP. Utilize apenas contas de demonstração. O login identifica o perfil na interface e a identidade fica em memória até sair ou recarregar a página. O controlo das ações no servidor depende das permissões implementadas na API.

### Demonstração verificada em 6 de dezembro de 2026

O colaborador entra, abre **Novo pedido**, escolhe aplicações e indica o motivo. O gestor abre **Pedidos da equipa** para aprovar ou recusar. A recusa exige justificação. TI abre **Pedidos a concluir** e confirma a atribuição simulada. Em **Os meus pedidos**, o colaborador consulta o resultado. O perfil Administrador recebe uma indicação de que a API não disponibiliza operações administrativas.

No Chrome, usando as contas da coleção Insomnia da aula e a API alojada, o pedido de teste #11 terminou rejeitado com a justificação visível ao colaborador. O pedido #12 passou pela aprovação do gestor e terminou concluído por TI. A validação incluiu o catálogo com quatro aplicações, a entrada dos quatro perfis e o formulário em largura de 390 px. O histórico de eventos fica para uma fase posterior.

A interface usa JavaScript nativo e o tema [Flatly do Bootswatch](https://bootswatch.com/flatly/) para Bootstrap 5.3.8, distribuído sob a licença MIT. Pode servir o mesmo diretório com outro servidor HTTP que encaminhe o prefixo `/api/` para o mesmo destino.
