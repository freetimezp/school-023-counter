/* =========================================
   SCHOOL 023 — CIRCULAR NUMBER COUNTER
   Interactive functionality
========================================= */

"use strict";

/* =========================================
   01. CONFIGURATION
========================================= */

const CONFIG = {
    defaultNumber: 75,
    defaultSize: 220,
    defaultLabel: "COMPLETED",
    defaultColor: "#2457F5",

    minNumber: 0,
    maxNumber: 100,

    minSize: 140,
    maxSize: 300,

    colors: ["#2457F5", "#EF765B", "#252522", "#8B68D8"],
};

/* =========================================
   02. DOM ELEMENTS
========================================= */

const elements = {
    // Navigation
    sidebar: document.querySelector("#sidebar"),
    menuToggle: document.querySelector("#menuToggle"),
    sidebarOverlay: document.querySelector("#sidebarOverlay"),

    navLinks: document.querySelectorAll(".nav-link"),

    // Sections
    sections: document.querySelectorAll(".section[id]"),

    // Sidebar progress
    sidebarProgress: document.querySelector("#sidebarProgress"),
    sidebarProgressFill: document.querySelector("#sidebarProgressFill"),

    // Counter preview
    labCounter: document.querySelector("#labCounter"),
    labCounterValue: document.querySelector("#labCounterValue"),
    labCounterLabel: document.querySelector("#labCounterLabel"),
    labPreviewStatus: document.querySelector("#labPreviewStatus"),

    // Controls
    counterNumber: document.querySelector("#counterNumber"),
    counterNumberOutput: document.querySelector("#counterNumberOutput"),

    counterSize: document.querySelector("#counterSize"),
    counterSizeOutput: document.querySelector("#counterSizeOutput"),

    counterLabel: document.querySelector("#counterLabel"),

    colorOptions: document.querySelectorAll(".color-option"),

    // Actions
    resetCounter: document.querySelector("#resetCounter"),
    increaseCounter: document.querySelector("#increaseCounter"),
    decreaseCounter: document.querySelector("#decreaseCounter"),

    // Code
    copyCode: document.querySelector("#copyCode"),
    codeSnippet: document.querySelector("#codeSnippet"),
};

/* =========================================
   03. APPLICATION STATE
========================================= */

const state = {
    number: CONFIG.defaultNumber,
    size: CONFIG.defaultSize,
    label: CONFIG.defaultLabel,
    color: CONFIG.defaultColor,

    menuOpen: false,
    activeSection: "overview",
};

/* =========================================
   04. HELPERS
========================================= */

/**
 * Keep a number within a defined range.
 */
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * Get the preferred reduced-motion setting.
 */
function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Safely copy text to the clipboard.
 */
async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
    }

    // Fallback for environments without Clipboard API.
    const textarea = document.createElement("textarea");

    textarea.value = text;
    textarea.setAttribute("readonly", "");

    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";

    document.body.appendChild(textarea);

    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    const success = document.execCommand("copy");

    textarea.remove();

    if (!success) {
        throw new Error("Clipboard copy failed.");
    }

    return true;
}

/**
 * Temporarily display feedback on a button.
 */
function showButtonFeedback(button, message, icon) {
    if (!button) return;

    if (!button.dataset.originalHTML) {
        button.dataset.originalHTML = button.innerHTML;
    }

    button.innerHTML = `
        <i class="${icon}" aria-hidden="true"></i>
        ${message}
    `;

    button.classList.add("is-copied");

    window.clearTimeout(button.feedbackTimer);

    button.feedbackTimer = window.setTimeout(() => {
        button.innerHTML = button.dataset.originalHTML;
        button.classList.remove("is-copied");
    }, 1800);
}

/* =========================================
   05. COUNTER — UPDATE PREVIEW
========================================= */

