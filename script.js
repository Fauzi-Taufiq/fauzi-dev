const menuToggle = document.querySelector(".menu-toggle");
const navigationLinks = document.querySelector(".navigation-links");
const navLinks = document.querySelectorAll(".nav-link");
const currentYear = document.querySelector("#current-year");
const copyEmailButton = document.querySelector(".copy-email");
const copyStatus = document.querySelector(".copy-status");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion) {
  document.documentElement.classList.add("js-motion");

  const revealTargets = [
    ...document.querySelectorAll(
      ".section-heading, .about-copy, .education-item, .experience-item, " +
      ".project-card, .certifications, .skill-group, .contact-inner"
    ),
  ];

  revealTargets.forEach((element, index) => {
    element.classList.add("reveal");

    const staggerParent = element.closest(
      ".education-list, .experience-list, .projects-grid, .skills-grid"
    );
    if (staggerParent) {
      const siblings = [...staggerParent.querySelectorAll(
        ".education-item, .experience-item, .project-card, .skill-group"
      )];
      const staggerIndex = siblings.indexOf(element);
      if (staggerIndex >= 0) {
        element.style.setProperty("--reveal-delay", `${Math.min(staggerIndex, 4) * 80}ms`);
      }
    } else if (index === 0) {
      element.style.setProperty("--reveal-delay", "40ms");
    }
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px",
    }
  );

  revealTargets.forEach((element) => revealObserver.observe(element));

  const portraitImage = document.querySelector(".portrait-frame img");
  if (portraitImage) {
    let parallaxFrame = 0;
    const updatePortraitParallax = () => {
      parallaxFrame = 0;
      const bounds = portraitImage.getBoundingClientRect();
      if (bounds.bottom < -100 || bounds.top > window.innerHeight + 100) {
        return;
      }

      const distanceFromCenter = bounds.top + bounds.height / 2 - window.innerHeight / 2;
      const offset = Math.max(-12, Math.min(12, distanceFromCenter * -0.035));
      portraitImage.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
    };

    const requestParallaxUpdate = () => {
      if (!parallaxFrame) {
        parallaxFrame = window.requestAnimationFrame(updatePortraitParallax);
      }
    };

    window.addEventListener("scroll", requestParallaxUpdate, { passive: true });
    window.addEventListener("resize", requestParallaxUpdate);
    updatePortraitParallax();
  }
}

document.querySelectorAll(".project-visual img, .portrait-frame img").forEach((image) => {
  const visual = image.closest(".project-visual, .portrait-frame");
  if (!visual) {
    return;
  }

  const finishLoading = () => visual.classList.remove("is-loading");
  if (image.complete) {
    finishLoading();
  } else {
    visual.classList.add("is-loading");
    image.addEventListener("load", finishLoading, { once: true });
    image.addEventListener("error", finishLoading, { once: true });
  }
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const animatedElement = event.target.closest(".button, .copy-email, .project-card");
  if (animatedElement) {
    animatedElement.classList.remove("is-clicked");
    void animatedElement.offsetWidth;
    animatedElement.classList.add("is-clicked");
    animatedElement.addEventListener(
      "animationend",
      () => animatedElement.classList.remove("is-clicked"),
      { once: true }
    );
  }
});

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

if (copyEmailButton && copyStatus) {
  copyEmailButton.addEventListener("click", async () => {
    const email = copyEmailButton.dataset.copyEmail;
    if (!email) {
      copyStatus.textContent = "Alamat email tidak tersedia.";
      return;
    }

    try {
      await navigator.clipboard.writeText(email);
      copyStatus.textContent = "Alamat email berhasil disalin.";
    } catch (error) {
      copyStatus.textContent = "Tidak dapat menyalin otomatis. Gunakan tautan email di samping.";
      console.error("Gagal menyalin alamat email ke clipboard.", error);
    }
  });
}

if (menuToggle && navigationLinks) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Buka navigasi");
    navigationLinks.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Buka navigasi" : "Tutup navigasi");
    navigationLinks.classList.toggle("is-open", !isExpanded);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  const startViewTransition = document.startViewTransition;
  if (!prefersReducedMotion && typeof startViewTransition === "function") {
    navLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        const target = document.querySelector(link.hash);
        if (!target || window.location.hash === link.hash) {
          return;
        }

        event.preventDefault();
        startViewTransition.call(document, () => {
          window.history.pushState(null, "", link.hash);
          target.scrollIntoView({ behavior: "instant", block: "start" });
          updateActiveNavLink();
        });
      });
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      menuToggle.focus();
    }
  });
}

const sections = [...document.querySelectorAll("main section[id]")];

const updateActiveNavLink = () => {
  const activeSection = sections
    .slice()
    .reverse()
    .find((section) => section.getBoundingClientRect().top <= window.innerHeight * 0.35);

  navLinks.forEach((link) => {
    const isCurrentSection = activeSection
      && link.getAttribute("href") === `#${activeSection.id}`;

    if (isCurrentSection) {
      link.setAttribute("aria-current", "location");
      link.classList.add("is-active");
    } else {
      link.removeAttribute("aria-current");
      link.classList.remove("is-active");
    }
  });
};

window.addEventListener("scroll", updateActiveNavLink, { passive: true });
window.addEventListener("resize", updateActiveNavLink);
window.addEventListener("hashchange", updateActiveNavLink);
window.addEventListener("popstate", () => {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  updateActiveNavLink();
});
updateActiveNavLink();
