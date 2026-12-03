// Exclusão de conta pela web: POST /api/users/delete-account { username, password }
// Respostas da API: 200 = excluída, 400 = usuário ou senha inválidos.

// Endereço base da API (sem /api e sem barra no final)
const API_BASE = "https://apiquiz-nepreconsulting.msappproxy.net";

const form = document.getElementById("form-exclusao");
const botao = document.getElementById("botao-excluir");
const mensagem = document.getElementById("mensagem");
const sucesso = document.getElementById("sucesso");

function mostrarErro(texto) {
  mensagem.textContent = texto;
  mensagem.className = "mensagem erro";
  mensagem.hidden = false;
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensagem.hidden = true;

  const username = form.username.value.trim();
  const password = form.password.value;

  if (!username || !password) {
    mostrarErro("Preencha o nome de usuário e a senha.");
    return;
  }
  if (!document.getElementById("confirmo").checked) {
    mostrarErro("Marque a caixa para confirmar que entende que a exclusão é definitiva.");
    return;
  }

  botao.disabled = true;
  botao.textContent = "Excluindo...";

  try {
    const resposta = await fetch(`${API_BASE}/api/users/delete-account`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (resposta.ok) {
      form.reset();
      form.hidden = true;
      sucesso.hidden = false;
      sucesso.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    let texto = "Não foi possível excluir a conta. Tente de novo em alguns minutos.";
    if (resposta.status === 400) {
      texto = "Usuário ou senha inválidos.";
      try {
        const corpo = await resposta.json();
        if (corpo && corpo.message) texto = corpo.message;
      } catch (_) { /* corpo sem JSON */ }
    } else if (resposta.status === 429) {
      texto = "Muitas tentativas. Espere alguns minutos e tente de novo.";
    }
    mostrarErro(texto);
  } catch (_) {
    mostrarErro("Não foi possível conectar ao servidor. Verifique sua internet ou peça a exclusão pelo e-mail abaixo.");
  } finally {
    form.password.value = "";
    botao.disabled = false;
    botao.textContent = "Excluir minha conta";
  }
});