function updateCounter() {
    const { number, size, label, color } = state;

    if (!elements.labCounter) return;

    // Update the number.
    elements.labCounterValue.textContent = number;

    // Update the label.
    elements.labCounterLabel.textContent = label;

    // Update the circle dimensions.
    elements.labCounter.style.width = `${size}px`;

    // Maintain equal width and height.
    elements.labCounter.style.aspectRatio = "1";

    // Update the background color.
    elements.labCounter.style.backgroundColor = color;

    // Update the preview information.
    elements.labPreviewStatus.textContent = `${number} / 100`;

    // Update range controls.
    elements.counterNumber.value = number;
    elements.counterSize.value = size;

    // Update outputs.
    elements.counterNumberOutput.textContent = number;
    elements.counterSizeOutput.textContent = `${size}px`;

    // Keep the number controls synchronized.
    elements.increaseCounter.disabled = number >= CONFIG.maxNumber;

    elements.decreaseCounter.disabled = number <= CONFIG.minNumber;
}

/* =========================================
   06. COUNTER — NUMBER CONTROL
========================================= */

function setCounterNumber(value) {
    state.number = clamp(Number(value), CONFIG.minNumber, CONFIG.maxNumber);

    updateCounter();
}

function increaseCounter() {
    setCounterNumber(state.number + 1);
}

function decreaseCounter() {
    setCounterNumber(state.number - 1);
}

/* =========================================
   07. COUNTER — SIZE CONTROL
========================================= */

function setCounterSize(value) {
    state.size = clamp(Number(value), CONFIG.minSize, CONFIG.maxSize);

    updateCounter();
}

/* =========================================
   08. COUNTER — LABEL CONTROL
========================================= */

function setCounterLabel(value) {
    // Limit text to the HTML input's maximum length.
    state.label = String(value).slice(0, 18);

    updateCounter();
}

/* =========================================
   09. COUNTER — COLOR CONTROL
========================================= */

function setCounterColor(color) {
    if (!CONFIG.colors.includes(color)) return;

    state.color = color;

    elements.colorOptions.forEach((button) => {
        const isActive = button.dataset.color === color;

        button.classList.toggle("active", isActive);

        button.setAttribute("aria-pressed", String(isActive));
    });

    updateCounter();
}

/* =========================================
   10. COUNTER — RESET
========================================= */

function resetCounter() {
    state.number = CONFIG.defaultNumber;
    state.size = CONFIG.defaultSize;
    state.label = CONFIG.defaultLabel;
    state.color = CONFIG.defaultColor;

    if (elements.counterLabel) {
        elements.counterLabel.value = CONFIG.defaultLabel;
    }

    setCounterColor(CONFIG.defaultColor);
    updateCounter();
}

/* =========================================
   11. COUNTER — EVENT LISTENERS
========================================= */

function initCounterControls() {
    if (
        !elements.labCounter ||
        !elements.counterNumber ||
        !elements.counterSize
    ) {
        return;
    }

    // Number slider.
    elements.counterNumber.addEventListener("input", (event) => {
        setCounterNumber(event.target.value);
    });

    // Circle size slider.
    elements.counterSize.addEventListener("input", (event) => {
        setCounterSize(event.target.value);
    });

    // Custom label.
    elements.counterLabel.addEventListener("input", (event) => {
        setCounterLabel(event.target.value);
    });

    // Color buttons.
    elements.colorOptions.forEach((button) => {
        button.addEventListener("click", () => {
            setCounterColor(button.dataset.color);
        });
    });

    // Increase number.
    elements.increaseCounter.addEventListener("click", increaseCounter);

    // Decrease number.
    elements.decreaseCounter.addEventListener("click", decreaseCounter);

    // Reset all settings.
    elements.resetCounter.addEventListener("click", resetCounter);

    // Initial state.
    resetCounter();
}

/* =========================================
   12. CODE LAB — COPY CSS
========================================= */

async function handleCopyCode() {
    if (!elements.codeSnippet || !elements.copyCode) return;

    const code = elements.codeSnippet.textContent.trim();

    try {
        await copyToClipboard(code);

        showButtonFeedback(elements.copyCode, "COPIED", "fa-solid fa-check");
    } catch (error) {
        console.error("Unable to copy code:", error);

        showButtonFeedback(
            elements.copyCode,
            "COPY FAILED",
            "fa-solid fa-triangle-exclamation",
        );
    }
}

function initCodeLab() {
    if (!elements.copyCode) return;

    elements.copyCode.addEventListener("click", handleCopyCode);
}

/* =========================================
   13. MOBILE NAVIGATION
========================================= */

