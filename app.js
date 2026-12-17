import { EVENT_CONFIG } from "./data.js";

const STORAGE_KEYS = {
  rsvps: "birthday_soiree_2027_rsvps_v1",
  wishes: "birthday_soiree_2027_wishes_v1",
};

const state = {
  rsvps: loadJSON(STORAGE_KEYS.rsvps, {}),
  wishes: loadJSON(STORAGE_KEYS.wishes, EVENT_CONFIG.starterWishes),
  guestFilter: "all",
  guestQuery: "",
  activePortrait: "editorial",
  lastConfirmationText: "",
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function showToast(message) {
  const region = document.getElementById("toast-region");
  if (!region) return;
  region.textContent = "";
  const pill = document.createElement("div");
  pill.className = "toast-pill";
  pill.textContent = message;
  region.append(pill);
  setTimeout(() => {
    if (pill.parentNode === region) pill.remove();
  }, 3200);
}

/* ==========================================================================
   1. Event Branding & Countdown
   ========================================================================== */
function hydrateBranding() {
  if (EVENT_CONFIG.celebrantName) {
    const titleEl = document.getElementById("hero-heading");
    if (titleEl) {
      titleEl.textContent = "";
      titleEl.append(
        document.createTextNode(`Celebrating ${EVENT_CONFIG.celebrantName}`),
        document.createElement("br")
      );
      const em = document.createElement("em");
      em.textContent = EVENT_CONFIG.eventTitle;
      titleEl.append(em);
    }
    document.title = `Celebrating ${EVENT_CONFIG.celebrantName}'s ${EVENT_CONFIG.milestoneOrdinal} · ${EVENT_CONFIG.shortDate} · Abuja`;
  }
}

function initCountdown() {
  const targetMs = new Date(EVENT_CONFIG.eventDateISO).getTime();
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-minutes");
  const secsEl = document.getElementById("cd-seconds");
  const labelEl = document.getElementById("countdown-label");

  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  function tick() {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minsEl.textContent = "00";
      secsEl.textContent = "00";
      if (labelEl) labelEl.textContent = "It's celebration time at Chickenandmore, Wuse II!";
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = String(days);
    hoursEl.textContent = pad(hours);
    minsEl.textContent = pad(minutes);
    secsEl.textContent = pad(seconds);
  }

  tick();
  setInterval(tick, 1000);
}

/* ==========================================================================
   2. Hero Portrait Switcher (Illustration / 3D Bitmoji / Original Photo)
   ========================================================================== */
function initPortraitSwitcher() {
  const mainImg = document.getElementById("hero-main-portrait");
  const pills = [...document.querySelectorAll(".portrait-pill")];
  const medallionBtn = document.getElementById("bitmoji-quick-toggle");
  if (!mainImg || !pills.length) return;

  function setPortrait(id) {
    const found = EVENT_CONFIG.portraits.find((p) => p.id === id);
    if (!found) return;
    state.activePortrait = id;
    mainImg.src = found.src;
    mainImg.alt = found.alt;
    for (const pill of pills) {
      const active = pill.dataset.portraitId === id;
      pill.classList.toggle("is-active", active);
      pill.setAttribute("aria-pressed", String(active));
    }
  }

  for (const pill of pills) {
    pill.addEventListener("click", () => setPortrait(pill.dataset.portraitId));
  }

  if (medallionBtn) {
    medallionBtn.addEventListener("click", () => {
      const next = state.activePortrait === "bitmoji" ? "editorial" : "bitmoji";
      setPortrait(next);
    });
  }
}

/* ==========================================================================
   3. Order of the Day / Itinerary Timeline
   ========================================================================== */
function renderItinerary() {
  const list = document.getElementById("itinerary-list");
  if (!list) return;
  list.textContent = "";

  for (const item of EVENT_CONFIG.schedule) {
    const li = document.createElement("li");
    li.className = "timeline-item";

    const timeCol = document.createElement("div");
    timeCol.className = "timeline-time-col";

    const time = document.createElement("span");
    time.className = "timeline-time";
    time.textContent = item.time;

    const phase = document.createElement("span");
    phase.className = "timeline-phase";
    phase.textContent = item.phase;
    timeCol.append(time, phase);

    const body = document.createElement("div");
    body.className = "timeline-body";

    const h3 = document.createElement("h3");
    h3.textContent = item.title;

    const loc = document.createElement("p");
    loc.className = "timeline-location";
    loc.textContent = item.location;

    const desc = document.createElement("p");
    desc.className = "timeline-desc";
    desc.textContent = item.description;

    body.append(h3, loc, desc);
    li.append(timeCol, body);
    list.append(li);
  }
}

/* ==========================================================================
   4. Accessible Interactive Menu Tabs & Quick-Select Integration
   ========================================================================== */
function initAccessibleTabs() {
  const wrapper = document.getElementById("menu-tabs");
  if (!wrapper) return;

  const scroller = wrapper.querySelector(".tablist-scroller");
  const tabs = [...wrapper.querySelectorAll('[role="tab"]')];
  const panels = [...wrapper.querySelectorAll('[role="tabpanel"]')];

  function selectTab(targetTab, shouldFocus = false) {
    for (const tab of tabs) {
      const isSelected = tab === targetTab;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.toggleAttribute("focusgroupstart", isSelected);
      tab.tabIndex = isSelected ? 0 : -1;
    }

    for (const panel of panels) {
      const isActive = panel.getAttribute("aria-labelledby") === targetTab.id;
      if (isActive) {
        panel.removeAttribute("hidden");
        panel.tabIndex = 0;
      } else {
        panel.setAttribute("hidden", "until-found");
        panel.removeAttribute("tabindex");
      }
    }

    targetTab.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
    if (shouldFocus) targetTab.focus();
  }

  // Initialize roving tabindex fallback for browsers without native focusgroup
  tabs.forEach((tab, idx) => {
    tab.tabIndex = idx === 0 ? 0 : -1;
    tab.addEventListener("click", () => selectTab(tab, false));
    tab.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(tab);
      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") nextIdx = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabs.length - 1;

      if (nextIdx >= 0) {
        e.preventDefault();
        selectTab(tabs[nextIdx], true);
      }
    });
  });

  // Sync tab selection when find-in-page matches hidden="until-found" panel
  for (const panel of panels) {
    panel.addEventListener("beforematch", () => {
      const tab = document.getElementById(panel.getAttribute("aria-labelledby"));
      if (tab) selectTab(tab, false);
    });
  }

  // Scroll edge fade fallback when scroll-driven animations aren't supported
  if (scroller && !CSS.supports("animation-timeline", "scroll()")) {
    const first = tabs[0];
    const last = tabs[tabs.length - 1];
    if (first && last) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const { target, intersectionRatio } of entries) {
            scroller.classList.toggle(target === first ? "more-start" : "more-end", intersectionRatio < 1);
          }
        },
        { root: scroller, threshold: 1, rootMargin: "1px" }
      );
      observer.observe(first);
      observer.observe(last);
    }
  }
}

