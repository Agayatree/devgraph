# DevGraph — Developer Skill & Job Graph Portal

DevGraph is a full-stack web application designed to demonstrate the power and simplicity of a graph database for managing relationship-heavy datasets. It maps the connections between **Developers**, **Skills**, **Projects**, **Technologies**, **Jobs**, and **Companies**.

The primary use case is helping recruitment managers or developers explore candidate matches and analyze **Skill Gaps** dynamically through multi-hop database traversals.

---

## Why a Graph Database?

In a traditional relational database (RDBMS), calculating job recommendations based on overlapping skills requires joining multiple tables:
`Developers ➔ DeveloperSkills ➔ Skills ➔ JobSkills ➔ Jobs ➔ Companies`.

Doing so introduces significant cognitive complexity and query overhead:
- Multiple many-to-many join tables (`DeveloperSkills`, `JobSkills`).
- Complex SQL `JOIN` statements that are verbose to write and maintain.
- Slower execution speeds as the dataset scales, due to index scanning across multiple foreign keys.

In **CognoDB** (using openCypher), this multi-hop traversal is modeled as a direct path. Navigating relationships is as simple as drawing arrows:
```cypher
MATCH (d:Developer {id: $developerId})-[:HAS_SKILL]->(s:Skill)<-[:REQUIRES]-(j:Job)-[:POSTED_BY]->(c:Company)
```
This graph-native model is:
1. **Designed for Relationship-Heavy Data:** Directly represents candidate connections, making complex networks intuitive to structure.
2. **Direct Graph Traversal:** Avoids expensive table joins by executing multi-hop queries directly along defined paths.
3. **Simpler Multi-Hop Queries:** Traversal logic is written naturally as direct relationship arrows, making the codebase clean and maintainable.
4. **Flexible Relationship Modelling:** Adding new node categories (e.g. `Certifications`) or new relations is trivial, avoiding complex database schema migrations.

---

## System Architecture

```
┌─────────────────────────────────┐
│          React (Vite)           │
│        (Frontend Portal)        │
└────────────────┬────────────────┘
                 │ Axios REST API
                 ▼
┌─────────────────────────────────┐
│        Node.js + Express        │
│          (REST Server)          │
└────────────────┬────────────────┘
                 │ neo4j-driver
                 ▼
┌─────────────────────────────────┐
│             CognoDB             │
│   (openCypher Graph Database)   │
└─────────────────────────────────┘
```

---

## Graph Data Model

### Nodes
- **Developer:** `id`, `name`, `role`, `location`
- **Skill:** `name` (unique)
- **Project:** `id`, `name`, `description`
- **Technology:** `name` (unique)
- **Job:** `id`, `title`, `type`, `location`
- **Company:** `id`, `name`, `location`

### Relationships
- `(Developer)-[:HAS_SKILL]->(Skill)`
- `(Developer)-[:WORKED_ON]->(Project)`
- `(Project)-[:USES]->(Technology)`
- `(Job)-[:REQUIRES]->(Skill)`
- `(Job)-[:POSTED_BY]->(Company)`
- `(Developer)-[:INTERESTED_IN]->(Technology)`

**Multi-Hop Traversal Flow:**
```
Developer
→ HAS_SKILL
→ Skill
← REQUIRES
← Job
→ POSTED_BY
→ Company
```

```mermaid
graph TD
    Developer -->|HAS_SKILL| Skill
    Developer -->|WORKED_ON| Project
    Project -->|USES| Technology
    Job -->|REQUIRES| Skill
    Job -->|POSTED_BY| Company
    Developer -->|INTERESTED_IN| Technology
```

---

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS, Axios, Lucide React Icons, React Router DOM
- **Backend:** Node.js, Express.js, Neo4j Bolt Client (`neo4j-driver`), Dotenv, Cors
- **Database:** CognoDB (openCypher interface over Bolt)

---

## Project Structure

```
devgraph/
├── client/                     # Vite + React Frontend
│   ├── src/
│   │   ├── components/         # Reusable presentation & layout UI
│   │   ├── pages/              # Views (Dashboard, Devs, Jobs, Skills)
│   │   ├── services/           # Axios REST API Client
│   │   ├── App.jsx             # Router definition
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Tailwind CSS directives
│   ├── .env.example            # Client env template
│   └── package.json
│
├── server/                     # Express Backend
│   ├── src/
│   │   ├── config/             # CognoDB driver config & pool initialization
│   │   ├── controllers/        # Request handling logic
│   │   ├── routes/             # REST route bindings
│   │   ├── services/           # DB query execution (Separation of Concerns)
│   │   ├── app.js              # Express app configs
│   │   └── server.js           # Server runner
│   ├── seed/
│   │   └── seed.js             # Fictional Graph Seeder script
│   ├── .env.example            # Backend env template
│   └── package.json
│
├── cypher/                     # Documented openCypher Queries
│   ├── developer-queries.cypher
│   ├── job-queries.cypher
│   └── matching-queries.cypher
│
├── .gitignore
├── package.json                # Coordinate workspaces script
└── README.md
```

---

## Installation & Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- A CognoDB instance and access credentials.

### 1. Database Setup (CognoDB)
1. Register/Login to your CognoDB dashboard.
2. Spin up a new instance.
3. Retrieve your **Bolt URI**, **Username** (defaults to `cognodb`), and **Password**.

