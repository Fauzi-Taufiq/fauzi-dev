import { useEffect, useLayoutEffect } from "react";
import { animate, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { portfolioMarkup } from "./portfolio-data";

const revealSelector = [
  ".section-heading",
  ".about-copy",
  ".education-item",
  ".experience-item",
  ".project-card",
  ".certifications",
  ".skill-group",
  ".contact-inner",
].join(", ");

export default function App() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 28, restDelta: 0.001 });

  useLayoutEffect(() => {
    const heroActions = document.querySelector<HTMLElement>(".hero-copy .hero-actions");
    const profileSummary = document.querySelector<HTMLElement>(".about-copy > p");
    const portrait = document.querySelector<HTMLImageElement>(".portrait-frame img");
    const visual = document.querySelector<HTMLElement>(".hero-visual");

    document.querySelector(".hero-copy > .eyebrow")?.remove();
    document.querySelector(".hero-contact-list")?.remove();
    if (heroActions && profileSummary) {
      profileSummary.classList.add("hero-summary");
      heroActions.insertAdjacentElement("afterend", profileSummary);
    }
    portrait?.setAttribute("src", "/assets/fix-foto.png");

    if (visual && !visual.querySelector(".hero-glow")) {
      const glow = document.createElement("span");
      glow.className = "hero-glow";
      glow.setAttribute("aria-hidden", "true");
      visual.prepend(glow);

      const badges = [
        ["</>", "Full-Stack", "hero-badge-fullstack"],
        ["IT", "IT Support", "hero-badge-support"],
        ["▥", "Data Analyst", "hero-badge-data"],
      ];
      badges.forEach(([icon, label, className]) => {
        const badge = document.createElement("span");
        badge.className = `hero-badge ${className}`;
        badge.setAttribute("aria-hidden", "true");
        const badgeIcon = document.createElement("span");
        badgeIcon.className = "hero-badge-icon";
        badgeIcon.textContent = icon;
        badge.append(badgeIcon, document.createTextNode(label));
        visual.append(badge);
      });

      const pauseButton = document.createElement("button");
      pauseButton.className = "hero-motion-control";
      pauseButton.type = "button";
      pauseButton.textContent = "Jeda";
      pauseButton.setAttribute("aria-label", "Jeda animasi dekoratif");
      pauseButton.setAttribute("aria-pressed", "false");
      visual.querySelector(".portrait-caption")?.append(pauseButton);
    }

    const experienceList = document.querySelector<HTMLElement>(".experience-list");
    if (experienceList && !experienceList.querySelector("[data-experience='rsud-saras-adyatma']")) {
      const item = document.createElement("article");
      item.className = "experience-item";
      item.dataset.experience = "rsud-saras-adyatma";

      const meta = document.createElement("div");
      meta.className = "experience-meta";
      const period = document.createElement("p");
      period.className = "education-period";
      period.textContent = "Des 2026 - Now";
      const role = document.createElement("span");
      role.className = "experience-type";
      role.textContent = "Pranata Komputer";
      meta.append(period, role);

      const description = document.createElement("div");
      description.className = "experience-description";
      const organization = document.createElement("h3");
      organization.textContent = "RSUD Saras Adyatma";
      description.append(organization);
      item.append(meta, description);
      experienceList.prepend(item);
    }
  }, []);

  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".navigation-links");
    const menuButton = document.querySelector<HTMLButtonElement>(".menu-toggle");
    const navLinks = [...document.querySelectorAll<HTMLAnchorElement>(".nav-link")];
    const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    const heroVisual = document.querySelector<HTMLElement>(".hero-visual");
    const heroMotionControl = document.querySelector<HTMLButtonElement>(".hero-motion-control");
    const copyButton = document.querySelector<HTMLButtonElement>(".copy-email");
    const copyStatus = document.querySelector<HTMLElement>(".copy-status");
    const year = document.querySelector<HTMLElement>("#current-year");
    const cleanups: Array<() => void> = [];

    if (year) year.textContent = String(new Date().getFullYear());

    const closeMenu = () => {
      menuButton?.setAttribute("aria-expanded", "false");
      menuButton?.setAttribute("aria-label", "Buka navigasi");
      nav?.classList.remove("is-open");
    };

    const toggleMenu = () => {
      if (!menuButton || !nav) return;
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Tutup navigasi" : "Buka navigasi");
      nav.classList.toggle("is-open", open);
    };

    menuButton?.addEventListener("click", toggleMenu);
    cleanups.push(() => menuButton?.removeEventListener("click", toggleMenu));

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
      cleanups.push(() => link.removeEventListener("click", closeMenu));
    });

    const onViewTransition = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest<HTMLAnchorElement>(".nav-link");
      const startTransition = (document as Document & { startViewTransition?: (callback: () => void) => unknown }).startViewTransition;
      const target = link ? document.querySelector<HTMLElement>(link.hash) : null;
      if (!link || !target || !startTransition || reduceMotion || window.location.hash === link.hash) return;
      event.preventDefault();
      startTransition.call(document, () => {
        window.history.pushState(null, "", link.hash);
        target.scrollIntoView({ behavior: "instant", block: "start" });
        setActiveLink();
      });
    };
    document.addEventListener("click", onViewTransition);
    cleanups.push(() => document.removeEventListener("click", onViewTransition));

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && nav?.classList.contains("is-open")) {
        closeMenu();
        menuButton?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    cleanups.push(() => document.removeEventListener("keydown", onKeyDown));

    const setActiveLink = () => {
      const active = [...sections].reverse().find((section) => section.getBoundingClientRect().top <= window.innerHeight * 0.35);
      navLinks.forEach((link) => {
        const isActive = Boolean(active && link.hash === `#${active.id}`);
        if (isActive) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
        link.classList.toggle("is-active", isActive);
      });
    };
    window.addEventListener("scroll", setActiveLink, { passive: true });
    window.addEventListener("resize", setActiveLink);
    window.addEventListener("hashchange", setActiveLink);
    setActiveLink();
    cleanups.push(() => {
      window.removeEventListener("scroll", setActiveLink);
      window.removeEventListener("resize", setActiveLink);
      window.removeEventListener("hashchange", setActiveLink);
    });

    if (!reduceMotion) {
      const revealTargets = [...document.querySelectorAll<HTMLElement>(revealSelector)];
      revealTargets.forEach((element) => {
        element.style.opacity = "0";
        element.style.transform = "translateY(22px)";
      });
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const siblings = entry.target.parentElement
            ? [...entry.target.parentElement.querySelectorAll(revealSelector)]
            : [];
          const index = Math.max(0, siblings.indexOf(entry.target as HTMLElement));
          animate(entry.target as HTMLElement, { opacity: 1, y: 0 }, { duration: 0.68, delay: Math.min(index, 4) * 0.075, ease: [0.22, 1, 0.36, 1] });
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -36px" });
      revealTargets.forEach((element) => observer.observe(element));
      cleanups.push(() => observer.disconnect());

      const heroLines = document.querySelectorAll<HTMLElement>(".hero-copy h1, .hero-copy .eyebrow, .hero-role");
      heroLines.forEach((element, index) => {
        animate(element, { opacity: [0, 1], y: [18, 0] }, { duration: 0.65, delay: index * 0.11, ease: [0.22, 1, 0.36, 1] });
      });
    }

    const portrait = document.querySelector<HTMLImageElement>(".portrait-frame img");
    let frame = 0;
    const updatePortrait = () => {
      frame = 0;
      if (!portrait || reduceMotion || window.matchMedia("(max-width: 680px)").matches) return;
      const bounds = portrait.getBoundingClientRect();
      if (bounds.bottom < -100 || bounds.top > window.innerHeight + 100) return;
      const offset = Math.max(-10, Math.min(10, (bounds.top + bounds.height / 2 - window.innerHeight / 2) * -0.025));
      portrait.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
    };
    const schedulePortrait = () => {
      if (!frame) frame = window.requestAnimationFrame(updatePortrait);
    };
    window.addEventListener("scroll", schedulePortrait, { passive: true });
    window.addEventListener("resize", schedulePortrait);
    schedulePortrait();
    cleanups.push(() => {
      window.removeEventListener("scroll", schedulePortrait);
      window.removeEventListener("resize", schedulePortrait);
      if (frame) window.cancelAnimationFrame(frame);
    });

    const onPointerMove = (event: PointerEvent) => {
      if (reduceMotion || event.pointerType !== "mouse" || window.innerWidth <= 680) return;
      const card = (event.target as HTMLElement).closest<HTMLElement>(".project-card");
      if (!card) return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 5}deg) translateY(-3px)`;
      const visual = card.querySelector<HTMLElement>(".project-visual");
      visual?.style.setProperty("--pointer-x", `${event.clientX - bounds.left}px`);
      visual?.style.setProperty("--pointer-y", `${event.clientY - bounds.top}px`);
    };
    const onPointerLeave = (event: PointerEvent) => {
      const card = (event.target as HTMLElement).closest<HTMLElement>(".project-card");
      if (card?.contains(event.relatedTarget as Node | null)) return;
      if (card) card.style.transform = "";
    };
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerout", onPointerLeave);
    cleanups.push(() => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerLeave);
    });

    const onCopy = async () => {
      const email = copyButton?.dataset.copyEmail;
      if (!copyStatus) return;
      if (!email) {
        copyStatus.textContent = "Alamat email tidak tersedia.";
        return;
      }
      try {
        await navigator.clipboard.writeText(email);
        copyStatus.textContent = "Alamat email berhasil disalin.";
      } catch {
        copyStatus.textContent = "Tidak dapat menyalin otomatis. Gunakan tautan email di samping.";
      }
    };
    copyButton?.addEventListener("click", onCopy);
    cleanups.push(() => copyButton?.removeEventListener("click", onCopy));

    const onHeroPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || window.innerWidth <= 680) return;
      const bounds = heroVisual?.getBoundingClientRect();
      if (!bounds) return;
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      heroVisual?.querySelectorAll<HTMLElement>(".hero-badge").forEach((badge, index) => {
        const depth = index + 1;
        badge.style.setProperty("--parallax-x", `${(x * depth * 5).toFixed(1)}px`);
        badge.style.setProperty("--parallax-y", `${(y * depth * 5).toFixed(1)}px`);
      });
    };
    const resetHeroPointer = () => {
      heroVisual?.querySelectorAll<HTMLElement>(".hero-badge").forEach((badge) => {
        badge.style.removeProperty("--parallax-x");
        badge.style.removeProperty("--parallax-y");
      });
    };
    heroVisual?.addEventListener("pointermove", onHeroPointerMove);
    heroVisual?.addEventListener("pointerleave", resetHeroPointer);
    cleanups.push(() => {
      heroVisual?.removeEventListener("pointermove", onHeroPointerMove);
      heroVisual?.removeEventListener("pointerleave", resetHeroPointer);
    });

    const onToggleHeroMotion = () => {
      const paused = heroMotionControl?.getAttribute("aria-pressed") !== "true";
      heroMotionControl?.setAttribute("aria-pressed", String(paused));
      heroMotionControl?.setAttribute("aria-label", paused ? "Lanjutkan animasi dekoratif" : "Jeda animasi dekoratif");
      if (heroMotionControl) heroMotionControl.textContent = paused ? "Lanjut" : "Jeda";
      heroVisual?.classList.toggle("hero-motion-paused", paused);
    };
    heroMotionControl?.addEventListener("click", onToggleHeroMotion);
    cleanups.push(() => heroMotionControl?.removeEventListener("click", onToggleHeroMotion));

    const onImageLoad = (event: Event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement)) return;
      image.closest(".project-visual, .portrait-frame")?.classList.remove("is-loading");
    };
    document.querySelectorAll<HTMLImageElement>(".project-visual img, .portrait-frame img").forEach((image) => {
      const visual = image.closest(".project-visual, .portrait-frame");
      if (!visual) return;
      if (image.complete) visual.classList.remove("is-loading");
      else {
        visual.classList.add("is-loading");
        image.addEventListener("load", onImageLoad);
        image.addEventListener("error", onImageLoad);
        cleanups.push(() => {
          image.removeEventListener("load", onImageLoad);
          image.removeEventListener("error", onImageLoad);
        });
      }
    });

    const onClickFeedback = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const animated = target.closest<HTMLElement>(".button, .copy-email, .project-card");
      if (!animated) return;
      animated.classList.remove("is-clicked");
      void animated.offsetWidth;
      animated.classList.add("is-clicked");
      animated.addEventListener("animationend", () => animated.classList.remove("is-clicked"), { once: true });
    };
    document.addEventListener("click", onClickFeedback);
    cleanups.push(() => document.removeEventListener("click", onClickFeedback));

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [reduceMotion]);

  return (
    <>
      <motion.div className="scroll-progress fixed inset-x-0 top-0 z-[100] h-[3px] origin-left bg-[#38bdf8]" style={{ scaleX: progress }} aria-hidden="true" />
      <div dangerouslySetInnerHTML={{ __html: portfolioMarkup }} />
    </>
  );
}
