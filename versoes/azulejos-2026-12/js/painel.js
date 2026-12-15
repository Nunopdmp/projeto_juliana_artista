// Azulejos de padrão: cada toque gira a peça um quarto de volta.
document.querySelectorAll(".az--padrao").forEach((peca) => {
  peca.addEventListener("click", () => {
    const atual = parseFloat(getComputedStyle(peca).getPropertyValue("--r")) || 0;
    peca.style.setProperty("--r", `${atual + 90}deg`);
  });
});

// Lista de lançamentos: ainda sem serviço de e-mail ligado.
const form = document.querySelector(".az--lista-form");
if (form) {
  const campo = form.querySelector("input[type=email]");
  const msg = form.querySelector(".lista__msg");

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const valor = campo.value.trim();

    if (!valor) {
      campo.setAttribute("aria-invalid", "true");
      msg.dataset.tipo = "erro";
      msg.textContent = "Escreva seu e-mail para entrar na lista.";
      campo.focus();
      return;
    }
    if (!campo.checkValidity()) {
      campo.setAttribute("aria-invalid", "true");
      msg.dataset.tipo = "erro";
      msg.textContent = "Esse e-mail parece incompleto. Confira se tem @ e o domínio, como nome@exemplo.com.";
      campo.focus();
      return;
    }

    campo.removeAttribute("aria-invalid");
    msg.dataset.tipo = "";
    msg.textContent = "Protótipo: a inscrição ainda não está ligada a um serviço de e-mail, então nada foi enviado.";
  });

  campo.addEventListener("input", () => {
    if (campo.getAttribute("aria-invalid")) {
      campo.removeAttribute("aria-invalid");
      msg.textContent = "";
    }
  });
}
