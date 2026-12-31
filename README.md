# Expense Tracker

A frontend-only expense management application built with React. Track income and expenses, manage transactions, and view spending insights through charts.

## Features

- Dashboard with total balance, income, and expense summaries
- Add, edit, and delete transactions
- Organize transactions by category
- Reports and visual spending insights with Chart.js
- Browser localStorage for saving transaction data
- Responsive React interface

## Technology Stack

- React 19 and Vite
- Chart.js and react-chartjs-2
- HTML and CSS
- Browser localStorage
- Docker and Nginx
- Docker Compose
- GitHub Actions
- Jenkins

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[Web Browser]
    B --> C[React Expense Tracker]
    C --> D[Dashboard]
    C --> E[Transaction Management]
    C --> F[Reports and Charts]
    E --> G[Browser localStorage]
    G --> E
    F --> H[Chart.js]
    I[GitHub Repository] --> J[GitHub Actions CI]
    I --> K[Jenkins Pipeline]
    J --> L[Build and Docker Image]
    K --> L
    L --> M[Docker Image]
    M --> N[Docker Compose]
    N --> O[Nginx Container]
    O --> P[Application on Port 8088]
    P --> B
```

## Run Locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite in your browser.

## Build for Production

```bash
npm ci
npm run build
```

The production build is generated in the `dist/` directory.

## Run with Docker Compose

```bash
docker compose up -d --build
```

Open `http://localhost:8088` in your browser.

To stop the application:

```bash
docker compose down
```

## CI/CD

- **GitHub Actions:** Runs on pushes and pull requests targeting `main`. It installs dependencies, builds the React application, and builds the Docker image.
- **Jenkins:** Checks out the repository, installs dependencies, builds the React application, and builds a Docker image.

## Data Storage

This is a frontend-only project. Transaction data is stored in the browser's localStorage; no backend API or server-side database is used.

## Project Structure

```text
expense-tracker/
├── .github/workflows/ci.yml
├── public/
├── screenshots/
├── src/
├── Dockerfile
├── compose.yaml
├── Jenkinsfile
├── package.json
└── README.md
```

## Purpose

This project demonstrates frontend application containerization and basic CI/CD automation using Docker, Docker Compose, GitHub Actions, and Jenkins.
