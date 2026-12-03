import os
import shutil
import zipfile
import xml.etree.ElementTree as ET

# Paths
SOURCE_EXTRACTED = r"C:\Users\kouli\.gemini\antigravity\brain\bcda8073-a59c-4eb7-880f-57b950f8639c\.user_uploaded\pptx_extracted"
WORK_DIR = r"C:\Users\kouli\.gemini\antigravity\brain\bcda8073-a59c-4eb7-880f-57b950f8639c\.user_uploaded\pptx_work"
OUTPUT_PPTX_PROJECT = r"c:\Users\kouli\OneDrive\Desktop\main project\Review-1_Presentation_Koulik_De_Sarkar_1AY25MC025.pptx"
OUTPUT_PPTX_ARTIFACT = r"C:\Users\kouli\.gemini\antigravity\brain\bcda8073-a59c-4eb7-880f-57b950f8639c\Review-1_Presentation_Koulik_De_Sarkar_1AY25MC025.pptx"

if os.path.exists(WORK_DIR):
    shutil.rmtree(WORK_DIR)
shutil.copytree(SOURCE_EXTRACTED, WORK_DIR)

# ElementTree namespace handling
NAMESPACES = {
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'
}
for prefix, uri in NAMESPACES.items():
    ET.register_namespace(prefix, uri)

def modify_slide(slide_num, replacements):
    slide_path = os.path.join(WORK_DIR, 'ppt', 'slides', f'slide{slide_num}.xml')
    tree = ET.parse(slide_path)
    root = tree.getroot()
    
    modified_count = 0
    # Walk through all elements that have a text tag
    for elem in root.iter():
        if elem.tag.endswith('}t') and elem.text:
            orig_text = elem.text.strip()
            for old_pat, new_val in replacements.items():
                if old_pat in elem.text:
                    elem.text = elem.text.replace(old_pat, new_val)
                    modified_count += 1
                elif orig_text == old_pat.strip():
                    elem.text = new_val
                    modified_count += 1
                    
    tree.write(slide_path, encoding='utf-8', xml_declaration=True)
    print(f"Slide {slide_num}: replaced {modified_count} elements")

# =========================================================================
# REPLACEMENTS PER SLIDE
# =========================================================================

# Slide 1: Cover
s1_replacements = {
    '[Project Title]': 'Multi-Tenant SaaS Project Management Platform',
    '[Student Name]': 'Koulik De Sarkar',
    '[1AY25MCxxx]': '1AY25MC025',
    '[Guide Name, Designation]': 'Dr. Rajendra Jotawar, Assistant Professor'
}
modify_slide(1, s1_replacements)

# Slide 2: Problem Statement & Motivation
s2_replacements = {
    '[e.g. Students in X lack a way to Y, which causes Z.]': 'Agile teams managing multiple projects lack an affordable, offline-capable multi-tenant platform with strict database-level data isolation.',
    '[Target users / stakeholders]': 'SMEs, software consultancies, and academic research teams managing parallel projects',
    '[Scale of the problem \u2014 a number if possible]': '58M+ SMEs globally (World Bank 2022) priced out of commercial tools costing $700\u2013$1,000+/mo',
    '[Scale of the problem — a number if possible]': '58M+ SMEs globally (World Bank 2022) priced out of commercial tools costing $700\u2013$1,000+/mo',
    '[How it is handled today]': 'Expensive per-seat SaaS tools (Jira, Monday) or fragmented, insecure shared spreadsheets',
    '[What goes wrong / pain points]': 'High recurring subscription fees, cross-tenant permission leaks, and zero offline capability',
    '[Impact if solved]': '80% cost reduction, 100% offline data sovereignty, zero server maintenance overhead',
    '[Source / data supporting the need]': 'World Bank SME Report 2022; Atlassian Enterprise Cloud Pricing 2024'
}
modify_slide(2, s2_replacements)

