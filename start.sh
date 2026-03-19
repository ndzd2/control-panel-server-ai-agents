#!/bin/bash
# Uruchamia panel sterowania (produkcja, port 2903)
# Użycie: ./start.sh [stop|restart|status]

PANEL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PID_FILE="/tmp/panel-sterowania.pid"
LOG_FILE="/tmp/panel-sterowania.log"
PORT=2903

stop() {
  if [ -f "$PID_FILE" ]; then
    kill $(cat "$PID_FILE") 2>/dev/null
    rm -f "$PID_FILE"
  fi
  lsof -ti:$PORT | xargs kill -9 2>/dev/null || true
  echo "Panel zatrzymany."
}

status() {
  if [ -f "$PID_FILE" ] && kill -0 $(cat "$PID_FILE") 2>/dev/null; then
    echo "Panel działa (PID $(cat $PID_FILE), port $PORT)"
  else
    echo "Panel nie działa."
  fi
}

start() {
  if [ -f "$PID_FILE" ] && kill -0 $(cat "$PID_FILE") 2>/dev/null; then
    echo "Panel już działa (PID $(cat $PID_FILE)). Użyj: ./start.sh restart"
    exit 0
  fi

  if [ ! -f "$PANEL_DIR/.env" ]; then
    echo "Brak pliku .env — skopiuj .env.example i uzupełnij."
    exit 1
  fi

  # Wczytaj .env
  set -a; source "$PANEL_DIR/.env"; set +a

  # Skopiuj .env i pliki statyczne do standalone (potrzebne przy rebuild)
  cp "$PANEL_DIR/.env" "$PANEL_DIR/.next/standalone/.env" 2>/dev/null || true
  cp -r "$PANEL_DIR/.next/static" "$PANEL_DIR/.next/standalone/.next/static" 2>/dev/null || true

  nohup env PORT=$PORT \
    ADMIN_USER="$ADMIN_USER" \
    ADMIN_PASSWORD="$ADMIN_PASSWORD" \
    JWT_SECRET="$JWT_SECRET" \
    BOTS_PATH="$BOTS_PATH" \
    NODE_ENV=production \
    node "$PANEL_DIR/.next/standalone/server.js" > "$LOG_FILE" 2>&1 &

  echo $! > "$PID_FILE"
  sleep 2

  if kill -0 $(cat "$PID_FILE") 2>/dev/null; then
    echo "Panel uruchomiony (PID $(cat $PID_FILE), port $PORT)"
    echo "Logi: tail -f $LOG_FILE"
  else
    echo "Błąd uruchamiania — sprawdź logi:"
    tail -10 "$LOG_FILE"
    exit 1
  fi
}

case "${1:-start}" in
  stop)    stop ;;
  restart) stop; sleep 1; start ;;
  status)  status ;;
  start)   start ;;
  *)       echo "Użycie: ./start.sh [start|stop|restart|status]" ;;
esac