function renderMenus() {
  const riceGrid = document.getElementById("menu-rice-grid");
  const soupsGrid = document.getElementById("menu-soups-grid");
  const swallowsGrid = document.getElementById("menu-swallows-grid");
  const proteinsGrid = document.getElementById("menu-proteins-grid");
  const mocktailsGrid = document.getElementById("menu-mocktails-grid");
  const pairingBox = document.getElementById("pairing-examples");

  if (riceGrid) {
    riceGrid.textContent = "";
    for (const item of EVENT_CONFIG.menus.rice) {
      const card = document.createElement("article");
      card.className = "menu-item-card";

      const top = document.createElement("div");
      top.className = "menu-item-top";
      const h4 = document.createElement("h4");
      h4.textContent = item.name;
      const tag = document.createElement("span");
      tag.className = "menu-tag";
      tag.textContent = item.tag;
      top.append(h4, tag);

      const desc = document.createElement("p");
      desc.className = "menu-item-desc";
      desc.textContent = item.description;

      card.append(top, desc);

      if (item.needsProtein) {
        const pills = document.createElement("div");
        pills.className = "protein-pills";
        for (const protein of EVENT_CONFIG.menus.proteins) {
          const span = document.createElement("span");
          span.className = "protein-pill";
          span.textContent = protein.name;
          pills.append(span);
        }
        card.append(pills);
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "menu-pick-btn";
      btn.textContent = "Select for My Plate →";
      btn.addEventListener("click", () => {
        prepopulateMenuSelection({ mealTrack: "rice", riceDish: item.name });
        scrollToRSVP();
        showToast(
          item.needsProtein
            ? `${item.name} selected — choose your peppered protein & mocktail below.`
            : `${item.name} selected — choose your mocktail below.`
        );
      });
      card.append(btn);
      riceGrid.append(card);
    }
  }

  if (soupsGrid) {
    soupsGrid.textContent = "";
    for (const soup of EVENT_CONFIG.menus.soups) {
      const card = document.createElement("article");
      card.className = "menu-item-card";

      const h4 = document.createElement("h4");
      h4.textContent = soup.name;
      const desc = document.createElement("p");
      desc.className = "menu-item-desc";
      desc.textContent = soup.description;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "menu-pick-btn";
      btn.textContent = "Pick Soup →";
      btn.addEventListener("click", () => {
        prepopulateMenuSelection({ mealTrack: "swallow", soup: soup.name });
        scrollToRSVP();
        showToast(`${soup.name} selected — pick your swallow & mocktail below.`);
      });

      card.append(h4, desc, btn);
      soupsGrid.append(card);
    }
  }

  if (swallowsGrid) {
    swallowsGrid.textContent = "";
    for (const sw of EVENT_CONFIG.menus.swallows) {
      const card = document.createElement("article");
      card.className = "menu-item-card";

      const h4 = document.createElement("h4");
      h4.textContent = sw.name;
      const desc = document.createElement("p");
      desc.className = "menu-item-desc";
      desc.textContent = sw.description;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "menu-pick-btn";
      btn.textContent = "Pick Swallow →";
      btn.addEventListener("click", () => {
        prepopulateMenuSelection({ mealTrack: "swallow", swallow: sw.name });
        scrollToRSVP();
        showToast(`${sw.name} selected — pair with your soup & mocktail below.`);
      });

      card.append(h4, desc, btn);
      swallowsGrid.append(card);
    }
  }

  if (proteinsGrid) {
    proteinsGrid.textContent = "";
    for (const protein of EVENT_CONFIG.menus.proteins) {
      const card = document.createElement("article");
      card.className = "menu-item-card";

      const top = document.createElement("div");
      top.className = "menu-item-top";
      const h4 = document.createElement("h4");
      h4.textContent = protein.name;
      const tag = document.createElement("span");
      tag.className = "menu-tag";
      tag.textContent = protein.tag;
      top.append(h4, tag);

      const desc = document.createElement("p");
      desc.className = "menu-item-desc";
      desc.textContent = protein.description;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "menu-pick-btn";
      btn.textContent = "Select Protein →";
      btn.addEventListener("click", () => {
        const form = document.getElementById("rsvp-form");
        const currentTrack = form ? getSelectedRadio(form, "meal_track") || "rice" : "rice";
        const currentRice = form ? getSelectedRadio(form, "rice_dish") : "";
        // Never attach protein to Chinese Fried Rice or Asun Rice
        if (currentTrack === "rice" && currentRice && !riceNeedsProtein(currentRice)) {
          prepopulateMenuSelection({ mealTrack: "rice", riceDish: "Smokey Jollof Rice", protein: protein.name });
          showToast(`${protein.name} selected with Smokey Jollof (switch to Native Rice or Soup & Swallow if preferred).`);
        } else if (currentTrack === "rice" && !currentRice) {
          prepopulateMenuSelection({ mealTrack: "rice", riceDish: "Smokey Jollof Rice", protein: protein.name });
          showToast(`${protein.name} selected — pair with Smokey Jollof, Native Rice, or any Soup & Swallow!`);
        } else {
          prepopulateMenuSelection({ protein: protein.name });
          showToast(`${protein.name} added to your plate!`);
        }
        scrollToRSVP();
      });

      card.append(top, desc, btn);
      proteinsGrid.append(card);
    }
  }

  if (mocktailsGrid) {
    mocktailsGrid.textContent = "";
    for (const drink of EVENT_CONFIG.menus.mocktails) {
      const card = document.createElement("article");
      card.className = "menu-item-card";

      const top = document.createElement("div");
      top.className = "menu-item-top";
      const h4 = document.createElement("h4");
      h4.textContent = drink.name;
      const tag = document.createElement("span");
      tag.className = "menu-tag";
      tag.textContent = drink.tag;
      top.append(h4, tag);

      const desc = document.createElement("p");
      desc.className = "menu-item-desc";
      desc.textContent = drink.description;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "menu-pick-btn";
      btn.textContent = "Add Mocktail →";
      btn.addEventListener("click", () => {
        prepopulateMenuSelection({ mocktail: drink.name });
        scrollToRSVP();
        showToast(`${drink.name} added to your RSVP plate.`);
      });

      card.append(top, desc, btn);
      mocktailsGrid.append(card);
    }
  }

  if (pairingBox) {
    pairingBox.textContent = "";
    for (const combo of EVENT_CONFIG.menus.exampleCombos) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pairing-example-btn";

      const label = document.createElement("span");
      label.className = "pairing-example-label";
      label.textContent = combo.label;

      const cta = document.createElement("span");
      cta.className = "pairing-example-cta";
      cta.textContent = "Try Pairing →";

      btn.append(label, cta);
      btn.addEventListener("click", () => {
        prepopulateMenuSelection(combo);
        scrollToRSVP();
        showToast(`Loaded "${combo.label}" — select your name to confirm!`);
      });
      pairingBox.append(btn);
    }
  }
}