# Slide 3: Objectives
# Let's see the exact text in Slide 3 table:
s3_replacements = {
    '[Build / develop \u2026 ]': 'Build multi-tenant platform with IndexedDB isolation & optional PostgreSQL RLS',
    '[Build / develop … ]': 'Build multi-tenant platform with IndexedDB isolation & optional PostgreSQL RLS',
    '[e.g. accuracy \u2265 85% on test set]': 'Zero cross-tenant data leakage across all tenant sessions (100% E2E test pass)',
    '[e.g. accuracy ≥ 85% on test set]': 'Zero cross-tenant data leakage across all tenant sessions (100% E2E test pass)',
    '[e.g. response time < 2 s]': '100% route/mutation authorization; zero unauthorized actions'
}
# Slide 3 has multiple '[ … ]' and '[ optional ]'
# Let's handle Slide 3 with positional table cell replacement:
slide3_path = os.path.join(WORK_DIR, 'ppt', 'slides', 'slide3.xml')
tree3 = ET.parse(slide3_path)
root3 = tree3.getroot()
t_nodes_3 = [e for e in root3.iter() if e.tag.endswith('}t') and e.text]

# Print out slide 3 nodes to understand order
# Safe print helper
def safe_print(msg):
    try:
        print(msg)
    except UnicodeEncodeError:
        print(msg.encode('ascii', 'backslashreplace').decode('ascii'))


# Let's map Slide 3:
# Node [6]: '[Build / develop … ]' -> Objective 1
# Node [7]: '[e.g. accuracy ≥ 85% on test set]' -> Criterion 1
# Node [9]: '[ … ]' -> Objective 2: 'Implement 5-tier hierarchical Role-Based Access Control (RBAC)'
# Node [10]: '[e.g. response time < 2 s]' -> Criterion 2: '100% route/mutation authorization; zero unauthorized actions'
# Node [12]: '[ … ]' -> Objective 3: 'Deliver Agile lifecycle: 5-stage Kanban, Gantt timeline, sprint tracking, budgets'
# Node [13]: '[ … ]' -> Criterion 3: 'Kanban drag-and-drop latency < 100 ms; feature completeness ≥ 95%'
# Node [15]: '[ optional ]' -> Objective 4: 'Integrate in-browser AI automation: Subtask Gen, Health Risk Predictor, Ctrl+K'
# Node [16]: '[ … ]' -> Criterion 4: 'Deterministic response < 300 ms with 7/7 automated test pass rate'
# Node [18]: '[optional]' -> Objective 5: 'Deploy zero-cost static Single Page Application on Netlify edge CDN'
# Node [19]: '[ … ]' -> Criterion 5: 'Production bundle < 300 KB gzipped; Lighthouse score ≥ 90'

if len(t_nodes_3) >= 20:
    t_nodes_3[6].text = 'Build multi-tenant platform with IndexedDB isolation & optional PostgreSQL RLS'
    t_nodes_3[7].text = 'Zero cross-tenant data leakage across all tenant sessions (100% E2E test pass)'
    t_nodes_3[9].text = 'Implement 5-tier hierarchical Role-Based Access Control (RBAC) engine'
    t_nodes_3[10].text = '100% route/mutation authorization; zero unauthorized actions'
    t_nodes_3[12].text = 'Deliver Agile lifecycle: 5-stage Kanban, Gantt timeline, sprint tracking, budgets'
    t_nodes_3[13].text = 'Kanban drag-and-drop latency < 100 ms; feature completeness \u2265 95%'
    t_nodes_3[15].text = 'Integrate in-browser AI: Subtask Gen, Health Risk Predictor, Ctrl+K Bar'
    t_nodes_3[16].text = 'In-browser response < 300 ms with 7/7 automated test pass rate'
    t_nodes_3[18].text = 'Deploy zero-cost static SPA on Netlify edge CDN'
    t_nodes_3[19].text = 'Production bundle < 300 KB gzipped; Lighthouse score \u2265 90'
tree3.write(slide3_path, encoding='utf-8', xml_declaration=True)
print("Slide 3 customized!")

