(() => {
  "use strict";

  const MOTION = {
    reveal: { y: 24, x: 24, duration: 0.72, ease: "power3.out" },
    stagger: { y: 22, duration: 0.66, step: 0.1, ease: "power3.out" },
    hero: { lineDuration: 0.58, bodyDuration: 0.46, visualDuration: 0.64, ease: "power4.out" },
    tilt: { maxDeg: 3.5, duration: 0.32, resetDuration: 0.5, ease: "power2.out" },
  };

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
  // 2. NAVBAR COMPACT SCROLL STATE & ACTIVE SECTION TRACKING
  // ------------------------------------------
  const navbar = document.getElementById("navbar");
  if (navbar) {
    const updateNavbar = () => {
      navbar.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", updateNavbar, { passive: true });
    updateNavbar();
  }

  const navSectionLinks = Array.from(document.querySelectorAll('.navbar-center a[href^="#"]'));
  if (navSectionLinks.length && "IntersectionObserver" in window) {
    const linkMap = new Map();
    navSectionLinks.forEach((link) => {
      const id = link.getAttribute("href")?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (target) linkMap.set(target, link);
    });

    if (linkMap.size > 0) {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (!visible) return;
          const activeLink = linkMap.get(visible.target);
          if (!activeLink) return;
          navSectionLinks.forEach((l) => {
            if (l.getAttribute("aria-current") === "location") {
              l.removeAttribute("aria-current");
            }
          });
          activeLink.setAttribute("aria-current", "location");
        },
        { rootMargin: "-28% 0px -56% 0px", threshold: [0.1, 0.35, 0.6] }
      );
      linkMap.forEach((_, sectionEl) => sectionObserver.observe(sectionEl));
    }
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
  // 4. GSAP MOTION ENGINE (Graceful Fallback When Unavailable)
  // ------------------------------------------
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (!gsap || !ScrollTrigger) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const motion = gsap.matchMedia();

  motion.add("(prefers-reduced-motion: no-preference)", () => {
    // Hero entrance timeline (targets outer .hero-visual wrapper so tilt stays conflict-free)
    const heroSection = document.querySelector(".hero");
    if (heroSection) {
      const hero = gsap.timeline({ defaults: { ease: MOTION.hero.ease } });

      if (heroSection.querySelector(".hero-pill")) {
        hero.fromTo(".hero-pill", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.38 }, 0);
      }

      const heroLines = heroSection.querySelectorAll(".hero-title-line > span");
      if (heroLines.length) {
        hero.fromTo(
          heroLines,
          { yPercent: 110 },
          { yPercent: 0, duration: MOTION.hero.lineDuration, stagger: 0.07, ease: MOTION.hero.ease },
          0.06
        );
      } else if (heroSection.querySelector("h1")) {
        hero.fromTo(".hero h1", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.55 }, 0.06);
      }

      if (heroSection.querySelector(".hero-subtitle")) {
        hero.fromTo(".hero-subtitle", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.42 }, 0.22);
      }

      if (heroSection.querySelector(".hero-body")) {
        hero.fromTo(
          ".hero-body",
          { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration: MOTION.hero.bodyDuration },
          0.28
        );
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
          { autoAlpha: 1, scale: 1, x: 0, duration: MOTION.hero.visualDuration, ease: "power3.out" },
          0.16
        );
      }
    }

    // Generic section reveals (keep horizontal slides subtle & desktop/tablet only to prevent mobile overflow)
    const isNarrowMobile = window.matchMedia("(max-width: 640px)").matches;
    gsap.utils.toArray("[data-reveal]").forEach((element) => {
      let initial = { autoAlpha: 0, y: isNarrowMobile ? 16 : MOTION.reveal.y };
      const direction = element.dataset.reveal;
      if (!isNarrowMobile && direction === "left") initial = { autoAlpha: 0, x: -MOTION.reveal.x };
      if (!isNarrowMobile && direction === "right") initial = { autoAlpha: 0, x: MOTION.reveal.x };

      gsap.fromTo(element, initial, {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: 0.56,
        ease: MOTION.reveal.ease,
        scrollTrigger: {
          trigger: element,
          start: "top 94%",
          once: true,
        },
      });
    });

    // Staggered card groups using per-viewport batching so tall grids (e.g. 14 blog cards) reveal cleanly row by row
    gsap.utils.toArray("[data-stagger]").forEach((group) => {
      const items = Array.from(group.children);
      if (!items.length) return;
      gsap.set(items, { autoAlpha: 0, y: 18 });
      ScrollTrigger.batch(items, {
        start: "top 94%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.06,
            ease: MOTION.stagger.ease,
            overwrite: true,
          });
        },
      });
    });

    // Project visual reveal
    gsap.utils.toArray(".project-visual").forEach((visual) => {
      gsap.fromTo(
        visual,
        { autoAlpha: 0, y: 18 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.78,
          ease: "power3.out",
          scrollTrigger: {
            trigger: visual,
            start: "top 90%",
            once: true,
          },
        }
      );
    });

    // Scroll-driven process timeline fill & active step indicators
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

    gsap.utils.toArray(".process-step").forEach((step) => {
      ScrollTrigger.create({
        trigger: step,
        start: "top 72%",
        onEnter: () => step.classList.add("is-active"),
        onLeaveBack: () => step.classList.remove("is-active"),
      });
    });

    // Fine-pointer desktop interactions only (disabled on mobile & touch devices)
    const desktopFine = window.matchMedia("(min-width: 901px) and (hover: hover) and (pointer: fine)");
    const cleanupHandlers = [];

    if (desktopFine.matches) {
      // Gentle hero float paused whenever hero scrolls off-screen
      const floatTweens = gsap.utils.toArray("[data-float]").map((element, idx) =>
        gsap.to(element, {
          y: idx % 2 === 0 ? -8 : -11,
          duration: 4.5 + idx * 0.7,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        })
      );

      if (heroSection && floatTweens.length) {
        ScrollTrigger.create({
          trigger: heroSection,
          start: "top bottom",
          end: "bottom top",
          onEnter: () => floatTweens.forEach((t) => t.play()),
          onEnterBack: () => floatTweens.forEach((t) => t.play()),
          onLeave: () => floatTweens.forEach((t) => t.pause()),
        });
      }

      // Pointer 3D tilt on inner .hero-visual-tilt wrapper
      const tiltTarget = document.querySelector(".hero-visual-tilt");
      if (heroSection && tiltTarget) {
        const handleHeroMove = (event) => {
          const rect = tiltTarget.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (event.clientX - rect.left) / rect.width - 0.5;
          const ny = (event.clientY - rect.top) / rect.height - 0.5;
          gsap.to(tiltTarget, {
            rotateY: nx * MOTION.tilt.maxDeg * 2,
            rotateX: -ny * MOTION.tilt.maxDeg * 2,
            duration: MOTION.tilt.duration,
            ease: MOTION.tilt.ease,
            transformPerspective: 1000,
          });
        };
        const handleHeroLeave = () => {
          gsap.to(tiltTarget, {
            rotateY: 0,
            rotateX: 0,
            duration: MOTION.tilt.resetDuration,
            ease: MOTION.tilt.ease,
          });
        };
        const visualBox = heroSection.querySelector(".hero-visual");
        if (visualBox) {
          visualBox.addEventListener("pointermove", handleHeroMove);
          visualBox.addEventListener("pointerleave", handleHeroLeave);
          cleanupHandlers.push(() => {
            visualBox.removeEventListener("pointermove", handleHeroMove);
            visualBox.removeEventListener("pointerleave", handleHeroLeave);
          });
        }
      }

      // Pointer spotlight inside interactive cards
      const spotlightCards = document.querySelectorAll("[data-spotlight]");
      const handlePointerMove = (event) => {
        const card = event.currentTarget;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
      };
      spotlightCards.forEach((card) => {
        card.addEventListener("pointermove", handlePointerMove);
        cleanupHandlers.push(() => card.removeEventListener("pointermove", handlePointerMove));
      });

      // Magnetic CTAs
      const magneticWrappers = document.querySelectorAll("[data-magnetic]");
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
        cleanupHandlers.push(() => {
          el.removeEventListener("pointermove", handleMagneticMove);
          el.removeEventListener("pointerleave", handleMagneticLeave);
        });
      });
    }

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cleanupHandlers.forEach((fn) => fn());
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
