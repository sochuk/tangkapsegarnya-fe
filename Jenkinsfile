// Deploy server game (Tangkap Segarnya! + Fresho Slash) ke server Jenkins ini (139.190.100.174).
// Jenkins jalan di server yang sama dan memakai Docker host lewat /var/run/docker.sock.
// Di server (bukan di repo):
//   /home/sochuk/minigame/score.env  = SCORE_KEY (kunci kirim skor ke CMS), chmod 600
// Container minigame-fe ada di network "minigame" (alias "game"); Caddy meneruskan game.<host> ke sini.
// Room game ada di memori: deploy memutus ronde yang sedang jalan, jadi tunggu sebentar kalau ada yang main.
pipeline {
  agent any
  options { disableConcurrentBuilds(); timestamps() }
  environment {
    APP_DIR = '/home/sochuk/minigame'
    IMAGE   = 'minigame-fe'
    NAME    = 'minigame-fe'
  }
  stages {
    stage('Build image') {
      steps { sh 'docker build -t $IMAGE:$BUILD_NUMBER -t $IMAGE:latest .' }
    }
    stage('Tunggu ronde selesai') {
      steps {
        // jangan memutus ronde yang sedang dimainkan (maks. 3 menit)
        sh '''
          for i in $(seq 1 36); do
            n=$(docker exec $NAME wget -qO- http://127.0.0.1:3000/busyz 2>/dev/null || echo 0)
            [ -z "$n" ] || [ "$n" = "0" ] && break
            echo "sedang dimainkan: $n room, tunggu..."; sleep 5
          done
        '''
      }
    }
    stage('Deploy') {
      steps {
        sh '''
          run() {
            docker rm -f $NAME >/dev/null 2>&1 || true
            docker run -d --name $NAME --restart unless-stopped --network minigame --network-alias game \
              -e CMS_URL=http://cms:4000 \
              -v $APP_DIR/score.env:/run/minigame.env:ro -v minigame-fe-cache:/app/.cms-cache \
              --memory 256m --log-opt max-size=10m --log-opt max-file=3 \
              --entrypoint sh "$1" -c 'set -a; . /run/minigame.env; set +a; exec node server.js' >/dev/null
          }
          healthy() {
            for i in $(seq 1 30); do
              s=$(docker inspect -f '{{.State.Health.Status}}' $NAME 2>/dev/null)
              [ "$s" = "healthy" ] && return 0; sleep 2
            done; return 1
          }
          docker network inspect minigame >/dev/null 2>&1 || docker network create minigame
          prev=$(docker inspect -f '{{.Image}}' $NAME 2>/dev/null || true)
          run $IMAGE:$BUILD_NUMBER
          if healthy; then echo "game: sehat ($IMAGE:$BUILD_NUMBER)"; exit 0; fi
          docker logs --tail 40 $NAME || true
          if [ -n "$prev" ]; then echo "game tidak sehat, kembali ke versi sebelumnya"; run "$prev"; healthy || true; fi
          exit 1
        '''
      }
    }
  }
  post {
    success { sh 'docker image prune -f --filter "until=168h" >/dev/null || true' }
  }
}
