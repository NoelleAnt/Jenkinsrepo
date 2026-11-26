pipeline {
  agent any

  options {
    timestamps()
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

    stage('Generate Coverage') {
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
        timeout(time: 5, unit: 'MINUTES') {
          waitForQualityGate abortPipeline: true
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
        archiveArtifacts artifacts: 'react-app-${BUILD_NUMBER}.tar.gz',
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
