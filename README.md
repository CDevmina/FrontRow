# Front Row

[![CI](https://github.com/CDevmina/frontrow/actions/workflows/ci.yml/badge.svg)](https://github.com/CDevmina/frontrow/actions/workflows/ci.yml) [![Build and deploy](https://github.com/CDevmina/frontrow/actions/workflows/deploy.yml/badge.svg)](https://github.com/CDevmina/frontrow/actions/workflows/deploy.yml)

**Live:** https://icy-ground-0b3348300.3.azurestaticapps.net

A movie booking site where seat picks show up live for everyone looking at the same showtime. Two
people can't end up with the same seat: the first one to pick it holds it, and everyone else sees it
turn red straight away.

Below, two visitors are on the same showing of Interstellar. Each pick on one side shows up as
"someone is choosing" on the other, and both countdowns keep running.

![Two visitors picking seats for the same showing](docs/img/two-visitors.gif)

Log in with `demo@frontrow.demo` / `FrontRowDemo2026`, or press "Log in as demo user" on the login
page. Payments run in demo mode, so no money changes hands. Demo data resets every night.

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

When you pick seats, the API holds them in Redis for 5 minutes and sends a Socket.io event to
everyone else on that showtime, so those seats show as taken on their screens. The countdown doesn't
restart when you change seats. Paying turns the hold into a booking in MongoDB. Leaving the page, or
letting the timer run out, puts the seats back on sale.

## What's in it

**Frontend (`frontend/`).** React 18, Vite, Tailwind CSS and Motion. Browse films and showtimes, pick
seats on a live map, pay, and see past bookings. An admin page adds films, changes showtimes and manages bookings.

**API (`backend/`).** Node.js on Express with oas3-tools, described in `backend/src/api/openapi.yaml`.

- Each seat is locked with one Redis `SET NX` and an expiry that matches the hold. If any seat in a
  pick is already locked, the seats taken so far are released and the whole pick fails, so a hold
  never ends up half made.
- Before a booking is saved, MongoDB is checked again for an active booking on the same seats, and the
  booking must be for exactly the seats on the caller's hold.
- Socket.io puts each viewer in a room per showtime, so seat updates only go to people looking at
  that showing. The Container App runs one replica so every viewer shares the same rooms.
- Passwords are hashed with bcrypt and sessions are JWTs. Adding, editing and deleting films needs an
  admin token.
- Jest tests cover sign-in, bookings, films, seat holds, the rate limits and the socket events, with a
  fake Redis so they run without one.

### Limits

The site has a public demo account that many people share, so the limits below are counted per network address as well as per account. Without them one visitor could hold or book a whole showing. The numbers live in `backend/src/config/limits.js`.

| Limit | Default |
| --- | --- |
| Seats per hold and per booking | 6 |
| How long a hold lasts | 5 minutes (`SEAT_HOLD_SECONDS`) |
| Open holds at once | 2 per address, 2 per account (the demo account only has the address limit) |
| Seats of one showing on hold at once, across everyone | 30% (60 of 200) |
| Holding the same seat again | twice per address per 30 minutes |
| Booked seats per showing | 12 per address, 12 per account, and at most half the showing for the demo account |
| Unpaid bookings | stop blocking their seats when the hold runs out |
| Requests per address | login 10 per 15 min, sign-up 5 per hour, new holds 12 per 10 min, seat changes 90 per minute, bookings 6 per 10 min and 20 per day, payments 10 per 10 min |

Demo bookings are cleared every night when the deploy workflow re-seeds the data.

The API reads the caller's address from the last `X-Forwarded-For` entry, which the Azure Container Apps ingress adds. Set `TRUST_PROXY=0` if nothing sits in front of the API, or to the number of proxies if there are more.

## Run it locally

You need Docker.

```bash
git clone https://github.com/CDevmina/frontrow.git && cd frontrow
cp .env.example .env   # set JWT_SECRET and REDIS_PASSWORD
docker compose up --build
```

Then load the demo movies and account:

```bash
docker compose exec backend npm run seed
```

The site is at http://localhost and the API docs are at http://localhost:5001/docs.

Tests:

```bash
cd backend && npm ci && npm test
cd frontend && npm ci && npm run build
```

CI runs both on every pull request.

## Deployment

- The API runs on Azure Container Apps and scales to zero when idle, so the first request after a
  quiet spell takes a few seconds. The frontend is on Azure Static Web Apps (Free). Data lives in
  MongoDB Atlas and Upstash Redis.
- `.github/workflows/deploy.yml` runs CI, builds the API image and deploys both parts on every push to
  `main`. It also runs every night to re-seed the demo.
- `deploy/azure/setup.sh` does the one-time Azure setup and is safe to re-run. GitHub Actions signs in
  to Azure with a federated credential, so no Azure password is stored in the repo.

## Secrets

Nothing secret is committed. Locally `JWT_SECRET` and the database URLs live in a git-ignored `.env`.
In Azure they're Container Apps secrets, passed in by `setup.sh` from your shell. Real PayPal payments
need `VITE_PAYPAL_CLIENT_ID`; without it the site stays in demo payment mode.

## Stack

- Frontend: React 18, Vite, Tailwind CSS
- API: Node.js 25, Express, oas3-tools (OpenAPI 3.0), Socket.io, JWT with bcrypt, Jest
- Data: MongoDB, Redis
- Hosting: Azure Container Apps, Azure Static Web Apps, MongoDB Atlas, Upstash
- CI/CD: GitHub Actions, GHCR, Dependabot

## Image credits

The posters and backdrops in `frontend/public/img/movies` come from [TMDB](https://www.themoviedb.org) and belong to the films' studios. They're here to make the demo look like a real cinema. This product uses the TMDB website's images but is not endorsed or certified by TMDB.
