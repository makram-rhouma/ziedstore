/** La vignette du produit vole jusqu'à l'icône du panier (transform/opacity uniquement). */
export function volVersPanier(source: HTMLElement | null) {
  if (!source || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cible = [...document.querySelectorAll<HTMLElement>("[data-cible-panier]")].find((el) => el.offsetParent !== null);
  if (!cible) return;
  const a = source.getBoundingClientRect();
  const b = cible.getBoundingClientRect();
  const clone = source.cloneNode(true) as HTMLElement;
  Object.assign(clone.style, {
    position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    margin: "0", zIndex: "90", pointerEvents: "none", borderRadius: "16px", overflow: "hidden", transformOrigin: "center",
  });
  document.body.appendChild(clone);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  clone
    .animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${dx * 0.6}px, ${dy * 0.3 - 80}px) scale(0.45)`, opacity: 0.9, offset: 0.6 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.08)`, opacity: 0.3 },
      ],
      { duration: 700, easing: "cubic-bezier(.5,0,.3,1)" },
    )
    .finished.finally(() => clone.remove());
}
