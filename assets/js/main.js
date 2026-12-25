document.addEventListener('DOMContentLoaded', () => {
    setupActiveNav();
    setupMobileNav();
    setupReveal();
    setupGalleryModal();
    setupQuickMessage();
    setupContactForm();
    initializeCommunityCarousel();
});

const CONTACT_WHATSAPP = '256780204995';
const CONTACT_EMAIL = 'mubirueltonfelix@gmail.com';

function setupActiveNav() {
    const path = window.location.pathname.toLowerCase();
    let key = 'home';

    if (path.includes('/blog/')) key = 'blog';
    else if (path.includes('/projects/')) key = 'projects';
    else if (path.includes('/gallery/')) key = 'events';
    else if (path.includes('/contact/')) key = 'contact';

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.key === key);
    });
}

function initializeCommunityCarousel() {
    const carousel = document.querySelector('[data-carousel="community-roles"]');

    if (!carousel) {
        return;
    }

    const track = carousel.querySelector('.carousel-track');
    const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
    const prevButton = carousel.querySelector('[data-carousel-prev]');
    const nextButton = carousel.querySelector('[data-carousel-next]');
    const dots = Array.from(carousel.querySelectorAll('.carousel-dot'));
    const intervalMs = 4000;

    if (!track || !slides.length) {
        return;
    }

    let activeIndex = 0;
    let intervalId = null;

    const render = () => {
        track.style.transform = `translateX(-${activeIndex * 100}%)`;

        slides.forEach((slide, index) => {
            slide.classList.toggle('is-active', index === activeIndex);
        });

        dots.forEach((dot, index) => {
            dot.classList.toggle('is-active', index === activeIndex);
            dot.setAttribute('aria-pressed', index === activeIndex ? 'true' : 'false');
        });
    };

    const goToSlide = (index) => {
        activeIndex = (index + slides.length) % slides.length;
        render();
    };

    const nextSlide = () => goToSlide(activeIndex + 1);
    const prevSlide = () => goToSlide(activeIndex - 1);

    const startAutoplay = () => {
        stopAutoplay();
        intervalId = window.setInterval(nextSlide, intervalMs);
    };

    const stopAutoplay = () => {
        if (intervalId) {
            window.clearInterval(intervalId);
            intervalId = null;
        }
    };

    if (prevButton) {
        prevButton.addEventListener('click', prevSlide);
    }

    if (nextButton) {
        nextButton.addEventListener('click', nextSlide);
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => goToSlide(index));
    });

    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);
    carousel.addEventListener('focusin', stopAutoplay);
    carousel.addEventListener('focusout', startAutoplay);

    render();
    startAutoplay();
}

function setupMobileNav() {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    const navShell = document.querySelector('.site-nav');

    if (!hamburger || !navLinks) return;

    const closeMenu = () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    };

    const syncNavState = () => {
        if (!navShell) {
            return;
        }

        navShell.classList.toggle('is-scrolled', window.scrollY > 80);
    };

    syncNavState();
    window.addEventListener('scroll', syncNavState, { passive: true });

    hamburger.addEventListener('click', () => {
        const isOpen = navLinks.classList.contains('open');

        navLinks.classList.toggle('open');
        hamburger.classList.toggle('active');
        hamburger.setAttribute('aria-expanded', String(!isOpen));
        document.body.style.overflow = isOpen ? '' : 'hidden';
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            closeMenu();
        }
    });
}

function setupReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    if (!revealElements.length) return;

    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 }
    );

    revealElements.forEach(element => observer.observe(element));
}

function setupGalleryModal() {
    const modal = document.getElementById('galleryModal');
    const modalImage = document.getElementById('galleryModalImage');
    if (!modal || !modalImage) return;

    document.querySelectorAll('.gallery-item img').forEach(image => {
        image.addEventListener('click', () => {
            modalImage.src = image.src;
            modalImage.alt = image.alt;
            modal.classList.add('open');
        });
    });

    const closeButton = modal.querySelector('.modal-close');
    if (closeButton) {
        closeButton.addEventListener('click', () => modal.classList.remove('open'));
    }

    modal.addEventListener('click', event => {
        if (event.target === modal) modal.classList.remove('open');
    });
}

function openWhatsAppOrFallbackToEmail({
    name = '',
    email = '',
    organization = '',
    inquiryType = '',
    message = '',
    subject = 'Portfolio Message',
    channel = 'whatsapp'
}) {
    const headerLines = [
        name ? `Name: ${name}` : '',
        email ? `Email: ${email}` : '',
        organization ? `Organization: ${organization}` : '',
        inquiryType ? `Inquiry Type: ${inquiryType}` : ''
    ].filter(Boolean);
    const bodyText = message || 'Hello Mubiru, I would like to connect.';
    const composedMessage = headerLines.length ? `${headerLines.join('\n')}\n\n${bodyText}` : bodyText;

    if (channel === 'email') {
        const mailSubject = encodeURIComponent(subject);
        const mailBody = encodeURIComponent(composedMessage);
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;
        return { method: 'email', mailtoUrl: `mailto:${CONTACT_EMAIL}?subject=${mailSubject}&body=${mailBody}` };
    }

    const whatsappUrl = `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(composedMessage)}`;
    const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    const mailSubject = encodeURIComponent(subject);
    const mailBody = encodeURIComponent(composedMessage);
    const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;

    if (!popup) {
        window.location.href = mailtoUrl;
        return { method: 'email-fallback', mailtoUrl };
    }

    return { method: 'whatsapp', whatsappUrl, mailtoUrl };
}

function setupQuickMessage() {
    const quickMessageLink = document.getElementById('quickMessageLink');
    if (!quickMessageLink) return;

    quickMessageLink.addEventListener('click', event => {
        event.preventDefault();
        openWhatsAppOrFallbackToEmail({
            subject: 'Portfolio Quick Message',
            message: 'Hello Mubiru, I would like to discuss a collaboration opportunity.'
        });
    });
}

function setupContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const statusEl = document.getElementById('contactStatus');

    form.addEventListener('submit', event => {
        event.preventDefault();
        const name = form.querySelector('[name="name"]')?.value.trim() || '';
        const email = form.querySelector('[name="email"]')?.value.trim() || '';
        const organization = form.querySelector('[name="organization"]')?.value.trim() || '';
        const inquiryType = form.querySelector('[name="inquiryType"]')?.value.trim() || '';
        const customSubject = form.querySelector('[name="subject"]')?.value.trim() || '';
        const message = form.querySelector('[name="message"]')?.value.trim() || '';
        const channelInput = form.querySelector('[name="channel"]:checked') || form.querySelector('[name="channel"]');
        const channel = channelInput ? channelInput.value : 'whatsapp';

        if (!name || !email || !message) return;

        const result = openWhatsAppOrFallbackToEmail({
            name,
            email,
            organization,
            inquiryType,
            message,
            subject: customSubject || (inquiryType ? `[${inquiryType}] Inquiry from ${name}` : `Portfolio inquiry from ${name}`),
            channel
        });

        if (statusEl) {
            statusEl.style.display = 'block';
            if (result.method === 'whatsapp') {
                statusEl.innerHTML = `Opening WhatsApp with your message ready to send. Prefer email? <a href="${result.mailtoUrl}" style="color:var(--accent);text-decoration:underline;">Open in mail app instead</a>.`;
            } else {
                statusEl.innerHTML = `Opening your email app addressed to <strong style="color:var(--accent);">${CONTACT_EMAIL}</strong>. If no mail client opens, copy <code>${CONTACT_EMAIL}</code> from the card on the right.`;
            }
        }
    });
}