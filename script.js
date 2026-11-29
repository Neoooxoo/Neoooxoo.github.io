
(function () {
    const D = {
        pl: {
            title: "Adam Majcherczyk – programista",
            n1: "O mnie",
            n2: "Nauka",
            n3: "Kontakt",
            name: "Adam Majcherczyk",
            nameDot: "Adam Majcherczyk.",
            l1: "Napisz do mnie",
            l2: "Czego się uczę",
            slimeAlt: "Pixelartowy zielony slime, moja maskotka",
            mascot: "Maskotka",
            h2a: "O mnie.",
            outH: "Cechy charakteru",
            outP: "Szczery, spokojny pod presją, szybko się uczę, ekstrawertyk.",
            h2b: "Czego używam i czego się uczę.",
            db: "PHP, MySQL, bazy danych",
            know: "umiem",
            basics: "trochę znam, dalej się uczę",
            now: "uczę się teraz",
            next: "w planach",
            h2c: "Kontakt.",
            cp: "Napisz, jeśli masz pytanie.",
            foot: "Adam Majcherczyk",
            dl: "Pobierz",
            dlFail: "Pobieranie niedostępne"
        },

        en: {
            title: "Adam Majcherczyk – Programmer",
            n1: "About",
            n2: "Learning",
            n3: "Contact",
            name: "Adam Majcherczyk",
            nameDot: "Adam Majcherczyk.",
            l1: "Get in touch",
            l2: "What I'm learning",
            slimeAlt: "Green pixel-art slime, my mascot",
            mascot: "Mascot",
            h2a: "About me.",
            outH: "Character traits",
            outP: "Sincere, calm under pressure, a fast learner, extrovert.",
            h2b: "What I use and what I'm learning.",
            db: "PHP, MySQL, databases",
            know: "I know it",
            basics: "know the basics, still learning",
            now: "learning now",
            next: "up next",
            h2c: "Contact.",
            cp: "Write to me if you have a question.",
            foot: "Adam Majcherczyk",
            dl: "Download",
            dlFail: "Download unavailable"
        }
    };

    let cur = "pl";

    function setLang(lang) {
        cur = lang;

        document.documentElement.lang = lang;
        document.title = D[lang].title;

        document.querySelectorAll("[data-i18n]").forEach(element => {
            const value = D[lang][element.getAttribute("data-i18n")];

            if (value !== undefined) {
                element.innerHTML = value;
            }
        });

        document.querySelectorAll("[data-i18n-alt]").forEach(element => {
            element.alt = D[lang][element.getAttribute("data-i18n-alt")];
        });

        document.querySelectorAll(".sw button").forEach(button => {
            button.setAttribute(
                "aria-pressed",
                button.getAttribute("data-lang") === lang ? "true" : "false"
            );
        });

        try {
            localStorage.setItem("lang", lang);
        } catch (error) {}
    }

    // Language switcher
    document.querySelectorAll(".sw button").forEach(button => {
        button.addEventListener("click", () => {
            setLang(button.getAttribute("data-lang"));
        });
    });

    // Load saved language
    let saved = "pl";

    try {
        saved = localStorage.getItem("lang") || "pl";
    } catch (error) {}

    setLang(saved === "en" ? "en" : "pl");

    // Scroll reveal animations
    const items = document.querySelectorAll(
        "section h2, section .row, section .lang, .contact .say, .contact p, .contact .links, .contact .mini"
    );

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("in");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.15,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        items.forEach(element => {
            element.classList.add("reveal");
            observer.observe(element);
        });
    }

    // JSON download
    const downloadButton = document.getElementById("dl");

    if (!downloadButton) return;

    function payload() {
        return "{\n" +
            document.querySelector(".code .in").textContent +
            "\n}\n";
    }

    downloadButton.hidden = false;

    downloadButton.addEventListener("click", () => {
        const file = new Blob(
            [payload()],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(file);
        const link = document.createElement("a");

        link.href = url;
        link.download = "AboutMe.json";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    });

})();