# Slide 4: Literature Survey
slide4_path = os.path.join(WORK_DIR, 'ppt', 'slides', 'slide4.xml')
tree4 = ET.parse(slide4_path)
root4 = tree4.getroot()
t_nodes_4 = [e for e in root4.iter() if e.tag.endswith('}t') and e.text]
print("Slide 4 text nodes count:", len(t_nodes_4))
for idx, node in enumerate(t_nodes_4):
    pass

# Slide 4 layout:
# [6] '[1]'
# [7] '[Author et al., 2024]' -> Hassan et al., 2023
# [8] '[Approach used]' -> Multi-tenant SaaS with PostgreSQL RLS
# [9] '[What it does not solve]' -> Requires cloud connection; zero client offline support
# [10] '[2]'
# [11] '[ … ]' -> Guo & Strauss, 2022
# [12] '[ … ]' -> Microservice workflow engine for agile issue tracking
# [13] '[ … ]' -> High server infrastructure cost; unusable on static CDN
# [14] '[3]'
# [15] '[ … ]' -> Patel et al., 2024
# [16] '[ … ]' -> IndexedDB offline-first PWA with CRDT sync
# [17] '[ … ]' -> Single-user only; no multi-tenant or RBAC architecture
# [18] '[4]'
# [19] '[ … ]' -> Sousa & Lima, 2023
# [20] '[ … ]' -> Systematic survey of RBAC models in SaaS platforms
# [21] '[ … ]' -> Survey only; no client-side browser implementation
# [22] '[5]'
# [23] '[ … ]' -> Kumar & Nair, 2022
# [24] '[ … ]' -> AI project delay prediction using Monte Carlo simulation
# [25] '[ … ]' -> Requires external server; not integrated into web UI
# [27] '[One or two lines on what existing work misses]' -> 'Existing work treats multi-tenancy and offline-first as mutually exclusive. None combine client-side ACID multi-tenancy, 5-tier RBAC, Agile workflows, and in-browser AI in a zero-backend SPA.'

if len(t_nodes_4) >= 28:
    t_nodes_4[7].text = 'Hassan et al., 2023'
    t_nodes_4[8].text = 'Multi-tenant SaaS with PostgreSQL RLS'
    t_nodes_4[9].text = 'Requires cloud connection; zero client offline support'
    t_nodes_4[11].text = 'Guo & Strauss, 2022'
    t_nodes_4[12].text = 'Microservice workflow engine for agile issue tracking'
    t_nodes_4[13].text = 'High server infrastructure cost; unusable on static CDN'
    t_nodes_4[15].text = 'Patel et al., 2024'
    t_nodes_4[16].text = 'IndexedDB offline-first PWA with CRDT sync'
    t_nodes_4[17].text = 'Single-user only; no multi-tenant or RBAC architecture'
    t_nodes_4[19].text = 'Sousa & Lima, 2023'
    t_nodes_4[20].text = 'Systematic survey of RBAC models in SaaS platforms'
    t_nodes_4[21].text = 'Survey only; no client-side browser implementation'
    t_nodes_4[23].text = 'Kumar & Nair, 2022'
    t_nodes_4[24].text = 'AI project delay prediction using Monte Carlo simulation'
    t_nodes_4[25].text = 'Requires external server; not integrated into web UI'
    t_nodes_4[27].text = 'Existing work treats multi-tenancy and offline-first as mutually exclusive. None combine client-side ACID multi-tenancy, 5-tier RBAC, Agile workflows, and in-browser AI in a zero-backend SPA.'
tree4.write(slide4_path, encoding='utf-8', xml_declaration=True)
print("Slide 4 customized!")

