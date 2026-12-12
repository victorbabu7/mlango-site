// Modifiez vos coordonnées ici (et aussi dans index.html)
const WHATSAPP = "254118912352";
const EMAIL = "mwendangabab@gmail.com";

const SERVICES = [
  ["Étude de marché", "Market research"],
  ["Étude de faisabilité", "Feasibility study"],
  ["Information et analyse", "Information and analysis"],
  ["Conseil", "Advice"],
  ["Mise en relation d'affaires", "Business liaison"],
  ["Accompagnement et suivi de projet", "Project support and follow-up"],
  ["Logistique", "Logistics"],
  ["Informatique et données", "IT and data"],
  ["Appui opérationnel", "Operational support"],
  ["Vérification d'un partenaire", "Partner verification"],
  ["Informations commerciales au Kenya", "Commercial information in Kenya"],
  ["Mission ou renseignement au Kenya", "Mission or enquiry in Kenya"],
  ["Achat et envoi vers le Congo", "Buying and shipping to Congo"],
  ["Autre", "Other"]
];

// Le français est dans le HTML ; l'anglais est dans les attributs data-en
const texts = document.querySelectorAll("[data-en]");
texts.forEach(el => el.dataset.fr = el.innerHTML);

const select = document.getElementById("service");
const langButton = document.getElementById("lang");
let lang = "fr";

function setLang(next) {
  lang = next;
  document.documentElement.lang = lang;
  texts.forEach(el => el.innerHTML = el.dataset[lang]);
  langButton.textContent = lang === "fr" ? "EN" : "FR";
  const current = select.selectedIndex;
  select.replaceChildren(...SERVICES.map(s => new Option(s[lang === "fr" ? 0 : 1])));
  select.selectedIndex = Math.max(current, 0);
  try { localStorage.setItem("lang", lang); } catch (e) {}
}

let saved;
try { saved = localStorage.getItem("lang"); } catch (e) {}
setLang(saved || (navigator.language.startsWith("fr") ? "fr" : "en"));
langButton.addEventListener("click", () => setLang(lang === "fr" ? "en" : "fr"));

document.getElementById("form").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.target);
  const fr = lang === "fr";
  const fields = [
    ["nom", "Nom", "Name"], ["org", "Organisation", "Organisation"],
    ["pays", "Pays", "Country"], ["service", "Service", "Service"],
    ["ville", "Ville", "City"], ["delai", "Délai", "Timeline"],
    ["besoin", "Besoin", "Need"]
  ];
  const message = (fr ? "Bonjour Mlango,\n\n" : "Hello Mlango,\n\n") +
    fields.filter(f => data.get(f[0]))
          .map(f => `${f[fr ? 1 : 2]} : ${data.get(f[0])}`)
          .join("\n");

  if (event.submitter && event.submitter.value === "mail") {
    const subject = fr ? "Nouveau projet" : "New project";
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  } else {
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  }
});

document.getElementById("year").textContent = new Date().getFullYear();

// Menu sur téléphone
const burger = document.getElementById("burger");
const menu = document.getElementById("menu");
function toggleMenu(open) {
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
}
burger.addEventListener("click", () => toggleMenu(!menu.classList.contains("open")));
menu.addEventListener("click", e => { if (e.target.closest("a")) toggleMenu(false); });

// Onglets "Au Congo" / "Au Kenya"
function showTab(name) {
  for (const key of ["congo", "kenya"]) {
    document.getElementById("p-" + key).hidden = key !== name;
    document.getElementById("tab-" + key).setAttribute("aria-selected", key === name);
  }
}
for (const key of ["congo", "kenya"]) {
  document.getElementById("tab-" + key).addEventListener("click", () => showTab(key));
}
document.addEventListener("click", e => {
  const link = e.target.closest('a[href="#kenya"], a[href="#services"]');
  if (link) showTab(link.hash === "#kenya" ? "kenya" : "congo");
});
showTab(location.hash === "#kenya" ? "kenya" : "congo");

// Apparition douce au défilement (le contenu reste visible sans cet effet)
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    reveal.unobserve(entry.target);
    entry.target.animate(
      [{ opacity: 0, translate: "0 40px" }, { opacity: 1, translate: "0 0" }],
      { duration: 800, easing: "cubic-bezier(.2,.7,.2,1)" }
    );
  }), { threshold: 0.15 });
  document.querySelectorAll(".head, .card, .offers > div, .steps li, .founder, details, form")
    .forEach(el => { if (el.getBoundingClientRect().top > innerHeight) reveal.observe(el); });
}
