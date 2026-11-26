pipeline {
  agent any

  parameters {
    string(name: 'CI_BUILD_NUMBER', defaultValue: '', description: 'Main CI build number to deploy')
    choice(name: 'ENVIRONMENT', choices: ['DEV', 'TEST', 'ACC', 'PROD'], description: 'Deployment environment')
  }

  environment {
    IMAGE_NAME = "react-app"
  }

  stages {
    stage('Validate Parameters') {
      steps {
        script {
          if (!params.CI_BUILD_NUMBER?.trim()) {
            error('CI_BUILD_NUMBER is required.')
          }
        }
        echo "Selected CI build number: ${params.CI_BUILD_NUMBER}"
        echo "Deployment environment: ${params.ENVIRONMENT}"
      }
    }

    stage('Retrieve CI Artifact') {
      steps {
        script {
          def jobParts = env.JOB_NAME.tokenize('/')
          def folderPrefix = jobParts.size() > 1 ? jobParts.dropRight(1).join('/') : ''
          def mainJob = folderPrefix ? "${folderPrefix}/Jenkinsrepo-CI/main" : 'Jenkinsrepo-CI/main'

          copyArtifacts(
            projectName: mainJob,
            selector: specific(params.CI_BUILD_NUMBER),
            filter: "react-app-${params.CI_BUILD_NUMBER}.tar.gz",
            fingerprintArtifacts: true
          )
        }
        sh 'test -f react-app-${CI_BUILD_NUMBER}.tar.gz'
        sh 'rm -rf deployment-package'
        sh 'mkdir deployment-package'
        sh 'tar -xzf react-app-${CI_BUILD_NUMBER}.tar.gz -C deployment-package'
      }
    }

    stage('Build Docker Image') {
      steps {
        sh '''
          cd deployment-package
          ENVIRONMENT_TAG=$(printf '%s' "$ENVIRONMENT" | tr '[:upper:]' '[:lower:]')
          docker build -t react-app:${CI_BUILD_NUMBER}-${ENVIRONMENT_TAG} .
        '''
      }
    }

    stage('Deploy Container') {
      steps {
        script {
          def ports = [DEV: '8081', TEST: '8082', ACC: '8083', PROD: '8084']
          def port = ports[params.ENVIRONMENT]
          def containerName = "react-app-${params.ENVIRONMENT.toLowerCase()}".toString()
          def imageTag = "${params.CI_BUILD_NUMBER}-${params.ENVIRONMENT.toLowerCase()}".toString()

          sh "docker rm -f ${containerName} >/dev/null 2>&1 || true"
          sh "docker run -d --name ${containerName} -p ${port}:80 react-app:${imageTag}"
          echo "Application: http://localhost:${port}"
        }
      }
    }

    stage('Verify Deployment') {
      steps {
        script {
          def containerName = "react-app-${params.ENVIRONMENT.toLowerCase()}".toString()
          sh """
            for i in 1 2 3 4 5 6 7 8 9 10; do
              docker exec ${containerName} sh -c 'wget -q -O - http://127.0.0.1/ | grep -q "Grade Calculator"' && exit 0
              sleep 2
            done
            exit 1
          """
          def port = [DEV: '8081', TEST: '8082', ACC: '8083', PROD: '8084'][params.ENVIRONMENT]
          echo "Application: http://localhost:${port}"
        }
      }
    }
  }

  post {
    success {
      echo "Deployed CI build ${params.CI_BUILD_NUMBER} to ${params.ENVIRONMENT}"
    }
  }
}
