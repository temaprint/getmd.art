#!/bin/bash
# logs.sh — View getmd.art logs from production server
#
# Usage:
#   ./logs.sh                     All services, last 50 lines
#   ./logs.sh app                 App only
#   ./logs.sh bot                 Bot only
#   ./logs.sh db                  Database only
#   ./logs.sh minio               MinIO only
#   ./logs.sh -f                  Follow (tail) all logs
#   ./logs.sh -f bot              Follow bot logs
#   ./logs.sh -n 100             Last N lines (default 50)
#   ./logs.sh --status            Container status + health

set -e
cd "$(dirname "$0")"

SERVER="web2tema@78.47.11.201"
SSH_KEY="${SSH_KEY:-$HOME/.ssh/id_ed25519}"
REMOTE_DIR="/home/web2tema/web/getmd.art/public_html"
SSH="ssh -i $SSH_KEY -o ConnectTimeout=10"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
DIM='\033[2m'
NC='\033[0m'

# Defaults
FOLLOW=false
SERVICE=""
LINES=50

# Parse args
while [[ $# -gt 0 ]]; do
    case $1 in
        -f|--follow) FOLLOW=true; shift ;;
        -n|--lines) LINES="$2"; shift 2 ;;
        --status|-s)
            echo -e "${YELLOW}Container status:${NC}"
            $SSH "$SERVER" "cd $REMOTE_DIR && docker compose ps"
            echo ""
            echo -e "${YELLOW}Disk usage:${NC}"
            $SSH "$SERVER" "df -h / | tail -1; echo; du -sh $REMOTE_DIR 2>/dev/null; docker system df 2>/dev/null" || true
            exit 0
            ;;
        app|bot|db|minio) SERVICE="$1"; shift ;;
        -h|--help)
            echo "Usage:"
            echo "  ./logs.sh               All services, last 50 lines"
            echo "  ./logs.sh app           App logs only"
            echo "  ./logs.sh bot           Bot logs only"
            echo "  ./logs.sh -f            Follow all logs (live)"
            echo "  ./logs.sh -f bot        Follow bot logs"
            echo "  ./logs.sh -n 200        Last 200 lines"
            echo "  ./logs.sh --status      Container status & disk usage"
            exit 0
            ;;
        *) echo "Unknown: $1"; exit 1 ;;
    esac
done

# Build command
CMD="cd $REMOTE_DIR && docker compose logs --tail=$LINES"
[ -n "$SERVICE" ] && CMD="$CMD $SERVICE"

if [ "$FOLLOW" = true ]; then
    CMD="$CMD -f"
    echo -e "${BLUE}Following logs (Ctrl+C to stop)...${NC}"
    $SSH -t "$SERVER" "$CMD"
else
    echo -e "${YELLOW}getmd.art logs${NC} (${SERVICE:-all}, last ${LINES} lines)"
    echo -e "${DIM}─────────────────────────────────────────${NC}"
    $SSH "$SERVER" "$CMD" 2>&1 || true
fi
