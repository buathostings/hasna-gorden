/* ===================================================
   TAHAP 3 — APP.JS
   Sticky navbar, scroll animasi, FAQ accordion,
   before/after slider, gallery + lightbox.
=================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initFoldIntro();
  initStickyNav();
  initMobileNav();
  initScrollReveal();
  initFaqAccordion();
  initBeforeAfterSlider();
  initGalleryLightbox();
  initSmoothAnchors();
});

/* ---------- Intro fold overlay ---------- */
function initFoldIntro() {
  const overlay = document.getElementById("foldOverlay");
  if (!overlay) return;
  setTimeout(() => overlay.remove(), 1500);
}

/* ---------- Sticky navbar ---------- */
function initStickyNav() {
  const nav = document.getElementById("nav");
  if (!nav) return;
  const toggleState = () => {
    nav.classList.toggle("nav--scrolled", window.scrollY > 12);
  };
  toggleState();
  window.addEventListener("scroll", toggleState, { passive: true });
}

/* ---------- Mobile nav toggle ---------- */
function initMobileNav() {
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.querySelector(".nav-links");
  if (!navToggle || !navLinks) return;

  const closeMenu = () => {
    navLinks.classList.remove("nav-links--open");
    navToggle.classList.remove("is-open");
    document.body.classList.remove("nav-open-lock");
    navToggle.setAttribute("aria-expanded", "false");
  };
  const openMenu = () => {
    navLinks.classList.add("nav-links--open");
    navToggle.classList.add("is-open");
    document.body.classList.add("nav-open-lock");
    navToggle.setAttribute("aria-expanded", "true");
  };

  navToggle.addEventListener("click", () => {
    if (navLinks.classList.contains("nav-links--open")) closeMenu();
    else openMenu();
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  const ctaLink = document.querySelector(".nav-cta");
  if (ctaLink) ctaLink.addEventListener("click", closeMenu);

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
  });
}

/* ---------- Scroll reveal ---------- */
function initScrollReveal() {
  const revealEls = document.querySelectorAll(".reveal");
  if (!revealEls.length) return;

  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          setTimeout(
            () => entry.target.classList.add("is-visible"),
            (idx % 4) * 60,
          );
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
  );

  revealEls.forEach((el) => io.observe(el));
}

/* ---------- FAQ accordion ---------- */
function initFaqAccordion() {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;

  items.forEach((item) => {
    const question = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    const inner = answer.querySelector("p");

    question.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      // close others (single-open accordion)
      items.forEach((other) => {
        if (other !== item && other.classList.contains("is-open")) {
          other.classList.remove("is-open");
          other.querySelector(".faq-answer").style.height = "0px";
          other
            .querySelector(".faq-question")
            .setAttribute("aria-expanded", "false");
        }
      });

      if (isOpen) {
        item.classList.remove("is-open");
        answer.style.height = "0px";
        question.setAttribute("aria-expanded", "false");
      } else {
        item.classList.add("is-open");
        answer.style.height = inner.offsetHeight + "px";
        question.setAttribute("aria-expanded", "true");
      }
    });
  });
}

/* ---------- Before & After slider ---------- */
function initBeforeAfterSlider() {
  const frame = document.querySelector(".ba-frame");
  if (!frame) return;

  const after = frame.querySelector(".ba-after");
  const handle = frame.querySelector(".ba-handle");
  const range = frame.querySelector(".ba-range");

  function update(percent) {
    const p = Math.min(100, Math.max(0, percent));
    after.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    handle.style.left = p + "%";
  }

  range.addEventListener("input", (e) => update(Number(e.target.value)));

  // pointer drag directly on frame for a more tactile feel
  let dragging = false;
  const setFromClientX = (clientX) => {
    const rect = frame.getBoundingClientRect();
    const percent = ((clientX - rect.left) / rect.width) * 100;
    update(percent);
    range.value = String(percent);
  };

  frame.addEventListener("pointerdown", (e) => {
    dragging = true;
    setFromClientX(e.clientX);
  });
  window.addEventListener("pointermove", (e) => {
    if (dragging) setFromClientX(e.clientX);
  });
  window.addEventListener("pointerup", () => {
    dragging = false;
  });

  update(50);
}

/* ---------- Gallery lightbox ---------- */
function initGalleryLightbox() {
  const items = document.querySelectorAll('.g-item:not([aria-hidden="true"])');
  const lightbox = document.getElementById("lightbox");
  if (!items.length || !lightbox) return;

  const closeBtn = lightbox.querySelector(".lightbox-close");
  const lightboxImg = lightbox.querySelector(".lightbox-img");

  const open = (item) => {
    const sourceImg = item.querySelector("img");
    lightboxImg.innerHTML = "";
    if (sourceImg) {
      const clone = document.createElement("img");
      clone.src = sourceImg.currentSrc || sourceImg.src;
      clone.alt = sourceImg.alt || "";
      lightboxImg.appendChild(clone);
    }
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
  };
  const close = () => {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
  };

  items.forEach((item) => {
    item.addEventListener("click", () => open(item));
    item.setAttribute("tabindex", "0");
    item.setAttribute("role", "button");
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(item);
      }
    });
  });

  closeBtn.addEventListener("click", close);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

/* ---------- Smooth-scroll anchors with fixed-nav offset ---------- */
function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          const y = target.getBoundingClientRect().top + window.scrollY - 84;
          window.scrollTo({ top: y, behavior: "smooth" });
        }
      }
    });
  });
}
