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

The technical architecture and technology stack will be defined during the development phase, considering the project requirements, maintainability and implementation complexity.

Technical decisions and their respective justifications will be documented throughout the project.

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
- [ ] Technology selection
- [ ] Project initialization
- [ ] Core workflow implementation
- [ ] Testing and validation
- [ ] Technical documentation
- [ ] Final demonstration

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