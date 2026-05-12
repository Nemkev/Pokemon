# Pokemon Collection Builder

A small full-stack application for creating custom Pokemon lists with validation rules.

## Tech Stack

- Backend: Node.js with NestJS. Nest gives a clean module/controller/service structure and built-in validation that fits a REST API well.
- Frontend: React with Vite. Vite keeps local development fast and the React component model works well for the catalogue/list UI.
- Database: MongoDB. Saved Pokemon lists are document-shaped data, so MongoDB keeps persistence simple and flexible.
- External API: PokeAPI Pokemon endpoints.

## Why This Stack

This stack was chosen to stay close to the expectations of the assignment and the role itself.

- NestJS was selected because it was explicitly mentioned in the vacancy, and it also provides a solid structure for building a small but organized backend quickly.
- React was selected for the same reason: it was listed in the vacancy and is a natural fit for an interactive catalogue and list-building UI.
- MongoDB was chosen because it is the simplest database for this kind of task. The saved lists map cleanly to document-shaped data, so it keeps the persistence layer straightforward without adding extra complexity.

## Features

- View all saved Pokemon lists.
- Create a new list from a browsable Pokemon catalogue.
- Validate that every saved list has at least 3 different species.
- Validate that total selected weight is not greater than 1300 hectograms.
- Open a saved list and download it as a JSON file.
- Upload a downloaded JSON file to recreate a list before saving.

## Run Locally

Prerequisites:

- Docker and Docker Compose

The root `.env` file contains the Docker-facing ports and URLs. The repository also includes `.env.example` files for the root, backend, and frontend so the configuration is easy to understand and adjust.

Start the application:

```bash
docker-compose up --build
```

Open:

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- MongoDB: mongodb://localhost:27018

## API

```text
GET    /pokemon?limit=151&offset=0
GET    /lists
GET    /lists/:id
POST   /lists
GET    /lists/:id/download
```

## Local Development Without Docker

For non-Docker local development, the backend reads values from `backend/.env` and the frontend reads values from `frontend/.env`.

Start MongoDB locally, then run:

```bash
cd backend
npm install
npm run start:dev
```

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

The backend reads `MONGODB_URI` from `backend/.env`. By default, it points to `mongodb://localhost:27018/pokemon_collections` to stay aligned with the Docker setup in this project.
