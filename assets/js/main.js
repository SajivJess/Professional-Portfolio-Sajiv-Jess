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
  // 7. CASE STUDY CATEGORY & TECH STACK FILTERING
  // ------------------------------------------
  const filterBtns = Array.from(document.querySelectorAll("[data-filter]"));
  const stackBtns = Array.from(document.querySelectorAll("[data-stack-filter]"));
  const filterCount = document.getElementById("filterResultCount");
  const stackSummary = document.getElementById("stackSummaryBanner");
  const filterableItems = Array.from(document.querySelectorAll("#projects [data-category]"));

  const STACK_NOTES = {
    all: "Select a core stack filter to isolate matching case studies and technical builds.",
    fastapi: "Python & FastAPI: 15+ production APIs at Firstsource, KAAVAL AI ingestion backend, NPSH Developers & MuseFlow sandbox host.",
    rag: "AI & RAG: Zero-cloud Qdrant + llama.cpp GGUF retrieval, Constructure AI FAISS search, and LayoutLMv3 PII redaction.",
    vision: "Computer Vision & Edge AI: Real-time YOLO, OpenCV & ANPR pipelines running on edge devices (KAAVAL AI & VictimLocator-360).",
    flutter: "Flutter Mobile: 6-language Pathrose Marine commerce app, MuseFlow WebSocket mobile IDE & VictimLocator-360 field app.",
  };

  if (filterableItems.length) {
    const applyProjectFilter = ({ category = null, stack = null }) => {
      let visibleTotal = 0;

      filterableItems.forEach((item) => {
        const categories = (item.getAttribute("data-category") || "").split(/\s+/);
        const stacks = (item.getAttribute("data-stack") || "").split(/\s+/);
        let match = true;

        if (category && category !== "all") {
          match = categories.includes(category);
        } else if (stack && stack !== "all") {
          match = stacks.includes(stack);
        }

        item.hidden = !match;
        if (match) visibleTotal += 1;
      });

      filterBtns.forEach((btn) => {
        const pressed = category ? btn.getAttribute("data-filter") === category : false;
        btn.setAttribute("aria-pressed", String(pressed));
      });
      stackBtns.forEach((btn) => {
        const pressed = stack ? btn.getAttribute("data-stack-filter") === stack : false;
        btn.setAttribute("aria-pressed", String(pressed));
      });

      if (filterCount) {
        filterCount.textContent = `Showing ${visibleTotal} of ${filterableItems.length} builds`;
      }
      if (stackSummary) {
        stackSummary.textContent = stack ? STACK_NOTES[stack] || STACK_NOTES.all : STACK_NOTES.all;
      }
      if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
        requestAnimationFrame(() => window.ScrollTrigger.refresh());
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-filter") || "all";
        applyProjectFilter({ category: cat, stack: null });
      });
    });

    stackBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const stack = btn.getAttribute("data-stack-filter") || "all";
        const alreadyActive = btn.getAttribute("aria-pressed") === "true";
        if (alreadyActive || stack === "all") {
          applyProjectFilter({ category: "all", stack: null });
        } else {
          applyProjectFilter({ category: null, stack });
        }
      });
    });

    document.querySelectorAll("[data-jump-stack]").forEach((skillBtn) => {
      skillBtn.addEventListener("click", () => {
        const targetStack = skillBtn.getAttribute("data-jump-stack");
        if (targetStack) {
          applyProjectFilter({ category: null, stack: targetStack });
          const targetEl = document.getElementById("projects");
          if (targetEl) targetEl.scrollIntoView({ behavior: "smooth" });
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