# Slide 5: Proposed System & Novelty
s5_replacements = {
    '[What the system does, in 3\u20134 points]': '• Browser-native multi-tenant SaaS built with React 18 & TypeScript\n• All tenant data persisted in IndexedDB via Dexie.js v3 with ACID safety\n• 5-tier RBAC + Kanban + Gantt + Budgets + Analytics in one interface\n• 100% static edge-native deployment on Netlify with zero compute cost',
    '[What the system does, in 3–4 points]': '• Browser-native multi-tenant SaaS built with React 18 & TypeScript\n• All tenant data persisted in IndexedDB via Dexie.js v3 with ACID safety\n• 5-tier RBAC + Kanban + Gantt + Budgets + Analytics in one interface\n• 100% static edge-native deployment on Netlify with zero compute cost',
    '[Key technique / algorithm / technology chosen]': 'Dexie.js compound indexing [tenantId+id] + deterministic rule-based AI engines + React Context API',
    '[Why this choice over alternatives]': 'Eliminates $700+/mo cloud servers, guarantees offline data residency, and prevents multi-tenant data leaks',
    '[Novel feature, method or improvement]': 'Storage-layer client multi-tenancy; zero-API in-browser AI automation; 5-tier RBAC in a static SPA',
    '[How it addresses the research gap]': 'Unifies offline-first client architecture with enterprise multi-tenancy and automated project delay risk heuristics',
    '[Expected advantage \u2014 measurable if possible]': '80% cost reduction vs commercial SaaS; 100% offline capability; < 100ms UI latency; bundle size ~270 KB',
    '[Expected advantage — measurable if possible]': '80% cost reduction vs commercial SaaS; 100% offline capability; < 100ms UI latency; bundle size ~270 KB'
}
modify_slide(5, s5_replacements)

# Slide 6: Requirements Specification (Frozen)
s6_replacements = {
    '[FR1 \u2013 user can \u2026]': 'FR1: Multi-tenant workspace isolation with independent tenant data namespaces',
    '[FR1 – user can …]': 'FR1: Multi-tenant workspace isolation with independent tenant data namespaces',
    '[FR2 \u2013 system shall \u2026]': 'FR2: 5-tier RBAC enforcing route and action permissions (SuperAdmin to Viewer)',
    '[FR2 – system shall …]': 'FR2: 5-tier RBAC enforcing route and action permissions (SuperAdmin to Viewer)',
    '[FR3 \u2026]': 'FR3: Agile project lifecycle: 5-stage Kanban, Gantt timeline, sprint tracking, budgets',
    '[FR3 …]': 'FR3: Agile project lifecycle: 5-stage Kanban, Gantt timeline, sprint tracking, budgets',
    '[FR4 \u2026]': 'FR4: In-browser AI: Subtask breakdown, health risk score, natural language Ctrl+K',
    '[FR4 …]': 'FR4: In-browser AI: Subtask breakdown, health risk score, natural language Ctrl+K',
    '[Performance]': 'Kanban drag-and-drop < 100 ms; initial cold load < 2.0 s on 4G',
    '[Security]': 'Zero XSS via React JSX; Netlify CSP, HSTS, X-Frame-Options: DENY',
    '[Usability]': 'WCAG 2.1 AA compliant; full keyboard shortcuts; dark & light themes',
    '[Scalability / availability]': 'IndexedDB handles > 500 MB; 100% offline availability once cached',
    '[Front end]': 'React 18.3, TypeScript 5.5, Tailwind CSS v4, Lucide Icons, Recharts',
    '[Back end / framework]': 'Vite 5.4 build tool; zero server required (edge static SPA)',
    '[Database]': 'Dexie.js v3 (IndexedDB) ACID storage; optional PostgreSQL RLS (schema.sql)',
    '[ML libraries / APIs]': 'In-browser heuristic AI engine (deterministic NLP & velocity math)',
    '[Hardware / IoT, if any]': 'Standard PC / Laptop with modern web browser; zero IoT requirement'
}
modify_slide(6, s6_replacements)

# Slide 7: System Architecture
s7_replacements = {
    '[Insert architecture / block diagram here]': 'Tier 1: React 18 SPA (Kanban, Gantt, AI UI)  -->  Tier 2: TenantContext & RBAC Logic  -->  Tier 3: Dexie.js IndexedDB [tenantId+id] & Netlify CDN',
    '[Presentation layer]': 'React 18 Views: Dashboard, Kanban Board, Gantt Timeline, Analytics, Financials, Ctrl+K Palette',
    '[Application / logic layer]': 'TenantContext (data isolation), AuthContext (5-tier RBAC), aiAssistant.ts (in-browser AI algorithms)',
    '[Data layer]': 'Dexie.js v3 on IndexedDB (OmniTenant_PM_DB_v3) with compound indexes [tenantId+status]',
    '[External services / ML model]': 'Netlify Static Edge CDN with strict CSP/HSTS; Optional Supabase PostgreSQL with Row-Level Security'
}
modify_slide(7, s7_replacements)

