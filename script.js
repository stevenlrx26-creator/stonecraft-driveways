(() => {
  // Brand logo click -> smooth scroll all the way to page top
  document.querySelectorAll('a.brand[href="#top"]').forEach((brandLink) => {
    brandLink.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.location.hash) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    });
  });

  // Mobile menu
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Calculator State
  const state = {
    surface: "resin",
    area: 55,
    extras: new Set(["excavation", "drainage"]),
  };

  const surfaceConfig = {
    resin: {
      label: "Resin-Bound Driveway",
      rateMin: 95,
      rateMax: 115,
      includes: [
        "200mm excavation, geotextile membrane & MOT Type 1 base",
        "Open-graded permeable tarmac binder course",
        "18mm UV-stable natural aggregate resin topcoat",
        "All waste removed via licensed grab lorry",
        "10-year structural & colour-fast guarantee",
      ],
    },
    paving: {
      label: "Block Paving Driveway",
      rateMin: 88,
      rateMax: 108,
      includes: [
        "Full dig-out, weed membrane & compacted MOT Type 1 sub-base",
        "Sharp grit sand screeded bed & Marshalls blocks",
        "Haunched concrete perimeter kerbs to prevent spread",
        "Kiln-dried jointing sand & final plate compaction",
        "10-year structural & settlement guarantee",
      ],
    },
    porcelain: {
      label: "Italian Porcelain Patio",
      rateMin: 115,
      rateMax: 140,
      includes: [
        "Full sub-base excavation & compacted MOT Type 1",
        "Full wet mortar bed with SBR priming slurry",
        "20mm anti-slip vitrified outdoor porcelain slabs",
        "Weatherproof brush-in resin jointing compound",
        "10-year workmanship & frost-proof guarantee",
      ],
    },
    sandstone: {
      label: "Indian Sandstone Patio",
      rateMin: 92,
      rateMax: 115,
      includes: [
        "Full excavation, geotextile membrane & MOT Type 1 base",
        "Full wet mortar bed (never spot-dabbed)",
        "Ethically sourced natural hand-riven sandstone flags",
        "Weatherproof mortar pointing & surface washdown",
        "10-year workmanship guarantee",
      ],
    },
  };

  const extraCosts = {
    excavation: { perM2: 14, flat: 350 },
    drainage: { perM2: 0, flat: 450 },
    edging: { perM2: 6, flat: 250 },
    steps: { perM2: 0, flat: 600 },
  };

  const areaHelperText = (m2) => {
    if (m2 <= 30) return "small patio / 1 car";
    if (m2 <= 50) return "~2 cars / medium patio";
    if (m2 <= 80) return "~2–3 cars";
    if (m2 <= 115) return "~4 cars";
    return "5+ cars / large estate";
  };

  const formatGBP = (amount) => {
    const rounded = Math.round(amount / 50) * 50;
    return `£${rounded.toLocaleString("en-GB")}`;
  };

  const areaSlider = document.getElementById("areaSlider");
  const areaReadout = document.getElementById("areaReadout");
  const estimateRangeEl = document.getElementById("estimateRange");
  const estimateSummaryEl = document.getElementById("estimateSummary");
  const estimateIncludesEl = document.getElementById("estimateIncludes");
  const waPreviewBubbleEl = document.getElementById("waPreviewBubble");
  let isVanScan = new URLSearchParams(window.location.search).get("src") === "van";

  const extraLabels = {
    excavation: "Excavation",
    drainage: "ACO Drainage",
    edging: "Brick Border",
    steps: "Entrance Step",
  };

  const updateEstimate = () => {
    const surf = surfaceConfig[state.surface];
    let extrasMin = 0;
    let extrasMax = 0;

    state.extras.forEach((extra) => {
      const cfg = extraCosts[extra];
      if (!cfg) return;
      const cost = cfg.flat + cfg.perM2 * state.area;
      extrasMin += cost * 0.92;
      extrasMax += cost * 1.08;
    });

    const min = surf.rateMin * state.area + extrasMin;
    const max = surf.rateMax * state.area + extrasMax;
    const rangeText = `${formatGBP(min)} – ${formatGBP(max)}`;
    const days = state.area <= 40 ? "2–3 days" : state.area <= 85 ? "3–5 days" : "5–7 days";

    if (areaReadout) {
      areaReadout.textContent = `${state.area} m² (${areaHelperText(state.area)})`;
    }
    if (estimateRangeEl) {
      estimateRangeEl.textContent = rangeText;
    }
    if (estimateSummaryEl) {
      estimateSummaryEl.textContent = `${state.area} m² • ${surf.label} • Est. ${days} installation`;
    }
    if (estimateIncludesEl) {
      estimateIncludesEl.innerHTML = surf.includes.map((i) => `<li>${i}</li>`).join("");
    }
    if (waPreviewBubbleEl) {
      const chosenExtras = Array.from(state.extras).map((k) => extraLabels[k]).filter(Boolean);
      const extrasText = chosenExtras.length ? chosenExtras.join(", ") : "Standard Spec Only";
      const sourceLine = isVanScan
        ? `• <span>📍 Source: Scanned Van / Driveway Lawn-Board QR</span><br />`
        : "";
      waPreviewBubbleEl.innerHTML =
        `<strong>New Pre-Qualified Driveway Lead (BS8)</strong><br />` +
        sourceLine +
        `• ${state.area} m² ${surf.label}<br />` +
        `• Extras: ${extrasText}<br />` +
        `• <span>Guide Price Accepted: ${rangeText}</span>`;
    }
  };

  const simVanBtn = document.getElementById("simulateVanScanBtn");
  if (simVanBtn) {
    simVanBtn.addEventListener("click", () => {
      isVanScan = true;
      updateEstimate();
      simVanBtn.textContent = "✓ Van QR Tag Active Above";
      if (waPreviewBubbleEl) {
        waPreviewBubbleEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  // Surface buttons
  const surfaceOptions = document.getElementById("surfaceOptions");
  if (surfaceOptions) {
    surfaceOptions.querySelectorAll(".opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        surfaceOptions.querySelectorAll(".opt-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.surface = btn.dataset.value;
        updateEstimate();
      });
    });
  }

  // Slider
  if (areaSlider) {
    areaSlider.addEventListener("input", () => {
      state.area = Number(areaSlider.value);
      updateEstimate();
    });
  }

  // Extras checkboxes
  document.querySelectorAll("#extrasGrid input[type='checkbox']").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        state.extras.add(checkbox.value);
      } else {
        state.extras.delete(checkbox.value);
      }
      updateEstimate();
    });
  });

  // Service card presets
  document.querySelectorAll("[data-preset]").forEach((link) => {
    link.addEventListener("click", () => {
      const preset = link.dataset.preset;
      const targetBtn = document.querySelector(`#surfaceOptions .opt-btn[data-value="${preset}"]`);
      if (targetBtn) targetBtn.click();
    });
  });

  updateEstimate();

  // Project filter tabs
  const filterTabs = document.querySelectorAll("#projectFilters .filter-tab");
  const projectCards = document.querySelectorAll("#projectsGrid .project-card");

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      const filter = tab.dataset.filter;
      projectCards.forEach((card) => {
        card.style.display = filter === "all" || card.dataset.category === filter ? "" : "none";
      });
    });
  });

  // Demo forms
  const bindDemoForm = (formId, successId) => {
    const form = document.getElementById(formId);
    const success = document.getElementById(successId);
    if (!form || !success) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      success.hidden = false;
      form.reset();
    });
  };

  bindDemoForm("heroForm", "heroFormSuccess");
  bindDemoForm("calcForm", "calcFormSuccess");
  bindDemoForm("contactForm", "contactFormSuccess");

  // Interactive WhatsApp Demo Modal
  const waModal = document.getElementById("waDemoModal");
  const waClose = document.getElementById("waModalClose");
  const waBackdrop = document.getElementById("waModalBackdrop");

  if (waModal) {
    document.querySelectorAll(".js-wa-demo").forEach((btn) => {
      btn.addEventListener("click", () => {
        waModal.hidden = false;
      });
    });

    const closeModal = () => {
      waModal.hidden = true;
    };

    if (waClose) waClose.addEventListener("click", closeModal);
    if (waBackdrop) waBackdrop.addEventListener("click", closeModal);
  }
})();
