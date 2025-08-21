# Proposta: RBAC simples com JWT e Gestão de Usuários

## Instruções

- Para toda a entrega de base de dados, entregar sua modelagem sugestão de ferramenta: [dbdiagram.io](https://dbdiagram.io/home)
- Estrutura e a arquitetura do projeto ficam abertas à escolha, sendo obrigatório apenas o uso das stacks:
  - **HTML**
  - **CSS (Tailwind)**
  - **JavaScript (Vanilla)**
  - **PHP > 7.2**
  - **nginx**
  - **MySQL**
- Utilizar o **Docker** para rodar o projeto localmente

---

## Objetivo

Criar um **painel administrativo** para gestão de usuários com controle de acesso por papéis (RBAC) e autenticação JWT.

---

## Escopo

### Autenticação

- Login via **email** e **senha**, retornando um token **JWT**.
- O token será usado para acessar as **rotas protegidas**.
- Endpoint para consultar os dados do usuário logado.

### Papéis (RBAC)

- **admin**: acesso total, pode criar, editar e excluir qualquer usuário.
- **operator**: pode listar e editar usuários comuns, mas **não pode** excluir ou alterar admins.
- **viewer**: pode apenas visualizar a lista e detalhes de usuários.

### Gestão de Usuários

- Ter uma tabela simples de usuários com:
  - `id`
  - `nome`
  - `email`
  - `telefone`
  - `papel`
  - `data de criação`
- Exclusão de usuários via **soft delete** (não remove do banco, apenas marca como excluído).
- Registro de **auditoria** para ações de criação, edição, exclusão e login _(Opcional)_.

---

## Telas mínimas

- **Login**: formulário simples de autenticação.
- **Lista de usuários**: tabela com filtros e paginação.
- **Formulário de usuário**: para criação e edição.
- **Perfil** _(Opcional)_: página mostrando os dados do usuário logado.

## Gera token JWT

Para gerar o `JWT_SECRET` você pode executar esse comando:

```bash
$ openssl rand -base64 64
```

---

## Banco de dados

![](./src/db-RBAC.png)

## Exemplo

![](./src/example.png)

### Stack Grafana Compose

```yaml
loki:
  image: grafana/loki:latest
  container_name: loki_service
  ports:
    - 3100:3100
  volumes:
    - ./infra/loki-config.yaml:/etc/loki/loki-config.yaml
  networks:
    - log_network

promtail:
  image: grafana/promtail:latest
  container_name: promtail_service
  volumes:
    - ./infra/promtail-config.yaml:/etc/promtail/config.yml
    - logs:/var/log
  networks:
    - log_network

grafana:
  image: grafana/grafana
  container_name: grafana_service
  ports:
    - 3000:3000
  networks:
    - log_network
```