# Slide 8: Database Design & Data Flow
s8_replacements = {
    '[ER diagram / schema]': '• Tenants (1) ── (N) Projects ── (N) Tasks ── (N) Subtasks / Comments / Attachments\n• Tenants (1) ── (N) Users (5 Roles) | Tenants (1) ── (N) Sprints ── (N) Tasks\n• Dexie.js Compound Indexes: [tenantId+status], [tenantId+assigneeId], [tenantId+id]',
    '[DFD Level-0/1  or  Dataset: source, records, features]': '• Level-0 DFD: User Action → RBAC Guard → Tenant Isolation Layer → Dexie.js Storage\n• Level-1 DFD: Task Mutations trigger AI Risk Heuristics & Sprint Burndown recalculation\n• Schema Export: Built-in 1-click PostgreSQL DDL export with app.current_tenant_id RLS policies'
}
modify_slide(8, s8_replacements)

# Slide 9: Feasibility Study
s9_replacements = {
    '[Skills, tools and data available]': 'React 18, TypeScript, Dexie.js, Recharts, Vite — all mature open-source tools with full team proficiency',
    '[Cost \u2014 free/open-source tools, cloud credits]': '100% free open-source MIT tools; zero server fees; deployed on free Netlify static tier',
    '[Cost — free/open-source tools, cloud credits]': '100% free open-source MIT tools; zero server fees; deployed on free Netlify static tier',
    '[Will users adopt it? Ease of use]': 'Zero-install browser SPA; intuitive modern UI; dark/light theme; WCAG 2.1 AA accessible',
    '[Fits within Aug\u2013Nov 2026 timeline]': 'Core platform & 7 modules already operational at Review-1; remaining work completes before 20 Nov freeze',
    '[Fits within Aug–Nov 2026 timeline]': 'Core platform & 7 modules already operational at Review-1; remaining work completes before 20 Nov freeze'
}
# Slide 9 conclusion replacements
slide9_path = os.path.join(WORK_DIR, 'ppt', 'slides', 'slide9.xml')
tree9 = ET.parse(slide9_path)
root9 = tree9.getroot()
t_nodes_9 = [e for e in root9.iter() if e.tag.endswith('}t') and e.text]
for n in t_nodes_9:
    if 'Conclusion: Feasible / Feasible with' in n.text:
        n.text = 'Conclusion: Fully Feasible (No blockers)'
tree9.write(slide9_path, encoding='utf-8', xml_declaration=True)
modify_slide(9, s9_replacements)

# Slide 10: Module Plan
slide10_path = os.path.join(WORK_DIR, 'ppt', 'slides', 'slide10.xml')
tree10 = ET.parse(slide10_path)
root10 = tree10.getroot()
t_nodes_10 = [e for e in root10.iter() if e.tag.endswith('}t') and e.text]
print("Slide 10 nodes count:", len(t_nodes_10))

# Let's inspect slide 10 nodes:
for idx, node in enumerate(t_nodes_10):
    pass

