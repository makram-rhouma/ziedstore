/** Confettis dorés discrets (WAAPI, transform/opacity), ignorés si reduced-motion. */
export function confettis(n = 60) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const couleurs = ["#F6E3A8", "#D4A853", "#A97C2F", "#F2D98F"];
  for (let i = 0; i < n; i++) {
    const el = document.createElement("span");
    const taille = 5 + Math.random() * 6;
    Object.assign(el.style, {
      position: "fixed", left: `${50 + (Math.random() - 0.5) * 30}vw`, top: "35vh", width: `${taille}px`, height: `${taille * 0.45}px`,
      background: couleurs[i % couleurs.length], borderRadius: "1px", zIndex: "100", pointerEvents: "none",
    });
    document.body.appendChild(el);
    const dx = (Math.random() - 0.5) * 700;
    const dy = -200 - Math.random() * 250;
    el.animate(
      [
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${dx * 0.6}px, ${dy}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${dx}px, ${dy + 600}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ],
      { duration: 1600 + Math.random() * 800, easing: "cubic-bezier(.2,.6,.4,1)" },
    ).finished.finally(() => el.remove());
  }
}
