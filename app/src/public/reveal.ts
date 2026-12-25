/** Revela as fotos e o nome do rodapé quando chegam à tela. Sem este arquivo, tudo aparece direto. */
export function initializeReveal(): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("is-waiting");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll(".treatment, .about, .footer-name").forEach((element) => {
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    element.classList.add("is-waiting");
    observer.observe(element);
  });
}