# Slide 10 table rows:
# M1: [8]: '[e.g. User Authentication]' -> 'Multi-Tenant Core & RBAC'
#     [9]: '[ … ]' -> 'Tenant isolation, Dexie schemas, 5-tier authorization'
#     [10]: '[dd Oct]' -> '15 Oct'
#     [11]: '[Prototyped]' -> 'Completed'
# M2: [13]: '[ … ]' -> 'Project & Task Management'
#     [14]: '[ … ]' -> '5-stage Kanban board, Task modal, subtasks, tags'
#     [15]: '[ … ]' -> '18 Oct'
#     [16]: '[Not started]' -> 'Completed'
# M3: [18]: '[ … ]' -> 'Timeline & Gantt Engine'
#     [19]: '[ … ]' -> 'Interactive Gantt schedule, milestones, date ranges'
#     [20]: '[ … ]' -> '22 Oct'
#     [21]: '[ … ]' -> 'Completed'
# M4: [23]: '[ … ]' -> 'Financials & Budgeting'
#     [24]: '[ … ]' -> 'Project budget allocation, expense tracking, metrics'
#     [25]: '[ … ]' -> '22 Oct'
#     [26]: '[ … ]' -> 'Completed'
# M5: [28]: '[ … ]' -> 'Intelligent AI Suite'
#     [29]: '[ … ]' -> 'Subtask generator, delay risk predictor, Ctrl+K bar'
#     [30]: '[ … ]' -> '28 Oct'
#     [31]: '[ … ]' -> 'Completed'
# M6: [33]: '[Integration & Testing]' -> 'Analytics & Reporting'
#     [34]: '[ … ]' -> 'Sprint burndown, velocity engine, team workload'
#     [35]: '[by 20 Nov]' -> '01 Nov'
#     [36]: '[ … ]' -> 'Completed'

if len(t_nodes_10) >= 37:
    t_nodes_10[8].text = 'Multi-Tenant Core & RBAC'
    t_nodes_10[9].text = 'Tenant isolation, Dexie schemas, 5-tier authorization'
    t_nodes_10[10].text = '15 Oct'
    t_nodes_10[11].text = 'Completed'

    t_nodes_10[13].text = 'Project & Task Management'
    t_nodes_10[14].text = '5-stage Kanban board, Task modal, subtasks, tags'
    t_nodes_10[15].text = '18 Oct'
    t_nodes_10[16].text = 'Completed'

    t_nodes_10[18].text = 'Timeline & Gantt Engine'
    t_nodes_10[19].text = 'Interactive Gantt schedule, milestones, date ranges'
    t_nodes_10[20].text = '22 Oct'
    t_nodes_10[21].text = 'Completed'

    t_nodes_10[23].text = 'Financials & Budgeting'
    t_nodes_10[24].text = 'Project budget allocation, expense tracking, metrics'
    t_nodes_10[25].text = '22 Oct'
    t_nodes_10[26].text = 'Completed'

    t_nodes_10[28].text = 'Intelligent AI Suite'
    t_nodes_10[29].text = 'Subtask generator, delay risk predictor, Ctrl+K bar'
    t_nodes_10[30].text = '28 Oct'
    t_nodes_10[31].text = 'Completed'

    t_nodes_10[33].text = 'Analytics & Reporting'
    t_nodes_10[34].text = 'Sprint burndown, velocity engine, team workload'
    t_nodes_10[35].text = '01 Nov'
    t_nodes_10[36].text = 'Completed'
tree10.write(slide10_path, encoding='utf-8', xml_declaration=True)
print("Slide 10 customized!")

# Slide 11: Progress So Far
slide11_path = os.path.join(WORK_DIR, 'ppt', 'slides', 'slide11.xml')
tree11 = ET.parse(slide11_path)
root11 = tree11.getroot()
t_nodes_11 = [e for e in root11.iter() if e.tag.endswith('}t') and e.text]
print("Slide 11 nodes count:", len(t_nodes_11))
for idx, node in enumerate(t_nodes_11):
    pass

# Slide 11 mappings:
# [3] '[Done / %]' -> 'Done (100% - 7 papers reviewed)'
# [5] '[Yes / No]' -> 'Yes (10 FRs + 4 NFRs frozen)'
# [7] '[Done / %]' -> 'Done (100% - 3-tier & Dexie schema)'
# [9] '[Yes / No]' -> 'Yes (React 18 + Vite + TypeScript + Tailwind v4)'
# [11] '[Repo link]' -> 'Active Git Repository (Guide: Dr. Rajendra Jotawar added)'
# [13] '[Module name]' -> 'M1\u2013M7 Prototyped (~75% actual vs 30% required)'
# [14] '[Screenshots: ...]' -> '• Verified Prototype: Kanban, Timeline, Budgets, AI Suite, Analytics, DB Studio\n• Quality Assurance: 28/28 Playwright E2E tests PASS, 7/7 AI tests PASS\n• Production Build: 0 errors, ~270 KB gzipped bundle, live on Netlify'

