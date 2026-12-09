(() => {
    const form = document.querySelector("#inquiry-form");
    const intentSelect = document.querySelector("#inquiry-intent");
    const preferredTimeField = document.querySelector("#preferred-time-field");
    const formNote = document.querySelector("#form-note");

    const syncIntent = () => {
        const isCall = intentSelect.value === "call";
        preferredTimeField.hidden = !isCall;
        formNote.textContent = isCall
            ? "Your email app will open with your call request ready to send."
            : "Your email app will open with your note ready to send.";
    };

    intentSelect.addEventListener("change", syncIntent);

    document.querySelectorAll("[data-intent]").forEach((link) => {
        link.addEventListener("click", () => {
            intentSelect.value = link.dataset.intent;
            syncIntent();
        });
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        const values = new FormData(form);
        const isCall = values.get("intent") === "call";
        const subject = isCall ? "Intro call request" : "Website project inquiry";
        const estimate = document.querySelector("#estimate-range").textContent;
        const message = [
            `Name: ${values.get("name")}`,
            `Email: ${values.get("email")}`,
            `Request: ${isCall ? "Book a 20-minute intro call" : "Project estimate"}`,
            isCall && values.get("preferredTime") ? `Preferred time: ${values.get("preferredTime")}` : null,
            `Project: ${values.get("brief")}`,
            `Early estimate: ${estimate}`
        ].filter(Boolean).join("\n");
        const recipient = form.dataset.contactEmail;
        const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

        window.location.href = mailto;
        formNote.textContent = `Your email app should open with this request addressed to ${recipient}.`;
    });

    const projectType = document.querySelector("#project-type");
    const pageCount = document.querySelector("#page-count");
    const pageOutput = document.querySelector("#page-output");
    const estimateRange = document.querySelector("#estimate-range");
    const currency = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
    });
    const estimateBases = {
        landing: { low: 1800, high: 2800, perPageLow: 300, perPageHigh: 450, basePages: 1 },
        business: { low: 4500, high: 6100, perPageLow: 400, perPageHigh: 500, basePages: 5 },
        commerce: { low: 6500, high: 9500, perPageLow: 500, perPageHigh: 700, basePages: 5 },
        refresh: { low: 3000, high: 4500, perPageLow: 300, perPageHigh: 450, basePages: 5 }
    };
    const extras = {
        copy: { low: 1000, high: 1800 },
        brand: { low: 1200, high: 2200 },
        cms: { low: 700, high: 1200 }
    };

    const updateEstimate = () => {
        const pages = Number(pageCount.value);
        const base = estimateBases[projectType.value];
        let low = base.low + (pages - base.basePages) * base.perPageLow;
        let high = base.high + (pages - base.basePages) * base.perPageHigh;

        document.querySelectorAll('input[name="extras"]:checked').forEach((checkbox) => {
            low += extras[checkbox.value].low;
            high += extras[checkbox.value].high;
        });

        pageOutput.value = `${pages} ${pages === 1 ? "page" : "pages"}`;
        estimateRange.textContent = `${currency.format(Math.max(1500, low))} – ${currency.format(Math.max(2200, high))}`;
    };

    projectType.addEventListener("change", updateEstimate);
    pageCount.addEventListener("input", updateEstimate);
    document.querySelectorAll('input[name="extras"]').forEach((checkbox) => {
        checkbox.addEventListener("change", updateEstimate);
    });
    updateEstimate();

    const menuToggle = document.querySelector(".menu-toggle");
    const mainNav = document.querySelector(".main-nav");
    menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
        mainNav.classList.toggle("is-open", !isOpen);
    });

    mainNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            mainNav.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open menu");
        });
    });

    const revealTargets = document.querySelectorAll(
        ".intro-content, .showcase-heading, .showcase-slide, .showcase-controls, " +
        ".capabilities-heading, .capability-card, .approach-head, .step-card, " +
        ".estimate-copy, .estimate-card, .contact-heading, .contact-form"
    );
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if ("IntersectionObserver" in window && !prefersReducedMotion) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

        revealTargets.forEach((element) => {
            element.classList.add("scroll-reveal");
            revealObserver.observe(element);
        });
    } else {
        revealTargets.forEach((element) => element.classList.add("is-visible"));
    }

    document.querySelectorAll(".capability-card, .step-card").forEach((element, index) => {
        element.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
    });

    document.querySelectorAll(".capability-card").forEach((card) => {
        const inner = card.querySelector(".capability-card-inner");
        const front = card.querySelector(".capability-front");
        const back = card.querySelector(".capability-back");
        let focusAfterFlip = null;

        card.querySelectorAll(".capability-flip").forEach((button) => {
            button.addEventListener("click", () => {
                const isFlipped = !card.classList.contains("is-flipped");
                card.classList.toggle("is-flipped", isFlipped);
                front.inert = isFlipped;
                front.setAttribute("aria-hidden", String(isFlipped));
                back.inert = !isFlipped;
                back.setAttribute("aria-hidden", String(!isFlipped));
                card.querySelectorAll(".capability-flip").forEach((flipButton) => {
                    flipButton.setAttribute("aria-pressed", String(isFlipped));
                });
                focusAfterFlip = card.querySelector(
                    isFlipped ? ".capability-back .capability-flip" : ".capability-front .capability-flip"
                );

                if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                    focusAfterFlip.focus();
                    focusAfterFlip = null;
                }
            });
        });

        inner.addEventListener("transitionend", (event) => {
            if (event.propertyName === "transform" && focusAfterFlip) {
                focusAfterFlip.focus();
                focusAfterFlip = null;
            }
        });
    });

    const heroArt = document.querySelector("#hero-art");

    if (heroArt && !prefersReducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const resetHeroTilt = () => {
            heroArt.style.setProperty("--tilt-x", "0deg");
            heroArt.style.setProperty("--tilt-y", "0deg");
            heroArt.style.setProperty("--shift-x", "0px");
            heroArt.style.setProperty("--shift-y", "0px");
        };

        heroArt.addEventListener("pointermove", (event) => {
            const bounds = heroArt.getBoundingClientRect();
            const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
            const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;

            heroArt.style.setProperty("--tilt-x", `${(-vertical * 4).toFixed(2)}deg`);
            heroArt.style.setProperty("--tilt-y", `${(horizontal * 5).toFixed(2)}deg`);
            heroArt.style.setProperty("--shift-x", `${(horizontal * 4).toFixed(1)}px`);
            heroArt.style.setProperty("--shift-y", `${(vertical * 4).toFixed(1)}px`);
        });

        heroArt.addEventListener("pointerleave", resetHeroTilt);
        heroArt.addEventListener("pointercancel", resetHeroTilt);
    }

    const showcaseTrack = document.querySelector("#showcase-track");
    const showcaseSlides = [...showcaseTrack.children];
    const showcaseCount = document.querySelector("#showcase-count");
    const previousSlide = document.querySelector("#showcase-prev");
    const nextSlide = document.querySelector("#showcase-next");
    const showcaseCategories = [...document.querySelectorAll(".showcase-category")];
    let activeSlide = 3;

    const showSlide = (index) => {
        activeSlide = Math.max(0, Math.min(index, showcaseSlides.length - 1));
        const trackGap = Number.parseFloat(getComputedStyle(showcaseTrack).gap) || 0;
        const slideOffset = activeSlide * (showcaseSlides[0].offsetWidth + trackGap);
        showcaseTrack.style.transform = `translateX(-${slideOffset}px)`;
        showcaseCount.innerHTML = `${String(activeSlide + 1).padStart(2, "0")} <i>/</i> ${String(showcaseSlides.length).padStart(2, "0")}`;
        previousSlide.disabled = activeSlide === 0;
        nextSlide.disabled = activeSlide === showcaseSlides.length - 1;
        showcaseCategories.forEach((category, index) => {
            const isActive = index === activeSlide;
            category.classList.toggle("is-active", isActive);
            category.setAttribute("aria-pressed", String(isActive));
        });
    };

    showcaseCategories.forEach((category) => {
        category.addEventListener("click", () => showSlide(Number(category.dataset.showcaseIndex)));
    });
    previousSlide.addEventListener("click", () => showSlide(activeSlide - 1));
    nextSlide.addEventListener("click", () => showSlide(activeSlide + 1));
    window.addEventListener("resize", () => showSlide(activeSlide));
    showSlide(activeSlide);
})();