### 2. Configure Environment Variables
Create a `.env` file in the `server/` directory:

```bash
# server/.env
PORT=5000
COGNODB_URI=bolt+s://<instance-id>.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=<your-secure-password>
COGNODB_DATABASE=<your-database-name>
```

Create a `.env` file in the `client/` directory:

```bash
# client/.env
VITE_API_URL=http://localhost:5000/api
```

### 3. Install Dependencies
Run the command below in the project root to automatically install dependencies for the root, backend, and frontend:
```bash
npm run install:all
```

Alternatively, install them manually:
```bash
# Install root package configs
npm install

# Install server packages
cd server
npm install

# Install client packages
cd ../client
npm install
```

### 4. Seed Database
Initialize your CognoDB instance with realistic fictional developers, jobs, skills, and projects:
```bash
# Run from the root directory
npm run seed

# Or run directly in the server directory
cd server
npm run seed
```

### 5. Running the Application
To run the server and client concurrently in development mode from the root directory:
```bash
npm run dev
```

Or run them individually in separate terminals:
```bash
# Start backend Express server (localhost:5000)
cd server
npm run dev

# Start frontend Vite server (localhost:3000)
cd client
npm run dev
```

---

## API Endpoints

- **Health Check:** `GET /api/health` — Confirms API server and database connection status.
- **Dashboard Stats:** `GET /api/dashboard/stats` — Fetches counts for Developers, Skills, Jobs, and Companies.
- **Developers:**
  - `GET /api/developers` — Retrieves list of all developers.
  - `GET /api/developers/:id` — Fetches profile of a developer including their skills and projects.
  - `GET /api/developers/:id/skills` — Returns skills list for a developer.
- **Jobs:**
  - `GET /api/jobs` — Retrieves list of job openings.
  - `GET /api/jobs/:id` — Fetches job details, required skills, and matching candidates.
  - `GET /api/jobs/matches/:developerId` — Runs Skill Gap analysis for a developer.
- **Skills:** `GET /api/skills` — Returns list of skills and developer count metrics.

---

## Important Graph Queries

All Cypher queries in DevGraph use **parameterized values** (`$id`, `$developerId`) to prevent injection vulnerabilities.

### 1. Developer -> Skill -> Job (Multi-hop Match)
Located in `cypher/matching-queries.cypher`. This query hops from a developer node to skills they have, then to jobs requiring those skills, and finally to the posting companies:

```cypher
MATCH (d:Developer {id: $developerId})-[:HAS_SKILL]->(s:Skill)<-[:REQUIRES]-(j:Job)-[:POSTED_BY]->(c:Company)
RETURN DISTINCT
  j.id AS jobId,
  j.title AS title,
  j.type AS type,
  j.location AS location,
  c.name AS company,
  collect(DISTINCT s.name) AS matchedSkills
ORDER BY size(matchedSkills) DESC, title ASC;
```

### 2. Skill Gap Analysis
Compares a developer's skills against job requirements to yield matched skills, missing skills, and a match percentage calculated dynamically:

```cypher
MATCH (d:Developer {id: $developerId})
MATCH (j:Job {id: $jobId})-[:POSTED_BY]->(c:Company)
MATCH (j)-[:REQUIRES]->(reqSkill:Skill)
WITH d, j, c, collect(reqSkill.name) AS requiredSkills
OPTIONAL MATCH (d)-[:HAS_SKILL]->(matchedSkill:Skill)
WHERE matchedSkill.name IN requiredSkills
WITH d, j, c, requiredSkills, collect(matchedSkill.name) AS matchedSkills
WITH j, c, requiredSkills, matchedSkills,
     [skill IN requiredSkills WHERE NOT skill IN matchedSkills] AS missingSkills
WITH j, c, requiredSkills, matchedSkills, missingSkills,
     size(matchedSkills) AS matchedCount, size(requiredSkills) AS totalCount
WITH j, c, requiredSkills, matchedSkills, missingSkills,
     CASE WHEN totalCount > 0 THEN (toInteger(matchedCount) * 100) / totalCount ELSE 0 END AS matchPercentage
RETURN j.id AS jobId, j.title AS title, j.type AS type, j.location AS location,
       c.name AS company, requiredSkills, matchedSkills, missingSkills, matchPercentage;
```

---

## Handover & Submissions

- **Live Demo Link:** `[YOUR_DEPLOYED_URL]` *(Placeholder)*
- **Demo Walkthrough Video:** `[YOUR_VIDEO_URL]` *(Placeholder)*

### Screenshots
*Placeholders for UI screens:*
- Dashboard page: `[INSERT_DASHBOARD_SCREENSHOT_HERE]`
- Developers Search: `[INSERT_DEVELOPERS_SCREENSHOT_HERE]`
- Skill Gap Analysis: `[INSERT_SKILLGAP_SCREENSHOT_HERE]`

---

## Future Improvements

1. **Interactive Graph Visualizer:** Integrate a canvas library (like React Flow or vis.js) to show developers, skills, and jobs as interactive nodes that the user can drag and double-click to explore.
2. **Skill Recommendations:** Write Cypher algorithms recommending new skills to learn based on which ones are most in-demand for roles matching a developer's existing profiles.
3. **Advanced Search Filters:** Implement filters for remote job preferences and salary range metrics directly in Cypher.