function setMenuState(isOpen) {
    state.menuOpen = isOpen;

    document.body.classList.toggle("menu-open", isOpen);

    if (elements.menuToggle) {
        elements.menuToggle.setAttribute("aria-expanded", String(isOpen));

        elements.menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation",
        );

        elements.menuToggle.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
            : '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    }

    if (elements.sidebarOverlay) {
        elements.sidebarOverlay.setAttribute("aria-hidden", String(!isOpen));
    }
}

function toggleMenu() {
    setMenuState(!state.menuOpen);
}

function closeMenu() {
    setMenuState(false);
}

function initMobileNavigation() {
    if (!elements.menuToggle) return;

    elements.menuToggle.addEventListener("click", toggleMenu);

    // Close when clicking outside the sidebar.
    elements.sidebarOverlay?.addEventListener("click", closeMenu);

    // Close after selecting a navigation link.
    elements.navLinks.forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    // Escape key closes the menu.
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && state.menuOpen) {
            closeMenu();
            elements.menuToggle.focus();
        }
    });

    // Close the mobile menu when returning to desktop.
    window.addEventListener("resize", () => {
        if (window.innerWidth > 850 && state.menuOpen) {
            closeMenu();
        }
    });
}

/* =========================================
   14. ACTIVE NAVIGATION
========================================= */

function setActiveSection(sectionId) {
    if (!sectionId) return;

    state.activeSection = sectionId;

    elements.navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${sectionId}`;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function initActiveNavigation() {
    if (!elements.sections.length) return;

    // IntersectionObserver provides efficient section tracking.
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                const visibleSections = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => {
                        return b.intersectionRatio - a.intersectionRatio;
                    });

                if (visibleSections.length) {
                    setActiveSection(visibleSections[0].target.id);
                }
            },
            {
                root: null,
                rootMargin: "-25% 0px -55% 0px",
                threshold: [0, 0.1, 0.25, 0.5, 0.75],
            },
        );

        elements.sections.forEach((section) => {
            observer.observe(section);
        });
    } else {
        // Fallback for older browsers.
        window.addEventListener(
            "scroll",
            () => {
                let currentSection = "overview";

                elements.sections.forEach((section) => {
                    const top = section.getBoundingClientRect().top;

                    if (top <= window.innerHeight * 0.4) {
                        currentSection = section.id;
                    }
                });

                setActiveSection(currentSection);
            },
            { passive: true },
        );
    }
}

/* =========================================
   15. SIDEBAR — SCROLL PROGRESS
========================================= */

let scrollTicking = false;

function updateScrollProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;

    const scrollHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    const progress =
        scrollHeight > 0 ? clamp((scrollTop / scrollHeight) * 100, 0, 100) : 0;

    if (elements.sidebarProgress) {
        elements.sidebarProgress.textContent = `${Math.round(progress)}%`;
    }

    if (elements.sidebarProgressFill) {
        elements.sidebarProgressFill.style.width = `${progress}%`;
    }

    scrollTicking = false;
}

function handleScrollProgress() {
    if (scrollTicking) return;

    scrollTicking = true;

    window.requestAnimationFrame(updateScrollProgress);
}

function initScrollProgress() {
    window.addEventListener("scroll", handleScrollProgress, { passive: true });

    window.addEventListener("resize", handleScrollProgress);

    updateScrollProgress();
}

/* =========================================
   16. BACK TO TOP
========================================= */

function initBackToTop() {
    const button = document.querySelector(".back-to-top");

    if (!button) return;

    button.addEventListener("click", (event) => {
        event.preventDefault();

        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
    });
}

/* =========================================
   17. INITIALIZATION
========================================= */

function initApp() {
    initCounterControls();

    initCodeLab();

    initMobileNavigation();

    initActiveNavigation();

    initScrollProgress();

    initBackToTop();

    setActiveSection("overview");

    console.log(
        "%c SCHOOL 023 ",
        "background:#2457F5;color:#fff;padding:6px 12px;font-weight:bold;",
    );

    console.log("Circular Number Counter — application initialized.");
}

/* =========================================
   18. START APPLICATION
========================================= */

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp, {
        once: true,
    });
} else {
    initApp();
}
