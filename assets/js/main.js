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
  // 4. DIRECT EMAIL ENQUIRY HANDLER (Gmail Function -> Netlify Forms / FormSubmit w/ Timeout + Mailto Fallback)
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

  const firstSuccess = (promises) =>
    new Promise((resolve) => {
      if (!promises.length) {
        resolve(false);
        return;
      }
      let remaining = promises.length;
      let resolved = false;
      promises.forEach((p) => {
        Promise.resolve(p)
          .then((ok) => {
            if (ok && !resolved) {
              resolved = true;
              resolve(true);
            }
          })
          .catch(() => {})
          .finally(() => {
            remaining -= 1;
            if (remaining === 0 && !resolved) {
              resolve(false);
            }
          });
      });
    });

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
        let delivered = await tryDirectEmailFunction(payload);

        if (!delivered) {
          delivered = await firstSuccess([
            tryNetlifyForms(form, formData),
            tryFormSubmitAjax(formsubmitRaw, payload),
          ]);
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
