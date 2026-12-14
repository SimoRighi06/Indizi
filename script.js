const screen = document.getElementById("screen");
const bar = document.getElementById("bar");
const risposte = [];

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function render(progress, ...nodes) {
  bar.style.width = progress * 100 + "%";
  screen.replaceChildren(...nodes);
  screen.classList.remove("fade");
  void screen.offsetWidth; // riavvia l'animazione
  screen.classList.add("fade");
}

function bottone(label, onClick) {
  const b = el("button", label, "btn");
  b.type = "button";
  b.addEventListener("click", onClick);
  return b;
}

function intro() {
  render(0, el("div", "♡", "heart"), el("h1", CONFIG.titolo), el("p", CONFIG.intro),
    bottone("Iniziamo", () => domanda(0)));
}

function domanda(i) {
  const d = CONFIG.domande[i];
  const ultima = i === CONFIG.domande.length - 1;
  const titolo = el("h2", d.testo);
  const avanti = bottone(ultima ? "Scopri l'indizio" : "Avanti", () => ultima ? finale() : domanda(i + 1));
  avanti.disabled = true;
  let campo;
  let feedback;

  if (d.opzioni) {
    campo = el("div", "", "options");
    feedback = el("p", "", "feedback");
    d.opzioni.forEach((testo, indice) => {
      const b = el("button", testo, "option");
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        campo.querySelectorAll(".option").forEach(o => o.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true");
        risposte[i] = testo;
        const corretta = indice === d.rispostaCorretta;
        avanti.disabled = !corretta;
        feedback.textContent = corretta ? "" : "Non è la risposta giusta. Riprova.";
      });
      campo.append(b);
    });
  } else if (ultima) {
    avanti.disabled = false;
  } else {
    campo = el("textarea");
    campo.placeholder = "Scrivi qui…";
    campo.setAttribute("aria-label", d.testo);
    campo.addEventListener("input", () => {
      risposte[i] = campo.value.trim();
      avanti.disabled = !risposte[i];
    });
  }

  const contenuto = [titolo];
  if (campo) contenuto.push(campo);
  if (feedback) contenuto.push(feedback);
  contenuto.push(avanti);
  render(i / CONFIG.domande.length, ...contenuto);
  titolo.tabIndex = -1;
  titolo.focus();
}

function finale() {
  render(1, el("div", "♡", "heart"), el("h2", CONFIG.titoloFinale), el("div", CONFIG.indizio, "hint"));
}

document.title = CONFIG.titolo;
intro();