/* ==========================================================================
   5. Guest List Board (26 Guests, Search, Filter & Live Status)
   ========================================================================== */
function formatOrderCombo(entry) {
  if (!entry || entry.attendance !== "attending") return "";
  const parts = [];
  if (entry.mealTrack === "rice" && entry.riceDish) {
    parts.push(entry.riceDish);
    if (riceNeedsProtein(entry.riceDish) && entry.protein) parts.push(entry.protein);
  } else if (entry.mealTrack === "swallow" && entry.soup && entry.swallow) {
    parts.push(entry.soup);
    parts.push(entry.swallow);
    if (entry.protein) parts.push(entry.protein);
  }
  if (entry.mocktail) parts.push(entry.mocktail);
  return parts.join(" + ");
}

function updateGuestStats() {
  const total = EVENT_CONFIG.guests.length;
  let attending = 0;
  let menusSelected = 0;
  let declined = 0;

  for (const guest of EVENT_CONFIG.guests) {
    const entry = state.rsvps[guest.name];
    if (!entry) continue;
    if (entry.attendance === "attending") {
      attending++;
      if (formatOrderCombo(entry)) menusSelected++;
    } else if (entry.attendance === "declined") {
      declined++;
    }
  }

  const pending = total - attending - declined;
  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  };

  setTxt("stat-total", total);
  setTxt("stat-confirmed", attending);
  setTxt("stat-menus", menusSelected);
  setTxt("stat-pending", pending);
}

function renderGuestGrid() {
  const grid = document.getElementById("guest-grid");
  const emptyMsg = document.getElementById("guest-empty-msg");
  if (!grid) return;

  grid.textContent = "";
  const query = state.guestQuery.trim().toLowerCase();
  let visibleCount = 0;

  for (const guest of EVENT_CONFIG.guests) {
    const entry = state.rsvps[guest.name];
    const status = entry ? entry.attendance : "pending";

    if (state.guestFilter !== "all" && status !== state.guestFilter) continue;
    if (query && !guest.name.toLowerCase().includes(query)) continue;

    visibleCount++;

    const card = document.createElement("article");
    card.className = `guest-card ${status === "attending" ? "is-attending" : ""}`;

    const top = document.createElement("div");
    top.className = "guest-card-top";

    const identity = document.createElement("div");
    identity.className = "guest-identity";

    const idx = document.createElement("span");
    idx.className = "guest-index";
    idx.textContent = String(guest.id).padStart(2, "0");

    const nameEl = document.createElement("h3");
    nameEl.className = "guest-name";
    nameEl.textContent = guest.name;
    identity.append(idx, nameEl);

    const pill = document.createElement("span");
    pill.className = `status-pill status-pill-${status}`;
    pill.textContent =
      status === "attending"
        ? "✓ Confirmed"
        : status === "declined"
          ? "Unable"
          : "Awaiting";

    top.append(identity, pill);

    const orderBox = document.createElement("div");
    orderBox.className = "guest-order-box";

    if (status === "attending") {
      const combo = formatOrderCombo(entry);
      const strong = document.createElement("strong");
      strong.textContent = combo || "Menu selection pending";
      orderBox.append(strong);
      if (entry.dietaryNote) {
        const note = document.createElement("div");
        note.className = "guest-dietary-note";
        note.textContent = `Note: ${entry.dietaryNote}`;
        orderBox.append(note);
      }
    } else if (status === "declined") {
      orderBox.textContent = "Regretfully unable to attend — warm wishes sent.";
    } else {
      orderBox.textContent = "Tap below to confirm availability & pick your meal + mocktail.";
    }

    const actionBtn = document.createElement("button");
    actionBtn.type = "button";
    actionBtn.className = "guest-action-btn";
    actionBtn.textContent =
      status === "pending" ? "Confirm & Choose Menu" : "Update Availability / Menu";
    actionBtn.addEventListener("click", () => {
      loadGuestIntoRSVP(guest.name);
      scrollToRSVP();
    });

    card.append(top, orderBox, actionBtn);
    grid.append(card);
  }

  if (emptyMsg) {
    emptyMsg.hidden = visibleCount > 0;
  }
  updateGuestStats();
}

