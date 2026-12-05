# RAG Chatbot Backend

Express and TypeScript API for RAG Chatbot. It provides cookie-based authentication, document upload and retrieval, and chat endpoints. PostgreSQL with pgvector stores users, chats, documents, and embeddings; Ollama generates embeddings and Groq generates answers.

## Requirements

- Node.js and npm
- Docker Compose (or a PostgreSQL 16 instance with the pgvector extension)
- Ollama
- A Groq API key

## Setup

1. Start the database and Ollama services from the repository root:

   ```sh
   docker compose up -d db ollama
   ```

2. Install backend dependencies and configure the environment:

   ```sh
   cd backend
   npm ci
   ```

   Copy `.env.example` to `.env`, then set `DATABASE_URL`, a private `JWT_SECRET`, and `GROQ_API_KEY`. The default database service in `docker-compose.yaml` is available at `localhost:5433`; use a PostgreSQL URL such as:

   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5433/rag_db?schema=public
   ```

   Keep `.env` private and do not use the example JWT secret outside local development.

3. Pull the configured embedding model:

   ```sh
   ollama pull nomic-embed-text
   ```

   If you change `OLLAMA_EMBEDDING_MODEL`, use a model that produces 768-dimensional embeddings.

4. Apply the database migrations and generate the Prisma client:

   ```sh
   npm run db:migrate
   npm run db:generate
   ```

## Run

Start the development server with automatic reload:

```sh
npm run dev
npm run worker
```

The API listens on port `8080` by default; set `PORT` to change it. To compile and run the production build:

```sh
npm run build
npm start
```

## API overview

All routes are prefixed with `/api`. Authenticated routes use the `access_token` HTTP-only cookie set by registration or login.

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register an account |
| `POST` | `/api/auth/login` | Log in |
| `POST` | `/api/auth/logout` | Clear the login cookie |
| `GET` | `/api/auth/user-profile` | Get the current user |
| `POST` | `/api/doc/upload` | Upload a document as multipart field `doc_file` |
| `POST` | `/api/doc/ask` | Ask a question; JSON body: `{"question":"..."}` |
| `POST`, `GET` | `/api/chat` | Create a chat or list the current user's chats |
| `GET`, `PATCH`, `DELETE` | `/api/chat/:chatId` | Read, rename, or delete a chat |
| `POST` | `/api/chat/:chatId/messages/send` | Send a message; JSON body: `{"message":"..."}` |

Supported document formats include PDF, DOC, DOCX, plain text, and Markdown.
