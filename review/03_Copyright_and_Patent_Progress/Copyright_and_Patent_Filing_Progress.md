# Progress Towards Copyright & Patent Filing — OmniTenant PM

**Project Title:** OmniTenant PM — Multi-Tenant SaaS Project Management Platform  
**Project Code:** PS-73-076  
**Applicant / Inventor:** Koulik De Sarkar (USN: 1AY25MC025)  
**Faculty Guide / Co-Inventor:** Dr. Rajendra Jotawar, Associate Professor  
**Institution:** Department of Master of Computer Applications (MCA), Acharya Institute of Technology, Bengaluru  
**Filing Jurisdiction:** Office of the Controller General of Patents, Designs & Trade Marks (IP India) & Copyright Office, Government of India  

---

## 1. Filing Progress Tracker

| Milestone | Target Office / Form | Current Status | Completion |
|---|---|---|---|
| **1. Invention Disclosure & Novelty Assessment** | Institutional IPR Cell | Completed | 100% |
| **2. Prior Art Search & Comparative Analysis** | IP India / Google Patents / WIPO | Completed | 100% |
| **3. Software Copyright Draft (Literary/Computer Software)** | Copyright Office (Form XIV + Statement of Particulars) | Draft Ready for Submission | 90% |
| **4. Provisional Patent Specification Draft** | Indian Patent Office (Form 1 & Form 2) | Draft Ready for Review | 85% |
| **5. Source Code Extract & Architecture Diagrams** | Annexure A (First 10 & Last 10 pages / System Flow) | Prepared | 100% |
| **6. Institutional NOC & E-Filing Payment** | Acharya IPR Cell / IP India Portal | Pending Faculty & IPR Cell Sign-off | 40% |

---

## 2. Title of the Invention / Work
> **"System and Method for Offline-First Multi-Tenant SaaS Project Management with Client-Side Row-Level Isolation and Git-Backed Eventual Cloud Synchronization"**

---

## 3. Identified Novelty & Technical Contributions

Conventional SaaS project management platforms (such as Jira Cloud, Asana, and Trello) rely on centralized, always-online cloud databases that incur recurring server hosting costs, introduce network round-trip latency for every board interaction, and fail to function during network outages. **OmniTenant PM** introduces three distinct technical contributions:

1. **Zero-Cost Git-Backed Eventual Cloud Persistence (`githubBackend.ts`):**  
   A browser-native synchronization engine that repurposes a version-controlled Git repository (`data/db.json`) via the GitHub Contents REST API as an immutable, auditable cloud datastore. Each tenant state mutation is debounced (2000 ms) and committed using SHA-based optimistic concurrency control (`currentFileSha`), eliminating dedicated cloud database hosting costs while preserving full commit-level audit history.
2. **Hydration-Guarded Dual-Layer Local + Cloud Sync (`TenantContext.tsx` & `dexieDb.ts`):**  
   Combines an offline-first IndexedDB storage layer (`Dexie.js`) with a cloud-hydration safeguard (`isCloudHydrated` and `skipAutoSyncRef`) that prevents unhydrated or empty client sessions from overwriting remote cloud state upon startup or reconnection.
3. **Client-Side Row-Level Isolation with 5-Tier RBAC & Column-Level Attachment Persistence:**  
   Enforces strict tenant slicing across shared browser memory and IndexedDB (`[tenantId+status]`, `[tenantId+projectId]`, `[tenantId+assigneeId]` compound indexes) paired with a PostgreSQL-compatible Row-Level Security (RLS) schema (`schema.sql`) and inline Kanban column/card code & document attachment handling (`KanbanView.tsx`).

---

## 4. Prior Art Search Summary

| Existing System / Prior Art | Storage & Sync Model | Multi-Tenancy Approach | Offline Capability | Key Limitation Addressed by OmniTenant PM |
|---|---|---|---|---|
| **Atlassian Jira Cloud** | Centralized cloud RDBMS | Server-side tenant partitioning | Limited / read-only cache | High per-seat cost; no zero-cost Git-backed DB sync |
| **Trello / Asana** | Centralized proprietary API | Server-side workspace isolation | Mobile cache only | Cannot self-host backend on static Git storage |
| **Linear** | IndexedDB + proprietary sync server | Cloud GraphQL + local cache | Good offline support | Requires dedicated proprietary WebSocket/sync server |
| **OmniTenant PM (Proposed)** | **IndexedDB (Dexie) + GitHub REST API + Optional Express/PG** | **Client-side RLS + PostgreSQL RLS parity** | **Full offline CRUD + debounced SHA-safe sync** | **Zero-cost cloud persistence with full Git audit trail** |

