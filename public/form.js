document.addEventListener("DOMContentLoaded", function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile menu functionality
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  const closeMobileMenu = document.getElementById("closeMobileMenu");

  if (mobileMenuBtn && mobileMenu) {
    const setMenu = (open) => {
      mobileMenu.classList.toggle("hidden", !open);
      document.body.style.overflow = open ? "hidden" : "";
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
      (open ? closeMobileMenu : mobileMenuBtn).focus();
    };

    mobileMenuBtn.addEventListener("click", () => setMenu(true));
    closeMobileMenu.addEventListener("click", () => setMenu(false));
    document.querySelectorAll(".mobile-menu-link").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    mobileMenu.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
      if (e.key !== "Tab") return;
      // Keep keyboard focus inside the open menu
      const items = mobileMenu.querySelectorAll("a, button");
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    });
  }

  const links = document.querySelectorAll('a[href^="#"]:not(.skip-link)');

  links.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");
      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        const headerHeight = document.getElementById("header").offsetHeight;
        const targetPosition = targetSection.offsetTop - headerHeight + 1;
        window.scrollTo({
          top: targetPosition,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      }
    });
  });

  // Form submission handling
  const form = document.querySelector('form[action*="web3forms.com"]');
  if (form) {
    const submitBtn = document.getElementById("submitBtn");
    const btnText = document.getElementById("btnText");
    const btnLoading = document.getElementById("btnLoading");
    const formMessage = document.getElementById("formMessage");
    const successMessage = document.getElementById("successMessage");
    const errorMessage = document.getElementById("errorMessage");

    const setLoading = (loading) => {
      submitBtn.disabled = loading;
      btnText.classList.toggle("hidden", loading);
      btnLoading.classList.toggle("hidden", !loading);
    };

    // The result stays on screen until the next submission
    const showResult = (success) => {
      formMessage.classList.remove("hidden");
      successMessage.classList.toggle("hidden", !success);
      errorMessage.classList.toggle("hidden", success);
      formMessage.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    };

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      formMessage.classList.add("hidden");
      setLoading(true);

      let success = false;
      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        });
        const data = await response.json();
        success = response.ok && data.success;
      } catch (error) {
        success = false;
      }

      setLoading(false);
      if (success) {
        // Track Google Ads conversion
        if (typeof gtag === "function") {
          gtag("event", "conversion", { send_to: "AW-17850232654/NZbcCITggdwbEM7e079C" });
        }
        form.reset();
      }
      showResult(success);
    });
  }

  // Client experiences: one large quote and two smaller ones, taking turns
  const carousel = document.querySelector(".carousel");
  if (carousel) {
    const quotes = carousel.querySelector(".quotes");
    const toggle = carousel.querySelector('[data-quote="toggle"]');
    const now = carousel.querySelector('[data-quote="now"]');
    const count = quotes.children.length;
    let index = 0;
    let timer;
    let swap;
    let stopped = reduceMotion;
    let focused = false;
    let visible = false;

    const turn = (step) => {
      if (step > 0) quotes.append(quotes.firstElementChild);
      else quotes.prepend(quotes.lastElementChild);
    };

    // Reserve room for the tallest arrangement so the page below never moves
    const reserve = () => {
      quotes.style.minHeight = "";
      let tallest = 0;
      for (let i = 0; i < count; i++) {
        tallest = Math.max(tallest, quotes.offsetHeight);
        turn(1);
      }
      quotes.style.minHeight = `${tallest}px`;
    };

    const show = (step) => {
      clearTimeout(swap);
      index = (index + step + count) % count;
      now.textContent = index + 1;
      const change = () => {
        turn(step);
        quotes.classList.remove("is-changing");
      };
      if (reduceMotion) return change();
      quotes.classList.add("is-changing");
      swap = setTimeout(change, 350);
    };

    // Eight seconds each; on phones, where one quote shows alone, longer ones get a little more
    const schedule = () => {
      clearTimeout(timer);
      if (stopped || focused || !visible || document.hidden) return;
      const alone = !quotes.children[1].offsetHeight;
      const words = quotes.firstElementChild.textContent.trim().split(/\s+/).length;
      timer = setTimeout(
        () => {
          show(1);
          setTimeout(schedule, 400);
        },
        alone ? 6000 + words * 100 : 8000
      );
    };

    const setStopped = (value) => {
      stopped = value;
      toggle.classList.toggle("is-stopped", stopped);
      toggle.setAttribute("aria-label", stopped ? "Play rotation" : "Pause rotation");
      quotes.setAttribute("aria-live", stopped ? "polite" : "off");
      schedule();
    };

    const step = (direction) => {
      if (quotes.classList.contains("is-changing")) return;
      show(direction);
      schedule();
    };

    carousel.querySelector('[data-quote="prev"]').addEventListener("click", () => step(-1));
    carousel.querySelector('[data-quote="next"]').addEventListener("click", () => step(1));
    toggle.addEventListener("click", () => {
      focused = false;
      setStopped(!stopped);
    });

    carousel.addEventListener("focusin", (event) => {
      focused = event.target.matches(":focus-visible");
      schedule();
    });
    carousel.addEventListener("focusout", () => {
      focused = false;
      schedule();
    });
    document.addEventListener("visibilitychange", schedule);

    let startX;
    let startY;
    quotes.addEventListener(
      "touchstart",
      (event) => {
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
      },
      { passive: true }
    );
    quotes.addEventListener(
      "touchend",
      (event) => {
        const x = event.changedTouches[0].clientX - startX;
        const y = event.changedTouches[0].clientY - startY;
        if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.5) step(x < 0 ? 1 : -1);
      },
      { passive: true }
    );

    new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      schedule();
    }).observe(quotes);

    let width;
    new ResizeObserver(() => {
      if (quotes.offsetWidth === width) return;
      width = quotes.offsetWidth;
      reserve();
    }).observe(quotes);
    if (document.fonts) document.fonts.ready.then(reserve);
    setStopped(stopped);
  }

  // The CBT diagram draws its connections the first time it scrolls into view
  const diagram = document.querySelector(".cbt");
  if (!diagram || reduceMotion || diagram.getBoundingClientRect().top < window.innerHeight) return;

  diagram.classList.add("wait");
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      diagram.classList.remove("wait");
      observer.disconnect();
    },
    { threshold: 0.4 }
  );
  observer.observe(diagram);
});
