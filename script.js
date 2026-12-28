document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Scroll reveal using IntersectionObserver (performant & anchor-jump safe)
    const reveals = document.querySelectorAll('.reveal');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        reveals.forEach((el) => el.classList.add('active'));
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('active');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: '0px 0px -60px 0px', threshold: 0.05 }
        );
        reveals.forEach((el) => revealObserver.observe(el));
    }

    // Mobile navigation menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a');

    const setMenuOpen = (open) => {
        if (!hamburger || !navLinks) return;
        hamburger.classList.toggle('active', open);
        navLinks.classList.toggle('active', open);
        hamburger.setAttribute('aria-expanded', String(open));
    };

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            setMenuOpen(!navLinks.classList.contains('active'));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                setMenuOpen(false);
                hamburger.focus();
            }
        });
    }

    // Smooth scrolling for in-page anchor links and close mobile menu on click
    navItems.forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || !targetId.startsWith('#')) {
                setMenuOpen(false);
                return;
            }

            e.preventDefault();
            setMenuOpen(false);

            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: prefersReducedMotion ? 'auto' : 'smooth'
                });
            }
        });
    });

    // Portfolio category accordion (non-exclusive for side-by-side comparison & zero scroll jump)
    const portfolioCards = document.querySelectorAll('.portfolio-card');

    portfolioCards.forEach((card) => {
        const cardFront = card.querySelector('.card-front');
        const expandBtn = card.querySelector('.expand-btn');
        const dropdown = card.querySelector('.card-dropdown');

        const toggleCard = () => {
            const nextState = !card.classList.contains('active');
            card.classList.toggle('active', nextState);
            if (expandBtn) {
                expandBtn.setAttribute('aria-expanded', String(nextState));
            }
            if (dropdown) {
                dropdown.inert = !nextState;
            }
        };

        // Start collapsed dropdowns as inert so keyboard focus skips hidden controls
        if (dropdown) {
            dropdown.inert = true;
        }

        if (cardFront) {
            cardFront.addEventListener('click', (e) => {
                // Avoid triggering when clicking the preview media (opens lightbox)
                if (e.target.closest('.card-media')) return;
                toggleCard();
            });
        }
    });

    // Native <dialog> Lightbox Modal
    const modal = document.getElementById('image-modal');
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');

    const openLightbox = (img, titleText, descText) => {
        if (!img || !modal || !modalImg) return;
        modalImg.src = img.currentSrc || img.src;
        modalImg.alt = img.alt || titleText || 'Portfolio preview';
        if (modalTitle) modalTitle.textContent = titleText || '';
        if (modalDesc) modalDesc.textContent = descText || '';

        if (!modal.open) {
            modal.showModal();
        }
    };

    if (modal) {
        modal.addEventListener('close', () => {
            modal.returnValue = '';
            if (modalImg) {
                modalImg.removeAttribute('src');
                modalImg.alt = '';
            }
        });

        // Progressive-enhancement fallback for closedby="any" where unsupported (e.g., Safari)
        if (!('closedBy' in HTMLDialogElement.prototype)) {
            const isOutside = (e, dialog) => {
                const r = dialog.getBoundingClientRect();
                return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            };
            let pressedOutside = false;
            modal.addEventListener('pointerdown', (e) => {
                pressedOutside = isOutside(e, modal);
            });
            modal.addEventListener('pointerup', (e) => {
                if (pressedOutside && isOutside(e, modal)) {
                    modal.close();
                }
            });
        }
    }

    // Bind gallery items (click + keyboard Enter/Space)
    document.querySelectorAll('.gallery-item').forEach((item) => {
        const trigger = (e) => {
            e.stopPropagation();
            const img = item.querySelector('img');
            const title = item.querySelector('h5');
            const desc = item.querySelector('p');
            openLightbox(img, title ? title.textContent : '', desc ? desc.textContent : '');
        };

        item.addEventListener('click', trigger);
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                trigger(e);
            }
        });
    });

    // Bind card-front preview images to open in lightbox
    document.querySelectorAll('.card-media').forEach((media) => {
        const trigger = (e) => {
            e.stopPropagation();
            const img = media.querySelector('img');
            const cardInfo = media.parentElement ? media.parentElement.querySelector('.card-info') : null;
            const title = cardInfo ? cardInfo.querySelector('h3') : null;
            const desc = cardInfo ? cardInfo.querySelector('p') : null;
            openLightbox(img, title ? title.textContent : '', desc ? desc.textContent : '');
        };

        media.addEventListener('click', trigger);
        media.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                trigger(e);
            }
        });
    });
});