function initGuestToolbar() {
  const searchInput = document.getElementById("guest-search-input");
  const filterBtns = [...document.querySelectorAll(".filter-chip")];

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.guestQuery = searchInput.value;
      renderGuestGrid();
    });
  }

  for (const btn of filterBtns) {
    btn.addEventListener("click", () => {
      state.guestFilter = btn.dataset.filter || "all";
      for (const b of filterBtns) {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      }
      renderGuestGrid();
    });
  }
}

/* ==========================================================================
   6. RSVP & Menu Selection Form + Validation (:user-invalid + ARIA Sync)
   ========================================================================== */
function hydrateRSVPControls() {
  const guestSelect = document.getElementById("rsvp-guest");
  const wishDatalist = document.getElementById("guest-names-datalist");
  const soupSelect = document.getElementById("rsvp-soup");
  const riceBox = document.getElementById("rsvp-rice-options");
  const proteinBox = document.getElementById("rsvp-protein-options");
  const swallowBox = document.getElementById("rsvp-swallow-options");
  const mocktailBox = document.getElementById("rsvp-mocktail-options");

  if (guestSelect) {
    for (const guest of EVENT_CONFIG.guests) {
      const opt = document.createElement("option");
      opt.value = guest.name;
      opt.textContent = `${String(guest.id).padStart(2, "0")}. ${guest.name}`;
      guestSelect.append(opt);
    }
  }

  if (wishDatalist) {
    for (const guest of EVENT_CONFIG.guests) {
      const opt = document.createElement("option");
      opt.value = guest.name;
      wishDatalist.append(opt);
    }
  }

  if (soupSelect) {
    for (const soup of EVENT_CONFIG.menus.soups) {
      const opt = document.createElement("option");
      opt.value = soup.name;
      opt.textContent = soup.name;
      soupSelect.append(opt);
    }
  }

  const createRadioCard = (name, id, value, title, subtitle) => {
    const wrap = document.createElement("div");
    wrap.className = "choice-card";
    const input = document.createElement("input");
    input.type = "radio";
    input.id = id;
    input.name = name;
    input.value = value;
    const label = document.createElement("label");
    label.htmlFor = id;
    const strong = document.createElement("strong");
    strong.textContent = title;
    label.append(strong);
    if (subtitle) {
      const span = document.createElement("span");
      span.textContent = subtitle;
      label.append(span);
    }
    wrap.append(input, label);
    return wrap;
  };

  if (riceBox) {
    EVENT_CONFIG.menus.rice.forEach((item) => {
      riceBox.append(
        createRadioCard(
          "rice_dish",
          `rice-${item.id}`,
          item.name,
          item.name,
          item.needsProtein ? "Choose peppered protein" : "No separate protein"
        )
      );
    });
  }

  if (proteinBox) {
    EVENT_CONFIG.menus.proteins.forEach((protein) => {
      proteinBox.append(
        createRadioCard("protein", `protein-${protein.id}`, protein.name, protein.name, protein.tag)
      );
    });
  }

  if (swallowBox) {
    EVENT_CONFIG.menus.swallows.forEach((sw) => {
      swallowBox.append(createRadioCard("swallow", `swallow-${sw.id}`, sw.name, sw.name, ""));
    });
  }

  if (mocktailBox) {
    EVENT_CONFIG.menus.mocktails.forEach((m) => {
      mocktailBox.append(createRadioCard("mocktail", `mocktail-${m.id}`, m.name, m.name, m.tag));
    });
  }
}

