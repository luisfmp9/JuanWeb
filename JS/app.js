document.addEventListener('DOMContentLoaded', () => {
  const servicesGrid = document.getElementById('services-grid');
  const testimonialsGrid = document.getElementById('testimonials-grid');
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const quickForm = document.getElementById('quick-form');
  const serviceSelect = document.getElementById('q-service');

  // 1. Sticky Navbar Shadow
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // 2. Mobile Navigation Toggle
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen);
      menuToggle.classList.toggle('open', isOpen); // Añade/quita la animación de la X
    });
  }

  // 3. Smooth Scroll Reveal Observer
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  const initRevealElements = () => {
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  };

  // 4. Load Services & Testimonials from JSON/data.json
  if (servicesGrid || testimonialsGrid) {
    fetch('JSON/data.json')
      .then(response => {
        if (!response.ok) throw new Error('Could not load data.json');
        return response.json();
      })
      .then(data => {
        renderServices(data.services);
        renderTestimonials(data.testimonials);
        initRevealElements();
      })
      .catch(err => {
        console.error('Data load error:', err);
        initRevealElements();
      });
  } else {
    initRevealElements();
  }

  function renderServices(services) {
    if (!servicesGrid || !services) return;
    servicesGrid.innerHTML = services.map((service, index) => {
      const hasMinPrice =
        service.minPrice !== null &&
        service.minPrice !== undefined &&
        String(service.minPrice).trim() !== '' &&
        String(service.minPrice).trim().toUpperCase() !== 'N/A';

      const priceMarkup = hasMinPrice
        ? `
          <p>
            <span class="price-label">Starting at</span>
            <strong class="price-value">${service.minPrice}</strong>
          </p>
        `
        : '';

      return `
        <article class="service-card reveal" style="transition-delay: ${(index % 3) * 0.1}s">
          <header>
            <span class="service-cat">${service.category}</span>
            <h3>${service.title}</h3>
            <p>${service.description}</p>
            <ul class="service-features inline-check-list">
              ${service.features.map(feat => `<li>${feat}</li>`).join('')}
            </ul>
          </header>
          <footer class="service-price-box ${hasMinPrice ? '' : 'is-quote-only'}">
            ${priceMarkup}
            <button type="button" class="btn-select-service" data-service="${service.title}">
              Select Service
            </button>
          </footer>
        </article>
      `;
    }).join('');


    // --- CENTRAR AUTOMÁTICAMENTE LA ÚLTIMA TARJETA SI QUEDA SOLA ---
    const adjustOrphanCards = () => {
      const cards = servicesGrid.querySelectorAll('.service-card');
      if (cards.length === 0) return;

      // Limpiamos la clase por si acaso
      cards.forEach(card => card.classList.remove('is-centered-orphan'));

      // Damos un pequeño respiro para que el navegador calcule bien las alturas de las tarjetas
      setTimeout(() => {
        if (cards.length < 2) return;
        
        const lastCard = cards[cards.length - 1];
        
        // Verificamos si la última tarjeta está en una posición vertical (top) mayor que la tarjeta anterior
        // Esto indica 100% seguro que bajó sola a una nueva fila, sin importar las alturas de los textos.
        const lastCardTop = lastCard.getBoundingClientRect().top;
        const prevCardTop = cards[cards.length - 2].getBoundingClientRect().top;

        // Si la última está más abajo, significa que es un elemento huérfano en la última fila
        if (lastCardTop > prevCardTop + 10) {
          lastCard.classList.add('is-centered-orphan');
        }
      }, 50);
    };

    // Lo ejecutamos al cargar, tras un pequeño delay, y al cambiar el tamaño de ventana
    adjustOrphanCards();
    window.addEventListener('resize', adjustOrphanCards);

    document.querySelectorAll('.btn-select-service').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-service');
        if (serviceSelect) {
          for (const option of serviceSelect.options) {
            if (option.value.toLowerCase().includes(chosen.split(' ')[0].toLowerCase())) {
              serviceSelect.value = option.value;
              break;
            }
          }
        }
        document.getElementById('estimate').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => document.getElementById('q-name').focus(), 500);
      });
    });
  }

  function renderTestimonials(testimonials) {
    if (!testimonialsGrid || !testimonials) return;
    testimonialsGrid.innerHTML = testimonials.map((item, index) => `
      <figure class="testimonial-card reveal" style="transition-delay: ${index * 0.12}s">
        <div>
          <p class="stars" aria-label="5 out of 5 stars">★★★★★</p>
          <blockquote>"${item.text}"</blockquote>
        </div>
        <figcaption class="testimonial-author">
          <strong>${item.author}</strong>
          <span>${item.role}</span>
        </figcaption>
      </figure>
    `).join('');
  }

  // 5. Visual feedback on submit (Web3Forms handles actual POST & redirect)
  if (quickForm) {
    const phoneInput = document.getElementById('q-phone');
    const emailInput = document.getElementById('q-email');
    const errorMsg = document.getElementById('contact-error-msg');

    // Bloquear letras en el teléfono en tiempo real
    if (phoneInput) {
      phoneInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9+\-()\s]/g, '');
      });
    }

    quickForm.addEventListener('submit', (e) => {
      const phoneVal = phoneInput ? phoneInput.value.trim() : '';
      const emailVal = emailInput ? emailInput.value.trim() : '';

      if (errorMsg) errorMsg.style.display = 'none';

      // 1. Verificar que haya al menos teléfono o correo
      if (!phoneVal && !emailVal) {
        e.preventDefault();
        if (errorMsg) {
          errorMsg.textContent = 'Please provide at least a Phone Number or an Email Address so we can reach you.';
          errorMsg.style.display = 'block';
        }
        if (phoneInput) phoneInput.focus();
        return false;
      }

      // 2. Si ingresó correo, validar su formato
      if (emailVal) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailVal)) {
          e.preventDefault();
          if (errorMsg) {
            errorMsg.textContent = 'Please enter a valid email address (e.g., john@example.com).';
            errorMsg.style.display = 'block';
          }
          if (emailInput) emailInput.focus();
          return false;
        }
      }

      const submitBtn = quickForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending Request...';
      }
    });
  }

  // 6. Animación continua para las FAQ cada vez que se abren
  document.querySelectorAll('.faq-item').forEach(item => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        const p = item.querySelector('p');
        if (p) {
          p.style.animation = 'none';
          p.offsetHeight; // Truco para reiniciar el render del navegador (reflow)
          p.style.animation = 'fadeInFAQ 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards';
        }
      }
    });
  });
});