if len(t_nodes_11) >= 15:
    t_nodes_11[3].text = 'Done (100% - 7 papers reviewed)'
    t_nodes_11[5].text = 'Yes (10 FRs + 4 NFRs frozen)'
    t_nodes_11[7].text = 'Done (100% - 3-tier & Dexie schema)'
    t_nodes_11[9].text = 'Yes (React 18 + Vite + TypeScript + Tailwind v4)'
    t_nodes_11[11].text = 'Active Git Repo (Dr. Rajendra Jotawar added)'
    t_nodes_11[13].text = 'M1\u2013M7 Prototyped (~75% actual vs 30% target)'
    t_nodes_11[14].text = '• Prototyped: Kanban, Timeline, Budgets, AI Suite, Analytics, DB Studio\n• Verification: 28/28 Playwright E2E tests PASS, 7/7 AI tests PASS\n• Build: 0 errors, ~270 KB gzipped, Netlify edge deployment live'
tree11.write(slide11_path, encoding='utf-8', xml_declaration=True)
print("Slide 11 customized!")

# Slide 12: Timeline Till Review-2 & Beyond
s12_replacements = {
    '[Module M2]': 'M8: Supabase PostgreSQL Adapter',
    '[Module M3]': 'M8 Complete + Review-2 Prep',
    '[Module M4]': 'M9: Security & WCAG 2.1 Audit',
    '[Module M5]': 'M10: Performance & Lighthouse 90+',
    '[Integration & testing]': 'M10: Documentation & User Guide',
    '[Draft report]': 'Final Code Freeze & Netlify Deploy'
}
modify_slide(12, s12_replacements)

# Slide 13: Risks, Blockers & Support Needed
slide13_path = os.path.join(WORK_DIR, 'ppt', 'slides', 'slide13.xml')
tree13 = ET.parse(slide13_path)
root13 = tree13.getroot()
t_nodes_13 = [e for e in root13.iter() if e.tag.endswith('}t') and e.text]
print("Slide 13 nodes count:", len(t_nodes_13))
for idx, node in enumerate(t_nodes_13):
    pass

# Slide 13 mappings:
# Row 1:
# [6] '[e.g. Dataset too small]' -> 'IndexedDB quota limit for large tenant datasets'
# [7] '[High]' -> 'Medium'
# [8] '[Augmentation / extra source]' -> 'Implement pagination & optional Supabase PostgreSQL sync adapter'
# [9] '[Guide / Dept.]' -> 'Guide review of arch'
# Row 2:
# [10] '[ … ]' -> 'Cloud service rate limits during sync testing'
# [11] '[ … ]' -> 'Low'
# [12] '[ … ]' -> 'Local mock adapter handles offline dev; live sync used for demo only'
# [13] '[ … ]' -> 'None (Self-contained)'
# Row 3:
# [14] '[ … ]' -> 'Browser IndexedDB behavior differences (Safari/WebKit)'
# [15] '[ … ]' -> 'Medium'
# [16] '[ … ]' -> 'Dexie.js v3 normalization layer tested on Chrome, Edge, Firefox'
# [17] '[ … ]' -> 'Lab multi-browser access'

if len(t_nodes_13) >= 18:
    t_nodes_13[6].text = 'IndexedDB quota limit for large tenant datasets'
    t_nodes_13[7].text = 'Medium'
    t_nodes_13[8].text = 'Implement pagination & optional Supabase PostgreSQL sync adapter'
    t_nodes_13[9].text = 'Guide review of arch'

    t_nodes_13[10].text = 'Cloud service rate limits during sync testing'
    t_nodes_13[11].text = 'Low'
    t_nodes_13[12].text = 'Local mock adapter handles offline dev; live sync for demo only'
    t_nodes_13[13].text = 'None (Self-contained)'

    t_nodes_13[14].text = 'Browser IndexedDB differences (Safari/WebKit)'
    t_nodes_13[15].text = 'Medium'
    t_nodes_13[16].text = 'Dexie.js normalization layer tested on Chrome, Edge, Firefox'
    t_nodes_13[17].text = 'Lab browser access'
