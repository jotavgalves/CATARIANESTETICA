/** Menu do celular. Abre e fecha sozinho pelo `details`; aqui ele fecha ao escolher um link, com Esc ou ao alargar a tela. */
export function initializeMenu(): void {
  const menu = document.querySelector<HTMLDetailsElement>(".mobile-menu");
  if (!menu) return;
  const close = (): void => { menu.open = false; };

  menu.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !menu.open) return;
    close();
    menu.querySelector("summary")?.focus();
  });
  window.matchMedia("(min-width: 1280px)").addEventListener("change", close);
}