function scrollToRSVP() {
  const section = document.getElementById("rsvp");
  if (section) {
    section.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
}

function getSelectedRadio(form, name) {
  const checked = form.querySelector(`input[name="${name}"]:checked`);
  return checked ? checked.value : "";
}

function setSelectedRadio(form, name, value) {
  const inputs = form.querySelectorAll(`input[name="${name}"]`);
  for (const input of inputs) {
    input.checked = Boolean(value) && input.value === value;
  }
}

function riceNeedsProtein(riceName) {
  const dish = EVENT_CONFIG.menus.rice.find((r) => r.name === riceName);
  return Boolean(dish && dish.needsProtein);
}

function selectionNeedsProtein(mealTrack, riceDish) {
  if (mealTrack === "swallow") return true;
  return riceNeedsProtein(riceDish);
}

function syncRSVPVisibilityAndPreview() {
  const form = document.getElementById("rsvp-form");
  if (!form) return;

  const attendance = getSelectedRadio(form, "attendance");
  const mealTrack = getSelectedRadio(form, "meal_track") || "rice";
  const riceDish = getSelectedRadio(form, "rice_dish");
  const protein = getSelectedRadio(form, "protein");
  const soup = document.getElementById("rsvp-soup")?.value || "";
  const swallow = getSelectedRadio(form, "swallow");
  const mocktail = getSelectedRadio(form, "mocktail");

  const menuRegion = document.getElementById("menu-selection-region");
  const riceBranch = document.getElementById("rice-branch");
  const swallowBranch = document.getElementById("swallow-branch");
  const proteinFieldset = document.getElementById("protein-fieldset");
  const excludedNote = document.getElementById("protein-excluded-note");
  const soupSelect = document.getElementById("rsvp-soup");
  const previewEl = document.getElementById("live-order-text");

  const isAttending = attendance === "attending";
  if (menuRegion) menuRegion.hidden = !isAttending;

  if (riceBranch) riceBranch.hidden = !isAttending || mealTrack !== "rice";
  if (swallowBranch) swallowBranch.hidden = !isAttending || mealTrack !== "swallow";

  const showProtein = isAttending && selectionNeedsProtein(mealTrack, riceDish);
  if (proteinFieldset) proteinFieldset.hidden = !showProtein;

  const isExcludedRice = isAttending && mealTrack === "rice" && Boolean(riceDish) && !riceNeedsProtein(riceDish);
  if (excludedNote) excludedNote.hidden = !isExcludedRice;

  if (soupSelect) {
    soupSelect.required = isAttending && mealTrack === "swallow";
  }

  if (previewEl) {
    if (!isAttending) {
      previewEl.textContent = "Regretfully unable to attend";
      return;
    }

    const parts = [];
    if (mealTrack === "rice") {
      if (riceDish) parts.push(riceDish);
      else parts.push("[Choose Rice]");
      if (showProtein) {
        parts.push(protein || "[Choose Peppered Protein]");
      }
    } else {
      parts.push(soup || "[Choose Soup]");
      parts.push(swallow || "[Choose Swallow]");
      parts.push(protein || "[Choose Peppered Protein]");
    }

    parts.push(mocktail || "[Choose Mocktail]");

    previewEl.textContent = parts.join(" + ");
  }
}

function clearFieldsetErrors() {
  for (const id of [
    "rsvp-rice-error",
    "rsvp-protein-error",
    "rsvp-swallow-error",
    "rsvp-mocktail-error",
  ]) {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  }
}

function prepopulateMenuSelection(selection) {
  const form = document.getElementById("rsvp-form");
  if (!form) return;

  setSelectedRadio(form, "attendance", "attending");
  if (selection.mealTrack) {
    setSelectedRadio(form, "meal_track", selection.mealTrack);
  }
  if (selection.riceDish !== undefined) {
    setSelectedRadio(form, "rice_dish", selection.riceDish);
    if (!riceNeedsProtein(selection.riceDish)) {
      setSelectedRadio(form, "protein", "");
    }
  }
  if (selection.protein !== undefined) {
    setSelectedRadio(form, "protein", selection.protein);
  }
  if (selection.soup !== undefined) {
    const soupEl = document.getElementById("rsvp-soup");
    if (soupEl) soupEl.value = selection.soup;
  }
  if (selection.swallow !== undefined) {
    setSelectedRadio(form, "swallow", selection.swallow);
  }
  if (selection.mocktail !== undefined) {
    setSelectedRadio(form, "mocktail", selection.mocktail);
  }

  clearFieldsetErrors();
  syncRSVPVisibilityAndPreview();
}

function loadGuestIntoRSVP(guestName) {
  const form = document.getElementById("rsvp-form");
  const guestSelect = document.getElementById("rsvp-guest");
  if (!form || !guestSelect) return;

  guestSelect.value = guestName;
  guestSelect.dispatchEvent(new Event("change", { bubbles: true }));

  const existing = state.rsvps[guestName];
  if (existing) {
    setSelectedRadio(form, "attendance", existing.attendance);
    if (existing.attendance === "attending") {
      prepopulateMenuSelection({
        mealTrack: existing.mealTrack || "rice",
        riceDish: existing.riceDish || "",
        protein: existing.protein || "",
        soup: existing.soup || "",
        swallow: existing.swallow || "",
        mocktail: existing.mocktail || "",
      });
    } else {
      syncRSVPVisibilityAndPreview();
    }
    const noteEl = document.getElementById("rsvp-dietary");
    if (noteEl) noteEl.value = existing.dietaryNote || "";
    showToast(`Loaded ${guestName}'s saved selection.`);
  } else {
    setSelectedRadio(form, "attendance", "attending");
    const noteEl = document.getElementById("rsvp-dietary");
    if (noteEl) noteEl.value = "";
    syncRSVPVisibilityAndPreview();
    showToast(`Confirming attendance & menu for ${guestName}.`);
  }

  guestSelect.focus({ preventScroll: true });
}

function buildWhatsAppMessage(guestName, entry) {
  const lines = [
    `Hello ${EVENT_CONFIG.rsvpContact.name},`,
    `${EVENT_CONFIG.milestoneOrdinal} Birthday RSVP Confirmation (${EVENT_CONFIG.shortDate}, 5:00 PM at ${EVENT_CONFIG.venue.name}):`,
    `• Name: ${guestName}`,
  ];
  if (entry.attendance === "attending") {
    lines.push("• Status: Joyfully Attending");
    lines.push(`• Menu Selection: ${formatOrderCombo(entry)}`);
  } else {
    lines.push("• Status: Regretfully Unable to Attend");
  }
  if (entry.dietaryNote) {
    lines.push(`• Note: ${entry.dietaryNote}`);
  }
  return lines.join("\n");
}

function initRSVPForm() {
  const form = document.getElementById("rsvp-form");
  if (!form) return;

  const guestSelect = document.getElementById("rsvp-guest");
  guestSelect?.addEventListener("change", () => {
    const existing = state.rsvps[guestSelect.value];
    if (existing) {
      setSelectedRadio(form, "attendance", existing.attendance);
      if (existing.attendance === "attending") {
        setSelectedRadio(form, "meal_track", existing.mealTrack || "rice");
        setSelectedRadio(form, "rice_dish", existing.riceDish || "");
        setSelectedRadio(form, "protein", existing.protein || "");
        const soupEl = document.getElementById("rsvp-soup");
        if (soupEl) soupEl.value = existing.soup || "";
        setSelectedRadio(form, "swallow", existing.swallow || "");
        setSelectedRadio(form, "mocktail", existing.mocktail || "");
      }
      const noteEl = document.getElementById("rsvp-dietary");
      if (noteEl) noteEl.value = existing.dietaryNote || "";
      syncRSVPVisibilityAndPreview();
    }
  });

  form.addEventListener("change", (e) => {
    if (e.target.name === "rice_dish" && !riceNeedsProtein(e.target.value)) {
      setSelectedRadio(form, "protein", "");
    }
    clearFieldsetErrors();
    syncRSVPVisibilityAndPreview();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearFieldsetErrors();

    const guestName = guestSelect?.value || "";
    const attendance = getSelectedRadio(form, "attendance");
    const mealTrack = getSelectedRadio(form, "meal_track") || "rice";
    const riceDish = getSelectedRadio(form, "rice_dish");
    const protein = getSelectedRadio(form, "protein");
    const soupEl = document.getElementById("rsvp-soup");
    const soup = soupEl?.value || "";
    const swallow = getSelectedRadio(form, "swallow");
    const mocktail = getSelectedRadio(form, "mocktail");
    const dietaryNote = (document.getElementById("rsvp-dietary")?.value || "").trim();

    // Validate native required fields & radio groups, routing focus to first error
    if (!guestName) {
      guestSelect?.reportValidity();
      guestSelect?.focus();
      return;
    }

    if (attendance === "attending") {
      if (mealTrack === "rice") {
        if (!riceDish) {
          const err = document.getElementById("rsvp-rice-error");
          if (err) err.hidden = false;
          form.querySelector('input[name="rice_dish"]')?.focus();
          return;
        }
      } else {
        if (!soup) {
          soupEl?.reportValidity();
          soupEl?.focus();
          return;
        }
        if (!swallow) {
          const err = document.getElementById("rsvp-swallow-error");
          if (err) err.hidden = false;
          form.querySelector('input[name="swallow"]')?.focus();
          return;
        }
      }

      if (selectionNeedsProtein(mealTrack, riceDish) && !protein) {
        const err = document.getElementById("rsvp-protein-error");
        if (err) err.hidden = false;
        form.querySelector('input[name="protein"]')?.focus();
        return;
      }

      if (!mocktail) {
        const err = document.getElementById("rsvp-mocktail-error");
        if (err) err.hidden = false;
        form.querySelector('input[name="mocktail"]')?.focus();
        return;
      }
    }

    const entry = {
      attendance,
      mealTrack: attendance === "attending" ? mealTrack : "",
      riceDish: attendance === "attending" && mealTrack === "rice" ? riceDish : "",
      protein:
        attendance === "attending" && selectionNeedsProtein(mealTrack, riceDish)
          ? protein
          : "",
      soup: attendance === "attending" && mealTrack === "swallow" ? soup : "",
      swallow: attendance === "attending" && mealTrack === "swallow" ? swallow : "",
      mocktail: attendance === "attending" ? mocktail : "",
      dietaryNote,
      updatedAt: new Date().toISOString(),
    };

    state.rsvps[guestName] = entry;
    saveJSON(STORAGE_KEYS.rsvps, state.rsvps);
    renderGuestGrid();

    const confirmBox = document.getElementById("rsvp-confirmation");
    const confirmHeadline = document.getElementById("confirm-headline");
    const confirmSummary = document.getElementById("confirm-summary");
    const waLink = document.getElementById("whatsapp-confirm-link");

    const combo = formatOrderCombo(entry);
    const waMsg = buildWhatsAppMessage(guestName, entry);
    state.lastConfirmationText = waMsg;

    if (confirmHeadline) {
      confirmHeadline.textContent =
        attendance === "attending"
          ? `We can't wait to celebrate with you, ${guestName}!`
          : `Thank you for letting us know, ${guestName}.`;
    }
    if (confirmSummary) {
      confirmSummary.textContent =
        attendance === "attending"
          ? `Saved on the Guest List: ${combo}${dietaryNote ? ` · Note: ${dietaryNote}` : ""}`
          : "Your response has been saved on the Guest List. You will be warmly missed!";
    }
    if (waLink) {
      waLink.href = `https://wa.me/${EVENT_CONFIG.rsvpContact.whatsappNumber}?text=${encodeURIComponent(waMsg)}`;
    }
    if (confirmBox) {
      confirmBox.hidden = false;
      confirmBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    showToast(`Saved RSVP for ${guestName}!`);
  });

  document.getElementById("copy-rsvp-summary-btn")?.addEventListener("click", async () => {
    if (!state.lastConfirmationText) return;
    await copyText(state.lastConfirmationText, "RSVP confirmation copied — ready to paste to Oluwakemi!");
  });

  syncRSVPVisibilityAndPreview();
}

/* ==========================================================================
   7. ARIA Sync & :user-invalid Fallback (from Modern Web Guidance)
   ========================================================================== */
function initAccessibleValidationSync() {
  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.classList.add("visually-hidden");
  document.body.append(announcer);

  let announceTimer;
  let announcedField;

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy
      .querySelectorAll('[role="img"][aria-label]')
      .forEach((n) => n.replaceWith(`${n.getAttribute("aria-label")}: `));
    return copy.textContent.replace(/\s+/g, " ").trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 500);
  };

  const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const syncAria = (el, shouldAnnounce = false) => {
    if (!el.matches?.("input, select, textarea")) return;
    let invalid = false;
    if (supportsUserInvalid) {
      invalid = el.matches(":user-invalid");
    } else {
      const ds = dirtyState.get(el);
      if (ds && ds.hasInteracted && ds.hasBlurred) {
        invalid = !el.validity.valid;
        el.classList.toggle("user-invalid-fallback", invalid);
        el.classList.toggle("user-valid-fallback", !invalid);
      }
    }

    if (invalid) {
      if (shouldAnnounce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = "";
      }
    }
  };

  document.querySelectorAll("input, select, textarea").forEach((el) => syncAria(el));

  document.addEventListener(
    "blur",
    (e) => {
      if (!supportsUserInvalid && e.target.matches?.("input, select, textarea")) {
        const ds = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
        ds.hasBlurred = true;
        dirtyState.set(e.target, ds);
      }
      syncAria(e.target, true);
    },
    true
  );

  document.addEventListener("input", (e) => {
    if (!supportsUserInvalid && e.target.matches?.("input, select, textarea")) {
      const ds = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
      ds.hasInteracted = true;
      dirtyState.set(e.target, ds);
    }
    if (e.target.hasAttribute?.("aria-invalid")) syncAria(e.target);
  });

  document.addEventListener(
    "change",
    (e) => {
      if (!supportsUserInvalid && e.target.matches?.("input, select, textarea")) {
        const ds = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
        ds.hasInteracted = true;
        dirtyState.set(e.target, ds);
      }
      syncAria(e.target, true);
    },
    true
  );

  document.addEventListener(
    "invalid",
    (e) => {
      if (!supportsUserInvalid) {
        dirtyState.set(e.target, { hasInteracted: true, hasBlurred: true });
      }
      announced.add(e.target);
      syncAria(e.target);
    },
    true
  );
}

