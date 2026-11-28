// Deploy ke primgas-dev-int setiap ada push ke branch main (job "minigame-fe", didaftarkan di ~/stack/jenkins/casc.yaml).
pipeline {
  agent any
  options {
    disableConcurrentBuilds()
    timeout(time: 15, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '10'))
  }
  stages {
    stage('Build & deploy') {
      steps { sh 'sh deploy/deploy.sh minigame-fe minigame-fe' }
    }
  }
}
