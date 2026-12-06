# AccessFlow · Frontend

Com o Docker Desktop em execução, a partir da raiz do repositório:

```powershell
docker compose -f Frontend/compose.yaml up -d
```

Abra http://127.0.0.1:18081/ e use uma conta de demonstração da API. Para parar o servidor, execute `docker compose -f Frontend/compose.yaml down`.

O Nginx serve os ficheiros estáticos de `public/` e encaminha `/api/` para `http://mc.gushub.net:3000/api/`. A demonstração depende desse servidor e da ligação à Internet. O trajeto até à API usa HTTP. Utilize apenas contas de demonstração. O login identifica o perfil na interface e a identidade fica em memória até sair ou recarregar a página. O controlo das ações no servidor depende das permissões implementadas na API.

A interface usa JavaScript nativo e o tema [Flatly do Bootswatch](https://bootswatch.com/flatly/) para Bootstrap 5.3.8, distribuído sob a licença MIT. Pode servir o mesmo diretório com outro servidor HTTP que encaminhe o prefixo `/api/` para o mesmo destino.