---

## 5. Draft Software Copyright Application (Form XIV Summary)
*(Under the Copyright Act, 1957 — Class of Work: Computer Software / Literary Work)*

- **Title of the Work:** OmniTenant PM — Multi-Tenant SaaS Project Management Platform (v1.0.0)
- **Language of the Work:** TypeScript, JavaScript (React 19, Node.js, Express), SQL (PostgreSQL)
- **Name, Address & Nationality of Author(s):**
  - Koulik De Sarkar, Department of MCA, Acharya Institute of Technology, Soldevanahalli, Bengaluru – 560107, India (Indian)
  - Dr. Rajendra Jotawar, Department of MCA, Acharya Institute of Technology, Soldevanahalli, Bengaluru – 560107, India (Indian)
- **Whether Work is Published / Unpublished:** Published (Live web deployment at `https://dashing-melomakarona-61d812.netlify.app`; Source hosted via GitHub)
- **Year & Country of First Publication:** 2026, India
- **Source Code Deliverable Status:** Complete 54-file source tree (`frontend/src/` & `backend/src/`) verified and ready for Annexure-A extraction.

---

## 6. Draft Provisional Patent Specification (Form 2 — Indian Patents Act, 1970)

### 6.1 Field of the Invention
The present invention relates generally to cloud computing and distributed web applications, and more particularly to an offline-first multi-tenant Software-as-a-Service (SaaS) project management system utilizing client-side IndexedDB caching, row-level tenant isolation, and SHA-guarded Git REST API synchronization.

### 6.2 Background of the Invention
Small-to-medium engineering teams and academic organizations face significant operational barriers when adopting enterprise multi-tenant project management tools due to recurring database hosting expenses, vendor lock-in, and degraded responsiveness under intermittent connectivity. There is a need for an architecture that delivers sub-millisecond local UI responsiveness, strict multi-tenant data isolation, and versioned cloud persistence without requiring managed cloud database infrastructure.

### 6.3 Summary of the Invention
The invention provides a hybrid client-cloud architecture comprising:
- A client-side relational-indexed store (`OmniTenantDatabase` on IndexedDB) with compound tenant-scoped indexes;
- A React context isolation layer (`TenantContext`) enforcing tenant-scoped views and 5-tier RBAC permissions (`AuthContext`);
- A Git synchronization service (`GitHubBackendService`) executing UTF-8 Base64 serialization, SHA conflict detection, and debounced cloud commits to a remote Git repository (`data/db.json`), protected by a hydration gate (`isCloudHydrated`) that blocks destructive overwrites prior to initial cloud state verification.

### 6.4 Draft Claims (Provisional)
- **Claim 1:** A computer-implemented method for multi-tenant project management comprising: storing tenant-scoped project, task, sprint, and attachment records in a browser-based IndexedDB database using compound tenant-status and tenant-project indexes; enforcing client-side row-level isolation through a centralized context provider; and synchronizing mutated tenant state to a remote version-controlled Git repository via REST API commits guarded by file SHA verification and a pre-sync cloud-hydration flag.
- **Claim 2:** The method of Claim 1, wherein state mutations are debounced over a configurable time window (2000 ms) before serialization into UTF-8 Base64 payloads for atomic `PUT` updates.
- **Claim 3:** The method of Claim 1, further comprising a Kanban workflow interface supporting direct column-level and card-level file attachment serialization into Base64 data URLs persisted across both local IndexedDB storage and remote Git snapshots.

---

## 7. Next Steps for Final Filing
1. Obtain Department & Institutional IPR Cell approval and No Objection Certificate (NOC).
2. Export first 10 and last 10 pages of `frontend/src/` and `backend/src/` as PDF for Copyright Form XIV submission on `copyright.gov.in`.
3. Submit Form 1 & Form 2 (Provisional Specification) on the IP India e-filing portal (`ipindiaonline.gov.in`) alongside Form 28 (if applicable for educational institution fee reduction).
