// import './normalize.min.css';
// import './style.min.css';

document.addEventListener("DOMContentLoaded", function () {
    const rawLang = (document.documentElement.lang || '').toLowerCase().slice(0, 2);
    const pageLang = ['es', 'en', 'uk', 'ru'].includes(rawLang) ? rawLang : 'es';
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

    // Модальне вікно політики конфіденційності з focus trap, Escape та поверненням фокусу
    const privacyModal = document.getElementById('privacyPolicyModal');
    const closeModalBtn = privacyModal ? privacyModal.querySelector('.close') : document.querySelector('.close');
    let lastFocusedBeforeModal = null;

    function getModalFocusableElements() {
        if (!privacyModal) return [];
        return Array.from(privacyModal.querySelectorAll(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter(el => el.offsetParent !== null);
    }

    function openModal(triggerEl) {
        if (!privacyModal) return;
        lastFocusedBeforeModal = triggerEl || document.activeElement;
        privacyModal.setAttribute('aria-hidden', 'false');
        privacyModal.setAttribute('aria-modal', 'true');
        if (closeModalBtn) closeModalBtn.setAttribute('aria-expanded', 'true');
        privacyModal.style.display = "block";
        document.body.style.overflow = "hidden";
        const focusables = getModalFocusableElements();
        const targetFocus = closeModalBtn || focusables[0] || privacyModal;
        requestAnimationFrame(() => targetFocus.focus());
    }

    function closeModal() {
        if (!privacyModal || privacyModal.getAttribute('aria-hidden') === 'true') return;
        privacyModal.setAttribute('aria-hidden', 'true');
        if (closeModalBtn) closeModalBtn.setAttribute('aria-expanded', 'false');
        privacyModal.style.display = "none";
        document.body.style.overflow = "";
        if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
            lastFocusedBeforeModal.focus();
            lastFocusedBeforeModal = null;
        }
    }

    document.addEventListener("click", function (event) {
        const privacyTrigger = event.target.closest("a[href='#privacyPolicyModal']");
        if (privacyTrigger) {
            event.preventDefault();
            if (privacyModal && privacyModal.getAttribute('aria-hidden') === 'false') {
                closeModal();
            } else {
                openModal(privacyTrigger);
            }
        }
    });

    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", closeModal);
    }

    window.addEventListener("click", function (event) {
        if (privacyModal && event.target === privacyModal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (!privacyModal || privacyModal.getAttribute('aria-hidden') !== 'false') return;
        if (event.key === "Escape") {
            event.preventDefault();
            closeModal();
            return;
        }
        if (event.key === "Tab") {
            const focusables = getModalFocusableElements();
            if (!focusables.length) {
                event.preventDefault();
                return;
            }
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (event.shiftKey) {
                if (document.activeElement === first || !privacyModal.contains(document.activeElement)) {
                    event.preventDefault();
                    last.focus();
                }
            } else if (document.activeElement === last || !privacyModal.contains(document.activeElement)) {
                event.preventDefault();
                first.focus();
            }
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

    const FORM_MESSAGES = {
        en: {
            nameRequired: "Name is required.",
            contactRequired: "Either email or phone is required.",
            invalidEmail: "Invalid email format.",
            invalidPhone: "Phone must contain at least 10 digits.",
            privacyRequired: "You must agree to the privacy policy.",
            turnstileFailed: "Verification failed. Please try again.",
            spamDetected: "Spam detected.",
            sentSuccess: "Message sent successfully!",
            genericError: "An error occurred.",
            serverError: "The server is not responding. Please try again later."
        },
        es: {
            nameRequired: "El nombre es obligatorio.",
            contactRequired: "Indica un correo electrónico o un teléfono.",
            invalidEmail: "Formato de correo electrónico no válido.",
            invalidPhone: "El teléfono debe contener al menos 10 dígitos.",
            privacyRequired: "Debes aceptar la política de privacidad.",
            turnstileFailed: "Error de verificación. Inténtalo de nuevo.",
            spamDetected: "Actividad sospechosa detectada.",
            sentSuccess: "¡Mensaje enviado correctamente!",
            genericError: "Se ha producido un error.",
            serverError: "El servidor no responde. Inténtalo más tarde."
        },
        uk: {
            nameRequired: "Вкажіть ваше ім'я.",
            contactRequired: "Вкажіть електронну пошту або телефон.",
            invalidEmail: "Некоректний формат електронної пошти.",
            invalidPhone: "Телефон має містити щонайменше 10 цифр.",
            privacyRequired: "Потрібно погодитися з політикою конфіденційності.",
            turnstileFailed: "Помилка перевірки. Спробуйте ще раз.",
            spamDetected: "Виявлено підозрілу активність.",
            sentSuccess: "Повідомлення успішно надіслано!",
            genericError: "Сталася помилка.",
            serverError: "Сервер не відповідає. Спробуйте пізніше."
        },
        ru: {
            nameRequired: "Укажите ваше имя.",
            contactRequired: "Укажите email или телефон.",
            invalidEmail: "Некорректный формат email.",
            invalidPhone: "Телефон должен содержать не менее 10 цифр.",
            privacyRequired: "Необходимо согласиться с политикой конфиденциальности.",
            turnstileFailed: "Ошибка проверки. Попробуйте еще раз.",
            spamDetected: "Обнаружена подозрительная активность.",
            sentSuccess: "Сообщение успешно отправлено!",
            genericError: "Произошла ошибка.",
            serverError: "Сервер не отвечает. Попробуйте позже."
        }
    };
    const formMsgs = FORM_MESSAGES[pageLang] || FORM_MESSAGES.es;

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
                errorElem.textContent = formMsgs.nameRequired;
                errorElem.style.color = 'red';
                return;
            }

            if (!email && !phone) {
                errorElem.textContent = formMsgs.contactRequired;
                errorElem.style.color = 'red';
                return;
            }

            if (email && !/^[^\s@]+@[^\s@.]+\.[^\s@.]{2,}$/.test(email)) {
                errorElem.textContent = formMsgs.invalidEmail;
                errorElem.style.color = 'red';
                return;
            }

            if (phone && !/^\d{10,}$/.test(phone)) {
                errorElem.textContent = formMsgs.invalidPhone;
                errorElem.style.color = 'red';
                return;
            }

            if (!privacyChecked) {
                errorElem.textContent = formMsgs.privacyRequired;
                errorElem.style.color = 'red';
                return;
            }

            loadTurnstile();
            const turnstileField = this.querySelector('[name="cf-turnstile-response"]');
            const turnstileToken = turnstileField ? turnstileField.value : '';

            if (!turnstileToken) {
                errorElem.textContent = formMsgs.turnstileFailed;
                errorElem.style.color = 'red';
                return;
            }

            const honeypot = document.getElementById('website').value;
            if (honeypot) {
                errorElem.textContent = formMsgs.spamDetected;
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
                    errorElem.textContent = formMsgs.sentSuccess;
                    errorElem.style.color = 'green';
                    trackEvent('generate_lead', {
                        event_category: 'lead',
                        form_id: 'contactForm',
                        page_path: window.location.pathname,
                        page_language: pageLang
                    });
                } else {
                    errorElem.textContent = result.error || formMsgs.genericError;
                    errorElem.style.color = 'red';
                }
            } catch (err) {
                errorElem.textContent = formMsgs.serverError;
                errorElem.style.color = 'red';
            }
        });
    }

    // керування бургер-меню
    const burgerMenu = document.querySelector('.burger-menu');
    const navMenu = document.querySelector('.nav__menu');
    const burgerLines = document.querySelectorAll('.burger-menu__line');

    function closeBurgerMenu() {
        if (!navMenu || !burgerMenu) return;
        navMenu.classList.remove('nav__menu--open');
        burgerLines.forEach(line => line.classList.remove('burger-menu__line--open'));
        burgerMenu.setAttribute('aria-expanded', 'false');
    }

    if (burgerMenu && navMenu) {
        burgerMenu.setAttribute('aria-expanded', 'false');
        burgerMenu.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('nav__menu--open');
            burgerLines.forEach(line => line.classList.toggle('burger-menu__line--open'));
            burgerMenu.setAttribute('aria-expanded', String(isOpen));
        });
        navMenu.addEventListener('click', (event) => {
            if (event.target.closest('a')) {
                closeBurgerMenu();
            }
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navMenu.classList.contains('nav__menu--open')) {
                closeBurgerMenu();
                burgerMenu.focus();
            }
        });
    }

    const languageButton = document.getElementById("languageSwitcher");
    if (languageButton) {
        const LANG_OPTIONS = [
            { lang: "es", code: "ES", label: "Español", fallback: "/" },
            { lang: "en", code: "EN", label: "English", fallback: "/en" },
            { lang: "uk", code: "UA", label: "Українська", fallback: "/uk" },
            { lang: "ru", code: "RU", label: "Русский", fallback: "/ru" }
        ];

        const normalizeSlashes = (value) => {
            let clean = value;
            while (clean.includes("//")) {
                clean = clean.replaceAll("//", "/");
            }
            return clean;
        };

        const trimTrailingSlashes = (value) => {
            let end = value.length;
            while (end > 1 && value[end - 1] === "/") {
                end -= 1;
            }
            return value.slice(0, end) || "/";
        };

        const sanitizeSameOriginPath = (candidate, fallbackPath) => {
            if (typeof candidate !== "string") return fallbackPath;
            const clean = normalizeSlashes(candidate);
            if (!/^\/[a-zA-Z0-9\-_/]*$/.test(clean) || clean.startsWith("//")) {
                return fallbackPath;
            }
            return clean;
        };

        const resolveLanguageUrl = (targetLang) => {
            const fallbackPath = targetLang === "en" ? "/en" : "/";
            if (targetLang === "uk") return "/uk";
            if (targetLang === "ru") return "/ru";
            const altLink = document.querySelector(`link[rel="alternate"][hreflang="${targetLang}"]`);
            if (altLink && altLink.href) {
                try {
                    const parsed = new URL(altLink.href, window.location.origin);
                    if (parsed.origin === window.location.origin || parsed.hostname === "amld.es") {
                        return sanitizeSameOriginPath(parsed.pathname || fallbackPath, fallbackPath);
                    }
                } catch (_) {
                    // Fallback below
                }
            }
            let path = trimTrailingSlashes(normalizeSlashes(window.location.pathname).replace(/\.html$/i, ""));
            if (path === "/index") path = "/";
            if (path === "/en/index") path = "/en";
            if (path === "/uk" || path === "/ru") {
                return fallbackPath;
            }
            if (targetLang === "es") {
                const candidate = path === "/en" ? "/" : (path.startsWith("/en/") ? path.slice(3) || "/" : path);
                return sanitizeSameOriginPath(candidate, "/");
            }
            const candidate = path === "/" ? "/en" : (path.startsWith("/en") ? path : "/en" + path);
            return sanitizeSameOriginPath(candidate, "/en");
        };

        const wrapper = languageButton.closest(".lang-switcher") || languageButton.parentElement;
        const menu = document.createElement("ul");
        menu.className = "lang__menu";
        menu.setAttribute("role", "menu");
        menu.hidden = true;

        LANG_OPTIONS.forEach((opt) => {
            const li = document.createElement("li");
            li.setAttribute("role", "presentation");
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "lang__option" + (opt.lang === pageLang ? " lang__option--active" : "");
            btn.setAttribute("role", "menuitemradio");
            btn.setAttribute("aria-checked", opt.lang === pageLang ? "true" : "false");
            btn.innerHTML = `<span>${opt.label}</span><span class="lang__option-code">${opt.code}</span>`;
            btn.addEventListener("click", () => {
                const safePath = sanitizeSameOriginPath(resolveLanguageUrl(opt.lang), opt.fallback);
                localStorage.setItem("selectedLanguage", safePath);
                menu.hidden = true;
                languageButton.setAttribute("aria-expanded", "false");
                if (opt.lang !== pageLang) {
                    const dest = new URL(safePath, window.location.origin);
                    if (dest.origin === window.location.origin) {
                        window.location.assign(dest.href);
                    }
                }
            });
            li.appendChild(btn);
            menu.appendChild(li);
        });

        wrapper.appendChild(menu);

        const closeMenu = () => {
            if (!menu.hidden) {
                menu.hidden = true;
                languageButton.setAttribute("aria-expanded", "false");
            }
        };

        languageButton.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = !menu.hidden;
            menu.hidden = isOpen;
            languageButton.setAttribute("aria-expanded", isOpen ? "false" : "true");
        });

        document.addEventListener("click", (e) => {
            if (!wrapper.contains(e.target)) {
                closeMenu();
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !menu.hidden) {
                closeMenu();
                languageButton.focus();
            }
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

    const COOKIE_COPY_MAP = {
        en: {
            ariaLabel: 'Cookie preferences',
            message: 'We use analytics cookies (Google Analytics) to measure visits and improve our service.',
            policyLabel: 'Privacy Policy',
            reject: 'Reject',
            accept: 'Accept',
            footerLink: 'Cookies'
        },
        es: {
            ariaLabel: 'Preferencias de cookies',
            message: 'Utilizamos cookies de análisis (Google Analytics) para medir las visitas y mejorar el servicio.',
            policyLabel: 'Política de Privacidad',
            reject: 'Rechazar',
            accept: 'Aceptar',
            footerLink: 'Cookies'
        },
        uk: {
            ariaLabel: 'Налаштування файлів cookie',
            message: 'Ми використовуємо аналітичні файли cookie (Google Analytics) для вимірювання відвідувань і покращення сервісу.',
            policyLabel: 'Політика конфіденційності',
            reject: 'Відхилити',
            accept: 'Прийняти',
            footerLink: 'Cookies'
        },
        ru: {
            ariaLabel: 'Настройки файлов cookie',
            message: 'Мы используем аналитические файлы cookie (Google Analytics) для измерения посещаемости и улучшения сервиса.',
            policyLabel: 'Политика конфиденциальности',
            reject: 'Отклонить',
            accept: 'Принять',
            footerLink: 'Cookies'
        }
    };
    const cookieCopy = COOKIE_COPY_MAP[pageLang] || COOKIE_COPY_MAP.es;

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

    document.querySelectorAll('[data-map-src]').forEach(function (mapBtn) {
        mapBtn.addEventListener('click', function () {
            const frameWrap = mapBtn.closest('.map-box')?.querySelector('.map-box__frame');
            const mapSrc = mapBtn.getAttribute('data-map-src');
            if (!frameWrap || !mapSrc) return;
            const iframe = document.createElement('iframe');
            iframe.src = mapSrc;
            iframe.title = mapBtn.getAttribute('data-map-title') || 'Google Maps — American Leaks Detection Marbella';
            iframe.width = '100%';
            iframe.height = '360';
            iframe.loading = 'lazy';
            iframe.allowFullscreen = true;
            iframe.referrerPolicy = 'no-referrer-when-downgrade';
            frameWrap.innerHTML = '';
            frameWrap.appendChild(iframe);
        });
    });

    document.querySelectorAll('a[href="#contactUs"]').forEach(function (link) {
        link.addEventListener('click', function () {
            const nameInput = document.getElementById('name');
            if (nameInput) {
                setTimeout(function () {
                    nameInput.focus({ preventScroll: true });
                }, 380);
            }
        });
    });
});
