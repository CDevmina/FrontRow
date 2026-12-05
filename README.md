# Front Row

[![CI](https://github.com/CDevmina/frontrow/actions/workflows/ci.yml/badge.svg)](https://github.com/CDevmina/frontrow/actions/workflows/ci.yml) [![Build and deploy](https://github.com/CDevmina/frontrow/actions/workflows/deploy.yml/badge.svg)](https://github.com/CDevmina/frontrow/actions/workflows/deploy.yml)

A movie booking site where seat picks show up live for everyone looking at the same showtime.

**Live demo:** https://icy-ground-0b3348300.3.azurestaticapps.net

Log in with `demo@frontrow.demo` / `FrontRowDemo2026`, or press "Log in as demo user" on the login page. Payments run in demo mode, so no money changes hands. Demo data resets every night.

![Booking a ticket on Front Row](docs/frontrow-flow.gif)

## How it works

```mermaid
flowchart LR
    Browser["React app<br/>(Azure Static Web Apps)"]
    API["Express API<br/>OpenAPI 3.0 + Socket.io<br/>(Azure Container Apps)"]
    Mongo[("MongoDB Atlas<br/>movies, users, bookings")]
    Redis[("Upstash Redis<br/>seat locks, booking sessions")]

    Browser -- "REST + JWT" --> API
    Browser <-- "WebSocket: seat updates" --> API
    API --> Mongo
    API --> Redis
```

When you pick seats, the API locks them in Redis for 15 minutes and sends a Socket.io event to everyone else on that showtime, so those seats show as locked on their screens. Paying turns the lock into a booking in MongoDB.

## Run it locally

You need Docker.

```bash
git clone https://github.com/CDevmina/FrontRow.git && cd FrontRow
cp .env.example .env   # set JWT_SECRET and REDIS_PASSWORD
docker compose up --build
```

Then load the demo movies and account:

```bash
docker compose exec backend npm run seed
```

The site is at http://localhost and the API docs are at http://localhost:5001/docs.

## Stack

- Frontend: React 18, Vite, Tailwind CSS
- API: Node.js 20, Express, oas3-tools (OpenAPI 3.0), Socket.io, JWT with bcrypt
- Data: MongoDB, Redis
- Hosting: Azure Container Apps, Azure Static Web Apps, MongoDB Atlas, Upstash
- CI/CD: GitHub Actions builds the image, deploys on every push to `main` and re-seeds the demo nightly

## Image credits

The posters and backdrops in `frontend/public/img/movies` come from [TMDB](https://www.themoviedb.org) and belong to the films' studios. They're here to make the demo look like a real cinema. This product uses the TMDB website's images but is not endorsed or certified by TMDB.
