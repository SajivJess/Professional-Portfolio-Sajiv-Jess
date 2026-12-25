(() => {
  "use strict";

  // ------------------------------------------
  // 1. ACCESSIBLE MOBILE NAVIGATION
  // ------------------------------------------
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");

  if (hamburger && navLinks) {
    const setMenuOpen = (open) => {
      hamburger.classList.toggle("active", open);
      navLinks.classList.toggle("open", open);
      hamburger.setAttribute("aria-expanded", String(open));
    };

    hamburger.addEventListener("click", () => {
      const isOpen = hamburger.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && hamburger.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        hamburger.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        hamburger.getAttribute("aria-expanded") === "true" &&
        !navLinks.contains(event.target) &&
        !hamburger.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  // ------------------------------------------
  // 2. SERVICE PRE-SELECTION FROM CTAs
  // ------------------------------------------
  const serviceSelect = document.getElementById("contactService");
  document.querySelectorAll("[data-select-service]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const value = trigger.getAttribute("data-select-service");
      if (serviceSelect && value) {
        const option = Array.from(serviceSelect.options).find((opt) => opt.value === value);
        if (option) serviceSelect.value = value;
      }
    });
  });

  // ------------------------------------------
  // 3. BUDGET CURRENCY ADAPTATION
  // ------------------------------------------
  const currencySelect = document.getElementById("contactCurrency");
  const budgetSelect = document.getElementById("contactBudget");
  const BUDGET_PRESETS = {
    USD: [
      "Under $500",
      "$500 – $1,500",
      "$1,500 – $3,000",
      "$3,000 – $5,000",
      "$5,000+",
      "Not decided yet",
    ],
    GBP: [
      "Under £400",
      "£400 – £1,200",
      "£1,200 – £2,500",
      "£2,500 – £4,000",
      "£4,000+",
      "Not decided yet",
    ],
    EUR: [
      "Under €450",
      "€450 – €1,400",
      "€1,400 – €2,800",
      "€2,800 – €4,500",
      "€4,500+",
      "Not decided yet",
    ],
    INR: [
      "Under ₹40,000",
      "₹40,000 – ₹1,25,000",
      "₹1,25,000 – ₹2,50,000",
      "₹2,50,000 – ₹4,25,000",
      "₹4,25,000+",
      "Not decided yet",
    ],
  };

  if (currencySelect && budgetSelect) {
    currencySelect.addEventListener("change", () => {
      const code = currencySelect.value;
      const ranges = BUDGET_PRESETS[code] || BUDGET_PRESETS.USD;
      const previousIndex = budgetSelect.selectedIndex;
      budgetSelect.innerHTML = '<option value="" disabled selected>Select estimated budget</option>';
      ranges.forEach((label) => {
        const opt = document.createElement("option");
        opt.value = label;
        opt.textContent = label;
        budgetSelect.appendChild(opt);
      });
      if (previousIndex > 0 && previousIndex < budgetSelect.options.length) {
        budgetSelect.selectedIndex = previousIndex;
      }
    });
  }

  // ------------------------------------------
  // 4. INTERACTIVE HERO ARCHITECTURE NODES
  // ------------------------------------------
  const heroTabContainers = document.querySelectorAll("[data-hero-tabs]");
  const finePointerMedia = window.matchMedia("(hover: hover) and (pointer: fine)");

  heroTabContainers.forEach((container) => {
    const buttons = Array.from(container.querySelectorAll("[data-hero-node]"));
    const panels = Array.from(container.querySelectorAll("[data-hero-panel]"));
    if (!buttons.length || !panels.length) return;

    const activateNode = (key) => {
      buttons.forEach((btn) => {
        const active = btn.getAttribute("data-hero-node") === key;
        btn.setAttribute("aria-selected", String(active));
        const stateEl = btn.querySelector(".system-node-state");
        if (stateEl) stateEl.textContent = active ? "ACTIVE" : "INSPECT";
      });
      panels.forEach((panel) => {
        panel.hidden = panel.getAttribute("data-hero-panel") !== key;
      });
    };

    buttons.forEach((btn, idx) => {
      const key = btn.getAttribute("data-hero-node");
      btn.addEventListener("click", () => {
        if (key) activateNode(key);
      });
      if (finePointerMedia.matches) {
        btn.addEventListener("pointerenter", () => {
          if (key) activateNode(key);
        });
      }
      btn.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          event.preventDefault();
          const next = buttons[(idx + 1) % buttons.length];
          next.focus();
          const nextKey = next.getAttribute("data-hero-node");
          if (nextKey) activateNode(nextKey);
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          event.preventDefault();
          const prev = buttons[(idx - 1 + buttons.length) % buttons.length];
          prev.focus();
          const prevKey = prev.getAttribute("data-hero-node");
          if (prevKey) activateNode(prevKey);
        }
      });
    });
  });

  // ------------------------------------------
  // 5. EXPANDABLE SERVICE SPECIFICATION PANELS
  // ------------------------------------------
  document.querySelectorAll("[data-service-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;
      const nextExpanded = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(nextExpanded));
      panel.hidden = !nextExpanded;
      const labelEl = btn.querySelector("span");
      if (labelEl) {
        labelEl.textContent = nextExpanded ? "Hide specifications" : "Inspect specifications";
      }
    });
  });

  // ------------------------------------------
  // 6. FLAGSHIP KAAVAL THUMBNAIL GALLERY SWITCHER
  // ------------------------------------------
  const flagshipImg = document.getElementById("flagshipMainImg");
  const flagshipZoomBtn = document.getElementById("flagshipZoomBtn");
  const flagshipThumbs = document.querySelectorAll("[data-flagship-thumb]");

  if (flagshipImg && flagshipThumbs.length) {
    flagshipThumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        const src = thumb.getAttribute("data-flagship-thumb");
        const alt = thumb.getAttribute("data-flagship-alt") || flagshipImg.alt;
        const title = thumb.getAttribute("data-flagship-title") || "KAAVAL AI Launch Photo";
        const caption = thumb.getAttribute("data-flagship-caption") || alt;
        if (!src) return;

        flagshipImg.src = src;
        flagshipImg.alt = alt;
        if (flagshipZoomBtn) {
          flagshipZoomBtn.setAttribute("data-lightbox-src", src);
          flagshipZoomBtn.setAttribute("data-lightbox-title", title);
          flagshipZoomBtn.setAttribute("data-lightbox-caption", caption);
        }
        flagshipThumbs.forEach((t) => {
          const isCurrent = t === thumb;
          t.classList.toggle("is-active", isCurrent);
          t.setAttribute("aria-pressed", String(isCurrent));
        });
      });
    });
  }

  // ------------------------------------------
  // 7. CASE STUDY CATEGORY FILTERING
  // ------------------------------------------
  const filterBtns = Array.from(document.querySelectorAll("[data-filter]"));
  const filterCount = document.getElementById("filterResultCount");
  const filterableItems = Array.from(document.querySelectorAll("#projects [data-category]"));

  if (filterableItems.length) {
    const applyProjectFilter = (category = "all") => {
      let visibleTotal = 0;

      filterableItems.forEach((item) => {
        const categories = (item.getAttribute("data-category") || "").split(/\s+/);
        const match = category === "all" || categories.includes(category);
        item.hidden = !match;
        if (match) visibleTotal += 1;
      });

      filterBtns.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-filter") === category));
      });

      if (filterCount) {
        filterCount.textContent = `Showing ${visibleTotal} of ${filterableItems.length} builds`;
      }
      if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
        requestAnimationFrame(() => window.ScrollTrigger.refresh());
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyProjectFilter(btn.getAttribute("data-filter") || "all");
      });
    });
  }

  // ------------------------------------------
  // 7B. INTERACTIVE TECHNOLOGY STACK SHOWCASE
  // ------------------------------------------
  const techCatBtns = Array.from(document.querySelectorAll("[data-tech-cat]"));
  const techGroupCards = Array.from(document.querySelectorAll("#techGroupsGrid [data-tech-group]"));
  const techGroupsGrid = document.getElementById("techGroupsGrid");
  const techItemBtns = Array.from(document.querySelectorAll("[data-tech-item]"));
  const techSpotIconImg = document.getElementById("techSpotIconImg");
  const techSpotTitle = document.getElementById("techSpotTitle");
  const techSpotBadge = document.getElementById("techSpotBadge");
  const techSpotDesc = document.getElementById("techSpotDesc");
  const techSpotLinks = document.getElementById("techSpotLinks");

  const TECH_SPOTLIGHT = {
    python: {
      name: "Python",
      badge: "Core Language · Backend & AI",
      icon: "assets/images/techstack/python.svg",
      desc: "Primary language across FastAPI services, YOLO pipelines, OCR extraction, and LLM automation.",
      links: [
        { label: "KAAVAL AI", href: "work/kaaval-ai.html" },
        { label: "Offline RAG", href: "work/offline-rag.html" },
        { label: "MuseFlow", href: "work/museflow.html" },
      ],
    },
    java: {
      name: "Java",
      badge: "Language · OOP & Systems",
      icon: "assets/images/techstack/java.svg",
      desc: "Object-oriented backend foundations, data structures, and Android/Spring exploration.",
      links: [{ label: "Agency Partnerships", href: "agency-partnerships/index.html" }],
    },
    cplusplus: {
      name: "C++",
      badge: "Language · Embedded & Edge",
      icon: "assets/images/techstack/cplusplus.svg",
      desc: "Low-latency firmware and hardware-interfacing modules on edge nodes and sensors.",
      links: [
        { label: "VictimLocator-360", href: "work/victim-locator.html" },
        { label: "Computer Vision", href: "computer-vision/index.html" },
      ],
    },
    javascript: {
      name: "JavaScript",
      badge: "Language · Web Interfaces",
      icon: "assets/images/techstack/javascript.svg",
      desc: "Interactive dashboards, static delivery systems, and multi-route client portals.",
      links: [{ label: "NPSH Developers", href: "work/npsh-developers.html" }],
    },
    dart: {
      name: "Dart",
      badge: "Language · Cross-Platform Mobile",
      icon: "assets/images/techstack/dart.svg",
      desc: "Powering Flutter mobile interfaces wired to FastAPI backends and WebSockets.",
      links: [
        { label: "MuseFlow", href: "work/museflow.html" },
        { label: "VictimLocator-360", href: "work/victim-locator.html" },
      ],
    },
    sql: {
      name: "SQL",
      badge: "Query Language · Relational Data",
      icon: "assets/images/techstack/sql.svg",
      desc: "Schema design, joins, indexing, and multi-tenant queries across Postgres and SQLite.",
      links: [
        { label: "NPSH Developers", href: "work/npsh-developers.html" },
        { label: "KAAVAL AI", href: "work/kaaval-ai.html" },
      ],
    },
    fastapi: {
      name: "FastAPI",
      badge: "Primary Backend Stack",
      icon: "assets/images/techstack/fastapi.svg",
      desc: "Async REST APIs, webhook handlers, auth gateways, and sandboxed AI/execution servers.",
      links: [
        { label: "KAAVAL AI", href: "work/kaaval-ai.html" },
        { label: "NPSH Developers", href: "work/npsh-developers.html" },
        { label: "MuseFlow", href: "work/museflow.html" },
      ],
    },
    flask: {
      name: "Flask",
      badge: "Backend Microservices",
      icon: "assets/images/techstack/flask.svg",
      desc: "Lightweight Python API services and rapid computer-vision prototype dashboards.",
      links: [{ label: "VictimLocator-360", href: "work/victim-locator.html" }],
    },
    spring: {
      name: "Spring Boot",
      badge: "Explored · Java Microservices",
      icon: "assets/images/techstack/spring.svg",
      desc: "Explored framework for Java REST services alongside primary Python/FastAPI delivery.",
      links: [{ label: "Discuss Backend", href: "#contact" }],
    },
    react: {
      name: "React",
      badge: "Web & Mobile · React / React Native",
      icon: "assets/images/techstack/react.svg",
      desc: "Production portals, Expo React Native mobile commerce, and AI document viewers connected to FastAPI & Supabase.",
      links: [
        { label: "Pathrose Marine", href: "work/pathrose-marine.html" },
        { label: "Offline RAG", href: "work/offline-rag.html" },
      ],
    },
    flutter: {
      name: "Flutter",
      badge: "Mobile Engineering · Android / iOS",
      icon: "assets/images/techstack/flutter.svg",
      desc: "WebSocket-driven AI IDEs and disaster telemetry companion apps.",
      links: [
        { label: "MuseFlow", href: "work/museflow.html" },
        { label: "VictimLocator-360", href: "work/victim-locator.html" },
      ],
    },
    html5: {
      name: "HTML5",
      badge: "Web Structure · SEO & Semantics",
      icon: "assets/images/techstack/html5.svg",
      desc: "Accessible semantic markup, structured JSON-LD metadata, and fast static sites.",
      links: [{ label: "NPSH Developers", href: "work/npsh-developers.html" }],
    },
    css3: {
      name: "CSS3",
      badge: "UI Systems · Responsive Design",
      icon: "assets/images/techstack/css3.svg",
      desc: "Editorial design tokens, fluid clamp() typography, and mobile-first grids.",
      links: [{ label: "NPSH Developers", href: "work/npsh-developers.html" }],
    },
    pytorch: {
      name: "PyTorch",
      badge: "Deep Learning & Vision",
      icon: "assets/images/techstack/pytorch.svg",
      desc: "Custom detection, sequence modeling, and edge-quantized inference pipelines.",
      links: [
        { label: "KAAVAL AI", href: "work/kaaval-ai.html" },
        { label: "Computer Vision", href: "computer-vision/index.html" },
      ],
    },
    yolo: {
      name: "YOLO",
      badge: "Real-Time Object Detection",
      icon: "assets/images/techstack/yolo.svg",
      desc: "Vehicle, helmet, survivor, and real-time junction detection deployed on edge nodes.",
      links: [
        { label: "KAAVAL AI", href: "work/kaaval-ai.html" },
        { label: "VictimLocator-360", href: "work/victim-locator.html" },
      ],
    },
    opencv: {
      name: "OpenCV",
      badge: "Computer Vision Pipeline",
      icon: "assets/images/techstack/opencv.svg",
      desc: "Frame capture, geometric cropping, ANPR preprocessing, and visual redaction overlays.",
      links: [
        { label: "KAAVAL AI", href: "work/kaaval-ai.html" },
        { label: "Computer Vision", href: "computer-vision/index.html" },
      ],
    },
    huggingface: {
      name: "Hugging Face",
      badge: "Model Ecosystem",
      icon: "assets/images/techstack/huggingface.svg",
      desc: "Open-weights embeddings, LayoutLMv3 document models, and local model packaging.",
      links: [
        { label: "Offline RAG", href: "work/offline-rag.html" },
        { label: "AI Automation", href: "ai-automation/index.html" },
      ],
    },
    transformers: {
      name: "Transformers",
      badge: "NLP & Document Models",
      icon: "assets/images/techstack/transformers.svg",
      desc: "Fine-tuned document understanding, PII classification, and sequence pipelines.",
      links: [{ label: "Offline RAG", href: "work/offline-rag.html" }],
    },
    "sentence-transformers": {
      name: "Sentence Transformers",
      badge: "Dense Semantic Embeddings",
      icon: "assets/images/techstack/huggingface.svg",
      desc: "CPU-friendly multi-document chunk embeddings for offline enterprise search.",
      links: [{ label: "Offline RAG", href: "work/offline-rag.html" }],
    },
    faiss: {
      name: "FAISS",
      badge: "Local Vector Indexing",
      icon: "assets/images/techstack/faiss.svg",
      desc: "Fast in-memory similarity search for construction drawings and document RAG.",
      links: [{ label: "Offline RAG", href: "work/offline-rag.html" }],
    },
    qdrant: {
      name: "Qdrant",
      badge: "Production Vector Store",
      icon: "assets/images/techstack/qdrant.svg",
      desc: "Filtered semantic retrieval with page-level metadata for air-gapped RAG.",
      links: [
        { label: "Offline RAG", href: "work/offline-rag.html" },
        { label: "AI Automation", href: "ai-automation/index.html" },
      ],
    },
    llamacpp: {
      name: "llama.cpp",
      badge: "Local GGUF Inference",
      icon: "assets/images/techstack/llamacpp.svg",
      desc: "Zero-cloud quantized LLM inference on CPU/workstation hardware for private documents.",
      links: [{ label: "Offline RAG", href: "work/offline-rag.html" }],
    },
    postgresql: {
      name: "PostgreSQL",
      badge: "Primary Relational Store",
      icon: "assets/images/techstack/postgresql.svg",
      desc: "Transactional product schemas, violation logs, RLS rules, and audit trails.",
      links: [
        { label: "KAAVAL AI", href: "work/kaaval-ai.html" },
        { label: "NPSH Developers", href: "work/npsh-developers.html" },
      ],
    },
    mysql: {
      name: "MySQL",
      badge: "Relational Database",
      icon: "assets/images/techstack/mysql.svg",
      desc: "Structured business records and legacy application database integrations.",
      links: [{ label: "Agency Partnerships", href: "agency-partnerships/index.html" }],
    },
    mongodb: {
      name: "MongoDB",
      badge: "Document Store",
      icon: "assets/images/techstack/mongodb.svg",
      desc: "Flexible JSON catalogs and semi-structured event logs where schemas evolve.",
      links: [{ label: "Agency Partnerships", href: "agency-partnerships/index.html" }],
    },
    redis: {
      name: "Redis",
      badge: "Cache & Worker Queue",
      icon: "assets/images/techstack/redis.svg",
      desc: "Celery task queues, rate limiting, and background OCR/AI job coordination.",
      links: [{ label: "AI Automation", href: "ai-automation/index.html" }],
    },
    sqlite: {
      name: "SQLite",
      badge: "Embedded Local Storage",
      icon: "assets/images/techstack/sqlite.svg",
      desc: "Lightweight local-first state and offline metadata persistence without external servers.",
      links: [{ label: "Offline RAG", href: "work/offline-rag.html" }],
    },
    supabase: {
      name: "Supabase",
      badge: "Postgres & Auth Platform",
      icon: "assets/images/techstack/supabase.svg",
      desc: "Row-level role access control (RBAC) and managed Postgres for rapid SaaS delivery.",
      links: [{ label: "Backend & SaaS", href: "#services" }],
    },
    docker: {
      name: "Docker",
      badge: "Containerized Deployment",
      icon: "assets/images/techstack/docker.svg",
      desc: "Reproducible FastAPI, Celery, vector DB, and isolated code-execution containers.",
      links: [
        { label: "MuseFlow", href: "work/museflow.html" },
        { label: "KAAVAL AI", href: "work/kaaval-ai.html" },
      ],
    },
    aws: {
      name: "AWS",
      badge: "Cloud Infrastructure",
      icon: "assets/images/techstack/aws.svg",
      desc: "EC2 compute, S3 storage, and cloud deployment pipelines for backend APIs.",
      links: [{ label: "Agency Partnerships", href: "agency-partnerships/index.html" }],
    },
    azure: {
      name: "Microsoft Azure",
      badge: "Cloud Services",
      icon: "assets/images/techstack/azure.svg",
      desc: "Managed hosting, enterprise identity integrations, and cloud storage setups.",
      links: [{ label: "AI Automation", href: "ai-automation/index.html" }],
    },
    git: {
      name: "Git",
      badge: "Version Control",
      icon: "assets/images/techstack/git.svg",
      desc: "Clean feature-branch workflows, rebase hygiene, and white-label client handovers.",
      links: [{ label: "Agency Partnerships", href: "agency-partnerships/index.html" }],
    },
    github: {
      name: "GitHub",
      badge: "CI & Collaboration",
      icon: "assets/images/techstack/github.svg",
      desc: "Pull requests, Actions automation, issue tracking, and agency repo reviews.",
      links: [{ label: "MuseFlow", href: "work/museflow.html" }],
    },
    linux: {
      name: "Linux",
      badge: "Server & Edge OS",
      icon: "assets/images/techstack/linux.svg",
      desc: "Systemd services, edge board provisioning, SSH debugging, and production VPS hosts.",
      links: [
        { label: "KAAVAL AI", href: "work/kaaval-ai.html" },
        { label: "Computer Vision", href: "computer-vision/index.html" },
      ],
    },
    powerbi: {
      name: "Power BI",
      badge: "BI & Operational Reporting",
      icon: "assets/images/techstack/powerbi.svg",
      desc: "KPI dashboards and operational reporting pipelines for business analytics.",
      links: [{ label: "Experience", href: "#experience" }],
    },
    excel: {
      name: "Microsoft Excel",
      badge: "Spreadsheets & Ops Audits",
      icon: "assets/images/techstack/excel.svg",
      desc: "Structured CSV/XLSX ingestion, data reconciliation, and reporting automation.",
      links: [{ label: "AI Automation", href: "ai-automation/index.html" }],
    },
    postman: {
      name: "Postman",
      badge: "API Contract Testing",
      icon: "assets/images/techstack/postman.svg",
      desc: "Endpoint verification, auth header suites, and clean backend API collections.",
      links: [{ label: "Pathrose Marine", href: "work/pathrose-marine.html" }],
    },
    vscode: {
      name: "Visual Studio Code",
      badge: "Primary IDE",
      icon: "assets/images/techstack/vscode.svg",
      desc: "Remote SSH edge debugging, Python profiling, and multi-service workspaces.",
      links: [{ label: "MuseFlow", href: "work/museflow.html" }],
    },
    canva: {
      name: "Canva",
      badge: "Presentation & Docs",
      icon: "assets/images/techstack/canva.svg",
      desc: "Clean stakeholder pitch visuals and architecture handover summaries.",
      links: [{ label: "Contact", href: "#contact" }],
    },
    figma: {
      name: "Figma",
      badge: "UI Architecture & Wireframes",
      icon: "assets/images/techstack/figma.svg",
      desc: "Translating design systems, responsive specs, and user flows into production code.",
      links: [{ label: "NPSH Developers", href: "work/npsh-developers.html" }],
    },
  };

  if (techItemBtns.length && techSpotTitle && techSpotBadge && techSpotDesc && techSpotLinks) {
    const selectTechItem = (techId) => {
      const info = TECH_SPOTLIGHT[techId];
      if (!info) return;

      techItemBtns.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-tech-item") === techId));
      });

      if (techSpotIconImg) {
        techSpotIconImg.src = info.icon;
        techSpotIconImg.alt = `${info.name} logo`;
      }
      techSpotTitle.textContent = info.name;
      techSpotBadge.textContent = info.badge;
      techSpotDesc.textContent = info.desc;

      techSpotLinks.textContent = "";
      info.links.forEach((linkInfo) => {
        const a = document.createElement("a");
        a.className = "tech-spot-link";
        a.href = linkInfo.href;
        a.textContent = `${linkInfo.label} →`;
        techSpotLinks.appendChild(a);
      });
    };

    techItemBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        selectTechItem(btn.getAttribute("data-tech-item") || "fastapi");
      });
    });

    techCatBtns.forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const cat = tabBtn.getAttribute("data-tech-cat") || "all";
        techCatBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === tabBtn)));

        let firstVisibleItem = null;
        let currentIsVisible = false;

        techGroupCards.forEach((card) => {
          const match = cat === "all" || card.getAttribute("data-tech-group") === cat;
          card.hidden = !match;
          if (match) {
            const firstBtn = card.querySelector("[data-tech-item]");
            if (!firstVisibleItem && firstBtn) firstVisibleItem = firstBtn;
            if (card.querySelector('[data-tech-item][aria-pressed="true"]')) {
              currentIsVisible = true;
            }
          }
        });

        if (techGroupsGrid) {
          techGroupsGrid.classList.toggle("is-single", cat !== "all");
        }

        if (!currentIsVisible && firstVisibleItem) {
          selectTechItem(firstVisibleItem.getAttribute("data-tech-item") || "fastapi");
        }

        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
          requestAnimationFrame(() => window.ScrollTrigger.refresh());
        }
      });
    });

    document.querySelectorAll(".tech-item img").forEach((img) => {
      img.addEventListener("error", () => {
        const logoBox = img.closest(".tech-item-logo");
        if (!logoBox) return;
        const name = (img.alt || "T").replace(/\s+logo$/i, "").trim();
        img.hidden = true;
        if (!logoBox.querySelector(".tech-logo-fallback")) {
          const fallback = document.createElement("span");
          fallback.className = "tech-logo-fallback";
          fallback.textContent = name.slice(0, 2).toUpperCase();
          fallback.style.fontFamily = "var(--font-mono)";
          fallback.style.fontSize = "0.75rem";
          fallback.style.fontWeight = "600";
          fallback.style.color = "var(--gold-primary)";
          logoBox.appendChild(fallback);
        }
      });
    });
  }

  // ------------------------------------------
  // 8. ACCESSIBLE PROJECT IMAGE LIGHTBOX
  // ------------------------------------------
  const lightbox = document.getElementById("imageLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  let lastTriggerEl = null;

  if (lightbox && lightboxImg && lightboxTitle && lightboxCaption && lightboxClose) {
    const openLightbox = (trigger) => {
      const src = trigger.getAttribute("data-lightbox-src");
      if (!src) return;
      lastTriggerEl = trigger;
      lightboxImg.src = src;
      lightboxImg.alt = trigger.getAttribute("data-lightbox-alt") || trigger.getAttribute("data-lightbox-title") || "Project visual";
      lightboxTitle.textContent = trigger.getAttribute("data-lightbox-title") || "Project Preview";
      lightboxCaption.textContent = trigger.getAttribute("data-lightbox-caption") || "";
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      lightboxClose.focus();
    };

    const closeLightbox = () => {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.style.overflow = "";
      if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
        lastTriggerEl.focus();
      }
      lastTriggerEl = null;
    };

    document.querySelectorAll("[data-lightbox-src]").forEach((btn) => {
      btn.addEventListener("click", () => openLightbox(btn));
    });

    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  // ------------------------------------------
  // 9. SEQUENTIAL DIRECT EMAIL ENQUIRY HANDLER (Single Delivery Guarantee)
  // ------------------------------------------
  const form = document.getElementById("contactForm");
  const formWrapper = document.getElementById("contactFormWrapper");
  const thankYou = document.getElementById("thankYou");
  const formError = document.getElementById("formError");
  const resetBtn = document.getElementById("sendAnotherBtn");

  const fetchWithTimeout = async (url, options, timeoutMs = 8000) => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      window.clearTimeout(timer);
    }
  };

  const buildMailtoHref = (payload) => {
    const subject = payload._subject || "New Engineering Enquiry — studio.sajivjess.dev";
    const lines = [
      `Name: ${payload.name || ""}`,
      `Email: ${payload.email || ""}`,
      payload.company ? `Company: ${payload.company}` : "",
      payload.website ? `Website: ${payload.website}` : "",
      payload.service ? `Service: ${payload.service}` : "",
      payload.budget ? `Budget: ${payload.budget} (${payload.currency || "USD"})` : "",
      payload.timeline ? `Timeline: ${payload.timeline}` : "",
      payload.phone ? `Phone / WhatsApp: ${payload.phone}` : "",
      "",
      "Project Brief:",
      payload.message || "",
    ].filter((line, idx, arr) => line !== "" || (idx > 0 && arr[idx - 1] !== ""));

    return `mailto:sajiv2580@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      lines.join("\n")
    )}`;
  };

  const tryDirectEmailFunction = async (payload) => {
    if (!window.location.protocol.startsWith("http")) return false;
    try {
      const response = await fetchWithTimeout(
        "/.netlify/functions/contact",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        },
        9000
      );
      if (!response.ok) return false;
      const result = await response.json().catch(() => null);
      return Boolean(result && result.success === true);
    } catch (_) {
      return false;
    }
  };

  const tryNetlifyForms = async (targetForm, formData) => {
    const host = window.location.hostname;
    const formName =
      targetForm.getAttribute("name") ||
      targetForm.querySelector('input[name="form-name"]')?.value ||
      "";
    // Note: Netlify removes data-netlify="true" from HTML during build processing,
    // so detect active forms via form-name rather than data-netlify in DOM.
    if (!host || host === "localhost" || host === "127.0.0.1" || !formName) {
      return false;
    }
    try {
      const params = new URLSearchParams();
      params.append("form-name", formName);
      formData.forEach((v, k) => {
        if (k !== "form-name") params.append(k, String(v));
      });
      const response = await fetchWithTimeout(
        "/",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: params.toString(),
        },
        7000
      );
      if (!response.ok) return false;
      const bodyText = await response.text().catch(() => "");
      // Avoid false-positive if a non-Netlify host serves the homepage HTML back to POST /
      if (bodyText.includes('id="contactForm"') || bodyText.includes("id='contactForm'")) {
        return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  };

  const tryFormSubmitAjax = async (endpoint, payload) => {
    if (!endpoint) return false;
    try {
      const ajaxEndpoint =
        endpoint.includes("formsubmit.co/") && !endpoint.includes("/ajax/")
          ? endpoint.replace("formsubmit.co/", "formsubmit.co/ajax/")
          : endpoint;
      const response = await fetchWithTimeout(
        ajaxEndpoint,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        },
        8000
      );
      if (!response.ok) return false;
      const result = await response.json().catch(() => null);
      return !result || result.success === true || result.success === "true";
    } catch (_) {
      return false;
    }
  };

  const showFallbackError = (errorEl, payload) => {
    if (!errorEl) return;
    errorEl.textContent = "";
    const msg = document.createElement("div");
    msg.textContent =
      "Unable to deliver automatically within 8 seconds. Your details are intact — click below to send in one click via your email app, or email sajiv2580@gmail.com directly.";
    const link = document.createElement("a");
    link.className = "form-error-mailto";
    link.href = buildMailtoHref(payload);
    link.textContent = "Open pre-filled email to sajiv2580@gmail.com →";
    errorEl.appendChild(msg);
    errorEl.appendChild(link);
    errorEl.classList.add("show");
  };

  if (form && formWrapper && thankYou) {
    let formStarted = false;
    form.addEventListener(
      "focusin",
      () => {
        if (!formStarted) {
          formStarted = true;
          if (typeof window.sjTrack === "function") {
            window.sjTrack("contact_form_start", { form_id: form.id });
          }
        }
      },
      { once: true }
    );

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      // Honeypot check (_honey for FormSubmit/Netlify, _gotcha compatibility)
      const honey = form.querySelector('input[name="_honey"], input[name="_gotcha"]');
      if (honey && honey.value.trim() !== "") {
        return;
      }

      if (formError) {
        formError.classList.remove("show");
        formError.textContent = "";
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalHTML = submitBtn.innerHTML;
      submitBtn.innerHTML = "Sending enquiry…";
      submitBtn.disabled = true;
      submitBtn.setAttribute("aria-busy", "true");

      const formData = new FormData(form);
      const payload = {};
      formData.forEach((value, key) => {
        if (key !== "_gotcha" && key !== "_honey" && key !== "form-name") {
          payload[key] = value;
        }
      });

      const emailVal = formData.get("email");
      if (emailVal) {
        payload._replyto = String(emailVal);
      }
      payload._template = "table";
      payload._captcha = "false";

      const formsubmitRaw =
        form.getAttribute("data-formsubmit") ||
        (form.action && form.action.includes("formsubmit.co/") ? form.action : "");

      try {
        // Strict sequential fallback prevents duplicate email notifications per enquiry:
        // 1) Direct Gmail Serverless Function -> 2) Netlify Forms -> 3) FormSubmit AJAX
        let delivered = await tryDirectEmailFunction(payload);

        if (!delivered) {
          delivered = await tryNetlifyForms(form, formData);
        }

        if (!delivered) {
          delivered = await tryFormSubmitAjax(formsubmitRaw, payload);
        }

        if (delivered) {
          if (typeof window.sjTrack === "function") {
            window.sjTrack("contact_form_success", {
              service: serviceSelect ? serviceSelect.value : "unspecified",
            });
          }
          formWrapper.style.display = "none";
          thankYou.classList.add("show");
          thankYou.focus();
          form.reset();
        } else {
          showFallbackError(formError, payload);
        }
      } catch (_) {
        showFallbackError(formError, payload);
      } finally {
        submitBtn.innerHTML = originalHTML;
        submitBtn.disabled = false;
        submitBtn.removeAttribute("aria-busy");
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        thankYou.classList.remove("show");
        formWrapper.style.display = "block";
        const firstField = form.querySelector("input:not([type='hidden'])");
        if (firstField) firstField.focus();
      });
    }
  }
})();
