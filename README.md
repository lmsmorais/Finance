# Finance Project

## Descrição

Este projeto é uma aplicação de controle financeiro composta por um backend em Spring Boot com persistência H2 e um frontend em React com Vite. A solução permite gerenciar despesas, categorias e visualizar um dashboard financeiro local.

## Estrutura do projeto

- `backend/` - API REST em Java Spring Boot
- `frontend/` - aplicação web React + Vite

## Pré-requisitos

- Java 17 ou superior
- Maven 3.x
- Node.js 18+ e npm
- Docker (opcional, apenas se desejar rodar o backend em container)

## Autenticação OAuth2

Este projeto agora inclui autenticação segura usando OAuth2 com JWT (JSON Web Tokens). 

### Características de segurança:
- ✅ Cadastro e login de usuários
- ✅ Criptografia de senha com BCrypt
- ✅ JWT stateless (sem sessão)
- ✅ Token com expiração de 24 horas
- ✅ Despesas privadas por usuário
- ✅ Validação de autorização em todas operações

### Como usar:

1. Acesse http://localhost:5173
2. Na primeira vez, clique em "Não tem conta? Cadastre-se"
3. Preencha email, senha e nome
4. Você será automaticamente logado e redirecionado para o dashboard
5. Suas despesas serão salvas apenas na sua conta
6. Clique em "Sair" para fazer logout

Para mais detalhes sobre a implementação, veja [OAUTH2.md](OAUTH2.md)

## Passo a passo para executar localmente

### 1. Rodar o backend

1. Abra um terminal e entre na pasta do backend:

```bash
cd backend
```

2. Instale as dependências e execute a aplicação:

```bash
mvn -DskipTests spring-boot:run
```

3. A API ficará disponível em:

```text
http://localhost:8082
```

4. Endpoints principais:

- `POST /auth/register` - Registrar novo usuário
- `POST /auth/login` - Fazer login
- `GET /expenses` - Listar despesas do usuário (requer token)
- `POST /expenses` - Criar despesa (requer token)
- `PUT /expenses/{id}` - Atualizar despesa (requer token)
- `DELETE /expenses/{id}` - Deletar despesa (requer token)
- `GET /h2-console` - Console H2

> Se preferir usar Docker, execute o backend com:
>
> ```bash
> docker run --rm -v "$PWD"/backend:/workspace -w /workspace -p 8082:8082 maven:3.9.6-eclipse-temurin-17 mvn -DskipTests spring-boot:run
> ```

### 2. Rodar o frontend

1. Abra outro terminal e entre na pasta do frontend:

```bash
cd frontend
```

2. Instale as dependências:

```bash
npm install
```

3. Execute o servidor de desenvolvimento:

```bash
npm run dev
```

4. A aplicação ficará disponível em:

```text
http://localhost:5173
```

## Fluxo de uso local

1. Inicie primeiro o backend em `http://localhost:8080`.
2. Em seguida, inicie o frontend em `http://localhost:5173`.
3. Abra o navegador em `http://localhost:5173` para acessar o painel da aplicação.
4. O frontend se comunica com o backend para listar, criar, atualizar e excluir despesas.

## Observações

- O backend usa o banco de dados H2 em memória/disco local.
- Se a aplicação não conseguir se conectar ao backend, verifique se o servidor Spring Boot está ativo e escutando na porta `8080`.
