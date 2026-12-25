# Sajiv Jess — Backend & AI Engineering Partner

**Live Studio:** [https://studio.sajivjess.dev/](https://studio.sajivjess.dev/)  
**Technical Portfolio:** [https://sajivjess.dev/](https://sajivjess.dev/)  
**LinkedIn:** [linkedin.com/in/sajivjess](https://in.linkedin.com/in/sajivjess) · **Email:** `sajiv2580@gmail.com`

Independent Python/FastAPI backend developer, AI integration engineer, and white-label engineering partner based in India, serving software agencies, SaaS startups, and businesses remotely across the US, UK, UAE, India, and worldwide.

---

## Core Services & Dedicated Landing Pages

| Solution | Focus | Live Page |
|---|---|---|
| **Home & Services Overview** | Positioning, proof, process, case studies & brief form | [studio.sajivjess.dev](https://studio.sajivjess.dev/) |
| **Agency Partnerships** | White-label FastAPI & AI capacity under NDA | [/agency-partnerships/](https://studio.sajivjess.dev/agency-partnerships/) |
| **AI Workflow Automation** | Citation-backed RAG, OCR & human-in-the-loop automation | [/ai-automation/](https://studio.sajivjess.dev/ai-automation/) |
| **Computer Vision & Edge AI** | YOLO, OpenCV, ANPR/OCR, RTSP streams & edge inference | [/computer-vision/](https://studio.sajivjess.dev/computer-vision/) |

---

## Featured Case Studies

- **[KAAVAL AI](https://studio.sajivjess.dev/work/kaaval-ai.html)** — Project Lead for Edge-AI traffic monitoring, helmet-violation detection, and ANPR platform launched in June 2026 with Kanyakumari District Police (`YOLO`, `OpenCV`, `FastAPI`, `PostgreSQL`, `AWS`, `RDK X5`).
- **[NPSH Developers](https://studio.sajivjess.dev/work/npsh-developers.html)** — Production `React 19`, `FastAPI`, and `MongoDB` real-estate web platform ([npshdevelopers.in](https://npshdevelopers.in)).
- **[Pathrose Marine](https://studio.sajivjess.dev/work/pathrose-marine.html)** — Six-language Expo React Native, TypeScript & Supabase marine spare-parts commerce app across 130+ coastal harbours (`SajivJess/Pathrose-Marine`).
- **[Offline RAG Knowledge Assistant](https://studio.sajivjess.dev/work/offline-rag.html)** — Zero-cloud private document Q&A built with `Qdrant`, `SentenceTransformers e5-small-v2`, and quantized `llama.cpp` GGUF models.
- **[VictimLocator-360](https://studio.sajivjess.dev/work/victim-locator.html)** — Smart India Hackathon 2024 Hardware Edition National Winner (1st Place, Team Lead) — disaster-response drone & ESP32 rover platform (`YOLOv5`, `LoRa`, `Flask/Socket.IO`, `Flutter`).
- **[MuseFlow (Jess IDE)](https://studio.sajivjess.dev/work/museflow.html)** — Mobile-first AI coding IDE pairing a `Flutter` client over WebSockets with a sandboxed `FastAPI` execution server (`SajivJess/MuseFlow-AutonomousMobileCodingAgent`).
- **[Engineering Blog (`/blog/`)](https://studio.sajivjess.dev/blog/)** — 14 interactive engineering teardowns including [CityGrid Traffic Incident AI (`OpenEnv`)](https://studio.sajivjess.dev/blog/openenv-citygrid-traffic-ai.html).

---

## Technical Architecture of This Repository

- **Frontend:** Vanilla HTML5, CSS3 (Light Editorial 3-Color design tokens), and GSAP 3 (`ScrollTrigger` + `gsap.matchMedia`) with graceful non-JS visibility fallback.
- **Contact Delivery:** Multi-tier enquiry pipeline (`netlify/functions/contact.js` via Nodemailer + Netlify Forms native handling + timed fallback protections) with zero backend dependencies required to serve static pages.
- **SEO & GEO:** Canonical tags, Open Graph (`1200×630` WebP), Schema.org JSON-LD `@graph` (`Person`, `ProfessionalService`, `FAQPage`), [`robots.txt`](https://studio.sajivjess.dev/robots.txt), [`sitemap.xml`](https://studio.sajivjess.dev/sitemap.xml), [`llms.txt`](https://studio.sajivjess.dev/llms.txt), and [`llms-full.txt`](https://studio.sajivjess.dev/llms-full.txt).

---

## Repository Layout

```text
├── index.html                  # Primary engineering studio & conversion homepage
├── agency-partnerships/        # Agency white-label subcontracting landing page
├── ai-automation/              # Business AI workflow automation landing page
├── computer-vision/            # Computer Vision & Edge AI landing page
├── work/                       # Individual technical case study pages
├── assets/
│   ├── css/                    # Design tokens, base layout & GSAP motion styles
│   ├── js/                     # Motion controller, contact handler & analytics hooks
│   ├── images/                 # WebP project visuals & inauguration photos
│   └── social/                 # Open Graph social preview asset
├── netlify/functions/          # Serverless Gmail SMTP handler (Nodemailer)
├── robots.txt & sitemap.xml    # Search & AI crawler directives + URL index
└── llms.txt & llms-full.txt    # Structured GEO knowledge profiles for LLM engines
```
