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
  document
    .querySelectorAll(".voices,.step,.sheet-stage,.chat,.cake,.decision,.receipt")
    .forEach((el) => observer.observe(el));
}

const chooser = document.querySelector(".chooser");
const fields = Array.from(document.querySelectorAll(".sheet dd"));
const examples = [
  fields.map((field) => field.textContent),
  [
    "Quienes organizan eventos de empresa.",
    "Pagarían más por una entrega con horario garantizado.",
    "¿Cómo decidiste a quién encargar el pastel para tu último evento?",
    "Revisar pedidos de empresas y calcular cuánto cuesta garantizar la hora de entrega.",
  ],
  [
    "Personas que envían regalos a distancia.",
    "Les importa recibir una confirmación de entrega.",
    "La última vez que mandaste un regalo, ¿cómo supiste que llegó?",
    "Preguntar cómo eligieron la tienda y calcular el costo de confirmar cada entrega.",
  ],
];
function showExample(animate) {
  const example = examples[chooser.querySelector(":checked").value];
  fields.forEach((field, index) => (field.textContent = example[index]));
  if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelector(".sheet dl").animate(
      [
        { opacity: 0.55, transform: "translateY(5px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 240 },
    );
  }
}
chooser.addEventListener("change", () => showExample(true));
window.addEventListener("pageshow", () => showExample(false));
chooser.hidden = false;

const basis = document.querySelector(".basis");
const orders = document.querySelectorAll(".order");

const hourlyNote = document.querySelector(".finding").textContent;

basis.addEventListener("click", (event) => {
  const selected = event.target.closest("button");
  if (!selected) return;
  const total = selected.dataset.basis === "total";
  const values = Array.from(orders, (row) => Number(total ? row.dataset.price : row.dataset.rate));
  const max = Math.max(...values);
  basis
    .querySelectorAll("button")
    .forEach((button) => button.setAttribute("aria-pressed", String(button === selected)));
  orders.forEach((row, i) => {
    row.style.setProperty("--ratio", values[i] / max);
    row.classList.toggle("best", values[i] === max);
    row.querySelector("b").textContent = "$" + values[i] + (total ? "" : "/h");
  });
  document.querySelector(".finding").textContent = total
    ? "La empresa pagó más. ¿Sigue siendo tu primera opción si cuentas las horas?"
    : hourlyNote;
});
basis.hidden = false;
