(() => {
  "use strict";

  const root = document.documentElement;
  const header = document.getElementById("header");
  const backToTop = document.getElementById("back-to-top");
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const navList = document.getElementById("nav-list");
  const navLinks = [...document.querySelectorAll(".nav__link")];
  const toastEl = document.getElementById("toast");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Dynamic Year & Experience Counter
     ------------------------------------------------------------------------ */
  const currentYear = new Date().getFullYear();
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(currentYear);
  }

  const yoeEl = document.getElementById("yoe");
  if (yoeEl) {
    const startYear = new Date("2023-01-01").getFullYear();
    const years = Math.max(1, currentYear - startYear);
    yoeEl.setAttribute("data-target", String(years));
  }

  /* ------------------------------------------------------------------------
     Theme Toggle (Dark / Light)
     ------------------------------------------------------------------------ */
  const updateThemeButton = (theme) => {
    if (!themeToggle) return;
    const nextTheme = theme === "dark" ? "light" : "dark";
    themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#08111a" : "#f5f7fb");
    }
  };

  updateThemeButton(root.getAttribute("data-theme") || "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      updateThemeButton(next);
      try {
        localStorage.setItem("theme", next);
      } catch (_) {
        // Ignore storage errors (private mode, etc.)
      }
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const closeMenu = () => {
    if (!navList || !menuToggle) return;
    navList.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  if (menuToggle && navList) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navList.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (
        navList.classList.contains("is-open") &&
        !navList.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* ------------------------------------------------------------------------
     Sticky Header & Back-to-Top Visibility
     ------------------------------------------------------------------------ */
  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 48);
    if (backToTop) backToTop.classList.toggle("is-visible", y > 360);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     Active Navigation Link Tracking
     ------------------------------------------------------------------------ */
  const sections = [...document.querySelectorAll("section[id]")];
  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-38% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     Typewriter Effect (Pure Vanilla JS)
     ------------------------------------------------------------------------ */
  const typedEl = document.getElementById("typed-text");
  if (typedEl) {
    const items = (typedEl.dataset.items || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (items.length > 1 && !prefersReducedMotion) {
      let wordIndex = 0;
      let charIndex = items[0].length;
      let isDeleting = true;

      const tick = () => {
        const currentWord = items[wordIndex];
        typedEl.textContent = currentWord.slice(0, charIndex) || "\u200B";

        if (!isDeleting && charIndex === currentWord.length) {
          isDeleting = true;
          setTimeout(tick, 1800);
          return;
        }

        if (isDeleting && charIndex === 0) {
          isDeleting = false;
          wordIndex = (wordIndex + 1) % items.length;
          setTimeout(tick, 320);
          return;
        }

        charIndex += isDeleting ? -1 : 1;
        setTimeout(tick, isDeleting ? 48 : 88);
      };

      setTimeout(tick, 1600);
    }
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealItems = [...document.querySelectorAll(".reveal")];
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     Animated Stat Counters
     ------------------------------------------------------------------------ */
  const counters = [...document.querySelectorAll(".counter")];
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target || "0", 10);
    if (prefersReducedMotion || target <= 0) {
      el.textContent = String(target);
      return;
    }

    const duration = 1200;
    const startTime = performance.now();

    const frame = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = String(target);
      }
    };

    requestAnimationFrame(frame);
  };

  if ("IntersectionObserver" in window && counters.length > 0) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }

  /* ------------------------------------------------------------------------
     Skills Category Filter
     ------------------------------------------------------------------------ */
  const filterBtns = [...document.querySelectorAll(".filter-btn")];
  const skillsGrid = document.querySelector(".skills-grid");
  const skillCards = [...document.querySelectorAll(".skill-card")];

  if (filterBtns.length > 0 && skillCards.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter || "all";

        filterBtns.forEach((other) => {
          const active = other === btn;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", String(active));
        });

        if (skillsGrid) {
          skillsGrid.classList.toggle("is-filtered", filter !== "all");
        }

        skillCards.forEach((card) => {
          const match = filter === "all" || card.dataset.category === filter;
          card.classList.toggle("is-hidden", !match);
          if (match) {
            card.classList.add("is-visible");
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Copy Email + Toast Feedback
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  };

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      try {
        await copyText(value);
        showToast(`Copied: ${value}`);
      } catch (_) {
        showToast("Unable to copy — please copy manually.");
      }
    });
  });
})();
