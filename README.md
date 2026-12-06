# 🚀 TRUSTCHAIN AI

## Self-Auditing AI Decision Engine

**Building Transparent, Evidence-Aware and Reviewable AI Decisions**

![Project ID](https://img.shields.io/badge/PROJECT-SNH--AI--05-2563EB?style=for-the-badge)
![Status](https://img.shields.io/badge/STATUS-DEPLOYED-16A34A?style=for-the-badge)
![Domain](https://img.shields.io/badge/DOMAIN-AI%20%7C%20GENERATIVE%20AI-8B5CF6?style=for-the-badge)
![Cloud](https://img.shields.io/badge/CLOUD-AWS%20EC2-FF9900?style=for-the-badge)

![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20Vite-61DAFB?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square)
![AI](https://img.shields.io/badge/AI-LangGraph%20%7C%20Groq-7C3AED?style=flat-square)
![Database](https://img.shields.io/badge/Database-SQLite-003B57?style=flat-square)
![Deployment](https://img.shields.io/badge/Deployment-Docker-2496ED?style=flat-square)

**Live Demo:** [http://52.66.201.173](http://52.66.201.173)

**GitHub Repository:** [TrustChain AI](https://github.com/suryash28/TrustChain-AI)

---

## 👨‍💻 Project Information

| Detail | Information |
|---|---|
| Project Name | TrustChain AI – Self-Auditing AI Decision Engine |
| Project ID | SNH-AI-05 |
| Developer | Suryash Nigam |
| Institution | National Institute of Technology Patna (NIT Patna) |
| Domain | Artificial Intelligence, Generative AI |
| Frontend | React + Vite |
| Backend | Python + FastAPI |
| Database | SQLite |
| AI Technologies | Groq, LangGraph, Sentence Transformers, FAISS |
| Deployment | Docker, Docker Compose, Nginx, AWS EC2 |

---

# 📌 1. Project Overview

TrustChain AI is an AI-assisted, self-auditing decision management platform designed to make AI-driven decisions more transparent, traceable, and reviewable.

The platform combines decision management, evidence handling, confidence information, audit-oriented records, and human feedback into a centralized web application.

It provides a structured environment where users can create decision cases, associate supporting evidence, inspect decision statuses, and review recorded decision activity.

### Core Vision

> Don't just generate a decision. Make the decision reviewable.

# ❗ 2. Problem Statement

Traditional AI-assisted systems often focus on generating outcomes without providing sufficient visibility into the information behind individual decisions.

Key challenges include:

- Limited transparency in AI-generated decisions.
- Difficulty managing supporting evidence.
- Missing information in decision cases.
- Limited visibility into confidence information.
- Challenges in reviewing decision activity.
- Need for human oversight and feedback.

### Proposed Solution

TrustChain AI provides a centralized platform for managing decision cases, associating evidence, displaying confidence information, and supporting audit-oriented review and human feedback.

# 🎯 3. Project Objectives

- Develop an AI-assisted decision management platform.
- Improve transparency and traceability of decision records.
- Associate supporting evidence with decisions.
- Display decision status and confidence information.
- Support cases requiring additional information.
- Provide audit-oriented review and feedback interfaces.
- Integrate AI and semantic retrieval technologies.
- Deploy the application using Docker and AWS EC2.

# ✨ 4. Key Features

### 📊 Interactive Dashboard

- Total recorded decisions.
- Decision status overview.
- Average confidence score.
- Decision distribution visualization.

### 🧠 Decision Management

- Create and manage decision cases.
- Maintain order and customer information.
- Display decision status and confidence information.

### 📁 Evidence Management

- Upload supporting evidence.
- Associate evidence with decision records.
- Maintain evidence-related database records.
- Evidence Graph interface for exploring evidence relationships.

### 📜 Audit Trail

- Audit-log storage.
- Interface for reviewing recorded activity.

### 💬 Human Feedback

- Capture reviewer feedback.
- Support subsequent evaluation of decisions.

### 📚 Decision History

- View previous decision records.
- Inspect IDs, amounts, statuses, confidence scores, and timestamps.

**Note:** The current confidence score is heuristic and is not a calibrated probability.

# 🖼️ 5. Application Screenshots

The following screenshots represent the application's main interfaces. Upload actual screenshots into the `screenshots/` folder using the filenames below.

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Decision History

![Decision History](screenshots/decision-history.png)

### New Decision

![New Decision](screenshots/new-decision.png)

### Evidence Upload

![Evidence Upload](screenshots/evidence-upload.png)

### Audit Trail

![Audit Trail](screenshots/audit-trail.png)

### Human Feedback

![Human Feedback](screenshots/human-feedback.png)

# ⚙️ 6. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, FastAPI, Uvicorn |
| AI Integration | Groq API |
| AI Orchestration | LangGraph |
| Embeddings | Sentence Transformers |
| Embedding Model | all-MiniLM-L6-v2 |
| Vector Search | FAISS |
| Database | SQLite |
| ORM | SQLAlchemy |
| Web Server | Nginx |
| Containerization | Docker |
| Orchestration | Docker Compose |
| Cloud Platform | AWS EC2 |
| Operating System | Ubuntu 24.04 |

# 🏗️ 7. System Architecture

TrustChain AI follows a frontend-backend architecture with separate AI/retrieval and persistence components.

### Architecture Diagram

```mermaid
flowchart TD
    A["User / Browser"] --> B["React + Vite Frontend"]
    B --> C["Nginx Web Gateway"]
    C -->|"API Requests"| D["FastAPI Backend"]

    D --> E["Application Services"]
    E --> F["AI / Retrieval Components"]

    F --> G["Groq API"]
    F --> H["LangGraph"]
    F --> I["Sentence Transformers"]
    I --> J["FAISS Vector Search"]

    E --> K["SQLAlchemy ORM"]
    K --> L[("SQLite Database")]

    E --> M["Evidence Uploads"]
    E --> N["Audit Logs"]
    E --> O["Human Feedback"]
```

### Architecture Explanation

1. **Frontend Layer:** React and Vite provide the user interface.
2. **Web Gateway Layer:** Nginx serves the frontend and forwards API requests.
3. **Backend Layer:** FastAPI handles requests, validation, application logic, and database operations.
4. **AI and Retrieval Layer:** Groq, LangGraph, Sentence Transformers, and FAISS provide AI-related processing and semantic retrieval capabilities.
5. **Persistence Layer:** SQLite stores application records.

# 🔄 8. How TrustChain AI Works

The application follows a structured decision lifecycle.

```mermaid
flowchart TD
    A["Create Decision Case"] --> B["Enter Case Information"]
    B --> C["Upload Supporting Evidence"]
    C --> D["Backend Processing"]
    D --> E["AI / Retrieval Components"]
    E --> F["Decision Information Recorded"]
    F --> G["Status and Confidence Displayed"]
    G --> H["Decision History"]
    H --> I["Audit and Evidence Review"]
    I --> J["Human Feedback"]
```

### Workflow Steps

| Step | Component | Description |
|---|---|---|
| 01 | Case Creation | User submits customer, order, amount, and issue information. |
| 02 | Evidence Upload | Supporting files can be associated with a decision. |
| 03 | Backend Processing | FastAPI receives and processes requests. |
| 04 | AI Integration | AI and retrieval components support processing workflows. |
| 05 | Decision Record | Decision status and confidence information are stored. |
| 06 | Decision History | Users inspect previously recorded decisions. |
| 07 | Audit Review | Decision-related records can be reviewed. |
| 08 | Human Feedback | Feedback can be captured for subsequent evaluation. |

# 🧩 9. Main Application Components

| Component | Responsibility |
|---|---|
| Dashboard | Overview of recorded decisions and status distribution |
| New Decision | Creation of decision cases |
| Decision History | Display and review of stored decisions |
| Evidence Upload | Uploading supporting files |
| Evidence Graph | Interface for exploring evidence relationships |
| Audit Trail | Review of recorded activity |
| Human Feedback | Capturing reviewer feedback |

# 📂 10. Project Directory Structure

```text
TrustChain-AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   │
│   └── nginx.conf
│
├── backend/
│   └── app/
│       ├── main.py
│       ├── routers/
│       ├── models/
│       ├── schemas/
│       ├── services/
│       ├── ai/
│       │   └── rag/
│       └── database/
│
├── data/
├── uploads/
├── screenshots/
├── trustchain.db
├── docker-compose.yml
└── .env
```

### Directory Responsibilities

- `frontend/` – React frontend application.
- `frontend/src/` – UI pages and reusable components.
- `frontend/nginx.conf` – Nginx configuration.
- `backend/app/main.py` – FastAPI application entry point.
- `backend/app/routers/` – API endpoint modules.
- `backend/app/models/` – SQLAlchemy database models.
- `backend/app/schemas/` – Request and response schemas.
- `backend/app/services/` – Application service logic.
- `backend/app/ai/` – AI and retrieval-related modules.
- `backend/app/ai/rag/` – Retrieval index and metadata assets.
- `backend/app/database/` – Database configuration.
- `data/` – Application data and retrieval assets.
- `uploads/` – Uploaded evidence files.
- `screenshots/` – Project interface screenshots.
- `trustchain.db` – SQLite database.
- `docker-compose.yml` – Multi-container configuration.
- `.env` – Runtime configuration and secrets.

# 🗄️ 11. Database Design

The deployed SQLite database contains four verified tables.

| Table | Purpose |
|---|---|
| `decisions` | Decision-related records |
| `evidence` | Evidence-related records |
| `audit_logs` | Audit-related activity |
| `feedback` | Human feedback records |

SQLAlchemy is used as the ORM layer for database operations.

The database is mounted into the backend container to support persistence across backend container restarts.

# 🤖 12. AI and Semantic Retrieval Technologies

### Groq API

Used for integration with a large language model through the Groq API.

### LangGraph

Provides a framework for organizing and orchestrating AI-related workflows.

### Sentence Transformers

The project uses the `all-MiniLM-L6-v2` embedding model to generate semantic representations of text.

### FAISS

Used for vector similarity search and semantic retrieval.

### Retrieval Architecture

```mermaid
flowchart TD
    A["Text / Query"] --> B["Sentence Transformer"]
    B --> C["Vector Embedding"]
    C --> D["FAISS Index"]
    D --> E["Similarity Search"]
    E --> F["Retrieved Context"]
    F --> G["AI Workflow"]
```

# 🛠️ 13. Local Installation and Setup

### Prerequisites

- Python 3.12
- Node.js and npm
- Git
- Docker Desktop or Docker Engine
- Docker Compose

### Step 1: Clone Repository

```bash
git clone https://github.com/suryash28/TrustChain-AI.git
cd TrustChain-AI
```

### Step 2: Configure Environment Variables

Create a `.env` file in the project root.

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
```

Replace the placeholder with your own API key.

**Security:** Never upload your actual `.env` file or API key to GitHub.

### Step 3: Build and Start Application

```bash
docker compose up -d --build
```

### Step 4: Verify Containers

```bash
docker compose ps
```

### Step 5: Stop Application

```bash
docker compose down
```

# ☁️ 14. AWS Cloud Deployment

TrustChain AI has been deployed on Amazon EC2.

### Deployment Environment

| Configuration | Value |
|---|---|
| Cloud Provider | AWS |
| Service | EC2 |
| Region | Mumbai (`ap-south-1`) |
| Operating System | Ubuntu 24.04 |
| Frontend | React + Nginx |
| Backend | FastAPI |
| Containers | Docker + Docker Compose |
| Database | SQLite |

### Deployment Architecture

```mermaid
flowchart TD
    A["Public Internet"] --> B["AWS EC2 Instance"]
    B --> C["Docker Compose"]

    C --> D["Frontend Container"]
    C --> E["Backend Container"]

    D --> F["Nginx : Port 80"]
    F -->|"/api Requests"| E

    E --> G["FastAPI : Internal Port 8000"]
    G --> H[("SQLite Database")]
    G --> I["Persistent Uploads"]
```

### Deployment Process

1. Prepared the AWS EC2 Ubuntu server.
2. Installed Docker Engine and Docker Compose.
3. Cloned the project repository from GitHub.
4. Configured the production environment.
5. Built frontend and backend Docker images.
6. Started services using Docker Compose.
7. Configured Nginx reverse proxy.
8. Verified container health and public website accessibility.
9. Verified backend health and database availability.
10. Checked database records after a backend restart.

### Live Application

**Project URL:** [http://52.66.201.173](http://52.66.201.173)

**Deployment Status:** Running and publicly accessible over HTTP at the time of verification.

**Note:** HTTPS and custom-domain configuration remain future improvements. The current endpoint uses HTTP.

# 🧪 15. Testing and Verification

The deployed application was checked through practical test scenarios and infrastructure verification.

### Application Verification

- Frontend accessibility through the EC2 public IP.
- Backend health endpoint response.
- Docker container status and health.
- SQLite database connectivity.
- Availability of all four database tables.
- Evidence upload workflow.
- Creation and storage of decision records.
- Database persistence after backend restart.

### Sample Test Cases

| Test Case | Scenario | Order ID |
|---|---|---|
| 01 | Damaged product | `ORD-TC-1001` |
| 02 | Delayed delivery | `ORD-TC-1002` |
| 03 | Missing product | `ORD-TC-1003` |
| 04 | Incorrect product received | `ORD-TC-1004` |
| 05 | Refund outside return window | `ORD-TC-1005` |

### Observed Test Results

During the recorded test session:

- 8 decision records were visible on the dashboard.
- 5 newly created sample cases appeared in Decision History.
- All 5 new sample cases displayed `REQUEST_MORE_INFORMATION`.
- The dashboard showed an average confidence score of `57.97`.

These are observed test-session values, not performance benchmarks.

Further testing is required to validate complete reasoning, policy evaluation, and final outcomes across different scenarios.

# 🔐 16. Security and Reliability

The deployment includes several operational safeguards:

- Runtime secrets maintained in `.env`.
- `.env` excluded from Git tracking.
- Restricted access to deployment environment configuration.
- Backend accessible internally through the Docker network.
- Persistent database and upload volumes.
- Docker Compose restart policies.
- AWS Security Group rules restricting SSH access.

Security configuration should continue to evolve as the project moves towards production use.

# 🚀 17. Future Enhancements

- Improved AI reasoning validation.
- Stronger evidence provenance verification.
- Better handling of missing and conflicting information.
- Detailed audit-event verification.
- Feedback-based outcome evaluation.
- Confidence-score calibration.
- HTTPS and custom-domain configuration.
- Automated testing and monitoring.
- Improved production observability.

# 🏁 18. Conclusion

TrustChain AI demonstrates an approach to building transparent and reviewable AI-assisted decision systems.

By combining React, FastAPI, Generative AI integration, semantic retrieval, evidence management, confidence information, audit-oriented records, and human feedback, the project provides a foundation for accountable decision workflows.

### Key Learning Areas

- Full-Stack Development
- Artificial Intelligence
- Generative AI Integration
- AI Workflow Orchestration
- Semantic Search and Vector Retrieval
- REST API Development
- Database Management
- Docker Containerization
- AWS Cloud Deployment

**TrustChain AI aims to make AI-assisted decisions easier to understand, inspect, and improve.**

# 👨‍💻 19. Developer

**Suryash Nigam**  
National Institute of Technology Patna (NIT Patna)

- **GitHub:** [suryash28](https://github.com/suryash28)
- **LinkedIn:** [Suryash Nigam](https://www.linkedin.com/in/suryash-nigam-16338b324/)

**Project ID:** `SNH-AI-05`

**Project:** TrustChain AI – Self-Auditing AI Decision Engine

---

⭐ If you find this project interesting, consider giving the repository a star!
