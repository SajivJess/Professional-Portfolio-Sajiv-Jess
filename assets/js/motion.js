(() => {
  "use strict";

  // ------------------------------------------
  // 1. SCROLL PROGRESS (Works with or without GSAP)
  // ------------------------------------------
  const progressBar = document.getElementById("scrollProgressBar");
  if (progressBar) {
    let ticking = false;
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateProgress);
        }
      },
      { passive: true }
    );
    updateProgress();
  }

  // ------------------------------------------
  // 2. NAVBAR SCROLL STATE
  // ------------------------------------------
  const navbar = document.getElementById("navbar");
  if (navbar) {
    const updateNavbar = () => {
      navbar.classList.toggle("scrolled", window.scrollY > 20);
    };
    window.addEventListener("scroll", updateNavbar, { passive: true });
    updateNavbar();
  }

  // ------------------------------------------
  // 3. BACK TO TOP
  // ------------------------------------------
  const backToTop = document.getElementById("backToTop");
  if (backToTop) {
    const updateBackToTop = () => {
      backToTop.classList.toggle("is-visible", window.scrollY > 560);
    };
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();

    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    });
  }

  // ------------------------------------------
  // 4. GSAP MOTION ENGINE
  // ------------------------------------------
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (!gsap || !ScrollTrigger) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const motion = gsap.matchMedia();
  motion.add("(prefers-reduced-motion: no-preference)", () => {
    // Hero timeline (runs only if hero elements exist on current page)
    const heroSection = document.querySelector(".hero");
    if (heroSection) {
      const hero = gsap.timeline({ defaults: { ease: "power4.out" } });

      if (heroSection.querySelector(".hero-pill")) {
        hero.fromTo(".hero-pill", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.38 }, 0);
      }

      const heroLines = heroSection.querySelectorAll(".hero-title-line > span");
      if (heroLines.length) {
        hero.fromTo(
          heroLines,
          { yPercent: 110 },
          { yPercent: 0, duration: 0.58, stagger: 0.07, ease: "power4.out" },
          0.06
        );
      } else if (heroSection.querySelector("h1")) {
        hero.fromTo(".hero h1", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.55 }, 0.06);
      }

      if (heroSection.querySelector(".hero-subtitle")) {
        hero.fromTo(".hero-subtitle", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.42 }, 0.22);
      }

      if (heroSection.querySelector(".hero-body")) {
        hero.fromTo(".hero-body", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.48 }, 0.28);
      }

      if (heroSection.querySelector(".hero-ctas")) {
        hero.fromTo(
          ".hero-ctas > *",
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.07 },
          0.34
        );
      }

      if (heroSection.querySelector(".hero-visual")) {
        hero.fromTo(
          ".hero-visual",
          { autoAlpha: 0, scale: 0.97, x: 18 },
          { autoAlpha: 1, scale: 1, x: 0, duration: 0.62, ease: "power3.out" },
          0.16
        );
      }
    }

    // Generic section reveals
    gsap.utils.toArray("[data-reveal]").forEach((element) => {
      let initial = { autoAlpha: 0, y: 24 };
      const direction = element.dataset.reveal;
      if (direction === "left") initial = { autoAlpha: 0, x: -24 };
      if (direction === "right") initial = { autoAlpha: 0, x: 24 };

      gsap.fromTo(element, initial, {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: 0.72,
        ease: "power3.out",
        scrollTrigger: {
          trigger: element,
          start: "top 88%",
          once: true,
        },
      });
    });

    // Staggered card groups
    gsap.utils.toArray("[data-stagger]").forEach((group) => {
      const items = Array.from(group.children);
      if (!items.length) return;
      gsap.fromTo(
        items,
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.68,
          stagger: 0.11,
          ease: "power3.out",
          scrollTrigger: {
            trigger: group,
            start: "top 86%",
            once: true,
          },
        }
      );
    });

    // Project visual reveal
    gsap.utils.toArray(".project-visual").forEach((visual) => {
      gsap.fromTo(
        visual,
        { autoAlpha: 0, y: 18 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: visual,
            start: "top 90%",
            once: true,
          },
        }
      );
    });

    // Scroll-driven process timeline line
    const processLine = document.querySelector(".process-line-fill");
    const processTrigger = document.querySelector("#process");
    if (processLine && processTrigger) {
      gsap.to(processLine, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: processTrigger,
          start: "top 65%",
          end: "bottom 65%",
          scrub: 0.75,
        },
      });
    }

    // Subtle floating hero elements
    gsap.utils.toArray("[data-float]").forEach((element, idx) => {
      gsap.to(element, {
        y: idx % 2 === 0 ? -10 : -14,
        duration: 4.2 + idx * 0.6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });

    // Pointer spotlight inside interactive cards
    const spotlightCards = document.querySelectorAll("[data-spotlight]");
    const handlePointerMove = (event) => {
      const card = event.currentTarget;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
    };
    spotlightCards.forEach((card) => card.addEventListener("pointermove", handlePointerMove));

    // Magnetic buttons (applied to wrapper .magnetic-wrap, desktop fine pointers only)
    const magneticMedia = window.matchMedia("(min-width: 901px) and (pointer: fine)");
    const magneticWrappers = magneticMedia.matches ? document.querySelectorAll("[data-magnetic]") : [];
    const handleMagneticMove = (event) => {
      const target = event.currentTarget;
      const rect = target.getBoundingClientRect();
      const offsetX = event.clientX - rect.left - rect.width / 2;
      const offsetY = event.clientY - rect.top - rect.height / 2;
      gsap.to(target, {
        x: offsetX * 0.1,
        y: offsetY * 0.14,
        duration: 0.28,
        ease: "power3.out",
      });
    };
    const handleMagneticLeave = (event) => {
      gsap.to(event.currentTarget, {
        x: 0,
        y: 0,
        duration: 0.45,
        ease: "elastic.out(1, 0.55)",
      });
    };

    magneticWrappers.forEach((el) => {
      el.addEventListener("pointermove", handleMagneticMove);
      el.addEventListener("pointerleave", handleMagneticLeave);
    });

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      spotlightCards.forEach((card) => card.removeEventListener("pointermove", handlePointerMove));
      magneticWrappers.forEach((el) => {
        el.removeEventListener("pointermove", handleMagneticMove);
        el.removeEventListener("pointerleave", handleMagneticLeave);
      });
    };
  });

  window.addEventListener(
    "load",
    () => {
      ScrollTrigger.refresh();
    },
    { once: true }
  );
})();
