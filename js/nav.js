export function initNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  if (!toggle || !nav) return;

  const open = () => {
    nav.setAttribute("data-open", "true");
    toggle.setAttribute("aria-expanded", "true");
  };

  const close = () => {
    nav.removeAttribute("data-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = nav.hasAttribute("data-open");
    if (isOpen) close();
    else open();
  });

  nav.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (link) close();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 720) close();
  });
}
