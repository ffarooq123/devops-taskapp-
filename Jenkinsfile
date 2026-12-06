pipeline {
  agent any

  triggers {
    githubPush()                // GitHub webhook se auto trigger
    pollSCM('H/2 * * * *')      // backup: har 2 minute mein GitHub check kare
  }

  environment {
    COMPOSE_PROJECT_NAME = 'taskapp'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
        sh 'git log -1 --oneline'
      }
    }

    stage('Build Images') {
      steps {
        sh 'docker compose build'
      }
    }

    stage('Test') {
      steps {
        sh 'docker compose run --rm -T --no-deps backend npm test'
      }
    }

    stage('Deploy') {
      steps {
        sh 'docker compose up -d --remove-orphans'
      }
    }

    stage('Health Check') {
      steps {
        sh '''
          for i in $(seq 1 20); do
            if docker compose exec -T backend wget -qO- http://localhost:3000/api/health | grep -q ok; then
              echo "App healthy hai"
              exit 0
            fi
            echo "Wait kar rahe hain... ($i/20)"
            sleep 3
          done
          echo "Health check fail"
          docker compose logs --tail=50
          exit 1
        '''
      }
    }
  }

  post {
    success { echo "Build #${env.BUILD_NUMBER} deploy ho gaya. App port 8081 par live hai." }
    failure { echo "Build fail hua. Console Output check karein." }
  }
}
