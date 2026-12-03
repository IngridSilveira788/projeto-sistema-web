
# Lumière Beauty — Sistema de Agendamento

## Sobre o projeto

O **Lumière Beauty** é um sistema web de agendamento de serviços de salão de beleza. Seu objetivo é facilitar o agendamento de horários, permitindo que os clientes consultem os serviços disponíveis, escolham datas e horários e acompanhem seus agendamentos.

O sistema também possui uma área administrativa, na qual o administrador pode cadastrar, editar e excluir serviços, além de visualizar e gerenciar os agendamentos realizados pelos clientes.

O projeto foi desenvolvido utilizando React no frontend, Node.js e Express no backend e MongoDB como banco de dados.

## Acesso ao sistema

### Links para execução local

| Parte do sistema | Link |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3000 |
| API | http://localhost:3000/api |
| Verificação do servidor | http://localhost:3000/ |
| Repositório GitHub | https://github.com/IngridSilveira788/projeto-sistema-web |

**Observação:** os links localhost funcionam enquanto o frontend e o backend estiverem em execução no computador. Caso a porta 5173 esteja ocupada, o Vite poderá iniciar em outra porta, como 5174 ou 5175. Nesse caso, utilize o endereço informado no terminal.

## Login do administrador para avaliação

Para acessar o painel administrativo e testar as funcionalidades do sistema, utilize a conta de demonstração:

- **E-mail:** admin1234@gmail.com
- **Senha:** admin1234

Essa conta é destinada exclusivamente à demonstração e avaliação acadêmica. Não utilize essas credenciais em produção. Altere a senha e remova as credenciais de demonstração do README antes de disponibilizar o sistema publicamente.

Para testar como cliente, basta realizar um cadastro pela tela de registro. Os novos usuários são cadastrados com perfil de cliente.

## Funcionalidades

### Área do cliente

- Cadastro de novos usuários.
- Login e autenticação.
- Visualização dos serviços disponíveis.
- Escolha de serviços para agendamento.
- Seleção de data e horário.
- Consulta dos próprios agendamentos.
- Cancelamento de agendamentos.
- Validação para evitar conflitos de horários.

### Área administrativa

- Login com perfil de administrador.
- Acesso ao painel administrativo.
- Cadastro de serviços.
- Edição de serviços cadastrados.
- Exclusão de serviços.
- Visualização dos agendamentos dos clientes.
- Edição de informações dos agendamentos.
- Cancelamento e exclusão de agendamentos.

### Segurança

- Autenticação utilizando JWT.
- Senhas protegidas com hash bcrypt.
- Controle de acesso por perfil de usuário.
- Rotas protegidas por middleware de autenticação.
- Envio automático do token no cabeçalho Authorization das requisições autenticadas.

## Tecnologias utilizadas

### Frontend
- React
- Vite
- JavaScript
- Axios
- React Router
- CSS

### Backend
- Node.js
- Express
- JavaScript
- Mongoose
- MongoDB
- JSON Web Token (JWT)
- bcrypt
- dotenv
- CORS

### Banco de dados
- MongoDB Atlas

## Como executar o projeto

### Pré-requisitos

Antes de iniciar, é necessário ter instalado:

- Node.js
- npm
- Git (opcional)
- Acesso ao MongoDB configurado para o projeto.

### 1. Clonar o repositório

Abra o terminal e execute:

```bash
git clone https://github.com/IngridSilveira788/projeto-sistema-web.git
```

Entre na pasta do projeto:

```bash
cd projeto-sistema-web
```

### 2. Configurar e iniciar o backend

Abra um terminal e acesse a pasta backend:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

Configure o arquivo `.env` dentro da pasta backend com as variáveis necessárias:

```env
PORT=3000
MONGODB_URI=sua_string_de_conexao_do_mongodb
JWT_SECRET=sua_chave_secreta
CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175
```

**Importante:** substitua os valores de exemplo pelos dados reais do ambiente. Não compartilhe nem envie o arquivo `.env` para o GitHub.

Inicie o servidor:

```bash
npm run dev
```

Quando estiver funcionando, deverá aparecer uma mensagem informando que o MongoDB foi conectado e que o servidor está rodando em:

http://localhost:3000

### 3. Configurar e iniciar o frontend

Abra um segundo terminal, mantendo o backend em execução.

Acesse a pasta frontend:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Inicie a aplicação:

```bash
npm run dev
```

O terminal apresentará o endereço para abrir o frontend. Normalmente:

http://localhost:5173

### 4. Acessar o sistema

1. Abra o endereço do frontend no navegador.
2. Para testar a área administrativa, entre com o e-mail e a senha de demonstração informados neste README.
3. No painel administrativo, consulte e gerencie os serviços e agendamentos.
4. Para testar a área do cliente, faça um cadastro.
5. Entre com a conta de cliente, escolha um serviço e realize um agendamento.
6. Acesse **Meus Agendamentos** para consultar os horários registrados.

## API

O backend disponibiliza uma API REST para comunicação com o frontend.

O endereço-base da API é:

http://localhost:3000/api

Os principais recursos são:

- **Autenticação:** cadastro e login de usuários.
- **Serviços:** consulta e gerenciamento dos serviços do salão.
- **Agendamentos:** criação, consulta, atualização, cancelamento e exclusão de agendamentos.

Os caminhos e métodos específicos podem ser consultados nos arquivos de rotas localizados em `backend/src/routes`.

## Estrutura do projeto

```text
projeto-sistema-web/
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   │
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   │
│   └── package.json
│
└── README.md
```

## Testes

Para executar os testes automatizados do backend:

```bash
cd backend
npm test
```

Para verificar a compilação de produção do frontend:

```bash
cd frontend
npm run build
```

## Considerações finais

O Lumière Beauty foi desenvolvido com o propósito de oferecer uma solução prática para o gerenciamento de serviços e agendamentos de um salão de beleza.

A aplicação contempla dois perfis de acesso, cliente e administrador, com funcionalidades específicas para cada um, autenticação de usuários, gerenciamento de serviços e controle de agendamentos.

O projeto busca demonstrar a integração entre frontend, backend e banco de dados, aplicando conceitos de desenvolvimento web, APIs REST, autenticação e controle de permissões.
