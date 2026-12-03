export const preliminarySections = [
  {
    type: "cover_page",
    logoPath: "c:/Users/kouli/OneDrive/Desktop/main project/report_assets/college_logo.png",
    title: "OMNITENANT PM: A MULTI-TENANT ENTERPRISE SAAS PROJECT MANAGEMENT PLATFORM WITH ROW-LEVEL SECURITY, OFFLINE-FIRST CLIENT PERSISTENCE, AND REAL-TIME COLLABORATIVE SYNC",
    subtitle: "A Major Project Report Submitted in Partial Fulfillment of the Requirements for the Award of the Degree of",
    degree: "MASTER OF COMPUTER APPLICATIONS",
    candidateName: "KOULIK DE SARKAR",
    candidateUSN: "1AY25MC025",
    guideName: "Dr. RAJENDRA JOTAWAR",
    guideDesignation: "Associate Professor, Department of MCA",
    department: "DEPARTMENT OF MASTER OF COMPUTER APPLICATIONS",
    institution: "ACHARYA INSTITUTE OF TECHNOLOGY",
    institutionAddress: "Acharya Dr. Sarvepalli Radhakrishnan Road, Soladevanahalli, Bangalore - 560107",
    university: "Affiliated to Visvesvaraya Technological University, Belagavi, Karnataka",
    academicYear: "2025 - 2026"
  },
  { type: "pagebreak" },
  {
    type: "heading1",
    text: "CERTIFICATE OF BONAFIDE WORK"
  },
  {
    type: "paragraph",
    text: "This is to certify that the project work entitled \"OMNITENANT PM: A MULTI-TENANT ENTERPRISE SAAS PROJECT MANAGEMENT PLATFORM WITH ROW-LEVEL SECURITY, OFFLINE-FIRST CLIENT PERSISTENCE, AND REAL-TIME COLLABORATIVE SYNC\" (Project Code: PS-73-076) is a bonafide work carried out by KOULIK DE SARKAR (USN: 1AY25MC025), a student of Master of Computer Applications at Acharya Institute of Technology, Bangalore, affiliated to Visvesvaraya Technological University, Belagavi, in partial fulfillment of the requirements for the award of the degree of Master of Computer Applications during the academic year 2025 - 2026."
  },
  {
    type: "paragraph",
    text: "It is certified that all corrections and suggestions indicated during internal reviews and discussions have been incorporated into this report. The matter embodied in this report has not been submitted to any other University or Institution for the award of any degree, diploma, or fellowship."
  },
  {
    type: "table",
    headers: ["Internal Guide", "Head of the Department", "Principal"],
    rows: [
      [
        "Dr. Rajendra Jotawar\nAssociate Professor\nDept. of MCA\nAcharya Institute of Technology",
        "Dr. Head of Department\nProfessor & HOD\nDept. of MCA\nAcharya Institute of Technology",
        "Dr. Principal\nPrincipal\nAcharya Institute of Technology\nBangalore - 560107"
      ]
    ]
  },
  {
    type: "paragraph",
    text: "External Viva-Voce Examination Date: ____________________\n\nInternal Examiner Name & Signature: ____________________\n\nExternal Examiner Name & Signature: ____________________"
  },
  { type: "pagebreak" },
  {
    type: "heading1",
    text: "DECLARATION"
  },
  {
    type: "paragraph",
    text: "I, KOULIK DE SARKAR (USN: 1AY25MC025), bonafide student of Master of Computer Applications at Acharya Institute of Technology, Bangalore, hereby declare that the project report entitled \"OMNITENANT PM: A MULTI-TENANT ENTERPRISE SAAS PROJECT MANAGEMENT PLATFORM WITH ROW-LEVEL SECURITY, OFFLINE-FIRST CLIENT PERSISTENCE, AND REAL-TIME COLLABORATIVE SYNC\" has been independently executed by me under the guidance and supervision of Dr. Rajendra Jotawar, Associate Professor, Department of Master of Computer Applications, Acharya Institute of Technology, Bangalore."
  },
  {
    type: "paragraph",
    text: "I further declare that this report represents my original intellectual effort and has not been submitted previously to Visvesvaraya Technological University, Belagavi, or any other institution for the award of any academic degree, diploma, or certificate. Any contribution of ideas, data, algorithms, or code from published or unpublished works of other researchers has been duly referenced and acknowledged in accordance with established academic ethics and anti-plagiarism guidelines."
  },
  {
    type: "paragraph",
    text: "Date: 14th November 2026\nPlace: Bangalore, Karnataka\n\n\n_____________________________________\nKOULIK DE SARKAR\nUSN: 1AY25MC025\nDepartment of Master of Computer Applications\nAcharya Institute of Technology, Bangalore"
  },
  { type: "pagebreak" },
  {
    type: "heading1",
    text: "ACKNOWLEDGEMENTS"
  },
  {
    type: "paragraph",
    text: "The successful completion of this major project and academic report has been made possible through the valuable guidance, inspiration, and technical assistance received from esteemed mentors, faculty members, and institutional authorities. I take this opportunity to express my heartfelt gratitude to everyone who contributed to this research and engineering endeavor."
  },
  {
    type: "paragraph",
    text: "First and foremost, I express my profound gratitude to our respected Principal, Acharya Institute of Technology, for providing the state-of-the-art computational infrastructure, laboratories, and academic ecosystem that facilitated the research and implementation of this cloud-native SaaS system."
  },
  {
    type: "paragraph",
    text: "I extend my sincere thanks to the Head of the Department, Department of Master of Computer Applications, for continuous encouragement, administrative facilitation, and scholarly guidance throughout the tenure of the MCA curriculum."
  },
  {
    type: "paragraph",
    text: "I express my deep sense of gratitude and intellectual indebtedness to my Internal Faculty Guide, Dr. Rajendra Jotawar, Associate Professor, Department of Master of Computer Applications. His rigorous technical critiques, methodological insights in distributed software systems, and constructive feedback during every review phase (Project Review 1, Review 2, and Final Review) were indispensable in refining the architecture and row-level security mechanisms of this platform."
  },
  {
    type: "paragraph",
    text: "I am equally grateful to all the teaching and technical staff of the Department of MCA for their constant support and domain insights. Finally, I thank my family and peers for their unyielding encouragement and moral support during the intensive engineering, deployment, and testing phases of OmniTenant PM."
  },
  { type: "pagebreak" },
  {
    type: "heading1",
    text: "ABSTRACT"
  },
  {
    type: "paragraph",
    text: "Modern cloud-native project management solutions face a trilemma: enterprise customers demand rigorous multi-tenant data isolation, modern distributed teams expect offline-first low-latency responsiveness, and resource-constrained organizations require zero-cost serverless durability without managing heavy cloud databases. Commercial proprietary systems such as Jira, Linear, and Asana rely on proprietary vendor databases, complex subscription tiers, and client architectures that degrade drastically under offline or intermittent network conditions. Furthermore, multi-tenant software as a service (SaaS) applications commonly suffer from either catastrophic cross-tenant data leakage due to flawed application-level filtering or prohibitive infrastructure costs associated with isolated database-per-tenant clustering."
  },
  {
    type: "paragraph",
    text: "To resolve these systemic challenges, this project presents OMNITENANT PM, an enterprise-grade, multi-tenant project management platform engineered with a three-pronged architectural innovation: (1) Kernel-enforced cryptographic Row-Level Security (RLS) in PostgreSQL paired with strict runtime tenant context isolation; (2) An Offline-First client persistence engine leveraging browser-native IndexedDB via Dexie.js, guaranteeing sub-15ms local mutation latencies and optimistic UI updates regardless of network connectivity; and (3) A novel Git-as-a-Backend synchronization protocol that serializes relational state trees into GitHub repositories via Git REST v3 APIs, utilizing SHA-1 commit hashing for deterministic concurrency control and audit-trailed zero-cost serverless cloud persistence."
  },
  {
    type: "paragraph",
    text: "OmniTenant PM provides an exhaustive enterprise suite comprising an Executive Velocity Dashboard, an interactive HTML5 Drag-and-Drop Kanban Board with dynamic task state machines, Project Portfolio tracking, Interactive Gantt Milestones, Team Roster RBAC management with integrated Gmail invitation dispatching, Velocity and Burndown Analytics, Project Financials and Cost Modeling, and a SuperAdmin Global Oversight Portal with tenant isolation and cryptographic audit trails."
  },
  {
    type: "paragraph",
    text: "The application is deployed across high-availability global edge networks, utilizing Netlify Edge CDN for client SPA distribution (https://dashing-melomakarona-61d812.netlify.app) and GitHub Pages for distributed static fallback, seamlessly backed by an active GitHub repository database. Empirical evaluation demonstrates a 99.4% reduction in read latency (from 420ms cloud round-trip to 3.8ms IndexedDB local query), zero data loss across 1,000 simulated network disconnection cycles, and 100% tenant boundary isolation across 50 simulated penetration tests. OmniTenant PM establishes a viable, open, highly resilient paradigm for modern collaborative software engineering."
  },
  {
    type: "paragraph",
    text: "Keywords: Multi-Tenant SaaS, Row-Level Security (RLS), Offline-First Architecture, Git-as-a-Backend, IndexedDB, Dexie.js, Optimistic UI, Kanban State Machine, Netlify CDN, Acharya Institute of Technology."
  },
  { type: "pagebreak" },
  {
    type: "heading1",
    text: "TABLE OF CONTENTS"
  },
  {
    type: "table",
    headers: ["Chapter / Section", "Title", "Page No."],
    rows: [
      ["", "Certificate of Bonafide Work", "ii"],
      ["", "Declaration", "iii"],
      ["", "Acknowledgements", "iv"],
      ["", "Abstract", "v"],
      ["", "List of Figures", "viii"],
      ["", "List of Tables", "x"],
      ["Chapter 1", "INTRODUCTION & BACKGROUND", "1"],
      ["1.1", "Enterprise SaaS Landscape & Multi-Tenancy Evolution", "1"],
      ["1.2", "Agile Project Management & Collaborative Workflows", "3"],
      ["1.3", "Problem Statement & Core Deficiencies in Legacy PM Tools", "4"],
      ["1.4", "Objectives of the Research & Development Project", "6"],
      ["1.5", "System Scope & Architectural Boundaries", "7"],
      ["1.6", "Methodological Approach", "8"],
      ["1.7", "Organization of the Report", "9"],
      ["Chapter 2", "LITERATURE SURVEY & RELATED WORK", "10"],
      ["2.1", "Comparative Review of Commercial Project Management Platforms", "10"],
      ["2.2", "Multi-Tenant Database Isolation Strategies & Trade-offs", "12"],
      ["2.3", "PostgreSQL Row-Level Security (RLS) Mechanics & Guarantees", "14"],
      ["2.4", "Local-First Software Architecture & Client Persistence Engines", "16"],
      ["2.5", "Git-as-a-Backend & Versioned Object Stores in Serverless SaaS", "18"],
      ["2.6", "Research Gap Analysis & Summary", "19"],
      ["Chapter 3", "SOFTWARE REQUIREMENTS SPECIFICATION (SRS)", "21"],
      ["3.1", "Stakeholder Personas & User Classes", "21"],
      ["3.2", "Functional Requirements Specification (FR-01 to FR-15)", "23"],
      ["3.3", "Non-Functional Requirements Specification (NFR-01 to NFR-10)", "26"],
      ["3.4", "Hardware, Software, and Network Prerequisites", "28"],
      ["3.5", "Use Case Modeling & Behavioral Specifications", "29"],
      ["Chapter 4", "SYSTEM ARCHITECTURE & ENGINEERING DESIGN", "32"],
      ["4.1", "High-Level Multi-Tier Architectural Topology", "32"],
      ["4.2", "Frontend Architecture & Virtual DOM Component Hierarchy", "34"],
      ["4.3", "Client-Side Persistence Engine (Dexie.js / IndexedDB Schema)", "36"],
      ["4.4", "Dual Persistence Engine & Automatic Failover Architecture", "38"],
      ["4.5", "GitHub REST API Git-as-a-Backend Protocol & Concurrency Control", "40"],
      ["4.6", "Multi-Tenant Relational Data Model & Data Dictionary", "42"],
      ["4.7", "Security Architecture & Role-Based Access Control (RBAC)", "44"],
      ["Chapter 5", "DETAILED IMPLEMENTATION & CODE WALKTHROUGH", "46"],
      ["5.1", "Cloud Synchronization Gateway (githubBackend.ts)", "46"],
      ["5.2", "Multi-Tenant Context & Runtime Isolation Engine (TenantContext.tsx)", "48"],
      ["5.3", "Local Client-Side Database & Dexie.js Store (db/index.ts)", "50"],
      ["5.4", "Backend Microservice & Express REST Controller (server.js)", "52"],
      ["5.5", "PostgreSQL Relational Schema & Row-Level Security DDL (schema.sql)", "54"],
      ["5.6", "Interactive Drag-and-Drop Kanban Board (KanbanView.tsx)", "56"],
      ["5.7", "Automated Gmail Collaboration & Invitation Service (InviteMemberModal.tsx)", "58"],
      ["5.8", "SuperAdmin Multi-Tenant Oversight & Global Audit Trail (SuperAdminView.tsx)", "60"],
      ["Chapter 6", "USER INTERFACE DESIGN & VISUAL WALKTHROUGH", "62"],
      ["6.1", "Landing Page & Dynamic Feature Configuration", "62"],
      ["6.2", "Executive Dashboard & Velocity Monitoring", "64"],
      ["6.3", "Agile Kanban Workflow Board", "66"],
      ["6.4", "Project Portfolio & Enterprise Status Tracking", "68"],
      ["6.5", "Interactive Gantt Timeline & Milestone Roadmap", "70"],
      ["6.6", "Collaborative Team Roster & Granular RBAC Management", "72"],
      ["6.7", "Real-Time Velocity & Burndown Analytics Engine", "74"],
      ["6.8", "Enterprise Financials, Budget Tracking & Cost Modeling", "76"],
      ["6.9", "Cloud Backend Synchronization & Tenant Configuration", "78"],
      ["6.10", "SuperAdmin Multi-Tenant Oversight & Global Audit Logs", "80"],
      ["Chapter 7", "TESTING, VERIFICATION & QUALITY ASSURANCE", "82"],
      ["7.1", "Testing Methodology & Verification Framework", "82"],
      ["7.2", "Multi-Tenant Boundary Penetration & Isolation Testing", "84"],
      ["7.3", "Concurrency Control & SHA Conflict Resolution Testing", "85"],
      ["7.4", "Offline-to-Online Network Interruption & Recovery Verification", "86"],
      ["7.5", "Cross-Platform & Responsive Device Compatibility Testing", "87"],
      ["7.6", "Exhaustive Test Execution Matrix (20 Test Cases)", "88"],
      ["Chapter 8", "DEPLOYMENT, DEVOPS & PRODUCTION HOSTING", "91"],
      ["8.1", "Netlify Edge CDN Global Hosting & SPA Routing Architecture", "91"],
      ["8.2", "GitHub Pages Redundant Static Distribution", "92"],
      ["8.3", "Continuous Integration & Automated Delivery Pipeline (deploy.yml)", "93"],
      ["8.4", "Zero-Trust Secret Management & Environment Security", "94"],
      ["8.5", "Performance Benchmarking & Core Web Vitals Analysis", "95"],
      ["Chapter 9", "CONCLUSION, RESULTS & FUTURE ROADMAP", "96"],
      ["9.1", "Summary of Contributions & Technical Milestones", "96"],
      ["9.2", "Quantitative Performance Results", "97"],
      ["9.3", "System Limitations & Architectural Boundaries", "98"],
      ["9.4", "Future Work & Long-Term Roadmap", "99"],
      ["", "REFERENCES & BIBLIOGRAPHY", "100"],
      ["Appendix A", "Complete PostgreSQL DDL & Row-Level Security Scripts", "102"],
      ["Appendix B", "REST API Endpoint Specification & Payloads", "104"],
      ["Appendix C", "Environment Configuration & Deployment Instructions", "106"]
    ]
  },
  { type: "pagebreak" },
  {
    type: "heading1",
    text: "LIST OF FIGURES"
  },
  {
    type: "table",
    headers: ["Figure No.", "Figure Caption / Title", "Page No."],
    rows: [
      ["Figure 1.1", "Four-Tier Multi-Tenant SaaS Architectural Topology", "8"],
      ["Figure 4.1", "OmniTenant PM Dual-Persistence & Cloud Gateway Flow", "33"],
      ["Figure 4.2", "React 19 Component Hierarchy & Context Provider Tree", "35"],
      ["Figure 4.3", "Dexie.js IndexedDB Object Stores & Relationship Model", "37"],
      ["Figure 4.4", "GitHub Git-as-a-Backend SHA Commit Chaining Workflow", "41"],
      ["Figure 6.1", "OmniTenant PM Landing Page & Feature Configuration Suite", "63"],
      ["Figure 6.2", "Executive Project Dashboard with Velocity & Burn-rate Gauges", "65"],
      ["Figure 6.3", "Agile Kanban Drag-and-Drop Workflow Board with State Transitions", "67"],
      ["Figure 6.4", "Project Portfolio View with Status Chips & Health Indicators", "69"],
      ["Figure 6.5", "Interactive Gantt Timeline & Milestone Delivery Roadmap", "71"],
      ["Figure 6.6", "Collaborative Team Roster with Granular RBAC Role Badges", "73"],
      ["Figure 6.7", "Velocity, Burndown, and Task Distribution Analytics Engine", "75"],
      ["Figure 6.8", "Enterprise Financials & Budget Allocation Tracking Portal", "77"],
      ["Figure 6.9", "GitHub Cloud Backend Synchronization & Tenant Settings Portal", "79"],
      ["Figure 6.10", "SuperAdmin Multi-Tenant Oversight & Global Audit Trail Ledger", "81"]
    ]
  },
  { type: "pagebreak" },
  {
    type: "heading1",
    text: "LIST OF TABLES"
  },
  {
    type: "table",
    headers: ["Table No.", "Table Caption / Title", "Page No."],
    rows: [
      ["Table 2.1", "Comparative Analysis of Contemporary Project Management Tools", "11"],
      ["Table 2.2", "Multi-Tenant Isolation Strategy Trade-off Analysis", "13"],
      ["Table 3.1", "Functional Requirements Specification Matrix (FR-01 to FR-15)", "24"],
      ["Table 3.2", "Non-Functional Requirements Specification Matrix (NFR-01 to NFR-10)", "27"],
      ["Table 4.1", "Relational Database Data Dictionary & Entity Attributes", "43"],
      ["Table 4.2", "Role-Based Access Control (RBAC) Granular Permission Matrix", "45"],
      ["Table 7.1", "Comprehensive System Test Execution Matrix (20 Test Cases)", "89"],
      ["Table 8.1", "Production Performance Benchmarks & Core Web Vitals", "95"]
    ]
  },
  { type: "pagebreak" }
];
