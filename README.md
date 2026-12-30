<div align="center">

# AI-Based Automated Software Testing & Code Quality System v2.0

**Full-stack AI-powered static analysis, ML defect prediction, automated test generation, and code health telemetry.**

[![Python](https://img.shields.io/badge/Python-3.8%2B-3776AB?logo=python&logoColor=white)](#prerequisites)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)](#architecture)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](#architecture)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](#architecture)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-UI-06B6D4?logo=tailwindcss&logoColor=white)](#ui-features)
[![Version](https://img.shields.io/badge/version-2.0.0-informational)](#)

[Features](#-features) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [API Reference](#-api-reference) • [Troubleshooting](#-troubleshooting)

</div>

---

## Overview

**STA v2.0** is a full-stack code quality and automated testing platform combining a **FastAPI** analysis pipeline with a **React + TypeScript** observability dashboard. It parses source files, flags bugs and security risks, computes maintainability metrics, synthesizes test cases, and surfaces prioritized remediation insights.

## Features

| Pillar | Capabilities |
| :--- | :--- |
| **Bug & Security Detection** | Pylint static analysis, ML defect prediction, anti-pattern matching, security scanning (SQL injection, hardcoded secrets) |
| **Quality Metrics** | Cyclomatic complexity, Maintainability Index, Halstead metrics, duplication detection, code smell identification |
| **Test Generation** | Unit test synthesis, boundary value analysis, Control Flow Graph (CFG) path coverage, edge cases, export support |
| **Actionable Insights** | Prioritized recommendations, impact scoring, pattern recognition, overall code health score |
| **Interactive Dashboard** | Real-time stats, Recharts visualizations (bar, pie, line), analysis history, dark mode, syntax-highlighted reports |
| **Auth & Security** | User registration, JWT authentication, protected routes, session management |

## Architecture

```text
STA/
├── backend/                     # FastAPI + SQLAlchemy + SQLite
│   ├── main.py                  # App entrypoint & routers
│   ├── config.py                # Settings & env loading
│   ├── database.py              # DB session & engine
│   ├── models.py                # ORM models
│   ├── schemas.py               # Pydantic contracts
│   ├── auth.py                  # JWT auth helpers
│   ├── requirements.txt
│   └── modules/
│       ├── preprocessing.py     # Module 1: AST parsing & normalization
│       ├── bug_detection.py     # Module 2: Static, ML & security checks
│       ├── quality_analysis.py  # Module 3: Complexity, MI & duplication
│       ├── test_generation.py  # Module 4: CFG, boundary & path tests
│       └── insights.py          # Module 5: Scoring & recommendations
│
└── frontend/                    # React 18 + TypeScript + Vite + Zustand
    ├── src/
    │   ├── api/                 # Axios/fetch clients
    │   ├── components/          # Reusable UI widgets
    │   ├── pages/               # Dashboard, upload, reports
    │   ├── store/               # Zustand state stores
    │   ├── types/               # TS interfaces
    │   ├── App.tsx
    │   └── main.tsx
    ├── package.json
    └── vite.config.ts
```

## Prerequisites

- **Python** 3.8+
- **Node.js** 16+ (`npm` or `yarn`)

## Quick Start

### 1. Backend Setup

```powershell
cd STA\backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env
```

Configure `.env`:

```env
DATABASE_URL=sqlite:///./sta_database.db
SECRET_KEY=your-secret-key-change-this
OPENAI_API_KEY=your-openai-key-optional
```

Start the API server:

```powershell
python main.py
```

- API: `http://localhost:8000`
- Interactive Docs (Swagger): `http://localhost:8000/docs`

### 2. Frontend Setup

```powershell
cd ..\frontend
npm install
npm run dev
```

- App: `http://localhost:3000`

## Usage Workflow

1. Register an account and sign in to obtain a JWT session.
2. Paste Python source code or upload a file for analysis.
3. Inspect severity-ranked bugs, quality rankings, generated test cases, and health recommendations.
4. Export generated tests and track trends from the dashboard history.

## API Reference

### Authentication

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Authenticate and issue JWT token |
| `GET` | `/api/auth/me` | Fetch current authenticated user |

### Analysis

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/analysis/analyze` | Analyze submitted code payload |
| `POST` | `/api/analysis/upload` | Upload and analyze a source file |
| `GET` | `/api/analysis/list` | List user analysis history |
| `GET` | `/api/analysis/{id}` | Retrieve detailed analysis report |
| `DELETE` | `/api/analysis/{id}` | Delete an analysis record |

### Statistics

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/stats/summary` | Aggregate user quality and bug metrics |

## Benchmarks & Limits

- **Max file size**: Up to 10,000 lines per analysis
- **Test synthesis**: Up to 50 generated test cases per run
- **Updates**: Real-time UI refresh backed by indexed queries

## Production Deployment

### Frontend

```powershell
cd frontend
npm run build
```

Artifacts are emitted to `frontend/dist/`.

### Backend

```bash
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
```

> **Security Checklist:** Rotate `SECRET_KEY`, enforce HTTPS, lock down CORS origins, keep credentials in environment variables, and enable rate limiting before exposing publicly.

## Troubleshooting

<details>
<summary><strong>Backend issues</strong></summary>

- **Import errors**: Confirm `venv` is active before running commands.
- **Database errors**: Remove `sta_database.db` to reinitialize schema.
- **Missing modules**: Re-run `pip install -r requirements.txt`.

</details>

<details>
<summary><strong>Frontend issues</strong></summary>

- **Dependency corruption**: Delete `node_modules` and run `npm install`.
- **API connection refused**: Verify FastAPI is listening on port `8000`.
- **Build failures**: Run `npm run build --force` to clear stale cache.

</details>

## Contributing & License

- **Contributing**: Full-stack implementation with active analysis modules ready for PRs and extensions.
- **License**: Proprietary — Educational Project.
- **Author**: Gokul.

---

<sub>Version 2.0.0 • Last updated: March 2026</sub>
