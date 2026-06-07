# Autenticação OAuth2 com JWT

## Implementação realizada

Este documento descreve a implementação de autenticação OAuth2 com JWT (JSON Web Tokens) na aplicação Finance.

### Mudanças no Backend

#### 1. Dependências adicionadas (pom.xml)
- Spring Security
- JWT (JJWT) para geração e validação de tokens

#### 2. Novos componentes de segurança

**Models:**
- `User.java` - Entidade que representa um usuário no sistema

**Services:**
- `AuthService.java` - Serviço de autenticação com métodos para register e login
- `JwtService.java` - Serviço JWT para geração e validação de tokens

**Security:**
- `SecurityConfig.java` - Configuração do Spring Security com JWT stateless
- `JwtAuthenticationFilter.java` - Filtro que intercepta requisições para validar o token JWT

**Controllers:**
- `AuthController.java` - Endpoints de autenticação:
  - `POST /auth/register` - Registrar novo usuário
  - `POST /auth/login` - Fazer login

**Repositories:**
- `UserRepository.java` - Repositório JPA para operações com usuários

**DTOs:**
- `AuthRequest.java` - DTO para requisições de login/registro
- `AuthResponse.java` - DTO para resposta com token e dados do usuário

#### 3. Mudanças no modelo Expense
- Adicionado campo `user` como relacionamento ManyToOne
- Todas as despesas agora são associadas ao usuário que a criou

#### 4. Mudanças no ExpenseController
- Todos os endpoints agora requerem autenticação (Bearer Token)
- As despesas são filtradas por usuário logado
- Validação de autorização: um usuário só pode acessar suas próprias despesas

#### 5. Configurações (application.properties)
```properties
jwt.secret=mySecretKeyForJWTTokenGenerationAndValidation1234567890
jwt.expiration=86400000  # 24 horas em milissegundos
```

### Mudanças no Frontend

#### 1. Novo contexto de autenticação (AuthContext.tsx)
- Gerencia estado de autenticação
- Fornece funções: login, register, logout
- Armazena token JWT em localStorage
- Verifica autenticação ao carregar a aplicação

#### 2. Páginas de autenticação
- `LoginPage.tsx` - Página com formulário de login e registro
- Interface com abas para alternar entre login e cadastro
- Tratamento de erros de autenticação

#### 3. Proteção de rotas
- `PrivateRoute.tsx` - Componente que protege rotas privadas
- Redireciona usuário não autenticado para login
- Mostra loading enquanto verifica autenticação

#### 4. Atualização do API client (api.ts)
- Todas as requisições incluem token JWT no header `Authorization: Bearer <token>`
- Token é armazenado e recuperado de localStorage
- Novos endpoints: `login()` e `register()`

#### 5. Dashboard atualizado
- Exibe nome do usuário logado
- Botão "Sair" para logout
- Integração com AuthContext para gerenciar sessão

### Fluxo de autenticação

1. **Cadastro:**
   - Usuário acessa a aplicação
   - Se não está autenticado, é redirecionado para LoginPage
   - Clica em "Não tem conta? Cadastre-se"
   - Preenche email, senha e nome
   - Sistema cria usuário com senha criptografada (BCrypt)
   - Sistema retorna JWT token
   - Token é armazenado em localStorage
   - Usuário é redirecionado para Dashboard

2. **Login:**
   - Usuário preenche email e senha
   - Sistema valida credenciais
   - Se válido, retorna JWT token
   - Token é armazenado e usuário acessa Dashboard

3. **Requisições autenticadas:**
   - Todos os requests à API incluem `Authorization: Bearer <token>`
   - Server valida token e extrai informações do usuário
   - Despesas são filtradas por usuário
   - Operações (CRUD) verificam se usuário é dono do recurso

4. **Logout:**
   - Usuário clica em "Sair"
   - Token é removido de localStorage
   - Usuário é redirecionado para login

### Endpoints da API

#### Autenticação

```bash
# Registro
POST /auth/register
Content-Type: application/json

{
  "email": "usuario@example.com",
  "password": "senha123",
  "name": "Nome do Usuário"
}

Response:
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "email": "usuario@example.com",
  "name": "Nome do Usuário",
  "userId": 1
}

# Login
POST /auth/login
Content-Type: application/json

{
  "email": "usuario@example.com",
  "password": "senha123"
}

Response:
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "email": "usuario@example.com",
  "name": "Nome do Usuário",
  "userId": 1
}
```

#### Despesas (requer autenticação)

```bash
# Listar despesas do usuário
GET /expenses
Authorization: Bearer <token>

# Criar despesa
POST /expenses
Authorization: Bearer <token>
Content-Type: application/json

{
  "description": "Compras",
  "value": 150.00,
  "month": "Janeiro",
  "year": 2024
}

# Atualizar despesa
PUT /expenses/{id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "description": "Compras atualizadas",
  "value": 200.00,
  "month": "Janeiro",
  "year": 2024
}

# Deletar despesa
DELETE /expenses/{id}
Authorization: Bearer <token>
```

### Segurança implementada

1. **Criptografia de senha**: Usando BCrypt
2. **JWT Stateless**: Sem necessidade de sessão no servidor
3. **Token expiration**: 24 horas
4. **Authorization check**: Cada operação verifica se usuário é dono do recurso
5. **CORS protegido**: Apenas localhost:5173 pode acessar
6. **CSRF desabilitado**: Para APIs sem estado de sessão

### Como testar

#### 1. Iniciar o backend:
```bash
cd backend
mvn spring-boot:run
```
Backend rodarà em http://localhost:8082

#### 2. Iniciar o frontend:
```bash
cd frontend
npm install
npm run dev
```
Frontend rodarà em http://localhost:5173

#### 3. Usar a aplicação:
1. Abra http://localhost:5173
2. Cadastre uma nova conta
3. Adicione despesas
4. Faça logout e teste o login
5. Verifique que despesas são privadas por usuário

### Variáveis de ambiente importantes

**Backend (application.properties):**
- `jwt.secret` - Chave secreta para assinar tokens (MUDE EM PRODUÇÃO!)
- `jwt.expiration` - Tempo de expiração do token em ms

**Frontend (vite-env.d.ts):**
- `VITE_API_BASE` - URL base da API (padrão: http://localhost:8082)

### Próximos passos recomendados

1. **Refresh tokens**: Implementar refresh token para renovar sessão sem pedir credenciais
2. **OAuth2 com provedores**: Integrar com Google, GitHub, etc.
3. **Two-factor authentication**: Adicionar autenticação de dois fatores
4. **Roles e permissões**: Sistema de papéis (admin, user, etc.)
5. **API key**: Para acesso programático
