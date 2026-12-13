const market = document.querySelector(".market");
for (let i = 0; i < 3; i++) {
  const cluster = document.createElement("div");
  cluster.className = "cluster";
  for (let j = 0; j < 9; j++) cluster.append(document.createElement("i"));
  market.append(cluster);
}

if (document.querySelector(".comparison")) {
  const comparison = document.querySelector(".comparison");
  for (const label of ["Compra única", "Compra recurrente", "Busca descuentos"]) {
    const segment = document.createElement("div");
    segment.className = "segment";
    segment.textContent = label;
    comparison.append(segment);
  }
  const buttons = document.querySelectorAll(".demo-tabs button");
  for (const button of buttons) {
    button.setAttribute("aria-controls", "comparacion");
    button.addEventListener("click", () => {
      const focused = button.dataset.mode === "after";
      for (const choice of buttons) choice.setAttribute("aria-pressed", String(button === choice));
      comparison.children[1].classList.toggle("selected", focused);
      document.querySelector("#demo-title").textContent = focused
        ? "Sabes qué oportunidad investigar primero."
        : "Intentas venderle a todo el mundo.";
      document.querySelector("#demo-copy").textContent = focused
        ? "Empiezas por quienes regresan. Averiguas por qué vuelven y cuánto deja cada compra antes de invertir en atraer a más clientes como ellos."
        : "Distribuyes tiempo y publicidad sin saber qué grupos merecen mayor atención.";
    });
  }

}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.25 },
  );
  document.querySelectorAll(".groups,.step,.sheet-stage,.pain").forEach((el) => observer.observe(el));
}

const scene = document.querySelector(".scene");
const hover = matchMedia("(pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference)");
function resetScene() {
  scene.style.removeProperty("--rx");
  scene.style.removeProperty("--ry");
}
scene.addEventListener("pointermove", (event) => {
  if (!hover.matches || event.pointerType === "touch") return;
  const rect = scene.getBoundingClientRect();
  scene.style.setProperty("--ry", ((event.clientX - rect.left) / rect.width - 0.5) * 12 + "deg");
  scene.style.setProperty("--rx", (0.5 - (event.clientY - rect.top) / rect.height) * 10 + "deg");
});
scene.addEventListener("pointerleave", resetScene);
hover.addEventListener("change", resetScene);
