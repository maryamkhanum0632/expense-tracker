pipeline {
    agent any

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out Expense Tracker project'
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Build React App') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Build Docker Image') {
            steps {
                sh 'docker build -t expense-tracker:jenkins-${BUILD_NUMBER} .'
            }
        }
    }

    post {
        success {
            echo 'Expense Tracker Pipeline Successful!'
        }

        failure {
            echo 'Expense Tracker Pipeline Failed!'
        }
    }
}
