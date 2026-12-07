# AccessFlow · Frontend

Abra `public/index.html` no Chrome e entre com uma conta de demonstração da API alojada. A interface usa JavaScript nativo e o tema [Flatly](https://bootswatch.com/flatly/) para Bootstrap. O endereço da API está em `public/env.js`.

## Publicar num servidor

Copie o conteúdo de `public/` para um servidor de ficheiros estáticos. Para escolher a API, edite `env.js` ou, antes de publicar, execute na pasta `Frontend`:

```powershell
Copy-Item .env.example .env
# Edite ACCESSFLOW_API_BASE em .env
py -3 configure.py
```

O script lê `.env` e gera `public/env.js`. O valor `/api/` usa a origem do site. Para outra origem, indique o URL completo. A API precisa de permitir a origem, os métodos e o cabeçalho Content-Type por CORS. Uma página HTTPS precisa de uma API HTTPS. Esta configuração é pública e deve conter apenas o endereço da API.

## Demonstração pelo ficheiro HTML

1. Entre como `colaborador`. Em **Novo pedido**, escolha uma aplicação disponível, escreva o motivo e submeta. Anote o número apresentado.
2. Saia e entre como `gestor`. Em **Pedidos por decidir**, localize esse número, leia o motivo e confirme **Aprovar**.
3. Entre como `it`. Em **Pedidos a concluir**, confirme a atribuição simulada. Volte à conta do colaborador e consulte as datas de submissão e conclusão.
4. Para demonstrar a rejeição, faça outro pedido com uma aplicação disponível. O gestor escolhe **Rejeitar** e indica o motivo. A justificação fica visível ao colaborador e a aplicação volta a estar disponível para um novo pedido.
5. Para testar os rascunhos, preencha o formulário e use os botões Anterior e Seguinte do navegador ou recarregue o separador. A identidade e o rascunho são guardados no separador. **Sair** limpa a identidade e o rascunho. A palavra-passe nunca é guardada pela aplicação.

Para verificar as duas equipas, use os pares `colaborador` / `gestor` e `colaborador2` / `gestor2`. Cada gestor consulta os pedidos pendentes da própria equipa. As filas podem estar vazias após uma decisão.

## Catálogo de aplicações

Entre como `it` ou `admin` e abra **Aplicações**. O catálogo lista as aplicações ativas. Em **Criar aplicação**, indique um nome (até 100 caracteres) e uma descrição (até 300). Para retirar uma aplicação dos novos pedidos, escolha **Desativar** e confirme o nome. As referências nos pedidos anteriores são preservadas. Depois de uma resposta incerta, use **Atualizar** para verificar o resultado antes de repetir.

## Submissões sem confirmação

O formulário bloqueia durante o envio. Se a resposta se perder, volte à lista e atualize. O frontend procura um novo pedido com as mesmas aplicações e motivo. Enquanto a gravação for incerta, impede outro envio nesse separador. Só o backend pode garantir uma única criação entre separadores ou dispositivos, por exemplo com uma chave de idempotência. As aplicações de pedidos pendentes, aprovados ou concluídos ficam fora das escolhas disponíveis.

## Eliminação pelo administrador

Introduza o número do pedido. A confirmação exige o nome do colaborador e as aplicações devolvidos pela API. A versão alojada verificada em 7 de dezembro de 2026 permite apagar pelo número, mas recusa ao administrador a listagem que fornece esses detalhes. Enquanto essa consulta estiver indisponível, a interface bloqueia a eliminação. Para concluir a integração, a API precisa de disponibilizar esses dados ao administrador autenticado.
