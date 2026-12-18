# TaskFlow — React + Node.js + MongoDB

A small full-stack task manager built for React/Node.js and Docker practice.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB
- Containerization: Dockerfiles for both apps + root `docker-compose.yml`

## Run with Docker (recommended)
From the project root:

```bash
docker compose up --build
```

Open:
- Frontend: http://localhost:5174
- Backend health: http://localhost:5000/api/health

Stop:

```bash
docker compose down
```

Remove the database volume too:

```bash
docker compose down -v
```

## Run without Docker
You need Node.js 20+ and MongoDB running locally.

Terminal 1:
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Terminal 2:
```bash
cd client
npm install
npm run dev -- --host 0.0.0.0
```

Open http://localhost:5174.

## Project structure
```text
react-node-task-manager/
├── client/                 # React frontend
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
├── server/                 # Express REST API
│   └── Dockerfile
├── docker-compose.yml      # Runs frontend, backend and MongoDB
└── README.md
```

## API
- `GET /api/health` — API status
- `GET /api/tasks` — list tasks
- `POST /api/tasks` — create task (`{ "title": "Learn Docker" }`)
- `PATCH /api/tasks/:id` — update title/completed state
- `DELETE /api/tasks/:id` — delete task

The frontend calls `/api` through the Nginx reverse proxy inside the frontend container.
