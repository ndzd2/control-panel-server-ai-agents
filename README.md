# Control Panel

Web-based control panel for managing an AI multi-agent system running in Docker containers. Built with Next.js 14, styled with a dark terminal aesthetic and real-time data throughout.

> **Note:** This panel is the management frontend for the **OpenClaw** multi-agent system. The OpenClaw bots repository is currently being prepared and will be published soon.

---

## Features

- **Dashboard** — real-time system metrics (CPU, RAM, disk, uptime), agent status overview, Docker container summary, cron job health. Auto-refreshes every 10s.
- **Agents** — list all AI agents with session counts and last activity. Browse conversation messages directly in the panel.
- **Cron** — manage scheduled jobs: enable/disable, edit schedules, assign models, view execution history.
- **System** — Docker container monitoring (CPU%, RAM, uptime, restart count), live log streaming via SSE, container restart.
- **Config** — edit `openclaw.json` (API keys auto-masked), manage per-agent `SOUL.md` personality files, view setup docs.

## Tech Stack

- **Next.js 14** (App Router, standalone build) + **React 18**
- **Tailwind CSS**
- **dockerode** — Docker API
- **systeminformation** — host system metrics
- **jose** + **bcryptjs** — JWT auth

## Requirements

- Docker & Docker Compose
- Access to `/var/run/docker.sock`
- An OpenClaw bots directory (see [Bots directory layout](#bots-directory-layout) below)

## Setup

### 1. Clone and configure

```bash
git clone <repo-url>
cd panel-sterowania-app
cp .env.example .env
```

Edit `.env`:

```env
ADMIN_USER=admin
ADMIN_PASSWORD=your_secure_password
JWT_SECRET=your_64_char_hex_secret   # openssl rand -hex 32
BOTS_PATH=/absolute/path/to/bots
```

### 2. Run

```bash
docker compose up -d
```

Panel is available at `http://localhost:2903`.

For local development:

```bash
npm install
npm run dev
```

## Bots directory layout

The panel reads from and writes to the directory mounted at `/bots` (configured via `BOTS_PATH`):

```
bots/
├── SETUP.md
└── main-bot/
    ├── config/
    │   ├── openclaw.json
    │   └── cron/jobs.json
    └── workspace-{agent-id}/
        ├── SOUL.md
        └── sessions/
            ├── sessions.json
            └── *.jsonl
```

## Security notes

- `.env` is gitignored — never commit it.
- API keys in `openclaw.json` are masked as `***` in the browser and preserved on save.
- JWT tokens are stored in HTTP-only cookies (7-day expiry).
- The panel binds to `127.0.0.1` by default — do not expose it publicly without additional auth.

## License

Non-Commercial — see [LICENSE](LICENSE).
