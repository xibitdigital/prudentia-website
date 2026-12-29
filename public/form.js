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

  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");
      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        const headerHeight = document.getElementById("header").offsetHeight;
        const targetPosition = targetSection.offsetTop - headerHeight - 20;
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

  // Reveal sections on scroll; content already on screen is never hidden
  if (reduceMotion) return;

  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  const animatedElements = document.querySelectorAll(".grid > div, .space-y-8 > div");
  animatedElements.forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.style.opacity = "0";
    el.style.transform = "translateY(20px)";
    el.style.transition = "all 0.6s ease-out";
    observer.observe(el);
  });
});
