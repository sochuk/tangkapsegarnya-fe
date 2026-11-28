#!/bin/sh
# Pull-based CD for the standalone VPS. Run every minute by cron:
#   * * * * * flock -n /tmp/minigame-deploy.lock sh $HOME/minigame/fe/deploy/vps/autodeploy.sh >> $HOME/minigame/autodeploy.log 2>&1
# When main of sochuk/tangkapsegarnya-fe or -cms has a new commit, rebuild and restart that app, wait until
# it is healthy, and roll back to the previous image if it is not. Quiet when nothing changed.
# Everything is inside main() so the script is fully read before `git reset` can rewrite this file.

main() {
  set -u
  ROOT="$HOME/minigame"
  COMPOSE="docker compose -f $ROOT/fe/deploy/vps/docker-compose.yml"

  log() { echo "$(date '+%F %T') $*"; }

  # update <dir>: fast-forward the clone to origin/main; succeeds only if something changed
  update() {
    d="$ROOT/$1"
    git -C "$d" fetch -q origin main 2>/dev/null || { log "$1: gagal fetch dari GitHub"; return 1; }
    [ "$(git -C "$d" rev-parse HEAD)" = "$(git -C "$d" rev-parse origin/main)" ] && return 1
    git -C "$d" reset -q --hard origin/main
    log "$1: update ke $(git -C "$d" log -1 --format='%h %s')"
  }

  # deploy <service> <image> <container> <repo dir>
  deploy() {
    svc=$1; image=$2; container=$3; sha=$(git -C "$ROOT/$4" rev-parse --short HEAD)
    if [ "$(cat "$ROOT/.failed-$svc" 2>/dev/null)" = "$sha" ]; then return 0; fi   # this commit already failed; wait for a new one
    log "$svc: build & deploy $sha"
    if docker image inspect "$image:latest" >/dev/null 2>&1; then docker tag "$image:latest" "$image:previous"; fi
    if $COMPOSE build --pull "$svc" && $COMPOSE up -d "$svc"; then
      i=0
      while [ $i -lt 45 ]; do
        if [ "$(docker inspect -f '{{.State.Health.Status}}' "$container" 2>/dev/null)" = healthy ]; then
          log "$svc: sehat ($sha)"; rm -f "$ROOT/.failed-$svc"; return 0
        fi
        i=$((i + 1)); sleep 2
      done
      log "$svc: tidak sehat setelah 90 detik"; docker logs --tail 30 "$container" 2>&1 | sed 's/^/    /'
    else
      log "$svc: build/start gagal"
    fi
    echo "$sha" > "$ROOT/.failed-$svc"
    if docker image inspect "$image:previous" >/dev/null 2>&1; then
      log "$svc: rollback ke image sebelumnya"
      docker tag "$image:previous" "$image:latest"
      $COMPOSE up -d --no-build --force-recreate "$svc"
    fi
    return 1
  }

  running() { [ "$(docker inspect -f '{{.State.Running}}' "$1" 2>/dev/null)" = true ]; }

  todo=""
  if update cms || ! running minigame-cms; then todo="$todo cms"; fi
  if update fe || ! running minigame-fe; then todo="$todo game"; fi
  for svc in $todo; do
    case $svc in
      cms) deploy cms minigame-cms minigame-cms cms ;;
      game) deploy game minigame-fe minigame-fe fe ;;
    esac
  done
  if [ -n "$todo" ]; then docker image prune -f >/dev/null 2>&1; fi   # drop untagged leftovers of old builds
}

main "$@"
exit $?
