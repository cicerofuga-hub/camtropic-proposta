/*
 * Formulário "Peça seu convite": monta a mensagem e abre o WhatsApp.
 * Sem servidor e sem guardar nada: os dados vão direto para a conversa.
 *
 * WHATSAPP: número do Camtropic com DDI e DDD, só dígitos (ex.: "5534999999999").
 * Enquanto estiver vazio, o envio cai no e-mail, com a mesma mensagem,
 * e o botão não promete WhatsApp.
 */
(function () {
  var WHATSAPP = "";
  var EMAIL = "contato@camtropic.com.br";

  var form = document.getElementById("form-entrar");
  if (!form) return;
  var botao = document.getElementById("botao-enviar");
  var equipe = document.getElementById("campos-equipe");
  if (WHATSAPP && botao) botao.textContent = "Quero testar grátis pelo WhatsApp";

  function marcarPerfil(valor) {
    var r = form.querySelector('input[name="perfil"][value="' + valor + '"]');
    if (r) { r.checked = true; atualizarEquipe(); }
  }
  function atualizarEquipe() {
    var p = form.querySelector('input[name="perfil"]:checked');
    equipe.hidden = !(p && p.value.indexOf("Gestor") === 0);
  }
  form.querySelectorAll('input[name="perfil"]').forEach(function (r) {
    r.addEventListener("change", atualizarEquipe);
  });

  // Atalhos e botões de cada público já marcam o perfil no formulário.
  document.querySelectorAll("[data-perfil]").forEach(function (a) {
    a.addEventListener("click", function () { marcarPerfil(a.getAttribute("data-perfil")); });
  });

  function erro(el, mostrar) {
    var bloco = el.closest("label, fieldset");
    var msg = bloco && bloco.querySelector(".campo-erro");
    if (msg) msg.hidden = !mostrar;
    if (bloco) bloco.classList.toggle("com-erro", mostrar);
    return mostrar ? bloco : null;
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var d = new FormData(form);
    var nome = (d.get("nome") || "").trim();
    var whats = (d.get("whats") || "").replace(/\D/g, "");
    var perfil = d.get("perfil");

    var primeiro = null;
    [
      [form.nome, !nome],
      [form.whats, whats.length < 10],
      [form.querySelector('input[name="perfil"]'), !perfil]
    ].forEach(function (c) { var b = erro(c[0], c[1]); if (b && !primeiro) primeiro = b; });
    if (primeiro) {
      primeiro.scrollIntoView({ behavior: "smooth", block: "center" });
      var campo = primeiro.querySelector("input");
      if (campo) campo.focus({ preventScroll: true });
      return;
    }

    var texto = "Olá! Quero entrar no beta do Camtropic.\n" +
      "Nome: " + nome + "\n" +
      "WhatsApp: " + d.get("whats").trim() + "\n" +
      "O que faço: " + perfil;
    if (perfil.indexOf("Gestor") === 0) {
      texto += "\nEmpresa: " + (d.get("empresa") || "").trim() + "\n" +
        "Pessoas no campo: " + (d.get("tamanho") || "").trim();
    }

    if (WHATSAPP) {
      window.location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto);
    } else {
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Quero entrar no beta do Camtropic") +
        "&body=" + encodeURIComponent(texto);
    }
  });

  // Botão fixo no celular: aparece depois do topo e some perto do formulário.
  var fixo = document.getElementById("cta-fixo");
  var heroi = document.querySelector(".heroi");
  var secao = document.getElementById("entrar");
  if (fixo && heroi && secao && "IntersectionObserver" in window) {
    var heroiVisivel = true, formVisivel = false;
    var atualizar = function () { fixo.hidden = heroiVisivel || formVisivel; };
    new IntersectionObserver(function (e) { heroiVisivel = e[0].isIntersecting; atualizar(); }).observe(heroi);
    new IntersectionObserver(function (e) { formVisivel = e[0].isIntersecting; atualizar(); }).observe(secao);
  }

  // Grupos de funções: abertos no computador, fechados no celular.
  if (window.matchMedia("(min-width: 48rem)").matches) {
    document.querySelectorAll("details.modulo").forEach(function (d) { d.open = true; });
  }
})();
