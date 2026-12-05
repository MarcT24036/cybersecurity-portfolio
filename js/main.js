console.log("Main.js loaded successfully");
// =========================================
// MOBILE NAVIGATION
// =========================================

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

function closeMenu() {
    navLinks.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
}

menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.textContent = isOpen ? "✕" : "☰";
});


// Close menu when a link is clicked

navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
});


// Close menu when clicking outside

document.addEventListener("click", event => {

    if (
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) {
        closeMenu();
    }
});


// Close menu with Escape

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeMenu();
    }
});


// Reset menu on desktop

window.addEventListener("resize", () => {

    if (window.innerWidth > 768) {
        closeMenu();
    }
});
// =========================================
// LANGUAGE MANAGEMENT
// =========================================

const languageToggle =
    document.getElementById("language-toggle");

let currentLanguage = "en";


// Retrieve saved language

try {
    const savedLanguage = localStorage.getItem("language");

    if (savedLanguage === "fr" || savedLanguage === "en") {
        currentLanguage = savedLanguage;
    }
} catch (error) {
    console.warn("Language storage unavailable.");
}


// =========================================
// APPLY TRANSLATIONS
// =========================================

function setLanguage(language) {

    if (!translations[language]) return;

    currentLanguage = language;

    const dictionary = translations[language];

    document.querySelectorAll("[data-i18n]").forEach(element => {

        const key = element.getAttribute("data-i18n");

        if (dictionary[key] !== undefined) {

            element.textContent = dictionary[key];
        }
    });

    // Update document language

    document.documentElement.lang = language;

    // Update browser tab title

    document.title = dictionary["page-title"];

    // Update mobile menu accessibility

    menuToggle.setAttribute(
        "aria-label",
        dictionary["menu-label"]
    );

    // Display the opposite language

    languageToggle.textContent =
        language === "en" ? "FR" : "EN";

    languageToggle.setAttribute(
        "aria-label",
        language === "en"
            ? "Afficher le site en français"
            : "Display website in English"
    );

    // Save language preference

    try {
        localStorage.setItem("language", language);
    } catch (error) {
        console.warn("Unable to save language preference.");
    }
}


// =========================================
// LANGUAGE BUTTON
// =========================================

languageToggle.addEventListener("click", () => {

    const newLanguage =
        currentLanguage === "en" ? "fr" : "en";

    setLanguage(newLanguage);
});


// =========================================
// INITIALIZATION
// =========================================

setLanguage(currentLanguage);

