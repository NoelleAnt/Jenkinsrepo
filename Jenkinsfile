pipeline {
  agent any

  options {
    disableConcurrentBuilds()
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Install and Test') {
      steps {
        sh 'node --version'
        sh 'npm ci'
        sh 'npm test'
      }
    }

    stage('Coverage') {
      steps {
        sh 'npm run test:coverage'
      }
      post {
        always {
          archiveArtifacts artifacts: 'coverage/lcov.info', fingerprint: true
        }
      }
    }

    stage('SonarQube Analysis') {
      when { branch 'main' }
      steps {
        withSonarQubeEnv('SonarQube') {
          sh 'npx sonar-scanner'
        }
      }
    }

    stage('Quality Gate') {
      when { branch 'main' }
      steps {
        withCredentials([string(credentialsId: 'sonar-token', variable: 'SONAR_TOKEN')]) {
          timeout(time: 10, unit: 'MINUTES') {
            sh '''
              for i in $(seq 1 120); do
                result=$(curl -fsS -u "${SONAR_TOKEN}:" "http://sonarqube:9000/api/qualitygates/project_status?projectKey=Jenkinsrepo")
                if echo "$result" | grep -q '"status":"OK"'; then
                  echo "SonarQube quality gate: OK"
                  exit 0
                fi
                if echo "$result" | grep -q '"status":"ERROR"'; then
                  echo "SonarQube quality gate: ERROR"
                  echo "$result"
                  exit 1
                fi
                sleep 5
              done
              echo "SonarQube quality gate did not become available"
              exit 1
            '''
          }
        }
      }
    }

    stage('Build') {
      when {
        anyOf {
          branch 'main'
          branch 'develop'
        }
      }
      steps {
        sh 'npm run build'
      }
    }

    stage('Archive Artifact') {
      when { branch 'main' }
      steps {
        sh 'tar -czf react-app-${BUILD_NUMBER}.tar.gz dist Dockerfile nginx.conf'
        archiveArtifacts artifacts: "react-app-${BUILD_NUMBER}.tar.gz",
                         fingerprint: true
      }
    }
  }

  post {
    success {
      echo "Build ${env.BUILD_NUMBER} completed successfully on branch ${env.BRANCH_NAME}"
    }
    failure {
      echo "Build ${env.BUILD_NUMBER} failed on branch ${env.BRANCH_NAME}"
    }
  }
}
