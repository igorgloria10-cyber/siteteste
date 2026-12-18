/**
 * Landing page — Do Zero ao Primeiro Produto Digital com IA
 * - Scroll reveal (leve)
 * - FAQ com um item aberto por vez
 * - CTA mobile aparece após rolar
 * - Ano automático
 * - CONFIG: personalize link e preço em um só lugar
 */
(function () {
  "use strict";

  // ==========================================================
  // CONFIGURAÇÃO RÁPIDA (edite aqui)
  // ==========================================================
  const CONFIG = {
    // Cole aqui o link de checkout da Cakto (o mesmo que você usa no produto)
    checkoutUrl: "https://SEU-LINK-DA-CAKTO-AQUI",

    // Preço exibido na página (deixe como string para controlar o formato)
    priceCurrent: "R$ 47,00",
    priceOld: "R$ 97,00",
    installments: "ou 10x de R$ 5,58 no cartão",

    // Texto auxiliar abaixo do preço
    priceNote: "Pagamento único · acesso imediato"
  };
  // ==========================================================

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  // Ano no rodapé
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Aplicar config de preço e link
  function applyConfig() {
    var buyBtn = $("#buy-btn");
    if (buyBtn && CONFIG.checkoutUrl) {
      buyBtn.setAttribute("href", CONFIG.checkoutUrl);
      // Se ainda for placeholder, abre aviso suave no console (não quebra a página)
      if (CONFIG.checkoutUrl.indexOf("SEU-LINK") !== -1) {
        buyBtn.setAttribute("data-placeholder", "true");
      }
    }

    var priceCurrent = $("#price-current");
    var priceOld = $("#price-old");
    var installments = $("#price-installments");
    var priceNote = $("#price-note");
    var mobilePrice = $("#mobile-price");
    var heroPriceOld = $("#hero-price-old");
    var heroPriceNow = $("#hero-price-now");

    if (priceCurrent) priceCurrent.textContent = CONFIG.priceCurrent;
    if (mobilePrice) mobilePrice.textContent = CONFIG.priceCurrent;
    if (priceOld) priceOld.textContent = CONFIG.priceOld;
    if (priceNote) priceNote.textContent = CONFIG.priceNote;
    if (heroPriceOld) heroPriceOld.textContent = CONFIG.priceOld;
    if (heroPriceNow) heroPriceNow.textContent = CONFIG.priceCurrent;

    if (installments) {
      if (CONFIG.installments && CONFIG.installments.trim()) {
        installments.textContent = CONFIG.installments;
        installments.style.display = "";
      } else {
        installments.textContent = "";
        installments.style.display = "none";
      }
    }

    // Se não houver preço antigo, esconde a linha
    var oldLine = priceOld ? priceOld.closest(".price-old") : null;
    if (oldLine) {
      oldLine.style.display = CONFIG.priceOld && CONFIG.priceOld.trim() ? "" : "none";
    }
  }

  // Scroll reveal
  function initReveal() {
    var items = $all(".reveal");
    if (!items.length) return;

    // Se o usuário prefere movimento reduzido ou não há IntersectionObserver, mostra tudo
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("visible"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    items.forEach(function (el) { io.observe(el); });
  }

  // FAQ: deixa só um aberto por vez (mais limpo)
  function initFaq() {
    var items = $all(".faq-item");
    if (!items.length) return;
    items.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item && other.open) other.open = false;
        });
      });
    });
  }

  // CTA mobile: aparece quando o hero sai da tela e some perto da oferta/rodapé
  function initMobileCta() {
    var bar = $("#mobile-cta");
    var hero = $(".hero");
    var offer = $("#oferta");
    if (!bar || !hero) return;

    var heroSeen = true;
    var offerSeen = false;

    function update() {
      var show = !heroSeen && !offerSeen;
      bar.classList.toggle("visible", show);
      bar.setAttribute("aria-hidden", show ? "false" : "true");
    }

    if (!("IntersectionObserver" in window)) {
      // fallback simples
      window.addEventListener("scroll", function () {
        var y = window.scrollY || window.pageYOffset;
        var heroH = hero.offsetHeight || 600;
        var offerTop = offer ? offer.getBoundingClientRect().top + y : Infinity;
        var show = y > heroH - 120 && y < offerTop - window.innerHeight + 120;
        bar.classList.toggle("visible", show);
      }, { passive: true });
      return;
    }

    var heroIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { heroSeen = e.isIntersecting; update(); });
    }, { threshold: 0.15 });
    heroIO.observe(hero);

    if (offer) {
      var offerIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { offerSeen = e.isIntersecting; update(); });
      }, { threshold: 0.1 });
      offerIO.observe(offer);
    }
  }

  // Smooth scroll com compensação (fallback para browsers sem scroll-behavior smooth nativo em âncoras)
  function initSmoothAnchors() {
    // Navegação nativa já funciona por CSS; aqui garantimos comportamento consistente
    $all('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (!id || id === "#") return;
        var target = $(id);
        if (!target) return;
        // Deixa o comportamento nativo quando o browser suporta bem; mas previne salto brusco
        e.preventDefault();
        var top = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - 24;
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: Math.max(top, 0), behavior: reduce ? "auto" : "smooth" });
        // atualiza hash sem salto
        history.pushState(null, "", id);
      });
    });
  }

  // Aviso amigável se o link da Cakto ainda não foi configurado
  function initCheckoutGuard() {
    var buyBtn = $("#buy-btn");
    if (!buyBtn) return;
    buyBtn.addEventListener("click", function (e) {
      var href = buyBtn.getAttribute("href") || "";
      if (href.indexOf("SEU-LINK") !== -1) {
        e.preventDefault();
        // Scroll suave até a oferta para o dono perceber o placeholder (sem alert intrusivo)
        var note = $(".offer-safe");
        if (note) {
          note.textContent = "⚠️ Configure o link da Cakto no arquivo script.js (CONFIG.checkoutUrl).";
          note.style.background = "#FFF4E8";
          note.style.color = "#8A4B16";
        }
      }
    });
  }

  function init() {
    applyConfig();
    initReveal();
    initFaq();
    initMobileCta();
    initSmoothAnchors();
    initCheckoutGuard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
