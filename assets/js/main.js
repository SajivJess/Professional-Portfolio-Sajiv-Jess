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
  // 4. DIRECT EMAIL ENQUIRY HANDLER (FormSubmit -> sajiv2580@gmail.com + Netlify Forms backup)
  // ------------------------------------------
  const form = document.getElementById("contactForm");
  const formWrapper = document.getElementById("contactFormWrapper");
  const thankYou = document.getElementById("thankYou");
  const formError = document.getElementById("formError");
  const resetBtn = document.getElementById("sendAnotherBtn");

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

      // Honeypot check (_honey for FormSubmit, _gotcha compatibility)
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

      // Convert standard FormSubmit action URL to its AJAX endpoint
      const endpoint = form.action.includes("formsubmit.co/") && !form.action.includes("/ajax/")
        ? form.action.replace("formsubmit.co/", "formsubmit.co/ajax/")
        : form.action;

      try {
        // Optional parallel Netlify Forms capture when deployed on live domain
        const host = window.location.hostname;
        if (host && host !== "localhost" && host !== "127.0.0.1" && form.hasAttribute("data-netlify")) {
          const netlifyParams = new URLSearchParams();
          netlifyParams.append("form-name", form.getAttribute("name") || "project-enquiry");
          formData.forEach((v, k) => netlifyParams.append(k, String(v)));
          fetch("/", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: netlifyParams.toString(),
          }).catch(() => {});
        }

        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });

        let result = null;
        try {
          result = await response.json();
        } catch (_) {
          result = null;
        }

        const isSuccess = response.ok && (!result || result.success === true || result.success === "true");

        if (isSuccess) {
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
          const errMsg =
            (result && result.message) ||
            "Unable to send right now. Your details were kept — please retry or email sajiv2580@gmail.com directly.";
          if (formError) {
            formError.textContent = errMsg;
            formError.classList.add("show");
          }
        }
      } catch (_) {
        if (formError) {
          formError.textContent =
            "Network error while sending. Your message is still intact — please retry or email sajiv2580@gmail.com.";
          formError.classList.add("show");
        }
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
