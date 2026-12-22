document.addEventListener("DOMContentLoaded", () => {
  // 1. Atualiza o ano automaticamente no rodapé
  const footer = document.querySelector("footer p.copyright");
  if (footer) {
    const anoAtual = new Date().getFullYear();
    footer.innerHTML = `&copy; ${anoAtual} Luan Silva &bull; Cantor Sertanejo &bull; Todos os direitos reservados.`;
  }

  // 2. Cabeçalho dinâmico ao rolar a página
  const header = document.querySelector("header");
  const atualizarHeader = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", atualizarHeader);
  atualizarHeader();

  // 3. Menu mobile (hambúrguer)
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("header nav");
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      nav.classList.toggle("open");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
      });
    });
  }

  // 4. Destaca o link do menu conforme a seção visível
  const secoes = document.querySelectorAll("section[id]");
  const linksMenu = document.querySelectorAll("header nav a");

  const atualizarMenuAtivo = () => {
    let secaoAtual = "";
    secoes.forEach((secao) => {
      const topoSecao = secao.offsetTop - 160;
      const alturaSecao = secao.offsetHeight;
      if (window.scrollY >= topoSecao && window.scrollY < topoSecao + alturaSecao) {
        secaoAtual = secao.getAttribute("id");
      }
    });

    linksMenu.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${secaoAtual}`);
    });
  };
  window.addEventListener("scroll", atualizarMenuAtivo);
  atualizarMenuAtivo();

  // 5. Animação suave de entrada ao rolar a página (scroll reveal)
  const elementosAnimados = document.querySelectorAll(
    ".sobre-grid, .audio-card, .foto-card, .video-card, .agenda-item, .material-card, .contato-box"
  );

  elementosAnimados.forEach((el, index) => {
    el.classList.add("reveal");
    el.style.transitionDelay = `${Math.min((index % 5) * 0.08, 0.35)}s`;
  });

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  elementosAnimados.forEach((el) => observador.observe(el));

  // 6. Player inteligente: pausa o outro áudio + limite de 30s na música autoral
  const audios = document.querySelectorAll("audio");
  audios.forEach((audio) => {
    const limiteSegundos = parseFloat(audio.dataset.limit || "0");
    const nota = audio.closest(".audio-card")?.querySelector(".audio-note");

    if (limiteSegundos > 0) {
      audio.addEventListener("timeupdate", () => {
        if (audio.currentTime >= limiteSegundos) {
          audio.pause();
          audio.currentTime = 0;
          if (nota) {
            nota.textContent = "Prévia autoral encerrada (limite de 30 segundos).";
          }
        }
      });

      audio.addEventListener("seeking", () => {
        if (audio.currentTime > limiteSegundos) {
          audio.currentTime = limiteSegundos;
          audio.pause();
          if (nota) {
            nota.textContent = "Disponível apenas prévia de 30 segundos desta música autoral.";
          }
        }
      });
    }

    audio.addEventListener("play", () => {
      audios.forEach((outro) => {
        if (outro !== audio) {
          outro.pause();
        }
      });
      document.querySelectorAll(".audio-card").forEach((c) => c.classList.remove("playing"));
      const card = audio.closest(".audio-card");
      if (card) card.classList.add("playing");
      if (nota && limiteSegundos > 0) {
        nota.textContent = "Tocando prévia de até 30 segundos.";
      }
    });

    audio.addEventListener("pause", () => {
      const card = audio.closest(".audio-card");
      if (card) card.classList.remove("playing");
    });

    audio.addEventListener("ended", () => {
      const card = audio.closest(".audio-card");
      if (card) card.classList.remove("playing");
    });
  });

  // 7. Lightbox da galeria de fotos (garante que abra ao clicar)
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxClose = document.getElementById("lightbox-close");

  if (lightbox && lightboxImg && lightboxClose) {
    document.querySelectorAll(".foto-card").forEach((card) => {
      const img = card.querySelector("img");
      if (!img) return;

      card.addEventListener("click", () => {
        const src = img.getAttribute("src");
        if (!src) return;
        lightboxImg.setAttribute("src", src);
        lightboxImg.setAttribute("alt", img.getAttribute("alt") || "Foto ampliada");
        lightbox.classList.add("open");
        document.body.style.overflow = "hidden";
      });
    });

    const fecharLightbox = () => {
      lightbox.classList.remove("open");
      lightboxImg.setAttribute("src", "");
      document.body.style.overflow = "";
    };

    lightboxClose.addEventListener("click", fecharLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) fecharLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") fecharLightbox();
    });
  }
});
