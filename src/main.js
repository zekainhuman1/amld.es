// import './normalize.min.css';
// import './style.min.css';

document.addEventListener("DOMContentLoaded", function () {
    const content = document.querySelector(".reviews__content");
    const items = document.querySelectorAll(".reviews__item");
    const pagination = document.querySelector(".reviews__pagination");
    const prevButton = document.querySelector(".reviews__nav--prev");
    const nextButton = document.querySelector(".reviews__nav--next");

    let currentIndex = 0;
    let interval;

    const reviewsFragment = document.createDocumentFragment();
    items.forEach((_, index) => {
        const dot = document.createElement("div");
        dot.classList.add("reviews__dot");
        if (index === 0) dot.classList.add("active");
        dot.addEventListener("click", () => {
            currentIndex = index;
            updateCarousel();
        });
        reviewsFragment.appendChild(dot);

        items[index].addEventListener("click", () => {
            currentIndex = index;
            updateCarousel();
        });
    });
    if (pagination) pagination.appendChild(reviewsFragment);
    const reviewDots = pagination ? pagination.querySelectorAll(".reviews__dot") : [];

    function updateCarousel() {
        if (!content) return;
        content.style.transform = `translateX(-${currentIndex * 100}%)`;
        reviewDots.forEach((dot, index) => {
            dot.classList.toggle("active", index === currentIndex);
        });
    }

    function nextItem() {
        if (!items.length) return;
        currentIndex = (currentIndex + 1) % items.length;
        updateCarousel();
    }

    function prevItem() {
        if (!items.length) return;
        currentIndex = (currentIndex - 1 + items.length) % items.length;
        updateCarousel();
    }

    function startAutoScroll() {
        interval = setInterval(nextItem, 5000);
    }

    function stopAutoScroll() {
        clearInterval(interval);
    }

    if (nextButton) {
        nextButton.addEventListener("click", () => {
            stopAutoScroll();
            nextItem();
            startAutoScroll();
        });
    }

    if (prevButton) {
        prevButton.addEventListener("click", () => {
            stopAutoScroll();
            prevItem();
            startAutoScroll();
        });
    }

    if (items.length) {
        startAutoScroll();
        requestAnimationFrame(updateCarousel);
    }

    const carouselContent = document.querySelector(".carousel__content");
    const carouselItems = document.querySelectorAll(".carousel__item");
    const carouselPagination = document.querySelector(".carousel__pagination");

    let carouselCurrentIndex = 0;

    const heroFragment = document.createDocumentFragment();
    carouselItems.forEach((_, index) => {
        const dot = document.createElement("div");
        dot.classList.add("carousel__dot");
        if (index === 0) dot.classList.add("active");
        dot.addEventListener("click", () => {
            carouselCurrentIndex = index;
            updateHeroCarousel();
        });
        heroFragment.appendChild(dot);

        carouselItems[index].addEventListener("click", () => {
            carouselCurrentIndex = index;
            updateHeroCarousel();
        });
    });
    if (carouselPagination) carouselPagination.appendChild(heroFragment);
    const carouselDots = carouselPagination ? carouselPagination.querySelectorAll(".carousel__dot") : [];

    function updateHeroCarousel() {
        if (!carouselContent) return;
        carouselContent.style.transform = `translateX(-${carouselCurrentIndex * 100}%)`;
        carouselDots.forEach((dot, index) => {
            dot.classList.toggle("active", index === carouselCurrentIndex);
        });
    }

    function nextHeroItem() {
        if (!carouselItems.length) return;
        carouselCurrentIndex = (carouselCurrentIndex + 1) % carouselItems.length;
        updateHeroCarousel();
    }

    if (carouselItems.length) {
        setInterval(nextHeroItem, 6000);
    }

    // Модальне вікно політики конфіденційності
    function toggleModal() {
        const modal = document.getElementById('privacyPolicyModal');
        if (!modal) return;
        const isExpanded = modal.getAttribute('aria-hidden') === 'false';
        modal.setAttribute('aria-hidden', isExpanded ? 'true' : 'false');
        const closeBtn = document.querySelector('.close');
        if (closeBtn) closeBtn.setAttribute('aria-expanded', String(!isExpanded));
        modal.style.display = isExpanded ? "none" : "block";
    }

    document.addEventListener("click", function (event) {
        const privacyTrigger = event.target.closest("a[href='#privacyPolicyModal']");
        if (privacyTrigger) {
            event.preventDefault();
            toggleModal();
        }
    });

    const closeModalBtn = document.getElementsByClassName("close")[0];
    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", function () {
            toggleModal();
        });
    }

    window.addEventListener("click", function (event) {
        const modal = document.getElementById("privacyPolicyModal");
        if (modal && event.target == modal) {
            toggleModal();
        }
    });

    // Ліниве завантаження Cloudflare Turnstile при наближенні до #contactUs або взаємодії з формою
    const contactSection = document.getElementById('contactUs');
    const contactForm = document.getElementById('contactForm');
    const turnstileContainer = document.getElementById('cfTurnstile') || document.querySelector('.cf-turnstile');
    let turnstileLoaded = false;
    let turnstileRendered = false;

    function renderTurnstileWidget() {
        if (turnstileRendered || !turnstileContainer || !window.turnstile) return;
        const sitekey = turnstileContainer.getAttribute('data-sitekey');
        if (!sitekey) return;
        turnstileRendered = true;
        window.turnstile.render(turnstileContainer, {
            sitekey: sitekey,
            'error-callback': function () {
                const err = document.getElementById('errorMessage');
                if (err && !err.textContent) {
                    err.textContent = "Verification widget failed to load. Please refresh or contact us via WhatsApp.";
                    err.style.color = 'red';
                }
                return true;
            }
        });
    }

    function loadTurnstile() {
        if (turnstileLoaded || !turnstileContainer) return;
        turnstileLoaded = true;

        if (window.turnstile) {
            renderTurnstileWidget();
            return;
        }

        window.onTurnstileLoad = renderTurnstileWidget;
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
    }

    if (turnstileContainer) {
        if ('IntersectionObserver' in window && contactSection) {
            const observer = new IntersectionObserver((entries, obs) => {
                if (entries.some(entry => entry.isIntersecting)) {
                    loadTurnstile();
                    obs.disconnect();
                }
            }, { rootMargin: '300px 0px' });
            observer.observe(contactSection);
        } else {
            loadTurnstile();
        }

        if (contactForm) {
            contactForm.addEventListener('focusin', loadTurnstile, { once: true });
            contactForm.addEventListener('pointerdown', loadTurnstile, { once: true });
        }
    }

    // Пошта
    if (contactForm) {
        contactForm.addEventListener('submit', async function (event) {
            event.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const phone = document.getElementById("phone").value.trim();
            const privacyChecked = document.getElementById('privacyPolicy').checked;
            const errorElem = document.getElementById('errorMessage');

            errorElem.textContent = '';
            errorElem.style.color = '';

            if (!name) {
                errorElem.textContent = "Name is required.";
                errorElem.style.color = 'red';
                return;
            }

            if (!email && !phone) {
                errorElem.textContent = "Either email or phone is required.";
                errorElem.style.color = 'red';
                return;
            }

            if (email && !/^[^\s@]+@[^\s@.]+\.[^\s@.]{2,}$/.test(email)) {
                errorElem.textContent = "Invalid email format.";
                errorElem.style.color = 'red';
                return;
            }

            if (phone && !/^\d{10,}$/.test(phone)) {
                errorElem.textContent = "Phone must contain at least 10 digits.";
                errorElem.style.color = 'red';
                return;
            }

            if (!privacyChecked) {
                errorElem.textContent = "You must agree to the privacy policy.";
                errorElem.style.color = 'red';
                return;
            }

            loadTurnstile();
            const turnstileField = this.querySelector('[name="cf-turnstile-response"]');
            const turnstileToken = turnstileField ? turnstileField.value : '';

            if (!turnstileToken) {
                errorElem.textContent = "Verification failed. Please try again.";
                errorElem.style.color = 'red';
                return;
            }

            const honeypot = document.getElementById('website').value;
            if (honeypot) {
                errorElem.textContent = "Spam detected.";
                errorElem.style.color = 'red';
                return;
            }

            const formData = new FormData(this);

            try {
                const response = await fetch('/contact.php', {
                    method: 'POST',
                    body: formData
                });

                const result = await response.json();

                if (result.success) {
                    this.reset();
                    errorElem.textContent = "Message sent successfully!";
                    errorElem.style.color = 'green';
                    trackEvent('generate_lead', {
                        event_category: 'lead',
                        form_id: 'contactForm',
                        page_path: window.location.pathname,
                        page_language: pageLang
                    });
                } else {
                    errorElem.textContent = result.error || "An error occurred.";
                    errorElem.style.color = 'red';
                }
            } catch (err) {
                errorElem.textContent = "The server is not responding. Please try again later.";
                errorElem.style.color = 'red';
            }
        });
    }

    // керування бургер-меню
    const burgerMenu = document.querySelector('.burger-menu');
    const navMenu = document.querySelector('.nav__menu');
    const burgerLines = document.querySelectorAll('.burger-menu__line');

    if (burgerMenu && navMenu) {
        burgerMenu.addEventListener('click', () => {
            navMenu.classList.toggle('nav__menu--open');
            burgerLines.forEach(line => line.classList.toggle('burger-menu__line--open'));
        });
    }

    // керування станом кнопки submit
    const privacyPolicyCheckbox = document.getElementById('privacyPolicy');
    const submitButton = document.querySelector('.contactUs__button');

    if (privacyPolicyCheckbox && submitButton) {
        privacyPolicyCheckbox.addEventListener('change', function () {
            submitButton.disabled = !this.checked;
        });
    }

    const languageButton = document.getElementById("languageSwitcher");
    if (languageButton) {
        languageButton.addEventListener("click", function () {
            const path = window.location.pathname.replace(/\/+$/, "") || "/";
            let newPath;
            if (path === "/en") {
                newPath = "/";
            } else if (path.startsWith("/en/")) {
                newPath = path.slice(3) || "/";
            } else if (path === "/") {
                newPath = "/en";
            } else {
                newPath = "/en" + path;
            }
            localStorage.setItem("selectedLanguage", newPath);
            window.location.href = newPath;
        });
    }

    // Обробники натискання на кнопки "Show more"
    const showMoreMap = [
        ["showMoreBtnServices", "services"],
        ["showMoreBtnAboutUs", "aboutUs"],
        ["showMoreBtnAdvantages", "advantages"],
        ["showMoreBtnTechMeans", "techMeans"],
        ["showMoreBtnWorkProces", "workProces"],
        ["showMoreBtnDangerous", "dangerous"],
        ["showMoreBtnReviews", "reviews"]
    ];

    showMoreMap.forEach(([btnId, sectionId]) => {
        const btn = document.getElementById(btnId);
        const section = document.getElementById(sectionId);
        if (btn && section) {
            btn.addEventListener("click", function () {
                section.classList.remove("section-hiden");
                this.style.display = "none";
            });
        }
    });

    // GA4, Consent Mode v2 (GDPR / AEPD) та події конверсій
    const GA_MEASUREMENT_ID = 'G-4D77SR04G2';
    const CONSENT_STORAGE_KEY = 'amld_cookie_consent';
    const pageLang = (document.documentElement.lang || '').toLowerCase().startsWith('en') ? 'en' : 'es';
    let gaInitialized = false;

    function ensureGtagStub() {
        window.dataLayer = window.dataLayer || [];
        if (typeof window.gtag !== 'function') {
            window.gtag = function () {
                window.dataLayer.push(arguments);
            };
        }
        return window.gtag;
    }

    function enableAnalytics() {
        const gtag = ensureGtagStub();
        if (!gaInitialized) {
            gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied',
                wait_for_update: 500
            });
            gtag('consent', 'update', {
                ad_storage: 'granted',
                ad_user_data: 'granted',
                ad_personalization: 'granted',
                analytics_storage: 'granted'
            });
            gtag('js', new Date());
            gtag('config', GA_MEASUREMENT_ID);

            const gaScript = document.createElement('script');
            gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
            gaScript.async = true;
            document.head.appendChild(gaScript);
            gaInitialized = true;
        } else {
            gtag('consent', 'update', {
                ad_storage: 'granted',
                ad_user_data: 'granted',
                ad_personalization: 'granted',
                analytics_storage: 'granted'
            });
        }
    }

    function disableAnalytics() {
        if (!gaInitialized && typeof window.gtag !== 'function') return;
        const gtag = ensureGtagStub();
        gtag('consent', 'update', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'denied'
        });
    }

    function trackEvent(eventName, params) {
        if (localStorage.getItem(CONSENT_STORAGE_KEY) !== 'granted' || typeof window.gtag !== 'function') return;
        window.gtag('event', eventName, params);
    }

    function getClickLocation(element) {
        if (element.closest('header')) return 'header';
        if (element.closest('.hero, .page-hero')) return 'hero';
        if (element.closest('footer')) return 'footer';
        return 'body';
    }

    document.addEventListener('click', function (event) {
        const link = event.target.closest('a[href]');
        if (!link) return;
        const href = link.getAttribute('href') || '';
        const commonParams = {
            event_category: 'engagement',
            link_location: getClickLocation(link),
            page_path: window.location.pathname,
            page_language: pageLang
        };

        if (href.includes('wa.me/')) {
            trackEvent('whatsapp_click', commonParams);
        } else if (href.startsWith('tel:')) {
            trackEvent('phone_click', {
                ...commonParams,
                phone_number: href.slice(4)
            });
        } else if (href.startsWith('mailto:')) {
            trackEvent('email_click', commonParams);
        }
    });

    const cookieCopy = pageLang === 'en'
        ? {
            ariaLabel: 'Cookie preferences',
            message: 'We use analytics cookies (Google Analytics) to measure visits and improve our service.',
            policyLabel: 'Privacy Policy',
            reject: 'Reject',
            accept: 'Accept',
            footerLink: 'Cookies'
        }
        : {
            ariaLabel: 'Preferencias de cookies',
            message: 'Utilizamos cookies de análisis (Google Analytics) para medir las visitas y mejorar el servicio.',
            policyLabel: 'Política de Privacidad',
            reject: 'Rechazar',
            accept: 'Aceptar',
            footerLink: 'Cookies'
        };

    function showCookieBanner() {
        const existing = document.getElementById('cookieConsentBanner');
        if (existing) {
            existing.hidden = false;
            return;
        }

        const banner = document.createElement('aside');
        banner.id = 'cookieConsentBanner';
        banner.className = 'cookie-banner';
        banner.setAttribute('role', 'region');
        banner.setAttribute('aria-label', cookieCopy.ariaLabel);

        const inner = document.createElement('div');
        inner.className = 'cookie-banner__inner';

        const text = document.createElement('p');
        text.className = 'cookie-banner__text';
        text.textContent = cookieCopy.message + ' ';

        const policyLink = document.createElement('a');
        policyLink.className = 'cookie-banner__policy';
        policyLink.href = '#privacyPolicyModal';
        policyLink.textContent = cookieCopy.policyLabel;
        text.appendChild(policyLink);

        const actions = document.createElement('div');
        actions.className = 'cookie-banner__actions';

        const rejectBtn = document.createElement('button');
        rejectBtn.type = 'button';
        rejectBtn.className = 'cookie-banner__btn cookie-banner__btn--reject';
        rejectBtn.textContent = cookieCopy.reject;
        rejectBtn.addEventListener('click', function () {
            localStorage.setItem(CONSENT_STORAGE_KEY, 'denied');
            disableAnalytics();
            banner.hidden = true;
        });

        const acceptBtn = document.createElement('button');
        acceptBtn.type = 'button';
        acceptBtn.className = 'cookie-banner__btn cookie-banner__btn--accept';
        acceptBtn.textContent = cookieCopy.accept;
        acceptBtn.addEventListener('click', function () {
            localStorage.setItem(CONSENT_STORAGE_KEY, 'granted');
            enableAnalytics();
            banner.hidden = true;
        });

        actions.appendChild(rejectBtn);
        actions.appendChild(acceptBtn);
        inner.appendChild(text);
        inner.appendChild(actions);
        banner.appendChild(inner);
        document.body.appendChild(banner);
    }

    const footerNav = document.querySelector('.footer__nav');
    if (footerNav) {
        const cookieSettingsBtn = document.createElement('button');
        cookieSettingsBtn.type = 'button';
        cookieSettingsBtn.className = 'footer__cookie-btn';
        cookieSettingsBtn.textContent = cookieCopy.footerLink;
        cookieSettingsBtn.addEventListener('click', showCookieBanner);
        footerNav.appendChild(cookieSettingsBtn);
    }

    const savedConsent = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (savedConsent === 'granted') {
        enableAnalytics();
    } else if (savedConsent !== 'denied') {
        showCookieBanner();
    }
});
