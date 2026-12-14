// script.js
document.addEventListener('DOMContentLoaded', () => {

    // Reveal page content as it enters the viewport and respect motion preferences.
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const header = document.querySelector('header');
    const revealSelectors = [
        '.hero-text h1',
        '.hero-text p',
        '.hero-buttons',
        '.hero-image',
        '.page-hero-copy > h1',
        '.page-hero-copy > p',
        '.page-hero-actions',
        '.page-hero-tags',
        '.page-hero-art',
        '.hero > .container > h1',
        '.hero > .container > p',
        '.hero > .container > img',
        '.section-title',
        '.product-tools',
        '.grid-3 > .card',
        '.grid-3 > div:not(.card)',
        '.grid-2 > .card',
        '.grid-2 > div',
        '.product-grid > .product-card',
        '.stat-item',
        '.footer-col',
        '.footer-bottom'
    ].join(', ');
    const revealItems = document.querySelectorAll(revealSelectors);
    let revealObserver;

    if (!prefersReducedMotion) {
        document.body.classList.add('motion-ready');

        document.querySelectorAll('.grid-3, .grid-2, .product-grid, .footer-grid').forEach(group => {
            Array.from(group.children).forEach((item, index) => {
                item.style.setProperty('--motion-delay', `${Math.min(index * 90, 450)}ms`);
            });
        });

        revealItems.forEach(item => item.setAttribute('data-motion', 'reveal'));

        if ('IntersectionObserver' in window) {
            revealObserver = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        revealObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

            revealItems.forEach(item => revealObserver.observe(item));
        } else {
            revealItems.forEach(item => item.classList.add('is-visible'));
        }
    }

    let scrollUpdatePending = false;
    const updateScrollState = () => {
        if (scrollUpdatePending) return;
        scrollUpdatePending = true;

        window.requestAnimationFrame(() => {
            scrollUpdatePending = false;
            const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollProgress = scrollableHeight > 0
                ? Math.min((window.scrollY / scrollableHeight) * 100, 100)
                : 0;

            if (revealObserver) {
                revealItems.forEach(item => {
                    if (!item.classList.contains('is-visible') && item.getBoundingClientRect().bottom < 0) {
                        item.classList.add('is-visible');
                        revealObserver.unobserve(item);
                    }
                });
            }

            if (header) {
                header.classList.toggle('is-scrolled', window.scrollY > 16);
                header.style.setProperty('--scroll-progress', `${scrollProgress}%`);
            }
        });
    };

    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();
    
    // 1. Menú Hamburguesa Móvil
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = menuToggle.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // 2. Indicador de Página Activa
    const currentPath = window.location.pathname;
    const navItems = document.querySelectorAll('.nav-links a');
    
    navItems.forEach(link => {
        // Extraemos el nombre del archivo del href
        const linkPath = link.getAttribute('href');
        if (currentPath.includes(linkPath) || (currentPath.endsWith('/') && linkPath === 'index.html')) {
            link.classList.add('active');
        }
    });

    // Product catalog search, category filters, and accessible quick view.
    const productGrid = document.querySelector('.product-grid');

    if (productGrid) {
        const productCards = Array.from(productGrid.querySelectorAll('.product-card'));
        const searchInput = document.getElementById('product-search');
        const filterButtons = document.querySelectorAll('.product-filter');
        const resultsMessage = document.getElementById('product-results');
        const emptyState = document.getElementById('product-empty-state');
        const productDialog = document.getElementById('product-dialog');
        const dialogImage = productDialog.querySelector('.product-dialog-image');
        const dialogTitle = document.getElementById('product-dialog-title');
        const dialogClose = productDialog.querySelector('.product-dialog-close');
        let selectedCategory = 'all';

        const normalizeSearchText = value => value
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();

        const updateProductList = () => {
            const query = normalizeSearchText(searchInput.value);
            let visibleCount = 0;

            productCards.forEach(card => {
                const categoryMatches = selectedCategory === 'all' || card.dataset.category === selectedCategory;
                const searchableText = normalizeSearchText(`${card.querySelector('h3').textContent} ${card.querySelector('img').alt}`);
                const matches = categoryMatches && searchableText.includes(query);

                card.hidden = !matches;
                if (matches) {
                    card.classList.add('is-visible');
                    visibleCount += 1;
                }
            });

            resultsMessage.textContent = `Mostrando ${visibleCount} de ${productCards.length} productos`;
            emptyState.hidden = visibleCount > 0;
        };

        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                selectedCategory = button.dataset.category;
                filterButtons.forEach(filter => {
                    const isSelected = filter === button;
                    filter.classList.toggle('is-active', isSelected);
                    filter.setAttribute('aria-pressed', String(isSelected));
                });
                updateProductList();
            });
        });

        searchInput.addEventListener('input', updateProductList);
        resultsMessage.textContent = `Mostrando ${productCards.length} productos`;

        productCards.forEach(card => {
            card.querySelector('.product-preview').addEventListener('click', () => {
                const image = card.querySelector('img');
                dialogTitle.textContent = card.querySelector('h3').textContent;
                dialogImage.src = image.src;
                dialogImage.alt = image.alt;
                productDialog.showModal();
            });
        });

        dialogClose.addEventListener('click', () => productDialog.close());
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && productDialog.open) {
                productDialog.close();
            }
        });
        productDialog.addEventListener('click', event => {
            if (event.target === productDialog) {
                productDialog.close();
            }
        });
    }

    // 3. Acordeón de Preguntas Frecuentes (FAQ)
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const currentItem = question.parentElement;
            
            // Cerrar todos los demás
            document.querySelectorAll('.faq-item').forEach(item => {
                if (item !== currentItem) {
                    item.classList.remove('active');
                    item.querySelector('i').style.transform = 'rotate(0deg)';
                }
            });

            // Alternar el actual
            currentItem.classList.toggle('active');
            const icon = question.querySelector('i');
            if (currentItem.classList.contains('active')) {
                icon.style.transform = 'rotate(180deg)';
                icon.style.transition = 'transform 0.3s ease';
            } else {
                icon.style.transform = 'rotate(0deg)';
            }
        });
    });

    // 4. Validación Básica Formulario Contacto
    const contactForm = document.getElementById('contact-form');
    
    if (contactForm) {
        const contactStatus = document.getElementById('contact-status');
        const submitButton = contactForm.querySelector('button[type="submit"]');

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (contactForm.action.includes('TU_ID_DE_FORMULARIO')) {
                contactStatus.textContent = 'Configura la URL de tu formulario de Formspree antes de enviar solicitudes.';
                return;
            }

            submitButton.disabled = true;
            contactStatus.textContent = 'Enviando tu solicitud...';

            try {
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: new FormData(contactForm),
                    headers: { Accept: 'application/json' }
                });

                if (!response.ok) {
                    contactStatus.textContent = 'No se pudo enviar la solicitud. Revisa la configuración de Formspree e inténtalo de nuevo.';
                    return;
                }

                contactForm.reset();
                contactStatus.textContent = '¡Gracias! Recibimos tu solicitud y nos pondremos en contacto pronto.';
            } catch (error) {
                contactStatus.textContent = 'Ocurrió un error de conexión al enviar la solicitud. Inténtalo de nuevo.';
            } finally {
                submitButton.disabled = false;
            }
        });
    }
});