/* ==========================================================================
   8. Digital Guestbook / Birthday Wishes Wall
   ========================================================================== */
function renderWishes() {
  const wall = document.getElementById("wishes-wall");
  if (!wall) return;
  wall.textContent = "";

  for (const wish of state.wishes) {
    const card = document.createElement("article");
    card.className = "wish-card";

    const tag = document.createElement("span");
    tag.className = "wish-tag";
    tag.textContent = wish.tag || "Warm Wishes";

    const quote = document.createElement("blockquote");
    quote.className = "wish-message";
    quote.textContent = `“${wish.message}”`;

    const footer = document.createElement("div");
    footer.className = "wish-footer";

    const author = document.createElement("span");
    author.className = "wish-author";
    author.textContent = `— ${wish.author}`;

    const time = document.createElement("span");
    time.className = "wish-time";
    time.textContent = wish.timestamp || "Just now";

    footer.append(author, time);
    card.append(tag, quote, footer);
    wall.append(card);
  }
}

function initWishesForm() {
  const form = document.getElementById("wish-form");
  const authorInput = document.getElementById("wish-author");
  const tagSelect = document.getElementById("wish-tag");
  const msgInput = document.getElementById("wish-message");
  const statusEl = document.getElementById("wish-status");

  if (!form || !authorInput || !msgInput) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      const firstInvalid = form.querySelector(":invalid");
      firstInvalid?.focus();
      return;
    }

    const author = authorInput.value.trim();
    const message = msgInput.value.trim();
    const tag = tagSelect?.value || "Warm Wishes";

    const newWish = {
      id: `wish-${Date.now()}`,
      author,
      tag,
      message,
      timestamp: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    };

    state.wishes = [newWish, ...state.wishes];
    saveJSON(STORAGE_KEYS.wishes, state.wishes);
    renderWishes();

    form.reset();
    if (statusEl) {
      statusEl.textContent = `Thank you, ${author}! Your birthday wish is now live on the wall.`;
    }
    showToast(`Birthday wish from ${author} posted!`);
  });
}

