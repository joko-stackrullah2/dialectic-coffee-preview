/**
 * Dialectic Coffee & Roastery — Progressive Scroll Reveal & Back-to-Top
 * Uses IntersectionObserver (zero scroll-polling for reveals) and honors prefers-reduced-motion.
 */

export function initAnimations() {
  const revealNodes = document.querySelectorAll("[data-reveal]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealNodes.length) {
    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealNodes.forEach((node) => {
        node.dataset.reveal = "visible";
      });
    } else {
      document.documentElement.classList.add("js-enabled");

      const revealInView = () => {
        revealNodes.forEach((node) => {
          if (node.dataset.reveal === "visible") return;
          const rect = node.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 1.05) {
            node.dataset.reveal = "visible";
          }
        });
      };

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.dataset.reveal = "visible";
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px 80px 0px", threshold: 0.01 }
      );

      revealNodes.forEach((node) => observer.observe(node));
      revealInView();
      window.addEventListener("scroll", revealInView, { passive: true });
    }
  }

  // Back-to-top button visibility
  const backToTop = document.querySelector("[data-back-to-top]");
  if (backToTop) {
    const toggleVisibility = () => {
      backToTop.classList.toggle("is-visible", window.scrollY > 480);
    };
    toggleVisibility();
    window.addEventListener("scroll", toggleVisibility, { passive: true });

    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    });
  }
}
