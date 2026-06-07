# Guia de Testes - Autenticação OAuth2

## Pré-requisitos
- Backend rodando em http://localhost:8082
- Frontend rodando em http://localhost:5173
- Maven 3.x e JDK 17+
- Node.js 18+ e npm

## Teste completo da aplicação

### 1. Iniciar o backend
```bash
cd backend
mvn -DskipTests spring-boot:run
```
Aguarde até ver a mensagem: `Started BackendApplication`

### 2. Iniciar o frontend em outro terminal
```bash
cd frontend
npm install  # Execute apenas na primeira vez
npm run dev
```

### 3. Testes de funcionalidade

#### Teste 1: Registrar novo usuário
1. Abra http://localhost:5173
2. Deve aparecer a página de login
3. Clique em "Não tem conta? Cadastre-se"
4. Preencha:
   - Email: `usuario@example.com`
   - Senha: `senha123`
   - Nome: `João Silva`
5. Clique em "Cadastrar"
6. **Esperado:** Você é redirecionado para o Dashboard com mensagem "Olá, João Silva!"

#### Teste 2: Adicionar despesa
1. No Dashboard, preencha:
   - Mês: Janeiro
   - Ano: 2024
   - Descrição: Compras no supermercado
   - Valor: 150.50
2. Clique em "Adicionar"
3. **Esperado:** Despesa aparece na coluna do mês

#### Teste 3: Editar despesa
1. Na despesa criada, clique em "Editar"
2. Altere a descrição para: Compras na feira
3. Altere o valor para: 120.75
4. Clique em "Salvar"
5. **Esperado:** Despesa é atualizada com novos valores

#### Teste 4: Deletar despesa
1. Clique em "Excluir" em qualquer despesa
2. **Esperado:** Despesa desaparece da lista

#### Teste 5: Logout e Login
1. Clique em "Sair" no topo direito
2. **Esperado:** Você é redirecionado para a página de login
3. Abra http://localhost:5173 novamente
4. **Esperado:** Página de login aparece (token foi removido)
5. Faça login com:
   - Email: `usuario@example.com`
   - Senha: `senha123`
6. **Esperado:** Você acessa o Dashboard com suas despesas intactas

#### Teste 6: Criar múltiplos usuários
1. Logout (Sair)
2. Registre outro usuário:
   - Email: `maria@example.com`
   - Senha: `senha456`
   - Nome: `Maria Santos`
3. Adicione uma despesa
4. Logout
5. Login com `usuario@example.com` / `senha123`
6. **Esperado:** Você vê apenas suas despesas, não as de Maria

#### Teste 7: Verificar segurança (token JWT)
1. Abra Developer Tools (F12)
2. Vá para "Application" → "Local Storage"
3. Procure por `auth_token`
4. **Esperado:** Um token JWT longo aparece
5. Copie o token e decodifique em https://jwt.io
6. **Esperado:** Você vê seu email e userId no payload

#### Teste 8: Tentar acessar API sem token
Use curl ou Postman:
```bash
curl http://localhost:8082/expenses
```
**Esperado:** Erro 403 (Forbidden)

#### Teste 9: Tentar login com senha errada
1. Na página de login, preencha:
   - Email: `usuario@example.com`
   - Senha: `senhaerrada`
2. Clique em "Entrar"
3. **Esperado:** Mensagem de erro "Failed to login"

#### Teste 10: Email já registrado
1. Tente se registrar com um email já existente
2. **Esperado:** Mensagem de erro "Email already registered"

### 4. Testes com cURL (opcional)

#### Registrar via API
```bash
curl -X POST http://localhost:8082/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@example.com",
    "password": "teste123",
    "name": "Teste User"
  }'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "email": "teste@example.com",
  "name": "Teste User",
  "userId": 2
}
```

#### Login via API
```bash
curl -X POST http://localhost:8082/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@example.com",
    "password": "teste123"
  }'
```

#### Listar despesas com token
```bash
# Substitua TOKEN pelo token JWT recebido
curl -X GET http://localhost:8082/expenses \
  -H "Authorization: Bearer TOKEN"
```

#### Criar despesa
```bash
curl -X POST http://localhost:8082/expenses \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Almoço",
    "value": 45.90,
    "month": "Janeiro",
    "year": 2024
  }'
```

### 5. Teste de banco de dados

1. Acesse o H2 Console:
   - URL: http://localhost:8082/h2-console
   - Credenciais: sa / (deixar em branco)

2. Execute queries para verificar dados:
```sql
-- Ver todos os usuários
SELECT * FROM users;

-- Ver todas as despesas
SELECT e.*, u.email FROM expense e
JOIN users u ON e.user_id = u.id;

-- Ver despesas de um usuário específico
SELECT * FROM expense WHERE user_id = 1;
```

### 6. Troubleshooting

#### Frontend não conecta ao backend
- Verifique se backend está rodando em :8082
- Verifique se frontend está em :5173
- Limpe cache: Ctrl+Shift+Delete

#### Token expirado
- O token expira em 24 horas
- Faça logout e login novamente

#### Erro "CORS"
- Verifique se @CrossOrigin está configurado corretamente
- Frontend e backend devem estar em hosts diferentes

#### Banco de dados H2 resetado
- H2 em memória é resetado ao reiniciar
- Todos os usuários e despesas serão perdidos
- Para persistência, use banco de dados real

### 7. Limpeza de dados

Para resetar tudo:
1. Pare o backend
2. Limpe localStorage no frontend (DevTools → Application → Local Storage)
3. Reinicie o backend
4. Acesse http://localhost:5173

## Checklist de Testes

- [ ] Registrar novo usuário
- [ ] Login com sucesso
- [ ] Login com password incorreta
- [ ] Adicionar despesa
- [ ] Editar despesa
- [ ] Deletar despesa
- [ ] Logout e verificar redirecionamento
- [ ] Login novamente e ver despesas
- [ ] Criar segundo usuário
- [ ] Verificar isolamento de dados entre usuários
- [ ] Verificar token JWT em localStorage
- [ ] Testar API endpoints com cURL
- [ ] Acessar H2 Console
- [ ] Testar requisição sem token (deve falhar)

## Notas Importantes

1. **Senha em plano texto é inseguro**: Use HTTPS em produção
2. **Secret key padrão**: Mude `jwt.secret` em produção
3. **H2 em memória**: Use PostgreSQL/MySQL para produção
4. **CORS**: Ajuste origins para produção
5. **Token expiration**: Considere implementar refresh token

## Performance

- Tempo típico de login: < 200ms
- Tempo típico de listar despesas: < 100ms
- Timeout de token: 24 horas