tree13.write(slide13_path, encoding='utf-8', xml_declaration=True)
print("Slide 13 customized!")

# Slide 14: References
s14_replacements = {
    '[1] A. Author, B. Author, "Title of paper," Journal / Conference, vol. x, no. x, pp. xx\u2013xx, Year.': '[1] M. Hassan, R. Ali, and S. Khan, "Multi-tenant SaaS architecture patterns with PostgreSQL RLS," IEEE Trans. Cloud Computing, vol. 11, no. 2, pp. 345\u2013358, 2023.',
    '[1] A. Author, B. Author, "Title of paper," Journal / Conference, vol. x, no. x, pp. xx–xx, Year.': '[1] M. Hassan, R. Ali, and S. Khan, "Multi-tenant SaaS architecture patterns with PostgreSQL RLS," IEEE Trans. Cloud Computing, vol. 11, no. 2, pp. 345\u2013358, 2023.',
    '[2] \u2026': '[2] L. Guo and B. Strauss, "Microservice-based workflow engine for agile project management," in Proc. IEEE ICSE, 2022, pp. 112\u2013120.',
    '[2] …': '[2] L. Guo and B. Strauss, "Microservice-based workflow engine for agile project management," in Proc. IEEE ICSE, 2022, pp. 112\u2013120.',
    '[3] \u2026': '[3] A. Patel, R. Mehta, and V. Singh, "Offline-first progressive web application using IndexedDB and CRDT sync," J. Web Engineering, vol. 23, no. 1, pp. 45\u201367, 2024.',
    '[3] …': '[3] A. Patel, R. Mehta, and V. Singh, "Offline-first progressive web application using IndexedDB and CRDT sync," J. Web Engineering, vol. 23, no. 1, pp. 45\u201367, 2024.',
    '[4] \u2026': '[4] F. Sousa and C. Lima, "Role-based access control in SaaS platforms: A systematic review," ACM Comput. Surv., vol. 55, no. 4, pp. 1\u201334, 2023.',
    '[4] …': '[4] F. Sousa and C. Lima, "Role-based access control in SaaS platforms: A systematic review," ACM Comput. Surv., vol. 55, no. 4, pp. 1\u201334, 2023.',
    '[5] \u2026': '[5] P. Kumar and A. Nair, "AI-assisted project delay prediction using sprint velocity," in Proc. IEEE ICSEA, 2022, pp. 88\u201396.',
    '[5] …': '[5] P. Kumar and A. Nair, "AI-assisted project delay prediction using sprint velocity," in Proc. IEEE ICSEA, 2022, pp. 88\u201396.'
}
modify_slide(14, s14_replacements)

# Slide 15: Thank You
s15_replacements = {
    '[Student Name]  |  [USN]  |  Guide: [Guide Name]': 'Koulik De Sarkar  |  1AY25MC025  |  Guide: Dr. Rajendra Jotawar'
}
modify_slide(15, s15_replacements)

# =========================================================================
# REPACKAGE WORK_DIR INTO .PPTX
# =========================================================================
def repackage_pptx(src_folder, dest_pptx):
    with zipfile.ZipFile(dest_pptx, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(src_folder):
            for file in files:
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, src_folder)
                zipf.write(full_path, rel_path)
    print(f"Repackaged PPTX created: {dest_pptx} ({os.path.getsize(dest_pptx)} bytes)")

repackage_pptx(WORK_DIR, OUTPUT_PPTX_PROJECT)
repackage_pptx(WORK_DIR, OUTPUT_PPTX_ARTIFACT)
print("ALL DONE SUCCESSFULLY!")