/* ==========================================================================
   9. Native Modal Dialogs (Venue QR Pass & Host Kitchen Summary) + Utilities
   ========================================================================== */
function initDialogs() {
  const qrDialog = document.getElementById("qr-dialog");
  const kitchenDialog = document.getElementById("kitchen-dialog");

  document.getElementById("open-qr-modal-btn")?.addEventListener("click", () => {
    qrDialog?.showModal();
  });

  document.getElementById("open-kitchen-summary-btn")?.addEventListener("click", () => {
    renderKitchenSummary();
    kitchenDialog?.showModal();
  });

  document.getElementById("copy-kitchen-order-btn")?.addEventListener("click", () => {
    const report = buildKitchenReportData();
    copyText(report.text, "Full kitchen order copied to clipboard!");
  });

  for (const dialog of [qrDialog, kitchenDialog].filter(Boolean)) {
    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
    });
  }

  // Fallback for light-dismiss (closedby="any") in Safari / older browsers
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = outside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    }
  }
}

function buildKitchenReportData() {
  const mainsTally = new Map();
  const proteinTally = new Map();
  const mocktailTally = new Map();
  const confirmedList = [];
  const pendingList = [];

  for (const guest of EVENT_CONFIG.guests) {
    const entry = state.rsvps[guest.name];
    if (entry && entry.attendance === "attending") {
      const combo = formatOrderCombo(entry);
      confirmedList.push({
        name: guest.name,
        combo,
        note: entry.dietaryNote || "",
      });

      const eligibleProtein = selectionNeedsProtein(entry.mealTrack, entry.riceDish)
        ? entry.protein
        : "";

      const mainKey =
        entry.mealTrack === "rice"
          ? eligibleProtein
            ? `${entry.riceDish} (${eligibleProtein})`
            : entry.riceDish
          : eligibleProtein
            ? `${entry.soup} + ${entry.swallow} (${eligibleProtein})`
            : `${entry.soup} + ${entry.swallow}`;

      if (mainKey) mainsTally.set(mainKey, (mainsTally.get(mainKey) || 0) + 1);
      if (eligibleProtein) {
        proteinTally.set(eligibleProtein, (proteinTally.get(eligibleProtein) || 0) + 1);
      }
      if (entry.mocktail) mocktailTally.set(entry.mocktail, (mocktailTally.get(entry.mocktail) || 0) + 1);
    } else if (!entry) {
      pendingList.push(guest.name);
    }
  }

  const lines = [
    `${EVENT_CONFIG.milestoneOrdinal.toUpperCase()} BIRTHDAY KITCHEN ORDER — ${EVENT_CONFIG.venue.name.toUpperCase()}`,
    `Date: ${EVENT_CONFIG.displayDate} · ${EVENT_CONFIG.displayTime}`,
    `Confirmed Attending: ${confirmedList.length} / ${EVENT_CONFIG.guests.length}`,
    "",
    "MAINS TALLY:",
    ...(mainsTally.size
      ? [...mainsTally.entries()].map(([k, v]) => `• ${k}: ${v}`)
      : ["• No confirmed orders yet"]),
    "",
    "PEPPERED PROTEINS TALLY:",
    ...(proteinTally.size
      ? [...proteinTally.entries()].map(([k, v]) => `• ${k}: ${v}`)
      : ["• No separate proteins ordered yet"]),
    "",
    "MOCKTAILS TALLY:",
    ...(mocktailTally.size
      ? [...mocktailTally.entries()].map(([k, v]) => `• ${k}: ${v}`)
      : ["• No confirmed mocktails yet"]),
    "",
    "GUEST-BY-GUEST ORDERS:",
    ...(confirmedList.length
      ? confirmedList.map((g, idx) => `${idx + 1}. ${g.name} — ${g.combo}${g.note ? ` (Note: ${g.note})` : ""}`)
      : ["None confirmed yet."]),
  ];

  return {
    mainsTally,
    proteinTally,
    mocktailTally,
    confirmedList,
    pendingList,
    text: lines.join("\n"),
  };
}

