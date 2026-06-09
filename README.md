<div align="center">

# 🏆 GSSoC University Analytics API

<img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
<img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
<img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
<img src="https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis" />
<img src="https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
<img src="https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white" alt="Jest" />

<br />

**A blazing-fast, portfolio-grade analytics platform tracking the epic open-source rivalry between Rai University and Swaminarayan University in the GirlScript Summer of Code (GSSoC).**

[Explore API Docs](#-api-endpoints) • [View Architecture](#%EF%B8%8F-architecture) • [Getting Started](#-quick-start)

</div>

---

## ✨ The Vision
We needed a way to track the intense competition between our universities in real-time. Instead of manually checking the GSSoC leaderboard, this platform autonomously scrapes, aggregates, and caches performance metrics. It's built for scale, resilience, and actionable insights.

## 🚀 Epic Features
- **🤖 Autonomous Sync Engine**: Cron-powered background jobs fetch data every night, keeping the database in perfect harmony with the official leaderboard.
- **📈 Trend Velocity**: Calculates day-over-day growth rates, score velocities, and participant momentum.
- **⚡ Dual-Layer Caching**: Lightning-fast response times (<15ms) utilizing Redis with a graceful in-memory fallback mechanism.
- **🔥 Rank Movers**: Automatically identifies the biggest gainers and losers between daily sync cycles.
- **📊 Deep Insights**: Automatically maps tech stacks, standardizes cities, and builds score distribution histograms using MongoDB aggregation pipelines (`$facet`).

---

## 🏗️ Architecture

The backend leverages a service-oriented architecture, ensuring separation of concerns between data ingestion, persistence, and presentation.

```mermaid
graph TD
    %% Define styles
    classDef primary fill:#4EA94B,stroke:#fff,stroke-width:2px,color:#fff;
    classDef secondary fill:#339933,stroke:#fff,stroke-width:2px,color:#fff;
    classDef accent fill:#DC382D,stroke:#fff,stroke-width:2px,color:#fff;

    Cron([Scheduled Cron Job]) -->|Triggers Sync| Service(GSSoC ServiceLayer):::primary
    Service -->|Paginates API| External[Official GSSoC Leaderboard API]
    External -.->|Raw JSON| Service
    
    Service -->|Computes Deltas| Mongo[(MongoDB)]:::secondary
    Mongo -->|Generates Snapshot| Service
    Service -->|Flushes Cache| Cache[(Redis Cache)]:::accent
    
    Client([Frontend Client]) -->|GET /api/*| Express(Express Routers)
    Express -->|Cache Hit?| Cache
    Cache -.->|Miss| Controllers(Analytics Controllers)
    Controllers -->|Complex Aggregation| Mongo
    Mongo -.->|Calculated Data| Controllers
    Controllers -->|Stores| Cache
    Controllers -.->|JSON Response| Client
```

---

## 🔌 API Endpoints

Our RESTful API is strictly typed and fully validated.

### 🏆 Core Leaderboard
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/compare` | **The Rivalry Endpoint**: Mathematically determines the winning university based on total accumulation. |
| `GET` | `/api/top-contributors` | Retrieve the best performers (`?university=rai&limit=10`). |
| `GET` | `/api/search` | Search via regex pattern matching (`?name=Alice`). |

### 📊 Advanced Analytics
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/trends` | Computes participant growth rates, and daily score velocity. |
| `GET` | `/api/movers` | Identifies students who have leaped up the leaderboard (gainers/losers). |
| `GET` | `/api/insights/:university` | Aggregates score distributions, top tech stacks, and geographic hot-spots. |
| `GET` | `/api/analytics/tech-stack` | Distribution of all tracked tech stacks (React, Node, Python, AI/ML). |

### 🕰️ Historical Data
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/history/:university` | Retrieves time-series snapshots for charting (`?days=30`). |
| `GET` | `/api/history/compare` | Time-series data combining both universities for visual overlap. |

---

## 🏎️ Quick Start

### Prerequisites
- Node.js (v18+)
- MongoDB instance (local or Atlas)
- Redis server (optional, but recommended)

### Installation

1. **Clone & Install**
   ```bash
   git clone https://github.com/Rachit-Kakkad1/GSSOC_Analytics_API.git
   cd GSSOC_Analytics_API
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file based on `.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/gssoc-analytics
   REDIS_URL=redis://localhost:6379
   CRON_SCHEDULE=0 23 * * *
   ```

3. **Ignition**
   ```bash
   # Development Mode
   npm run dev

   # Production Mode
   npm start
   ```

### Running the Test Suite
The API is hardened with over 80% test coverage using Jest, Supertest, and `mongodb-memory-server`.
```bash
npm run test
```

---

## 🐳 Docker Support

Deploying is as simple as a single command. The `docker-compose.yml` orchestrates the Node.js API, MongoDB database, and Redis cache automatically.

```bash
docker-compose up --build -d
```

---

> *"Code is poetry, and data is its rhythm."* 

**License:** MIT  
**Maintained by:** Rachit Kakkad & Open Source Contributors
