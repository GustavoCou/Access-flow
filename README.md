# AccessFlow

**Internal Application Access Request Management System**

![Status](https://img.shields.io/badge/status-in%20development-blue)
![Project](https://img.shields.io/badge/project-academic-7957D5)
![Version](https://img.shields.io/badge/version-0.1.0-lightgrey)

## Overview

AccessFlow is an internal access request management system designed to simplify and centralize the process of requesting, approving and managing access to corporate applications.

The project addresses a common organizational problem: access requests managed through emails and informal communication channels, resulting in limited visibility, inefficient processes and a lack of traceability.

AccessFlow provides a structured workflow where employees, managers and IT teams can collaborate throughout the access request lifecycle.

## Objectives

- Centralize application access requests.
- Standardize the approval process.
- Provide visibility into request status.
- Ensure accountability and traceability.
- Reduce manual communication between departments.
- Maintain a complete history of request activities.

## User Roles

The system is designed around four main user roles.

| Role | Responsibilities |
| --- | --- |
| Employee | Submit access requests and track their status. |
| Manager | Review, approve or reject access requests. |
| IT Manager | Process approved requests and register access provisioning. |
| Administrator | Manage users and the application catalog. |

## Core Features

The initial scope includes:

- User authentication and role-based access control (RBAC).
- Application catalog.
- Access request submission with justification.
- Request approval and rejection.
- Request status tracking.
- Simulated access provisioning.
- Request history and audit trail.
- User and application management.

## Request Workflow

1. An employee selects an application and submits an access request with a justification.
2. The responsible manager reviews the request.
3. The manager approves or rejects the request.
4. Approved requests are forwarded to the IT team.
5. The IT team registers the simulated access provisioning and completes the request.
6. The employee can track the request throughout its lifecycle.

Every relevant action is recorded to ensure transparency and traceability.

## Request Lifecycle

| Status | Description |
| --- | --- |
| Pending | Waiting for the manager's decision. |
| Approved | Approved and awaiting IT processing. |
| Rejected | Rejected by the manager with a justification. |
| Completed | Access provisioning has been registered. |

## Project Scope

AccessFlow focuses on demonstrating a complete and functional access management workflow.

The initial version does not include direct integration with corporate identity providers, external applications or automated permission provisioning.

Access provisioning is simulated for demonstration and validation purposes.

## Architecture and Technology

AccessFlow uses a containerized, three-tier architecture:

| Component | Technology |
| --- | --- |
| Frontend | HTML, CSS and JavaScript, served by Nginx |
| Backend | Node.js, TypeScript and Express |
| Database | MySQL 8.4 |
| ORM and validation | Sequelize and Zod |
| Containerization | Docker and Docker Compose |
| Version control | Git and GitHub |

The frontend communicates with the REST API through the `/api/` path. Nginx forwards API requests to the backend container, which connects to MySQL through the Docker network.

## Getting Started

The entire application can be built and started using Docker Compose. There is no need to install Node.js, Nginx or MySQL locally.

### Prerequisites

- Git (to clone the repository).
- Docker Engine with Docker Compose v2, or Docker Desktop.
- Available host ports: `8080` (frontend), `3000` (backend, configurable) and `3307` (MySQL).

Make sure Docker is running before executing the following commands.

### 1. Clone the repository

```bash
git clone https://github.com/GustavoCou/Access-flow.git
cd Access-flow
```

If the complete application has not yet been merged into `main`, use the integration branch:

```bash
git switch to-merge
```

If the repository is already cloned, open a terminal in its root directory, where `compose.yml`, `Backend/` and `Frontend/` are located.

### 2. Configure the environment

Create a `.env` file in the root directory using the provided `.env.example`.

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS:**

```bash
cp .env.example .env
```

If a `.env` file already exists, keep it instead of overwriting your configuration.

The following environment variables are used by Docker Compose:

| Variable | Description |
| --- | --- |
| `MYSQL_DATABASE` | Database name |
| `MYSQL_USER` | Database user used by the backend |
| `MYSQL_PASSWORD` | Password for the database user |
| `MYSQL_ROOT_PASSWORD` | MySQL root password |
| `API_PORT` | Published backend port (defaults to `3000`) |

Do not commit the `.env` file to version control.

### 3. Build and start AccessFlow

From the root directory, run:

```bash
docker compose up -d --build --wait
```

Docker Compose will:

- Start the MySQL database and wait for its health check to succeed.
- Build and start the backend, automatically running database migrations and loading the initial demonstration data on first startup.
- Build and start the Nginx frontend, configured to communicate with the backend through `/api/`.

Check the status of the containers:

```bash
docker compose ps
```

### 4. Access the application

| Service | Local address |
| --- | --- |
| **Frontend (AccessFlow)** | [http://localhost:8080](http://localhost:8080) |
| Backend health check | [http://127.0.0.1:3000/health](http://127.0.0.1:3000/health) |
| MySQL | `127.0.0.1:3307` |

Use the frontend address to access the application. The backend health check should return `{"status":"ok"}` when the API is ready.

If `API_PORT` was changed in `.env`, use that port for direct backend access.

> **Local development:** The supplied Compose configuration publishes MySQL on `0.0.0.0:3307`. If database access is only needed from the Docker host, change its port mapping to `127.0.0.1:3307:3306` to restrict access to the local machine. Do not expose demonstration services or credentials to the public Internet.

### 5. Demonstration accounts

The initial database migrations create the following accounts:

| Role | Username |
| --- | --- |
| Employee | `colaborador` |
| Employee | `colaborador2` |
| Manager | `gestor` |
| Manager | `gestor2` |
| IT | `it` |
| Administrator | `admin` |

**Demo password (all accounts):** `2026!`

- `gestor` is responsible for `colaborador`.
- `gestor2` is responsible for `colaborador2`.

These accounts are intended for academic demonstrations and testing only.

### 6. Manage the application

View container logs:

```bash
docker compose logs -f
```

Stop and remove the application containers:

```bash
docker compose down
```

The MySQL data is preserved in the `mysql_data` Docker volume.

To start the application again or rebuild it after changes, run:

```bash
docker compose up -d --build --wait
```

For backend development outside the containers, refer to the [Backend README](Backend/README.md).

## Documentation

Project documentation will cover:

- Functional and non-functional requirements.
- Business rules and workflows.
- System architecture.
- Data model.
- Installation and usage instructions.
- Testing and validation.
- Technical decisions.
- AI-assisted development records.
- Functional demonstration.

## Development Workflow

The project follows an iterative and collaborative development approach using GitHub.

Development activities are organized through a prioritized backlog, with changes managed through dedicated branches, pull requests and code reviews.

The `main` branch represents the stable version of the project.

## Project Roadmap

- [x] Problem identification
- [x] Requirements analysis
- [x] Business process definition
- [x] Technology selection
- [x] Project initialization
- [X] Core workflow implementation
- [X] Testing and validation
- [X] Technical documentation
- [X] Final demonstration

## Project Team

| Member |
| --- |
| Catarina Figueiredo |
| Daniela Bastos |
| Filipe Cruz |
| Gustavo Couto |

## Academic Context

**Natixis Academy — Support & Engineering Stream**

Group 1 — Development Project

AccessFlow is an academic project developed as a continuation of the software analysis and design activities carried out during the CVDA module.

The project aims to apply software development, project management, teamwork and engineering practices to a realistic enterprise scenario.

## Project Status

AccessFlow is currently in its initial development phase.

Features, architecture and implementation details may evolve throughout the project.

---

**AccessFlow — Simplifying access. Improving control.**