function renderKitchenSummary() {
  const container = document.getElementById("kitchen-summary-content");
  const waBtn = document.getElementById("whatsapp-kitchen-btn");
  if (!container) return;

  const report = buildKitchenReportData();
  container.textContent = "";

  const makeBlock = (heading, rows, emptyText) => {
    const block = document.createElement("section");
    block.className = "kitchen-block";
    const h2 = document.createElement("h2");
    h2.textContent = heading;
    block.append(h2);

    if (!rows.length) {
      const p = document.createElement("p");
      p.textContent = emptyText;
      block.append(p);
      return block;
    }

    const ul = document.createElement("ul");
    ul.className = "kitchen-list";
    for (const [left, right] of rows) {
      const li = document.createElement("li");
      const spanL = document.createElement("span");
      spanL.textContent = left;
      const strongR = document.createElement("strong");
      strongR.textContent = right;
      li.append(spanL, strongR);
      ul.append(li);
    }
    block.append(ul);
    return block;
  };

  container.append(
    makeBlock(
      "Mains Kitchen Tally",
      [...report.mainsTally.entries()].map(([k, v]) => [k, `× ${v}`]),
      "No guests have confirmed their main dish yet."
    ),
    makeBlock(
      "Peppered Proteins Tally",
      [...report.proteinTally.entries()].map(([k, v]) => [k, `× ${v}`]),
      "No separate proteins ordered yet (excluded from Chinese Fried Rice & Asun Rice)."
    ),
    makeBlock(
      "Mocktail Bar Tally",
      [...report.mocktailTally.entries()].map(([k, v]) => [k, `× ${v}`]),
      "No mocktails selected yet."
    ),
    makeBlock(
      `Confirmed Guest Plates (${report.confirmedList.length})`,
      report.confirmedList.map((g) => [g.name, g.note ? `${g.combo} · ${g.note}` : g.combo]),
      "Guest confirmations will appear here automatically."
    )
  );

  if (waBtn) {
    waBtn.href = `https://wa.me/${EVENT_CONFIG.rsvpContact.whatsappNumber}?text=${encodeURIComponent(report.text)}`;
  }
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    showToast("Copy unavailable in this browser — please select the text manually.");
  }
}

function initVenueUtilities() {
  document.getElementById("copy-rsvp-phone-btn")?.addEventListener("click", () => {
    copyText(
      EVENT_CONFIG.rsvpContact.phoneRaw,
      `Copied ${EVENT_CONFIG.rsvpContact.name}'s number (${EVENT_CONFIG.rsvpContact.phoneRaw})`
    );
  });

  document.getElementById("download-ics-btn")?.addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Golden Birthday Soiree//Abuja//EN",
      "BEGIN:VEVENT",
      "UID:golden-birthday-soiree-20270109@abuja",
      "DTSTAMP:20261216T090000Z",
      "DTSTART:20270109T160000Z",
      "DTEND:20270109T220000Z",
      `SUMMARY:${EVENT_CONFIG.celebrantName ? `${EVENT_CONFIG.celebrantName}'s ` : ""}${EVENT_CONFIG.eventTitle}`,
      `LOCATION:${EVENT_CONFIG.venue.name}, ${EVENT_CONFIG.venue.address}`,
      `DESCRIPTION:Private birthday dinner & soirée. RSVP Concierge: ${EVENT_CONFIG.rsvpContact.name} (${EVENT_CONFIG.rsvpContact.phoneRaw}).`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "birthday-soiree-9-jan-2027.ics";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Calendar invite (.ics) downloaded!");
  });
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  hydrateBranding();
  initCountdown();
  initPortraitSwitcher();
  renderItinerary();
  renderMenus();
  initAccessibleTabs();
  hydrateRSVPControls();
  renderGuestGrid();
  initGuestToolbar();
  initRSVPForm();
  renderWishes();
  initWishesForm();
  initDialogs();
  initVenueUtilities();
  initAccessibleValidationSync();
});
