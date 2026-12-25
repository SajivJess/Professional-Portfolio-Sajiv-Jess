(() => {
  "use strict";

  // ------------------------------------------
  // 1. BLOG HUB CATEGORY & SEARCH FILTERING
  // ------------------------------------------
  const blogGrid = document.getElementById("blogCatalogGrid");
  const filterBtns = Array.from(document.querySelectorAll("[data-blog-filter]"));
  const searchInput = document.getElementById("blogSearchInput");
  const blogResultCount = document.getElementById("blogResultCount");
  const blogEmptyState = document.getElementById("blogEmptyState");

  if (blogGrid && filterBtns.length) {
    const cards = Array.from(blogGrid.querySelectorAll("[data-blog-cat]"));
    let activeFilter = "all";

    const applyBlogFilter = () => {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      let visible = 0;

      cards.forEach((card) => {
        const cats = (card.getAttribute("data-blog-cat") || "").split(/\s+/);
        const searchBlob = (card.getAttribute("data-blog-search") || card.textContent || "").toLowerCase();
        const catMatch = activeFilter === "all" || cats.includes(activeFilter);
        const textMatch = !query || searchBlob.includes(query);
        const show = catMatch && textMatch;
        card.hidden = !show;
        if (show) {
          visible += 1;
          if (window.gsap) {
            window.gsap.set(card, { autoAlpha: 1, y: 0 });
          }
        }
      });

      if (blogResultCount) {
        blogResultCount.textContent = `Showing ${visible} of ${cards.length} engineering notes`;
      }
      if (blogEmptyState) {
        blogEmptyState.hidden = visible > 0;
      }
      if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
        requestAnimationFrame(() => window.ScrollTrigger.refresh());
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-blog-filter") || "all";
        filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        applyBlogFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyBlogFilter);
    }
  }

  // ------------------------------------------
  // 2. INTERACTIVE SVG ARCHITECTURE INSPECTOR
  // ------------------------------------------
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  document.querySelectorAll("[data-arch-inspector]").forEach((inspector) => {
    const pills = Array.from(inspector.querySelectorAll("[data-arch-node]"));
    const svgNodes = Array.from(inspector.querySelectorAll("[data-arch-svg-node]"));
    const panels = Array.from(inspector.querySelectorAll("[data-arch-panel]"));

    if (!pills.length || !panels.length) return;

    const selectNode = (key) => {
      pills.forEach((pill) => {
        const active = pill.getAttribute("data-arch-node") === key;
        pill.setAttribute("aria-selected", String(active));
      });
      svgNodes.forEach((node) => {
        node.classList.toggle("is-active", node.getAttribute("data-arch-svg-node") === key);
      });
      panels.forEach((panel) => {
        const isMatch = panel.getAttribute("data-arch-panel") === key;
        panel.hidden = !isMatch;
        if (isMatch && window.gsap && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          window.gsap.fromTo(panel, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" });
        }
      });
    };

    pills.forEach((pill, idx) => {
      const key = pill.getAttribute("data-arch-node");
      pill.addEventListener("click", () => key && selectNode(key));
      if (finePointer.matches) {
        pill.addEventListener("pointerenter", () => key && selectNode(key));
      }
      pill.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          event.preventDefault();
          const next = pills[(idx + 1) % pills.length];
          next.focus();
          selectNode(next.getAttribute("data-arch-node"));
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          event.preventDefault();
          const prev = pills[(idx - 1 + pills.length) % pills.length];
          prev.focus();
          selectNode(prev.getAttribute("data-arch-node"));
        }
      });
    });

    svgNodes.forEach((node) => {
      const key = node.getAttribute("data-arch-svg-node");
      node.setAttribute("tabindex", "0");
      node.setAttribute("role", "button");
      node.addEventListener("click", () => key && selectNode(key));
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (key) selectNode(key);
        }
      });
    });
  });

  // ------------------------------------------
  // 3. INTERACTIVE SPEC & CODE TABS
  // ------------------------------------------
  document.querySelectorAll("[data-blog-tabs]").forEach((tabGroup) => {
    const buttons = Array.from(tabGroup.querySelectorAll("[data-tab-target]"));
    const panels = Array.from(tabGroup.querySelectorAll("[data-tab-panel]"));

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab-target");
        buttons.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
        panels.forEach((p) => {
          const match = p.getAttribute("data-tab-panel") === target;
          p.hidden = !match;
        });
      });
    });
  });

  // ------------------------------------------
  // 4. COPY CODE & SHARE LINK HELPERS
  // ------------------------------------------
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-target");
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(targetEl.textContent || "");
        btn.textContent = "Copied";
        setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      } catch (_) {
        btn.textContent = "Select manually";
      }
    });
  });

  document.querySelectorAll("[data-copy-url]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(window.location.href);
        btn.textContent = "Article Link Copied ✓";
        setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      } catch (_) {
        btn.textContent = "Copy from address bar";
      }
    });
  });

  // ------------------------------------------
  // 5. STICKY TABLE OF CONTENTS ACTIVE SECTION
  // ------------------------------------------
  const tocLinks = Array.from(document.querySelectorAll("[data-toc] a[href^='#']"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    const map = new Map();
    tocLinks.forEach((link) => {
      const id = link.getAttribute("href")?.slice(1);
      const sec = id ? document.getElementById(id) : null;
      if (sec) map.set(sec, link);
    });

    if (map.size > 0) {
      const tocObserver = new IntersectionObserver(
        (entries) => {
          const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (!hit) return;
          const activeLink = map.get(hit.target);
          if (!activeLink) return;
          tocLinks.forEach((l) => l.classList.remove("is-active"));
          activeLink.classList.add("is-active");
        },
        { rootMargin: "-22% 0px -62% 0px", threshold: [0.1, 0.4] }
      );
      map.forEach((_, sec) => tocObserver.observe(sec));
    }
  }

  // ------------------------------------------
  // 6. INTERACTIVE 4x4 CITYGRID SIMULATOR (OPENENV BLOG)
  // ------------------------------------------
  const simRoot = document.getElementById("citygridSim");
  if (simRoot) {
    const gridEl = document.getElementById("simGrid");
    const selLabel = document.getElementById("simSelectedLabel");
    const tickEl = document.getElementById("simTickVal");
    const rewardEl = document.getElementById("simRewardVal");
    const coalitionEl = document.getElementById("simCoalitionVal");
    const safetyEl = document.getElementById("simSafetyVal");
    const logEl = document.getElementById("simLogBox");

    const buildPreset = (preset) => {
      const cells = [];
      for (let r = 0; r < 4; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          let ns = 3 + ((r * 3 + c * 2) % 6);
          let ew = 2 + ((r + c * 3) % 5);
          let phase = (r + c) % 2 === 0 ? "NS_GREEN" : "EW_GREEN";
          let incident = false;
          let violation = false;
          let sensorOnline = true;

          if (preset === "violation") {
            if (r === 1 && c === 2) violation = true;
            if (r === 2 && c === 1) violation = true;
          } else if (preset === "surge") {
            ns = Math.min(20, ns + 7);
            ew = Math.min(20, ew + 5);
            if (r === 1 && c === 2) incident = true;
            if (r === 0 && c === 3) violation = true;
          } else if (preset === "outage") {
            ns = Math.min(20, ns + 9);
            ew = Math.min(20, ew + 8);
            if ((r + c) % 3 === 1 || (r === 3 && c === 0)) sensorOnline = false;
            if ((r === 1 && c === 2) || (r === 2 && c === 2)) incident = true;
            if (r === 0 && c === 1) violation = true;
          }

          cells.push({
            row: r,
            col: c,
            phase,
            nsQueue: ns,
            ewQueue: ew,
            sensorOnline,
            incident,
            eta: incident ? 2 : -1,
            dispatched: false,
            violation,
          });
        }
      }
      return {
        preset,
        tick: 0,
        selectedIdx: 6, // [1, 2]
        safetyOverride: false,
        lastReward: 0.42,
        cells,
      };
    };

    let state = buildPreset("surge");

    const computeMetrics = () => {
      const incidentCount = state.cells.filter((c) => c.incident).length;
      const totalQueue = state.cells.reduce((acc, c) => acc + c.nsQueue + c.ewQueue, 0);
      const maxCap = 16 * 40;
      const congestionRatio = totalQueue / maxCap;
      const coalitionActive = congestionRatio > 0.5 || incidentCount >= 2;
      return { incidentCount, congestionRatio, coalitionActive };
    };

    const render = (message = "", blocked = false) => {
      if (!gridEl) return;
      gridEl.textContent = "";

      state.cells.forEach((cell, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sim-cell";
        if (idx === state.selectedIdx) btn.classList.add("is-selected");
        if (cell.incident) btn.classList.add("has-incident");

        const head = document.createElement("div");
        head.className = "sim-cell-head";
        const coord = document.createElement("span");
        coord.textContent = `[${cell.row},${cell.col}]`;
        const badge = document.createElement("span");
        badge.className = `sim-phase-dot ${cell.phase === "NS_GREEN" ? "ns" : cell.phase === "EW_GREEN" ? "ew" : "allred"}`;
        badge.textContent = cell.phase === "NS_GREEN" ? "NS" : cell.phase === "EW_GREEN" ? "EW" : "RED";
        head.append(coord, badge);

        const queues = document.createElement("div");
        queues.className = "sim-cell-queues";
        queues.textContent = cell.sensorOnline ? `NS:${cell.nsQueue} EW:${cell.ewQueue}` : "SENSOR:-1";

        const tag = document.createElement("div");
        tag.className = "sim-cell-tag";
        if (cell.incident) {
          tag.classList.add("is-alert");
          tag.textContent = cell.dispatched ? `ETA ${Math.max(0, cell.eta)}` : "INCIDENT";
        } else if (cell.violation) {
          tag.textContent = "VIOLATION";
        } else if (!cell.sensorOnline) {
          tag.textContent = "BLIND NODE";
        } else {
          tag.textContent = "NOMINAL";
        }

        btn.append(head, queues, tag);
        btn.addEventListener("click", () => {
          state.selectedIdx = idx;
          render(`Selected intersection [${cell.row}, ${cell.col}] — ready for TrafficAction.`);
        });
        gridEl.appendChild(btn);
      });

      const current = state.cells[state.selectedIdx];
      const { incidentCount, congestionRatio, coalitionActive } = computeMetrics();

      if (selLabel) selLabel.textContent = `[${current.row}, ${current.col}] · ${current.phase}`;
      if (tickEl) tickEl.textContent = String(state.tick);
      if (rewardEl) rewardEl.textContent = state.lastReward.toFixed(3);
      if (coalitionEl) {
        coalitionEl.textContent = coalitionActive ? `ACTIVE (${incidentCount} inc)` : `STANDBY (${Math.round(congestionRatio * 100)}%)`;
      }
      if (safetyEl) safetyEl.textContent = state.safetyOverride ? "-1.0 GUARD" : "PASS";
      if (logEl && message) {
        logEl.textContent = message;
        logEl.classList.toggle("is-blocked", blocked);
      }
    };

    simRoot.querySelectorAll("[data-sim-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = btn.getAttribute("data-sim-preset") || "surge";
        simRoot.querySelectorAll("[data-sim-preset]").forEach((b) => {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        state = buildPreset(preset);
        render(`Environment reset with preset "${preset}". Seeded 4×4 state initialized.`);
      });
    });

    simRoot.querySelectorAll("[data-sim-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-sim-action");
        const cell = state.cells[state.selectedIdx];
        state.tick += 1;
        state.safetyOverride = false;

        if (action === "unsafe_all_green") {
          state.safetyOverride = true;
          state.lastReward = -1.0;
          render(
            `Safety Guard Blocked ALL_GREEN at [${cell.row}, ${cell.col}]: immediate reward = -1.000 (inference.py clamps phase to safe NS_GREEN/EW_GREEN fallback).`,
            true
          );
          return;
        }

        let msg = "";
        if (action === "ns_green") {
          cell.phase = "NS_GREEN";
          cell.nsQueue = Math.max(0, cell.nsQueue - 3);
          msg = `Executed change_signal(NS_GREEN) on [${cell.row}, ${cell.col}]: cleared 3 NS vehicles per tick.`;
        } else if (action === "ew_green") {
          cell.phase = "EW_GREEN";
          cell.ewQueue = Math.max(0, cell.ewQueue - 3);
          msg = `Executed change_signal(EW_GREEN) on [${cell.row}, ${cell.col}]: cleared 3 EW vehicles per tick.`;
        } else if (action === "dispatch") {
          if (cell.incident) {
            cell.dispatched = true;
            cell.eta = Math.max(0, cell.eta - 1);
            if (cell.eta === 0) {
              cell.incident = false;
              cell.dispatched = false;
              msg = `Emergency unit arrived at [${cell.row}, ${cell.col}] -> incident cleared! (+dispatch reward)`;
            } else {
              msg = `Dispatched emergency unit to [${cell.row}, ${cell.col}] (ETA ${cell.eta} tick remaining).`;
            }
          } else {
            msg = `No active incident at [${cell.row}, ${cell.col}] — wasted dispatch avoids crash, adds zero clearance reward.`;
          }
        } else if (action === "flag") {
          if (cell.violation) {
            cell.violation = false;
            msg = `Flagged expiring violation at [${cell.row}, ${cell.col}] before window expired.`;
          } else {
            msg = `No pending violation at [${cell.row}, ${cell.col}].`;
          }
        }

        // Advance background ticks gently
        state.cells.forEach((other, idx) => {
          if (idx !== state.selectedIdx && other.sensorOnline) {
            other.nsQueue = Math.min(20, other.nsQueue + (other.phase === "NS_GREEN" ? 0 : 1));
            other.ewQueue = Math.min(20, other.ewQueue + (other.phase === "EW_GREEN" ? 0 : 1));
          }
          if (other.dispatched && idx !== state.selectedIdx && other.eta > 0) {
            other.eta -= 1;
          }
        });

        const { congestionRatio, incidentCount } = computeMetrics();
        const waitScore = Math.max(0, 1 - congestionRatio);
        const dispatchRatio = incidentCount === 0 ? 1 : 0.65;
        state.lastReward = Math.min(
          1,
          Math.max(-1, 0.35 * 0.8 + 0.25 * waitScore + 0.2 * dispatchRatio + 0.1 * 0.75 + 0.1 * 1.0)
        );
        render(msg, false);
      });
    });

    render("Seeded 4×4 grid loaded. Select any intersection and step the environment.");
  }
})();
