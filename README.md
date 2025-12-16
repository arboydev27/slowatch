# SLOWatch

SLOWatch is a tiny SRE-style SLO dashboard for a demo HTTP service running on Google Kubernetes Engine (GKE).  
It tracks availability, latency and error budget and exposes them via a small API that a Next.js dashboard (on Vercel) visualizes.

## High-level idea

- A **Demo Service** on GKE exposes `/ping`, `/slow`, `/error` endpoints.
- Google Cloud **Monitoring & Logging** collect metrics and logs.
- An **SLO API** summarizes those metrics into a single JSON payload.
- A **Next.js dashboard** (deployed on Vercel) calls the SLO API and shows:
  - Current status (healthy / breaching)
  - Success rate & error budget usage
  - Latency percentiles (p50/p90/p99)

## System Architecture Diagram
![System Architecture Diagram](slowatch-architecture-diagram.png)

## Repo structure

- `slowatch-dashboard/` – Next.js + Tailwind frontend (Vercel)
- `slowatch-service/` – Node.js/Express backend on GKE  
  _(demo endpoints + SLO API live here in v0.1)_

## Tech stack

**Frontend**

- Next.js
- React
- Tailwind CSS
- Deployed to **Vercel**

**Backend**

- Node.js + Express
- Docker
- Deployed to **Google Kubernetes Engine (GKE)**

**Cloud / Infra**

- Google Cloud Platform
- GKE (demo service + SLO API)
- Cloud Monitoring & Logging
- Artifact Registry (container images)
- (Planned) Cloud Build for CI/CD

## Deployment targets

- **Dashboard:** `slowatch-dashboard` → Vercel project
- **Demo Service + SLO API:** `slowatch-service` → Docker images → GKE deployments + services, exposed via HTTP(S) load balancer

## Status

- ✅ PRD & architecture drafted
- ✅ Repos bootstrapped
- ⏳ Implementing demo service, SLO API, and dashboard UI
