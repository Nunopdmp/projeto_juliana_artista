// Lista de lançamentos: ainda sem serviço de e-mail ligado.
const form = document.querySelector(".lista");
if (form) {
  const campo = form.querySelector("input[type=email]");
  const msg = form.querySelector(".lista__msg");
  const erro = (texto) => {
    campo.setAttribute("aria-invalid", "true");
    msg.dataset.tipo = "erro";
    msg.textContent = texto;
    campo.focus();
  };

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!campo.value.trim()) return erro("Escreva seu e-mail para entrar na lista.");
    if (!campo.checkValidity()) return erro("Esse e-mail parece incompleto. Confira se tem @ e o domínio, como nome@exemplo.com.");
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
