/* =========================================================
   CONFIGURAÇÃO CENTRAL
   Altere aqui número de WhatsApp, mensagens e IDs de mensuração.
   ========================================================= */
var CONFIG = {
  whatsapp: "5541988640461",
  mensagens: {
    padrao: "Olá, Douglas! Encontrei seu site e gostaria de saber mais sobre os atendimentos psicológicos e a disponibilidade de horários.",
    clinica: "Olá, Douglas! Encontrei seu site e gostaria de saber mais sobre o acompanhamento em psicologia clínica.",
    compulsivos: "Olá, Douglas! Encontrei seu site e gostaria de informações sobre o atendimento relacionado a comportamentos compulsivos.",
    avaliacao: "Olá, Douglas! Vim pelo seu site e gostaria de informações sobre avaliação psicológica.",
    pericia: "Olá, Douglas! Encontrei seu site e gostaria de informações sobre perícia psicológica.",
    supervisao: "Olá, Douglas! Vim pelo seu site e gostaria de saber mais sobre supervisão clínica.",
    dependencia: "Olá, Douglas! Encontrei seu site e gostaria de informações sobre o atendimento psicológico para dependência química."
  },
  // Preencha apenas com os IDs reais. Vazio = nada é carregado.
  gtmId: "",  // GTM-5BLN625R já está instalado no <head> de cada página; deixe vazio para não duplicar
  ga4Id: ""   // ex.: "G-XXXXXXXXXX" (use só se não usar o GTM)
};

function waURL(chave) {
  var texto = CONFIG.mensagens[chave] || CONFIG.mensagens.padrao;
  return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(texto);
}

document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
  /* Links de WhatsApp */
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = waURL(a.getAttribute("data-wa"));
    a.target = "_blank";
    a.rel = "noopener";
    a.addEventListener("click", function () {
      if (window.dataLayer) window.dataLayer.push({ event: "clique_whatsapp", servico: a.getAttribute("data-wa") });
    });
  });

  /* Header ao rolar */
  var header = document.querySelector(".header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 10); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Menu mobile */
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("menu");
  if (burger && nav) {
    function fechar() { burger.setAttribute("aria-expanded", "false"); nav.classList.remove("is-open"); document.body.style.overflow = ""; }
    burger.addEventListener("click", function () {
      var aberto = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", String(!aberto));
      nav.classList.toggle("is-open", !aberto);
      document.body.style.overflow = aberto ? "" : "hidden";
    });
    nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", fechar); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechar(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 980) fechar(); });
  }

  /* Revelação suave */
  var itens = document.querySelectorAll(".rev");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    itens.forEach(function (el) { io.observe(el); });
  } else { itens.forEach(function (el) { el.classList.add("is-in"); }); }

  /* Ano no rodapé */
  document.querySelectorAll("[data-ano]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
});

/* Consentimento de cookies + mensuração (GTM ou GA4 só carregam após "Aceitar") */
var CHAVE_COOKIES = "dds_cookies";
function lerConsentimento() { try { return localStorage.getItem(CHAVE_COOKIES); } catch (e) { return null; } }
function salvarConsentimento(v) { try { localStorage.setItem(CHAVE_COOKIES, v); } catch (e) {} }

var mensuracaoCarregada = false;
function carregarMensuracao() {
  if (mensuracaoCarregada) return;
  window.dataLayer = window.dataLayer || [];
  if (CONFIG.gtmId) {
    mensuracaoCarregada = true;
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id=" + CONFIG.gtmId;
    document.head.appendChild(s);
  } else if (CONFIG.ga4Id) {
    mensuracaoCarregada = true;
    var g = document.createElement("script");
    g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + CONFIG.ga4Id;
    document.head.appendChild(g);
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", CONFIG.ga4Id, { anonymize_ip: true });
  }
}

if (lerConsentimento() === "aceito") carregarMensuracao();

document.addEventListener("DOMContentLoaded", function () {
  var aviso = document.getElementById("aviso-cookies");
  if (!aviso) return;
  function mostrar() { aviso.hidden = false; requestAnimationFrame(function () { aviso.classList.add("is-on"); }); }
  function esconder() { aviso.classList.remove("is-on"); setTimeout(function () { aviso.hidden = true; }, 300); }
  if (!lerConsentimento()) mostrar();
  aviso.querySelectorAll("[data-cookies]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-cookies");
      salvarConsentimento(v);
      if (window.gtag) {
        window.gtag("consent", "update", { analytics_storage: v === "aceito" ? "granted" : "denied" });
        window.dataLayer.push({ event: "consentimento_cookies", escolha: v });
      }
      if (v === "aceito") carregarMensuracao();
      esconder();
    });
  });
  document.querySelectorAll("[data-cookies-reabrir]").forEach(function (b) {
    b.addEventListener("click", mostrar);
  });
});
