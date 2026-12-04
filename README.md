# Search Autocomplete System

A backend system that suggests terms as you type and improves its ranking from real user activity.

**Live demo:** [search-autocomplete-system.vercel.app](https://search-autocomplete-system.vercel.app/)

<p align="center">
    <img width="1896" 
        height="915" 
        alt="Frontend Preview Image" 
        src="https://github.com/user-attachments/assets/7b167a1d-8fce-4777-88ef-a4a54c8c430c" 
    />
</p>


## How it works

- **Read (Query) service:** loads a precomputed terms file, builds a trie, and serves suggestions from memory. It never calls the database.
- **Data gathering service:** collects search and click events and stores them as log files.
- **Terms builder (scheduled job):** every set time interval (currently 6 hours), merges the new logs into PostgreSQL, updates the Popularity, Recency and Click-Through Rate (CTR) values, and publishes a new terms file for the read service.

Because the three parts are independent, each one can scale or fail without affecting the others.

<p align="center">
    <img 
        width=500
        alt="system-design-diagram" 
        src="https://github.com/user-attachments/assets/99cfce71-fe9d-4853-a0a0-a5cc3adfacfc" 
    />
</p>


## Why it's fast

- Top suggestions for the 1M broadest prefixes are precomputed into a lookup table
- An LFU cache keeps popular prefixes hot
- No database call on the request path

Load test (k6): **~2,900 requests/sec, 0% errors, 95 ms p95 latency.**

## Ranking

Each term is scored using:

- **Popularity:** how popular the term has been over all the intervals combined
- **Recency:** recent searches count more, old ones fade over time
- **Click-through rate:** how often users click it when suggeseted

## Tech stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=nextjs,tailwind,nodejs,express,postgres,redis,azure,docker" alt="Tech Stack" />
</p>


## Run Locally

Follow these steps to get the project running on your machine.

#### 1. Clone the repository

```bash
git clone https://github.com/code-bunnyy/Search-Autocomplete-System.git
```

#### 2. Navigate to a service

For example, to run the Read Server:

```bash
cd read-server
```

#### 3. Configure environment variables

Create a `.env` file in the service directory and add the required configuration:

- PostgreSQL connection details
- Redis credentials
- Azure Storage settings

#### 4. Install dependencies

```bash
npm install
```

#### 5. Start the service

```bash
npm run start
```

---

**Note:** Each service has its own dependencies and environment variables. Repeat these steps for the other services you want to run.


## Author

<p align="center">

<h3 align="center">Akhilendra Ojha</h3>

<p align="center">   
    <a href="https://www.linkedin.com/in/akhilendra-ojha-7b487a3b2">     
        <img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" 
            alt="LinkedIn" 
        />   
    </a> 
    <a href="https://github.com/code-bunnyy">     
        <img src="https://img.shields.io/badge/GitHub-Follow-181717?style=for-the-badge&logo=github&logoColor=white" 
            alt="GitHub" 
        />   
    </a> 
</p>
