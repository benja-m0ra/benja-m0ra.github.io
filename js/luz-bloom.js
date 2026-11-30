/* Luz & Bloom — navegación, carrusel, galería y WhatsApp.
   JavaScript puro; no requiere jQuery, Gulp ni un servidor de correo. */
(() => {
  'use strict';
  const toggle = document.querySelector('.navbar-toggler');
  const menu = document.querySelector('#navbarsExampleDefault');
  function setMenu(open) {
    if (!toggle || !menu) return;
    menu.classList.toggle('show', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu?.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.navbar')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  matchMedia('(min-width: 992px)').addEventListener('change', () => setMenu(false));
  document.querySelectorAll('#year').forEach(el => { el.textContent = new Date().getFullYear(); });
  const back = document.querySelector('#back-to-top');
  const updateBack = () => back?.classList.toggle('show', scrollY > 650);
  window.addEventListener('scroll', updateBack, { passive: true });
  updateBack();

  // Resalta los enlaces del menú conforme a la sección visible.
  const pageLinks = [...document.querySelectorAll('.navbar a.nav-link')].filter(a => a.getAttribute('href').startsWith('#'));
  if (pageLinks.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const current = entries.filter(e => e.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
      if (!current) return;
      pageLinks.forEach(a => {
        const active = a.hash === '#' + current.target.id;
        a.classList.toggle('active', active);
        if (active) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-105px 0px -35% 0px', threshold: [0, .1, .25, .5] });
    pageLinks.forEach(a => { const section = document.querySelector(a.hash); if (section) observer.observe(section); });
  }

  // Carrusel inicial: modifica estos datos para cambiar los textos y fotografías.
  const slides = [
    { title: 'Una pausa para ti.<br>Un momento para <em>florecer.</em>', eyebrow: 'NATURALEZA QUE ACOMPAÑA', copy: 'Velas, jabones y sales de baño hechos a mano, para encontrar bienestar en los pequeños momentos.', image: 'assets/Vela_4_carrusel.jpg', alt: 'Velas y jabones artesanales entre flores y lino', button: 'Descubre nuestros productos' },
    { title: 'Enciende la calma.<br>Disfruta lo <em>simple.</em>', eyebrow: 'CALIDEZ PARA TUS MOMENTOS', copy: 'Descubre nuestras velas artesanales y encuentra el aroma que acompañará tu próxima pausa.', image: 'assets/Vela_carrusel_1.jpg', alt: 'Velas artesanales encendidas con flores secas', button: 'Explora nuestras velas' },
    { title: 'Regala un instante.<br>Comparte <em>bienestar.</em>', eyebrow: 'EL DETALLE DE LO HECHO A MANO', copy: 'Jabones y sales de baño para llenar la rutina de aromas, texturas y pequeños detalles.', image: 'assets/Jabon_carrusel_1.jpg', alt: 'Jabones artesanales con pétalos', button: 'Encuentra tu próximo ritual' }
  ];
  const hero = document.querySelector('.hero');
  if (hero) {
    let selected = 0;
    let timer;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = motion.matches;
    let hover = false;
    let focus = false;
    const pause = document.querySelector('#pause');
    const dots = [...hero.querySelectorAll('.hero-dots button')];
    function show(index) {
      selected = (index + slides.length) % slides.length;
      const slide = slides[selected];
      document.querySelector('#hero-title').innerHTML = slide.title;
      document.querySelector('#hero-eyebrow').textContent = slide.eyebrow;
      document.querySelector('#hero-copy').textContent = slide.copy;
      document.querySelector('#hero-link').textContent = slide.button;
      const image = hero.querySelector('.hero-image');
      image.src = slide.image;
      image.alt = slide.alt;
      document.querySelector('#slide-number').textContent = `${selected + 1} / ${slides.length}`;
      dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === selected)));
    }
    function schedule() {
      clearInterval(timer);
      if (!paused && !hover && !focus && !document.hidden) timer = setInterval(() => show(selected + 1), 6500);
      pause.textContent = paused ? '▷' : 'II';
      pause.setAttribute('aria-label', paused ? 'Reanudar carrusel' : 'Pausar carrusel');
    }
    document.querySelector('#previous').addEventListener('click', () => { show(selected - 1); schedule(); });
    document.querySelector('#next').addEventListener('click', () => { show(selected + 1); schedule(); });
    dots.forEach((dot, index) => dot.addEventListener('click', () => { show(index); schedule(); }));
    pause.addEventListener('click', () => { paused = !paused; schedule(); });
    hero.addEventListener('mouseenter', () => { hover = true; schedule(); });
    hero.addEventListener('mouseleave', () => { hover = false; schedule(); });
    hero.addEventListener('focusin', () => { focus = true; schedule(); });
    hero.addEventListener('focusout', event => { if (!hero.contains(event.relatedTarget)) { focus = false; schedule(); } });
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', event => { if (event.matches) paused = true; schedule(); });
    hero.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault(); show(selected + (event.key === 'ArrowRight' ? 1 : -1)); schedule();
      }
    });
    schedule();
  }

  // Galería del template. Duplica una columna data-gallery en el HTML para agregar fotos.
  const photos = [...document.querySelectorAll('[data-gallery]')];
  const modal = document.querySelector('#lightbox');
  if (modal && photos.length) {
    let current = 0;
    let opener;
    let previousOverflow = '';
    function display(index) {
      current = (index + photos.length) % photos.length;
      const link = photos[current];
      const image = modal.querySelector('img');
      image.src = link.getAttribute('href');
      image.alt = link.querySelector('img').alt;
      document.querySelector('#lightbox-title').textContent = link.dataset.caption || image.alt;
      document.querySelector('#lightbox-count').textContent = `${current + 1} / ${photos.length}`;
    }
    photos.forEach((photo, index) => photo.addEventListener('click', event => {
      if (typeof modal.showModal !== 'function') return; // El enlace a la foto funciona sin dialog.
      event.preventDefault();
      opener = photo;
      display(index);
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      modal.showModal();
    }));
    document.querySelector('#close-lightbox').addEventListener('click', () => modal.close());
    document.querySelector('#lightbox-prev').addEventListener('click', () => display(current - 1));
    document.querySelector('#lightbox-next').addEventListener('click', () => display(current + 1));
    modal.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault(); display(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    modal.addEventListener('click', event => {
      if (event.target !== modal) return;
      const box = modal.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
    });
    modal.addEventListener('close', () => {
      document.body.style.overflow = previousOverflow;
      opener?.focus({ preventScroll: true });
    });
    // Deslizar la foto ampliada para ver la siguiente o anterior.
    let startX = null;
    const image = modal.querySelector('img');
    image.style.touchAction = 'pan-y pinch-zoom';
    image.addEventListener('pointerdown', event => { if (event.isPrimary && event.button === 0) startX = event.clientX; });
    image.addEventListener('pointerup', event => {
      if (startX !== null && Math.abs(event.clientX - startX) > 55) display(current + (event.clientX < startX ? 1 : -1));
      startX = null;
    });
    image.addEventListener('pointercancel', () => { startX = null; });
    image.addEventListener('dragstart', event => event.preventDefault());
  }

  // Contacto: prepara la consulta; el visitante confirma el envío en WhatsApp.
  const form = document.querySelector('#contact-form');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const name = form.elements.namedItem('name').value.trim();
    const interest = form.elements.namedItem('interest').value;
    const message = form.elements.namedItem('message').value.trim();
    if (!name) { form.elements.namedItem('name').focus(); return; }
    const text = `Hola, soy ${name}. Me interesa: ${interest}. ${message}`;
    window.open('https://wa.me/56930549400?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
  });
})();
