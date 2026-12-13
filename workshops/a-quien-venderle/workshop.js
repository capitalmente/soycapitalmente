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
    .querySelectorAll(".voices,.step,.sheet-stage,.chat,.cake,.decision")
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
