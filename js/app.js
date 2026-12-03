/**
 * ============================================================================
 * BÁC SĨ BÙI ÁNH — CLINICAL UX & ACCESSIBLE INTERACTION ENGINE
 * ============================================================================
 */

(function () {
  "use strict";

  const data = window.DOCTOR_PROFILE;
  if (!data) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------------------------------------
   * 1. HELPERS & DATA HYDRATION
   * -------------------------------------------------------------------------- */
  const getByPath = (obj, path) =>
    path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function hydrateBindings() {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const value = getByPath(data, el.dataset.bind);
      if (value !== undefined) el.textContent = value;
    });

    document.querySelectorAll("[data-bind-src]").forEach((el) => {
      const value = getByPath(data, el.dataset.bindSrc);
      if (value) el.setAttribute("src", value);
    });

    document.querySelectorAll("[data-bind-href]").forEach((el) => {
      const value = getByPath(data, el.dataset.bindHref);
      if (value) el.setAttribute("href", value);
    });

    document.title = `${data.fullName} — Phòng Khám Nội Tổng Hợp & Nội Tim Mạch`;
    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function getPrincipleIcon(type) {
    const icons = {
      precision:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="3"></circle><path d="M12 3v3m0 12v3M3 12h3m12 0h3"></path></svg>',
      personal:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
      care:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>'
    };
    return icons[type] || icons.precision;
  }

  function renderDynamicSections() {
    // 1) About paragraphs & specialty chips
    const bioEl = document.getElementById("about-paragraphs");
    if (bioEl && Array.isArray(data.about?.paragraphs)) {
      bioEl.innerHTML = data.about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    }
    const chipsEl = document.getElementById("about-chips");
    if (chipsEl && Array.isArray(data.about?.chips)) {
      chipsEl.innerHTML = data.about.chips.map((c) => `<span class="chip">${escapeHtml(c)}</span>`).join("");
    }

    // 2) Stats strip
    const statsEl = document.getElementById("stats-grid");
    if (statsEl && Array.isArray(data.stats)) {
      statsEl.innerHTML = data.stats
        .map(
          (st, idx) => `
          <div class="stat-card reveal-up" data-delay="${idx * 60}">
            <div class="stat-card__value" data-count-to="${st.value}" data-suffix="${escapeHtml(st.suffix || "")}" data-decimals="${st.decimals || 0}">${st.value}${escapeHtml(st.suffix || "")}</div>
            <div class="stat-card__label">${escapeHtml(st.label)}</div>
            <div class="stat-card__detail">${escapeHtml(st.detail)}</div>
          </div>`
        )
        .join("");
    }

    // 3) Principles
    const principlesEl = document.getElementById("principles-grid");
    if (principlesEl && Array.isArray(data.about?.principles)) {
      principlesEl.innerHTML = data.about.principles
        .map(
          (item, idx) => `
          <article class="principle-card reveal-up" data-delay="${idx * 60}">
            <div class="principle-card__icon">${getPrincipleIcon(item.icon)}</div>
            <div>
              <h4>${escapeHtml(item.title)}</h4>
              <p>${escapeHtml(item.desc)}</p>
            </div>
          </article>`
        )
        .join("");
    }

    // 4) Specialties tabs + dropdown options
    const specialtyListEl = document.getElementById("specialty-list");
    const inlineSelect = document.getElementById("inline-service-select");
    const modalSelect = document.getElementById("modal-service-select");

    if (Array.isArray(data.specialties)) {
      if (specialtyListEl) {
        specialtyListEl.innerHTML = data.specialties
          .map(
            (sp, idx) => `
            <button
              type="button"
              id="specialty-tab-${idx}"
              class="specialty-tab reveal-up ${idx === 0 ? "is-active" : ""}"
              data-specialty-idx="${idx}"
              data-delay="${idx * 50}"
              role="tab"
              aria-selected="${idx === 0}"
              aria-controls="specialty-detail"
              tabindex="${idx === 0 ? "0" : "-1"}"
            >
              <span class="specialty-tab__num">${escapeHtml(sp.number)}</span>
              <span class="specialty-tab__body">
                <h3>${escapeHtml(sp.title)}</h3>
                <p>${escapeHtml(sp.shortDesc)}</p>
              </span>
            </button>`
          )
          .join("");
      }

      const optionsHtml = data.specialties
        .map((sp) => `<option value="${escapeHtml(sp.title)}">${escapeHtml(sp.title)}</option>`)
        .join("");
      if (inlineSelect) inlineSelect.innerHTML = optionsHtml;
      if (modalSelect) modalSelect.innerHTML = optionsHtml;
    }

    // 5) Care Journey 4 Steps
    const careStepsEl = document.getElementById("care-steps-grid");
    if (careStepsEl && Array.isArray(data.careJourney)) {
      careStepsEl.innerHTML = data.careJourney
        .map(
          (step, idx) => `
          <li class="care-step reveal-up" data-delay="${idx * 60}">
            <span class="care-step__num">Bước ${escapeHtml(step.step)}</span>
            <h3>${escapeHtml(step.title)}</h3>
            <p>${escapeHtml(step.desc)}</p>
          </li>`
        )
        .join("");
    }

    // 6) Timeline
    const timelineEl = document.getElementById("timeline-items");
    if (timelineEl && Array.isArray(data.timeline)) {
      timelineEl.innerHTML = data.timeline
        .map(
          (item, idx) => `
          <article class="timeline-item reveal-up" data-delay="${idx * 60}">
            <span class="timeline-item__period">${escapeHtml(item.period)}</span>
            <h3>${escapeHtml(item.role)}</h3>
            <div class="timeline-item__org">${escapeHtml(item.organization)}</div>
            <p>${escapeHtml(item.description)}</p>
          </article>`
        )
        .join("");
    }

    // 7) Credentials
    const credEl = document.getElementById("credentials-grid");
    if (credEl && Array.isArray(data.credentials)) {
      credEl.innerHTML = data.credentials
        .map(
          (c, idx) => `
          <article class="credential-card reveal-up" data-delay="${idx * 60}">
            <span class="credential-card__year">${escapeHtml(c.year)}</span>
            <div>
              <h4>${escapeHtml(c.title)}</h4>
              <span>${escapeHtml(c.issuer)}</span>
            </div>
          </article>`
        )
        .join("");
    }

    // 8) Testimonials
    const slidesEl = document.getElementById("testimonial-slides");
    const dotsEl = document.getElementById("testimonial-dots");
    if (slidesEl && dotsEl && Array.isArray(data.testimonials)) {
      const starSvg =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2z"/></svg>';
      const checkSvg =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m9 12 2 2 4-4"></path><circle cx="12" cy="12" r="10"></circle></svg>';

      slidesEl.innerHTML = data.testimonials
        .map((t, idx) => {
          const initials = t.name
            .split(" ")
            .slice(-2)
            .map((w) => w[0])
            .join("")
            .toUpperCase();
          return `
            <article class="testimonial-slide ${idx === 0 ? "is-active" : ""}" data-slide-idx="${idx}" aria-hidden="${idx !== 0}">
              <div class="testimonial-meta-row">
                <div class="stars" aria-label="Đánh giá ${t.rating || 5} trên 5 sao">${starSvg.repeat(t.rating || 5)}</div>
                <span class="verified-patient">${checkSvg}<span>Người bệnh đã thăm khám</span></span>
              </div>
              <blockquote>“${escapeHtml(t.quote)}”</blockquote>
              <div class="testimonial-author">
                <div class="testimonial-avatar" aria-hidden="true">${escapeHtml(initials)}</div>
                <div>
                  <strong>${escapeHtml(t.name)}</strong>
                  <span>${escapeHtml(t.meta)}</span>
                </div>
              </div>
            </article>`;
        })
        .join("");

      dotsEl.innerHTML = data.testimonials
        .map(
          (_, idx) => `
            <button
              type="button"
              class="testimonial-dot ${idx === 0 ? "is-active" : ""}"
              data-dot-idx="${idx}"
              role="tab"
              aria-selected="${idx === 0}"
              aria-label="Xem cảm nhận ${idx + 1} trên ${data.testimonials.length}"
            ></button>`
        )
        .join("");
    }

    // 9) Schedule
    const scheduleEl = document.getElementById("schedule-list");
    if (scheduleEl && Array.isArray(data.schedule)) {
      scheduleEl.innerHTML = data.schedule
        .map(
          (row) => `
          <div class="schedule-row">
            <div>
              <strong>${escapeHtml(row.day)}</strong>
              <small>${escapeHtml(row.hours)}</small>
            </div>
            <span class="schedule-row__status">${escapeHtml(row.status)}</span>
          </div>`
        )
        .join("");
    }

    // 10) FAQs
    const faqEl = document.getElementById("faq-list");
    if (faqEl && Array.isArray(data.faqs)) {
      faqEl.innerHTML = data.faqs
        .map(
          (f, idx) => `
          <div class="faq-item ${idx === 0 ? "is-open" : ""}">
            <button
              type="button"
              id="faq-trigger-${idx}"
              class="faq-trigger"
              aria-expanded="${idx === 0}"
              aria-controls="faq-panel-${idx}"
            >
              <span>${escapeHtml(f.question)}</span>
              <span class="faq-trigger__icon" aria-hidden="true">+</span>
            </button>
            <div class="faq-panel" id="faq-panel-${idx}" role="region" aria-labelledby="faq-trigger-${idx}">
              <div class="faq-panel__inner">
                <p>${escapeHtml(f.answer)}</p>
              </div>
            </div>
          </div>`
        )
        .join("");
    }
  }

  /* --------------------------------------------------------------------------
   * 2. REAL-TIME CLINIC OPEN/CLOSED STATUS (VIETNAM TIME: ASIA/HO_CHI_MINH)
   * -------------------------------------------------------------------------- */
  function getVietnamNow() {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Ho_Chi_Minh",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(new Date());

      const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const weekdayStr = parts.find((p) => p.type === "weekday")?.value || "Mon";
      const hour = parseInt(parts.find((p) => p.type === "hour")?.value || "0", 10) % 24;
      const minute = parseInt(parts.find((p) => p.type === "minute")?.value || "0", 10);
      return { day: weekdayMap[weekdayStr] ?? new Date().getDay(), minutes: hour * 60 + minute };
    } catch {
      const now = new Date();
      return { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
    }
  }

  function updateClinicLiveStatus() {
    const { day, minutes } = getVietnamNow();
    const isSunday = day === 0;
    const openMin = isSunday ? 7 * 60 : 17 * 60;
    const closeMin = 21 * 60;
    const isOpen = minutes >= openMin && minutes < closeMin;

    let headerMsg;
    let heroMsg;
    let badgeMsg;

    if (isOpen) {
      headerMsg = "Đang mở cửa khám (đến 21:00 hôm nay) • Nhận đặt hẹn trực tiếp";
      heroMsg = isSunday
        ? "Đang mở cửa khám Chủ nhật (07:00 – 21:00)"
        : "Đang mở cửa khám ngoài giờ (17:00 – 21:00)";
      badgeMsg = "Đang mở cửa";
    } else if (minutes < openMin) {
      const openTime = isSunday ? "07:00" : "17:00";
      headerMsg = `Mở cửa lúc ${openTime} hôm nay • Đặt lịch online 24/7`;
      heroMsg = `Mở cửa lúc ${openTime} hôm nay • T2–T7 (17:00–21:00) • CN (07:00–21:00)`;
      badgeMsg = `Mở lúc ${openTime}`;
    } else {
      const nextIsSunday = day === 6;
      const nextOpen = nextIsSunday ? "07:00 Chủ nhật" : "17:00 ngày mai";
      headerMsg = `Ngoài giờ khám • Mở cửa lại lúc ${nextOpen} • Đặt lịch online 24/7`;
      heroMsg = `Ngoài giờ khám • Mở lại lúc ${nextOpen} • Nhận đặt hẹn trước`;
      badgeMsg = "Nhận lịch online";
    }

    const targets = [
      { id: "header-live-status", text: headerMsg },
      { id: "hero-live-status", text: heroMsg },
      { id: "schedule-live-badge", text: badgeMsg }
    ];

    targets.forEach(({ id, text }) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.toggle("is-closed", !isOpen);
      const textNode = el.querySelector(".status-text");
      if (textNode) textNode.textContent = text;
    });
  }

  function initClinicStatus() {
    updateClinicLiveStatus();
    setInterval(updateClinicLiveStatus, 60000);
  }

  /* --------------------------------------------------------------------------
   * 3. THEME SWITCHER (LIGHT / DARK)
   * -------------------------------------------------------------------------- */
  function initTheme() {
    const toggle = document.getElementById("theme-toggle");
    const saved = localStorage.getItem("doctor-profile-theme");
    if (saved === "dark" || saved === "light") {
      document.documentElement.setAttribute("data-theme", saved);
    }

    if (!toggle) return;
    toggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("doctor-profile-theme", next);
      showToast(next === "dark" ? "Đã chuyển sang giao diện Tối dịu mắt" : "Đã chuyển sang giao diện Sáng chuẩn y khoa");
    });
  }

  /* --------------------------------------------------------------------------
   * 4. FOCUS TRAP UTILITY (ACCESSIBLE MODAL & DRAWER)
   * -------------------------------------------------------------------------- */
  const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function trapFocus(container, event) {
    if (event.key !== "Tab") return;
    const focusables = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null && !el.closest("[hidden]")
    );
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* --------------------------------------------------------------------------
   * 5. HEADER, SCROLL PROGRESS, ACTIVE NAV & ACCESSIBLE MOBILE DRAWER
   * -------------------------------------------------------------------------- */
  function initNavigation() {
    const header = document.getElementById("site-header");
    const progressBar = document.getElementById("scroll-progress");
    const navLinks = Array.from(document.querySelectorAll(".nav__link"));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    function onScroll() {
      const y = window.scrollY;
      if (header) header.classList.toggle("is-scrolled", y > 16);

      if (progressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(Math.max(y / docHeight, 0), 1) : 0;
        progressBar.style.transform = `scaleX(${ratio})`;
      }

      let currentIdx = -1;
      const offset = y + 180;
      sections.forEach((sec, idx) => {
        if (offset >= sec.offsetTop) currentIdx = idx;
      });

      navLinks.forEach((link, idx) => {
        const active = idx === currentIdx;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    // Mobile drawer with focus management
    const menuToggle = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    let lastDrawerTrigger = null;

    const setDrawer = (open) => {
      if (!drawer || !menuToggle) return;
      if (open) {
        lastDrawerTrigger = document.activeElement;
      }
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      menuToggle.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("no-scroll", open);

      if (open) {
        const closeBtn = drawer.querySelector("[data-close-drawer]");
        if (closeBtn) closeBtn.focus();
      } else if (lastDrawerTrigger && typeof lastDrawerTrigger.focus === "function") {
        lastDrawerTrigger.focus();
        lastDrawerTrigger = null;
      }
    };

    if (menuToggle) {
      menuToggle.addEventListener("click", () => setDrawer(!drawer.classList.contains("is-open")));
    }

    document.querySelectorAll("[data-close-drawer], .mobile-drawer__link").forEach((el) => {
      el.addEventListener("click", () => setDrawer(false));
    });

    if (drawer) {
      drawer.addEventListener("keydown", (e) => {
        if (!drawer.classList.contains("is-open")) return;
        if (e.key === "Escape") {
          setDrawer(false);
        } else {
          trapFocus(drawer, e);
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 6. SUBTLE SCROLL REVEAL & TIMELINE PROGRESS
   * -------------------------------------------------------------------------- */
  function initScrollReveal() {
    const targets = document.querySelectorAll(".reveal-up");
    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Math.min(parseInt(el.dataset.delay || "0", 10), 180);
          setTimeout(() => {
            el.classList.add("is-visible");
          }, delay);
          obs.unobserve(el);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );

    targets.forEach((el) => revealObserver.observe(el));
  }

  function initTimelineProgress() {
    const timelineContainer = document.getElementById("timeline-container");
    const timelineBeam = document.getElementById("timeline-beam");
    const timelineItems = Array.from(document.querySelectorAll(".timeline-item"));
    if (!timelineContainer || !timelineBeam) return;

    if (prefersReducedMotion) {
      timelineBeam.style.height = "100%";
      timelineItems.forEach((item) => item.classList.add("is-reached"));
      return;
    }

    let ticking = false;
    function update() {
      ticking = false;
      const vh = window.innerHeight;
      const rect = timelineContainer.getBoundingClientRect();
      const triggerPoint = vh * 0.65;
      const progress = Math.min(Math.max((triggerPoint - rect.top) / rect.height, 0), 1);
      timelineBeam.style.height = `${progress * 100}%`;

      timelineItems.forEach((item) => {
        const itemTop = item.getBoundingClientRect().top;
        item.classList.toggle("is-reached", itemTop < triggerPoint);
      });
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  /* --------------------------------------------------------------------------
   * 7. ACCESSIBLE SPECIALTIES TABS (KEYBOARD + SYMPTOM TAGS)
   * -------------------------------------------------------------------------- */
  function initSpecialties() {
    if (!Array.isArray(data.specialties) || data.specialties.length === 0) return;

    const detailBox = document.getElementById("specialty-detail");
    const numEl = document.getElementById("detail-num");
    const tagEl = document.getElementById("detail-tag");
    const titleEl = document.getElementById("detail-title");
    const descEl = document.getElementById("detail-desc");
    const symptomsWrap = document.getElementById("detail-symptoms-wrap");
    const symptomsEl = document.getElementById("detail-symptoms");
    const durEl = document.getElementById("detail-duration");
    const recEl = document.getElementById("detail-recovery");
    const listEl = document.getElementById("detail-highlights");
    const bookBtn = document.getElementById("detail-book-btn");
    const tabs = Array.from(document.querySelectorAll(".specialty-tab"));

    let activeIndex = 0;

    function renderDetail(index, animate = true) {
      const sp = data.specialties[index];
      if (!sp) return;
      activeIndex = index;

      tabs.forEach((tab, idx) => {
        const active = idx === index;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.setAttribute("tabindex", active ? "0" : "-1");
      });

      if (detailBox) {
        detailBox.setAttribute("aria-labelledby", `specialty-tab-${index}`);
      }

      const applyContent = () => {
        if (numEl) numEl.textContent = sp.number;
        if (tagEl) tagEl.textContent = sp.tag;
        if (titleEl) titleEl.textContent = sp.title;
        if (descEl) descEl.textContent = sp.shortDesc;
        if (durEl) durEl.textContent = sp.duration;
        if (recEl) recEl.textContent = sp.recovery;
        if (symptomsEl && symptomsWrap) {
          if (Array.isArray(sp.symptoms) && sp.symptoms.length > 0) {
            symptomsWrap.hidden = false;
            symptomsEl.innerHTML = sp.symptoms
              .map((sym) => `<span class="symptom-chip">${escapeHtml(sym)}</span>`)
              .join("");
          } else {
            symptomsWrap.hidden = true;
          }
        }
        if (listEl) {
          listEl.innerHTML = sp.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
        }
      };

      if (animate && detailBox && !prefersReducedMotion) {
        detailBox.classList.add("is-switching");
        setTimeout(() => {
          applyContent();
          detailBox.classList.remove("is-switching");
        }, 120);
      } else {
        applyContent();
      }
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        if (idx !== activeIndex) renderDetail(idx, true);
      });

      tab.addEventListener("keydown", (e) => {
        let nextIdx = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          nextIdx = (idx + 1) % tabs.length;
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          nextIdx = (idx - 1 + tabs.length) % tabs.length;
        } else if (e.key === "Home") {
          nextIdx = 0;
        } else if (e.key === "End") {
          nextIdx = tabs.length - 1;
        }
        if (nextIdx !== null) {
          e.preventDefault();
          renderDetail(nextIdx, true);
          tabs[nextIdx].focus();
        }
      });
    });

    if (bookBtn) {
      bookBtn.addEventListener("click", () => {
        const chosen = data.specialties[activeIndex]?.title;
        openBookingModal(chosen);
      });
    }

    renderDetail(0, false);
  }

  /* --------------------------------------------------------------------------
   * 8. WCAG 2.2 AA TESTIMONIALS CAROUSEL (PAUSE, FOCUS, KEYBOARD, POSITION)
   * -------------------------------------------------------------------------- */
  function initTestimonials() {
    const slides = Array.from(document.querySelectorAll(".testimonial-slide"));
    const dots = Array.from(document.querySelectorAll(".testimonial-dot"));
    const prevBtn = document.getElementById("prev-testimonial");
    const nextBtn = document.getElementById("next-testimonial");
    const toggleBtn = document.getElementById("toggle-testimonial-autoplay");
    const counterEl = document.getElementById("testimonial-counter");
    const stage = document.getElementById("testimonial-stage");
    const bar = document.getElementById("testimonial-progress-bar");

    if (slides.length === 0) return;

    const AUTOPLAY_MS = 7000;
    let current = 0;
    let elapsed = 0;
    let userPaused = prefersReducedMotion;
    let hoverPaused = false;
    let focusPaused = false;
    let lastTick = performance.now();

    function updatePauseButton() {
      if (!toggleBtn) return;
      toggleBtn.setAttribute("aria-pressed", String(userPaused));
      toggleBtn.setAttribute(
        "aria-label",
        userPaused ? "Tiếp tục tự động chuyển đánh giá" : "Tạm dừng tự động chuyển đánh giá"
      );
    }

    function goTo(nextIdx) {
      const total = slides.length;
      const target = (nextIdx + total) % total;

      slides.forEach((slide, idx) => {
        const active = idx === target;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });

      dots.forEach((dot, idx) => {
        const active = idx === target;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });

      current = target;
      elapsed = 0;
      if (bar) bar.style.width = "0%";
      if (counterEl) counterEl.textContent = `${current + 1} / ${total}`;
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goTo(current + 1));
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        userPaused = !userPaused;
        updatePauseButton();
      });
      updatePauseButton();
    }

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = parseInt(dot.dataset.dotIdx || "0", 10);
        goTo(idx);
      });
    });

    if (stage) {
      stage.addEventListener("mouseenter", () => (hoverPaused = true));
      stage.addEventListener("mouseleave", () => (hoverPaused = false));
      stage.addEventListener("focusin", () => (focusPaused = true));
      stage.addEventListener("focusout", (e) => {
        if (!stage.contains(e.relatedTarget)) focusPaused = false;
      });

      stage.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goTo(current - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goTo(current + 1);
        }
      });

      // Touch swipe support (supplemental to explicit buttons)
      let touchStartX = 0;
      stage.addEventListener(
        "touchstart",
        (e) => {
          touchStartX = e.touches[0].clientX;
        },
        { passive: true }
      );
      stage.addEventListener(
        "touchend",
        (e) => {
          const delta = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(delta) > 45) {
            goTo(delta < 0 ? current + 1 : current - 1);
          }
        },
        { passive: true }
      );
    }

    goTo(0);

    function tick(now) {
      const dt = now - lastTick;
      lastTick = now;

      if (!userPaused && !hoverPaused && !focusPaused && !document.hidden && !prefersReducedMotion) {
        elapsed += dt;
        if (bar) {
          bar.style.width = `${Math.min((elapsed / AUTOPLAY_MS) * 100, 100)}%`;
        }
        if (elapsed >= AUTOPLAY_MS) {
          goTo(current + 1);
        }
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* --------------------------------------------------------------------------
   * 9. FAQ ACCORDION
   * -------------------------------------------------------------------------- */
  function initFaq() {
    const items = Array.from(document.querySelectorAll(".faq-item"));
    items.forEach((item) => {
      const btn = item.querySelector(".faq-trigger");
      if (!btn) return;
      btn.addEventListener("click", () => {
        const willOpen = !item.classList.contains("is-open");
        items.forEach((other) => {
          other.classList.remove("is-open");
          const otherBtn = other.querySelector(".faq-trigger");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        });
        if (willOpen) {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 10. BOOKING MODAL, ACCESSIBLE VALIDATION & DYNAMIC TIME SLOTS
   * -------------------------------------------------------------------------- */
  const modal = document.getElementById("booking-modal");
  const modalDialog = modal?.querySelector(".modal__dialog");
  const modalFormView = document.getElementById("modal-form-view");
  const modalSuccessView = document.getElementById("modal-success-view");
  const successSummary = document.getElementById("success-summary");
  let lastModalTrigger = null;

  function openBookingModal(preselectedService) {
    if (!modal) return;
    lastModalTrigger = document.activeElement;

    if (modalFormView) modalFormView.hidden = false;
    if (modalSuccessView) modalSuccessView.hidden = true;

    const modalSelect = document.getElementById("modal-service-select");
    if (preselectedService && modalSelect) {
      modalSelect.value = preselectedService;
    }

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");

    const firstInput = modal.querySelector("#modal-name");
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 40);
    } else if (modalDialog) {
      modalDialog.focus();
    }
  }

  function closeBookingModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");

    if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
      lastModalTrigger.focus();
      lastModalTrigger = null;
    }
  }

  function showBookingSuccess({ name, service, date, slot }) {
    if (modal && !modal.classList.contains("is-open")) {
      openBookingModal();
    }
    if (modalFormView) modalFormView.hidden = true;
    if (modalSuccessView) modalSuccessView.hidden = false;

    if (successSummary) {
      const dateStr = date ? ` ngày ${date.split("-").reverse().join("/")}` : "";
      successSummary.textContent = `Cảm ơn ${name}. Lịch dự kiến cho "${service}"${dateStr} (${slot}) đã được ghi nhận. Phòng khám ${data.fullName} (ĐT: ${data.contact?.hotlineDisplay || "0908 002 651"}) sẽ liên hệ xác nhận cùng bạn.`;
    }

    const doneBtn = modalSuccessView?.querySelector("[data-close-modal]");
    if (doneBtn) doneBtn.focus();
  }

  function validateField(input) {
    if (!input) return "";
    const val = input.value.trim();
    if (input.name === "name") {
      if (!val) return "Vui lòng nhập họ và tên người bệnh.";
      if (val.length < 2) return "Họ và tên cần ít nhất 2 ký tự.";
    }
    if (input.name === "phone") {
      const digits = val.replace(/\D/g, "");
      if (!val) return "Vui lòng nhập số điện thoại hoặc Zalo để phòng khám xác nhận.";
      if (digits.length < 9 || digits.length > 11) {
        return "Số điện thoại chưa hợp lệ (vui lòng nhập 9–11 chữ số).";
      }
    }
    return "";
  }

  function setFieldError(input, message) {
    if (!input) return;
    const errId = input.getAttribute("aria-describedby");
    const errEl = errId ? document.getElementById(errId) : null;
    if (message) {
      input.setAttribute("aria-invalid", "true");
      if (errEl) errEl.textContent = message;
    } else {
      input.removeAttribute("aria-invalid");
      if (errEl) errEl.textContent = "";
    }
  }

  function renderErrorSummary(summaryEl, errors) {
    if (!summaryEl) return;
    const listEl = summaryEl.querySelector(".error-summary__list");
    if (!listEl) return;

    if (errors.length === 0) {
      summaryEl.hidden = true;
      listEl.innerHTML = "";
      return;
    }

    listEl.innerHTML = errors
      .map(
        ({ id, message }) =>
          `<li><a href="#${escapeHtml(id)}">${escapeHtml(message)}</a></li>`
      )
      .join("");
    summaryEl.hidden = false;
    summaryEl.focus();
  }

  function initBooking() {
    const WEEKDAY_SLOTS = ["17:00 – 18:00", "18:00 – 19:00", "19:00 – 20:00", "20:00 – 21:00"];
    const SUNDAY_SLOTS = ["07:00 – 10:30", "10:30 – 14:00", "14:00 – 17:30", "17:30 – 21:00"];

    const formatLocalIso = (d) => {
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, "0");
      const da = String(d.getDate()).padStart(2, "0");
      return `${yr}-${mo}-${da}`;
    };

    const isSundayIso = (isoStr) => {
      if (!isoStr) return false;
      const parts = isoStr.split("-").map(Number);
      if (parts.length !== 3) return false;
      return new Date(parts[0], parts[1] - 1, parts[2]).getDay() === 0;
    };

    const syncFormSlots = (form) => {
      if (!form) return;
      const dateInput = form.querySelector('input[type="date"]');
      const group = form.querySelector("[data-slot-group]");
      const hiddenInput = form.querySelector('input[name="slot"]');
      const hintEl = form.querySelector("[data-slot-hint]");
      if (!group) return;

      const sunday = isSundayIso(dateInput?.value);
      const slots = sunday ? SUNDAY_SLOTS : WEEKDAY_SLOTS;
      if (hintEl) {
        hintEl.textContent = sunday
          ? "(Chủ nhật: Làm việc cả ngày 07:00 – 21:00)"
          : "(Thứ 2 – Thứ 7: Khám ngoài giờ 17:00 – 21:00)";
      }

      group.innerHTML = slots
        .map(
          (sl, idx) =>
            `<button type="button" class="slot-chip ${idx === 0 ? "is-selected" : ""}" data-slot="${sl}" aria-pressed="${idx === 0}">${sl}</button>`
        )
        .join("");

      if (hiddenInput) hiddenInput.value = slots[0];
    };

    // Set default date = tomorrow (local time)
    const today = new Date();
    const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const minIso = formatLocalIso(today);
    const defaultIso = formatLocalIso(tomorrow);

    ["inline-date-input", "modal-date-input"].forEach((id) => {
      const input = document.getElementById(id);
      if (input) {
        input.min = minIso;
        input.value = defaultIso;
        input.addEventListener("change", () => syncFormSlots(input.closest("form")));
      }
    });

    // Open & Close modal triggers + focus trap
    document.querySelectorAll("[data-open-booking]").forEach((btn) => {
      btn.addEventListener("click", () => openBookingModal());
    });
    document.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeBookingModal);
    });
    if (modal) {
      modal.addEventListener("keydown", (e) => {
        if (!modal.classList.contains("is-open")) return;
        if (e.key === "Escape") {
          closeBookingModal();
        } else {
          trapFocus(modal, e);
        }
      });
    }

    // Slot chips interaction (delegated, updates aria-pressed)
    document.querySelectorAll("[data-slot-group]").forEach((group) => {
      group.addEventListener("click", (e) => {
        const chip = e.target.closest(".slot-chip");
        if (!chip) return;
        const hiddenInput = group.parentElement.querySelector('input[name="slot"]');
        group.querySelectorAll(".slot-chip").forEach((c) => {
          c.classList.remove("is-selected");
          c.setAttribute("aria-pressed", "false");
        });
        chip.classList.add("is-selected");
        chip.setAttribute("aria-pressed", "true");
        if (hiddenInput) hiddenInput.value = chip.dataset.slot || chip.textContent.trim();
      });
    });

    // Wire up both forms with accessible blur validation + focusable error summary
    [
      { formId: "inline-booking-form", summaryId: "inline-error-summary" },
      { formId: "modal-booking-form", summaryId: "modal-error-summary" }
    ].forEach(({ formId, summaryId }) => {
      const form = document.getElementById(formId);
      const summaryEl = document.getElementById(summaryId);
      if (!form) return;

      syncFormSlots(form);

      const validatedInputs = Array.from(form.querySelectorAll('input[name="name"], input[name="phone"]'));
      validatedInputs.forEach((input) => {
        input.addEventListener("blur", () => {
          if (input.value.trim() !== "" || input.getAttribute("aria-invalid") === "true") {
            setFieldError(input, validateField(input));
          }
        });
        input.addEventListener("input", () => {
          if (input.getAttribute("aria-invalid") === "true") {
            setFieldError(input, validateField(input));
          }
        });
      });

      if (summaryEl) {
        summaryEl.addEventListener("click", (e) => {
          const link = e.target.closest("a[href^='#']");
          if (!link) return;
          const targetId = link.getAttribute("href").slice(1);
          const field = document.getElementById(targetId);
          if (field) {
            e.preventDefault();
            field.focus();
          }
        });
      }

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const errors = [];

        validatedInputs.forEach((input) => {
          const message = validateField(input);
          setFieldError(input, message);
          if (message) {
            errors.push({ id: input.id, message });
          }
        });

        if (errors.length > 0) {
          // Preserve all user input — never reset form on validation error
          renderErrorSummary(summaryEl, errors);
          return;
        }

        renderErrorSummary(summaryEl, []);

        const fd = new FormData(form);
        const name = (fd.get("name") || "").toString().trim();
        const service = (fd.get("service") || "").toString().trim();
        const date = (fd.get("date") || "").toString().trim();
        const slot = (fd.get("slot") || "").toString().trim();

        showBookingSuccess({ name, service, date, slot });
        form.reset();
        const dateField = form.querySelector('input[type="date"]');
        if (dateField) dateField.value = defaultIso;
        syncFormSlots(form);
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 11. TOAST NOTIFICATION
   * -------------------------------------------------------------------------- */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  /* --------------------------------------------------------------------------
   * BOOTSTRAP
   * -------------------------------------------------------------------------- */
  hydrateBindings();
  renderDynamicSections();
  initClinicStatus();
  initTheme();
  initNavigation();
  initScrollReveal();
  initTimelineProgress();
  initSpecialties();
  initTestimonials();
  initFaq();
  initBooking();
})();
