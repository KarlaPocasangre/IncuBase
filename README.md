# IncuBase

**English** · [Español](README.es.md)

Web system for sea turtle hatcheries: it follows every nest from planting to exhumation, with corrals, temperatures, hatchings and reports in one place. Built by a five-person team.

`React 19` · `Vite 8` · `Tailwind CSS 4` · `Express 5` · `Prisma 5` · `PostgreSQL`

> **Published as a work sample.** The code can be read for evaluation, but not reused; see the [license](LICENSE.md). To try it, follow [Getting Started](#getting-started).

![Administrator dashboard with indicators, nests by status and alerts by level](docs/screenshots/03-dashboard-admin-desktop.png)

## Project Showcase

| Corral view | Alert center |
|---|---|
| ![Corral grid with nests in different stages](docs/screenshots/06-corrales-desktop.png) | ![Alert center with filters and pending alerts](docs/screenshots/12-alertas-desktop.png) |
| A 6 × 8 grid shows the stage of each nest | Filter by status, level and type |
| **Technician dashboard** | **Reports** |
| ![Technician dashboard with active nests and monitored species](docs/screenshots/05-dashboard-tecnico-desktop.png) | ![Report center with filters and export options](docs/screenshots/18-reportes-desktop.png) |
| Field work first: active nests, species and quick actions | Preview by corral or date, then export to PDF or Excel |

<details>
<summary>More: nest records, temperature, management and controlled states</summary>

| Nest details | Nest registration |
|---|---|
| ![Nest details with eggs, days of incubation and temperature](docs/screenshots/07-nido-detalle-desktop.png) | ![Nest registration form with position picker](docs/screenshots/09-registro-nido-desktop.png) |
| **Temperature entry** | **Temperature history** |
| ![Temperature entry form](docs/screenshots/10-temperatura-registro-desktop.png) | ![Measurement history by corral](docs/screenshots/11-temperatura-historial-desktop.png) |
| **Hatching** | **Exhumation** |
| ![Hatching form with live and dead hatchlings](docs/screenshots/14-registro-nacimiento-desktop.png) | ![Exhumation form with shells, embryos and predation](docs/screenshots/15-registro-exhumacion-desktop.png) |
| **Nest management** | **Users** |
| ![Nest table with filters and actions](docs/screenshots/16-gestion-nidos-desktop.png) | ![User table with role and status](docs/screenshots/17-usuarios-desktop.png) |
| **Wrong credentials** | **Access denied by role** |
| ![Sign-in form with a wrong credentials message](docs/screenshots/02-login-error-desktop.png) | ![403 page for unauthorized access](docs/screenshots/20-acceso-denegado-desktop.png) |
| **Corral under maintenance** | **No results** |
| ![Corral with its positions locked for maintenance](docs/screenshots/08-corral-mantenimiento-desktop.png) | ![Alert center with no matching alerts](docs/screenshots/13-alertas-vacio-desktop.png) |

</details>

<details>
<summary>On a phone</summary>

| Sign-in | Dashboard | Corral | Menu |
|---|---|---|---|
| ![Sign-in on a phone](docs/screenshots/01-login-mobile.png) | ![Dashboard on a phone](docs/screenshots/03-dashboard-admin-mobile.png) | ![Corral view on a phone](docs/screenshots/06-corrales-mobile.png) | ![Navigation menu on a phone](docs/screenshots/22-menu-mobile.png) |

</details>

<sub>The interface is in Spanish, for its users. All records, people and figures shown are fictitious. See the [screenshot index](docs/screenshots/README.md) (in Spanish).</sub>

## Project Overview

- **Goal:** replace paper records and scattered spreadsheets with one history per nest.
- **Scope:** 21 routes in the web app, 67 API endpoints and 19 data models.
- **Users:** technicians, who record field work, and administrators, who also manage corrals, records and accounts.

## Problem & Solution

| Problem | Solution |
|---|---|
| Nests are hard to follow from planting to release | Each nest keeps its position, status, hatching and exhumation |
| Risky temperatures are noticed too late | An average outside the safe range raises an alert, graded by severity |
| Someone has to remember when a nest is due | After 40 days it moves to *Close to hatching* and raises an alert |
| Deleting a wrong record erases history | Nests are voided, not deleted; hatchings and exhumations stay |

## Technical Architecture

```mermaid
flowchart LR
    client["Client<br/>React + Vite"] -->|"HTTP + JWT cookie"| api["API<br/>Express"]
    api -->|Prisma| db[("PostgreSQL")]
    cron["Daily job<br/>node-cron, 06:00"] --> api
    api -->|Nodemailer| mail["Gmail<br/>password recovery"]
```

| Layer | Technology |
|---|---|
| Client | React 19, Vite 8, React Router 7, Tailwind CSS 4, Axios, Recharts |
| Export | jsPDF and ExcelJS, in the browser |
| API | Node.js, Express 5, Prisma 5, node-cron, Nodemailer |
| Data | PostgreSQL |
| Security | JWT in an `httpOnly` cookie, passwords hashed with bcrypt |

It is an npm workspaces monorepo: `client/` and `server/`. In the API, each request goes through `routes`, `middlewares`, `controllers` and `services`, where the business rules live.

## Key Features

- **Planting protocol.** The API only accepts a nest if the corral is active and the position is free, and light squares must be filled before alternate ones.
- **Temperature by depth.** One measurement per corral, at one or more depths, is applied to its nests.
- **Automatic alerts.** They cover temperature, nests close to hatching and evidence of predation.
- **Dashboards by role.** Administrators see indicators and trends; technicians see pending work.
- **Account protection.** Creating an administrator requires the signed-in administrator to confirm their password.

| Average temperature (°C) | Alert level |
|---|---|
| ≥ 35 or ≤ 24 | Critical |
| ≥ 33 or ≤ 26 | High |
| ≥ 32 or ≤ 27 | Medium |

<details>
<summary>Nest life cycle</summary>

```mermaid
stateDiagram-v2
    state "Incubating" as incubating
    state "Close to hatching" as close
    [*] --> incubating: planting
    incubating --> close: 40 days
    incubating --> Hatched: hatching
    close --> Hatched: hatching
    Hatched --> Exhumed: exhumation
    incubating --> Voided: voiding
    close --> Voided: voiding
```

</details>

## Getting Started

You need **Node.js** 20.19+ (20.x) or 22.12+, and **PostgreSQL** 14 or later. A Gmail account with an [app password](https://support.google.com/accounts/answer/185833) is only needed for password recovery.

**1. Install**

```bash
git clone https://github.com/KarlaPocasangre/IncuBase.git
cd IncuBase
npm install
cp server/.env.example server/.env
```

**2. Fill in `server/.env`**

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection |
| `JWT_SECRET` | Key that signs sessions; use a long random value |
| `JWT_EXPIRES_IN` | Token lifetime, for example `1d` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Administrator created by the seed |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail account for password recovery |
| `PORT` | Optional API port; `4000` by default |

**3. Prepare the database**

Create an empty `incubase` database, then load the tables, catalogs and first administrator:

```bash
cd server
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
cd ..
```

**4. Run**

```bash
npm run dev
```

Open http://localhost:5173 and sign in with the administrator from step 2. The API runs at http://localhost:4000.

<details>
<summary>API reference</summary>

Every route needs the session cookie, except sign-in, sign-out and password recovery.

| Resource | Main routes |
|---|---|
| **Authentication** | `POST /api/auth/login`, `/logout`, `/forgot-password`, `/verify-code`, `/reset-password` · `GET /api/auth/perfil` |
| **Corrals** | `GET`, `POST /api/corrales` · `GET`, `PUT /:id` · `GET /:id/sectores` · `PATCH /:id/cerrar` |
| **Nests** | `GET`, `POST /api/nidos` · `GET /buscar?codigo=` · `GET /corral/:idCorral` · `PATCH /:id` · `PATCH /:id/anular` |
| **Temperatures** | `GET`, `POST /api/temperaturas` · `GET /resumen` · `GET /corral/:idCorral/latest` · `GET`, `PUT /:id` · `PUT /grupo` |
| **Hatchings** | `GET`, `POST /api/eclosiones` · `GET /resumen` · `GET`, `PATCH /:id` |
| **Exhumations** | `GET`, `POST /api/exhumaciones` · `GET /resumen` · `GET`, `PATCH /:id` |
| **Alerts** | `GET`, `POST /api/alertas` · `GET /resumen` · `PATCH /:id/estado` · `PATCH /:id/resolver` |
| **Users** | `GET`, `POST /api/usuarios` · `PATCH /:id` · `PATCH /:id/desactivar` |
| **Dashboard** | `GET /api/dashboard/admin` · `GET /api/dashboard/tecnico` |
| **Reports** | `GET /api/reportes/resumen`, `/corrales` · administrator only: `/eclosion`, `/estadistico` |
| **Catalogs** | `GET /api/catalogos/especies`, `/roles`, `/estados-nido`, `/tipos-corral`, and others |

**Sign in**

```bash
curl -i -c cookies.txt -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@ejemplo.com", "password": "your_password"}'
```

**Register a nest**

```bash
curl -b cookies.txt -X POST http://localhost:4000/api/nidos \
  -H "Content-Type: application/json" \
  -d '{
    "idCorral": 1,
    "fila": "A",
    "columna": 1,
    "idEspecie": 1,
    "fechaHoraDesove": "2026-10-20T22:15:00",
    "fechaHoraSiembra": "2026-10-21T01:30:00",
    "cantidadHuevos": 95,
    "profundidadNido": 45,
    "largoCaparazon": 65.5,
    "anchoCaparazon": 60.2
  }'
```

</details>

<details>
<summary>Deployment notes</summary>

The repository has no configuration for a specific platform. Run the migrations and seed against the production database, start the API with `npm start --workspace server`, and publish `client/dist` after `npm run build --workspace client`.

Some values are fixed for development and must change first:

- **API URL:** `http.js`, `alertas.service.js`, `catalogos.service.js` and `usuarios.service.js`, in `client/src/services/`.
- **CORS origin:** `server/src/app.js`.
- **Session cookie:** `server/src/controllers/auth.controller.js`. Over HTTPS it needs `secure: true` and, if the API is on another site, `sameSite: "none"`.

</details>

## Team

Josué Abraham Flores Sánchez · Karla Estefany Hernández Pocasangre · Karla Xiomara Jimenez Hernandez · Erick Ulises Martínez Navas · Mario Eliseo Rodríguez Vásquez

This repository does not accept external contributions. For comments, contact the team through [GitHub](https://github.com/KarlaPocasangre).

---

<sub>© 2026 IncuBase team. All rights reserved. No permission is granted to copy, modify, distribute, deploy or use this software without prior written authorization. See [LICENSE.md](LICENSE.md).</sub>
