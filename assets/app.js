// ==========================================================================
// WARRIOR AGENCY — Interactive Portfolio Engine, Reels Player & WA Builder
// ==========================================================================

(function () {
  const WA_PHONE = "5492255416202";
  const waUrl = (text) => `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(text)}`;

  const categories = Array.isArray(window.WARRIOR_CATEGORIES) ? window.WARRIOR_CATEGORIES : [];
  const media = Array.isArray(window.WARRIOR_MEDIA) ? window.WARRIOR_MEDIA : [];

  // ---------- 1. Mega Menu ----------
  const megaMenu = document.getElementById("mega-menu");
  const openMenuBtn = document.getElementById("btn-open-menu");
  const closeMenuBtn = document.getElementById("btn-close-menu");

  const toggleMenu = (show) => {
    if (!megaMenu) return;
    megaMenu.classList.toggle("open", show);
    megaMenu.setAttribute("aria-hidden", show ? "false" : "true");
  };
  openMenuBtn?.addEventListener("click", () => toggleMenu(true));
  closeMenuBtn?.addEventListener("click", () => toggleMenu(false));
  megaMenu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));

  // ---------- 2. Hero Monitor & Playlist ----------
  const heroVideo = document.getElementById("hero-video");
  const heroImg = document.getElementById("hero-img");
  const heroPlaceholder = document.getElementById("hero-placeholder");
  const heroChip = document.getElementById("hero-chip");
  const heroDur = document.getElementById("hero-dur");
  const heroTimecode = document.getElementById("hero-timecode");
  const heroMuteBtn = document.getElementById("btn-hero-mute");
  const heroExpandBtn = document.getElementById("btn-hero-expand");
  const heroPlaylistWrap = document.getElementById("hero-playlist");
  const heroPlaylistRows = document.getElementById("hero-playlist-rows");
  const heroCountBtn = document.getElementById("hero-count-btn");

  if (heroCountBtn && media.length > 0) {
    heroCountBtn.textContent = `Ver las ${media.length} piezas del portafolio ↓`;
  }

  // Elegir los 6 conceptos estrella ordenados por heroPriority para la playlist del Hero
  const heroItems = media
    .filter((item) => item.kind === "video")
    .sort((a, b) => (a.heroPriority ?? 99) - (b.heroPriority ?? 99) || a.order - b.order)
    .slice(0, 6);

  let activeHeroItem = heroItems[0] || media[0] || null;

  function loadHeroItem(item, unmute = false) {
    if (!item) {
      if (heroPlaylistWrap) heroPlaylistWrap.style.display = "none";
      return;
    }
    activeHeroItem = item;
    if (heroPlaceholder) heroPlaceholder.style.display = "none";
    if (heroChip) heroChip.textContent = item.shortLabel || item.categoryLabel;
    if (heroDur) heroDur.textContent = item.duration;

    if (item.kind === "video") {
      if (heroImg) heroImg.style.display = "none";
      if (heroVideo) {
        heroVideo.style.display = "block";
        heroVideo.poster = item.poster || "";
        heroVideo.src = item.src;
        heroVideo.muted = !unmute;
        if (heroMuteBtn) {
          heroMuteBtn.textContent = heroVideo.muted ? "🔇 Activar sonido" : "🔊 Silenciar";
        }
        heroVideo.play().catch(() => {});
      }
    } else {
      if (heroVideo) {
        heroVideo.pause();
        heroVideo.style.display = "none";
      }
      if (heroImg) {
        heroImg.src = item.src;
        heroImg.style.display = "block";
      }
    }

    heroPlaylistRows?.querySelectorAll(".pl-row").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.id === item.id);
    });
  }

  if (heroItems.length > 0 && heroPlaylistRows) {
    heroPlaylistRows.innerHTML = heroItems
      .map(
        (it, idx) => `
        <button type="button" class="pl-row ${idx === 0 ? "active" : ""}" data-id="${it.id}">
          <span class="pl-left">
            <span class="pl-idx">${String(idx + 1).padStart(2, "0")}</span>
            <span>${it.shortLabel}</span>
          </span>
          <span class="pl-meta">
            <span>${it.funnel}</span>
            <span class="mono">${it.duration}</span>
          </span>
        </button>`
      )
      .join("");

    heroPlaylistRows.querySelectorAll(".pl-row").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = heroItems.find((x) => x.id === btn.dataset.id);
        if (found) loadHeroItem(found, !heroVideo?.muted);
      });
    });

    loadHeroItem(heroItems[0], false);
  } else if (!activeHeroItem && heroPlaylistWrap) {
    heroPlaylistWrap.style.display = "none";
  }

  heroVideo?.addEventListener("timeupdate", () => {
    if (!heroTimecode) return;
    const t = heroVideo.currentTime || 0;
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    const f = Math.floor((t % 1) * 30);
    heroTimecode.textContent = `00:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
  });

  heroMuteBtn?.addEventListener("click", () => {
    if (!heroVideo || !activeHeroItem || activeHeroItem.kind !== "video") return;
    heroVideo.muted = !heroVideo.muted;
    if (!heroVideo.muted) heroVideo.play().catch(() => {});
    heroMuteBtn.textContent = heroVideo.muted ? "🔇 Activar sonido" : "🔊 Silenciar";
  });

  heroExpandBtn?.addEventListener("click", () => {
    if (activeHeroItem) openModalById(activeHeroItem.id);
  });

  // ---------- 3. Portfolio Wall & Filters ----------
  const filtersContainer = document.getElementById("portfolio-filters");
  const gridContainer = document.getElementById("portfolio-grid");
  let currentFilter = "all";
  let currentFilteredList = [...media];

  function renderFilters() {
    if (!filtersContainer) return;
    const counts = {};
    for (const m of media) counts[m.category] = (counts[m.category] || 0) + 1;

    const tabs = [
      { id: "all", label: "Todos", count: media.length },
      ...categories
        .filter((c) => (counts[c.id] || 0) > 0 || media.length === 0)
        .map((c) => ({ id: c.id, label: c.label, count: counts[c.id] || 0 })),
    ];

    filtersContainer.innerHTML = tabs
      .map(
        (t) => `
        <button
          type="button"
          role="tab"
          class="filter-tab ${t.id === currentFilter ? "active" : ""}"
          data-filter="${t.id}"
        >
          <span>${t.label}</span>
          <span class="filter-count">${t.count}</span>
        </button>`
      )
      .join("");

    filtersContainer.querySelectorAll(".filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        setFilter(btn.dataset.filter || "all");
      });
    });
  }

  function setFilter(filterId) {
    currentFilter = filterId;
    currentFilteredList =
      filterId === "all" ? [...media] : media.filter((m) => m.category === filterId);

    filtersContainer?.querySelectorAll(".filter-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === filterId);
    });
    renderGrid();
  }

  function renderGrid() {
    if (!gridContainer) return;

    if (media.length === 0) {
      gridContainer.innerHTML = categories
        .map(
          (c, i) => `
          <div class="work-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:16px;background:radial-gradient(circle at 50% 25%, rgba(76,118,230,0.18), var(--sf) 75%);">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="work-pill">${c.shortLabel}</span>
              <span class="work-dur">0${i + 1}</span>
            </div>
            <div style="text-align:center;padding:18px 6px;">
              <div class="mono" style="font-size:11px;color:var(--bl2);margin-bottom:6px;">SLOT LISTO</div>
              <strong style="font-size:15px;">${c.label}</strong>
              <p style="font-size:12px;color:var(--mu);margin:6px 0 0;">Listo para sincronizar desde PORTAFOLIO_VIDEOS</p>
            </div>
            <div style="font-size:11.5px;color:var(--mu2);text-align:center;" class="mono">${c.funnel}</div>
          </div>`
        )
        .join("");
      return;
    }

    gridContainer.innerHTML = currentFilteredList
      .map(
        (item) => `
        <article class="work-card ${item.aspect === "square" ? "aspect-square" : ""}" data-id="${item.id}">
          <div class="work-top">
            <span class="work-pill">${item.shortLabel}</span>
            <span class="work-dur">${item.duration}</span>
          </div>
          ${
            item.kind === "video"
              ? `<video src="${item.src}" poster="${item.poster}" muted loop playsinline preload="none"></video>
                 <div class="work-play-badge"><div class="work-play-circle">▶</div></div>`
              : `<img src="${item.src}" alt="${item.title}" loading="lazy" />`
          }
          <div class="work-bottom">
            <h3 class="work-title">${item.title}</h3>
            <div class="work-sub">${item.categoryLabel} · ${item.funnel}</div>
          </div>
        </article>`
      )
      .join("");

    gridContainer.querySelectorAll(".work-card").forEach((card) => {
      const vid = card.querySelector("video");
      if (vid) {
        card.addEventListener("mouseenter", () => {
          card.classList.add("playing");
          vid.play().catch(() => {});
        });
        card.addEventListener("mouseleave", () => {
          card.classList.remove("playing");
          vid.pause();
          vid.currentTime = 0;
        });
      }
      card.addEventListener("click", () => {
        openModalById(card.dataset.id);
      });
    });
  }

  renderFilters();
  renderGrid();

  // Botones "Ver ejemplos ->" de las 9 tarjetas de formato
  document.querySelectorAll("[data-jump-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const catId = btn.getAttribute("data-jump-filter");
      const hasItems = media.some((m) => m.category === catId);
      setFilter(hasItems ? catId : "all");
      document.getElementById("portafolio")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  // ---------- 4. Lightbox Reels Modal ----------
  const modal = document.getElementById("wa-modal");
  const modalBox = document.getElementById("modal-media-box");
  const modalCat = document.getElementById("modal-cat");
  const modalCounter = document.getElementById("modal-counter");
  const modalTitle = document.getElementById("modal-title");
  const modalDur = document.getElementById("modal-dur");
  const modalWaCta = document.getElementById("modal-wa-cta");
  const modalClose = document.getElementById("modal-close");
  const modalPrev = document.getElementById("modal-prev");
  const modalNext = document.getElementById("modal-next");

  let modalIndex = 0;

  function openModalById(id) {
    const list = currentFilteredList.length ? currentFilteredList : media;
    if (!list.length) return;
    const idx = list.findIndex((x) => x.id === id);
    modalIndex = idx >= 0 ? idx : 0;
    heroVideo?.pause();
    renderModalItem();
    modal?.classList.add("open");
    modal?.setAttribute("aria-hidden", "false");
  }

  function renderModalItem() {
    const list = currentFilteredList.length ? currentFilteredList : media;
    const item = list[modalIndex];
    if (!item || !modalBox) return;

    modalCat.textContent = item.shortLabel || item.categoryLabel;
    modalCounter.textContent = `${modalIndex + 1} de ${list.length}`;
    modalTitle.textContent = item.title;
    modalDur.textContent = item.duration;
    modalWaCta.href = waUrl(
      `Hola WarriorAgency! Vi en el portafolio el concepto "${item.shortLabel} — ${item.title}" y quiero cotizar algo así para mi marca.`
    );

    if (item.kind === "video") {
      modalBox.innerHTML = `<video src="${item.src}" poster="${item.poster}" controls autoplay playsinline></video>`;
    } else {
      modalBox.innerHTML = `<img src="${item.src}" alt="${item.title}" />`;
    }
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    if (modalBox) modalBox.innerHTML = "";
  }

  function stepModal(delta) {
    const list = currentFilteredList.length ? currentFilteredList : media;
    if (!list.length) return;
    modalIndex = (modalIndex + delta + list.length) % list.length;
    renderModalItem();
  }

  modalClose?.addEventListener("click", closeModal);
  modalPrev?.addEventListener("click", () => stepModal(-1));
  modalNext?.addEventListener("click", () => stepModal(1));
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener("keydown", (e) => {
    if (!modal?.classList.contains("open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") stepModal(-1);
    if (e.key === "ArrowDown" || e.key === "ArrowRight") stepModal(1);
  });

  // ---------- 5. FAQ Accordion ----------
  document.querySelectorAll(".faq-item .faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      item?.classList.toggle("open");
    });
  });

  // ---------- 6. Interactive WhatsApp Brief & Quote Builder ----------
  const qFormats = document.getElementById("q-formats");
  const qVolume = document.getElementById("q-volume");
  const qScripts = document.getElementById("q-scripts");
  const qBrand = document.getElementById("q-brand");
  const qStore = document.getElementById("q-store");
  const qSendBtn = document.getElementById("q-send-btn");

  function updateQuoteLink() {
    if (!qSendBtn) return;
    const selectedFormats = Array.from(qFormats?.querySelectorAll(".sel-pill.selected") || []).map(
      (b) => b.dataset.val
    );
    const vol = qVolume?.querySelector(".sel-pill.selected")?.dataset.val || "Pack de creativos";
    const scr = qScripts?.querySelector(".sel-pill.selected")?.dataset.val || "";
    const brand = qBrand?.value.trim() || "";
    const store = qStore?.value.trim() || "";

    const fmtText = selectedFormats.length ? selectedFormats.join(", ") : "creativos para Meta Ads";
    let msg = `Hola WarriorAgency! Quiero cotizar *${vol}* en formato: ${fmtText}.`;
    if (scr) msg += ` (${scr}).`;
    if (brand) msg += ` Marca: ${brand}.`;
    if (store) msg += ` Tienda: ${store}`;

    qSendBtn.href = waUrl(msg);
  }

  // Multi-select para formatos
  qFormats?.querySelectorAll(".sel-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      pill.classList.toggle("selected");
      updateQuoteLink();
    });
  });

  // Single-select para volumen y guiones
  [qVolume, qScripts].forEach((group) => {
    group?.querySelectorAll(".sel-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        group.querySelectorAll(".sel-pill").forEach((p) => p.classList.remove("selected"));
        pill.classList.add("selected");
        updateQuoteLink();
      });
    });
  });

  qBrand?.addEventListener("input", updateQuoteLink);
  qStore?.addEventListener("input", updateQuoteLink);
  updateQuoteLink();
})();
