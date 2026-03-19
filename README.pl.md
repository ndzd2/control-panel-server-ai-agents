# Panel Sterowania

Webowy panel administracyjny do zarządzania systemem wieloagentowym AI działającym w kontenerach Docker. Zbudowany na Next.js 14, z ciemnym terminalowym interfejsem i danymi w czasie rzeczywistym.

> **Uwaga:** Panel jest frontendem zarządzającym dla systemu **OpenClaw**. Repozytorium z botami jest aktualnie przygotowywane i wkrótce zostanie opublikowane.

---

## Funkcje

- **Dashboard** — metryki systemowe w czasie rzeczywistym (CPU, RAM, dysk, uptime), status agentów, podgląd kontenerów Docker, stan cron jobów. Odświeżanie co 10s.
- **Agenci** — lista wszystkich agentów AI z liczbą sesji i ostatnią aktywnością. Podgląd wiadomości z rozmów bezpośrednio w panelu.
- **Cron** — zarządzanie zaplanowanymi zadaniami: włączanie/wyłączanie, edycja harmonogramów, przypisywanie modeli, historia wykonań.
- **System** — monitorowanie kontenerów Docker (CPU%, RAM, uptime, liczba restartów), streaming logów na żywo przez SSE, restart kontenerów.
- **Konfiguracja** — edycja `openclaw.json` (klucze API automatycznie maskowane), zarządzanie plikami `SOUL.md` dla każdego agenta, podgląd dokumentacji setupu.

## Stos technologiczny

- **Next.js 14** (App Router, standalone build) + **React 18**
- **Tailwind CSS**
- **dockerode** — integracja z Docker API
- **systeminformation** — metryki hosta
- **jose** + **bcryptjs** — uwierzytelnianie JWT

## Wymagania

- Docker i Docker Compose
- Dostęp do `/var/run/docker.sock`
- Skonfigurowany katalog z botami OpenClaw (patrz [Struktura katalogu bots](#struktura-katalogu-bots))

## Instalacja

### 1. Klonowanie i konfiguracja

```bash
git clone <repo-url>
cd panel-sterowania-app
cp .env.example .env
```

Edytuj `.env`:

```env
ADMIN_USER=admin
ADMIN_PASSWORD=twoje_haslo
JWT_SECRET=64_znakowy_sekret_hex   # openssl rand -hex 32
BOTS_PATH=/absolutna/sciezka/do/bots
```

### 2. Uruchomienie

```bash
docker compose up -d
```

Panel dostępny pod `http://localhost:2903`.

Tryb developerski:

```bash
npm install
npm run dev
```

## Struktura katalogu bots

Panel odczytuje dane z i zapisuje do katalogu montowanego jako `/bots` (konfigurowanego przez `BOTS_PATH`):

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

## Bezpieczeństwo

- `.env` jest w `.gitignore` — nigdy nie commituj go do repozytorium.
- Klucze API w `openclaw.json` są maskowane jako `***` w przeglądarce i przywracane przy zapisie.
- Tokeny JWT przechowywane w ciasteczkach HTTP-only (ważność 7 dni).
- Panel domyślnie nasłuchuje na `127.0.0.1` — nie wystawiaj go publicznie bez dodatkowego zabezpieczenia.

## Licencja

Non-Commercial — patrz [LICENSE](LICENSE).
