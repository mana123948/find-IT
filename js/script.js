/* =====================================================
   script.js
   Code that is used on every page:
   - mobile menu and Report Item dropdown
   - highlighting the active page in the navbar
   - small helper functions (messages, dates, selects)
   - FAQ accordion
   ===================================================== */

/* ---------- Navigation bar ---------- */

const menuButton = document.getElementById("menu-btn");
const mainNav = document.getElementById("nav");
const reportButton = document.getElementById("report-btn");
const reportDropdown = document.getElementById("report-menu");

// Open or close the menu on mobile screens
menuButton.addEventListener("click", function () {
    mainNav.classList.toggle("open");
});

// Open or close the "Report Item" dropdown
reportButton.addEventListener("click", function (event) {
    reportDropdown.classList.toggle("open");
    event.stopPropagation();
});

// Close the dropdown when the user clicks anywhere else
document.addEventListener("click", function () {
    reportDropdown.classList.remove("open");
});

// Highlight the link of the page that is open now
function highlightActivePage() {
    let currentPage = window.location.pathname.split("/").pop();
    if (currentPage === "") {
        currentPage = "index.html";
    }

    const links = document.querySelectorAll(".menu a");
    for (let i = 0; i < links.length; i++) {
        if (links[i].getAttribute("href") === currentPage) {
            links[i].classList.add("active");
        }
    }

    // The two report pages are inside the dropdown
    if (currentPage === "report-lost.html" || currentPage === "report-found.html") {
        reportButton.classList.add("active");
    }
}
highlightActivePage();

// Show the current year in the footer
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Helper functions ---------- */

// Show a small message at the top of the screen.
// type is "success" (green) or "error" (red).
let messageTimer;
function showMessage(text, type) {
    const toast = document.getElementById("toast");
    toast.textContent = text;
    toast.className = "toast show " + type;

    // Hide the message again after 4 seconds
    clearTimeout(messageTimer);
    messageTimer = setTimeout(function () {
        toast.className = "toast";
    }, 4000);
}

// Makes text typed by users safe to put inside HTML
// (for example it turns < into &lt; so it is not read as a tag)
function escapeHTML(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

// Build the <img> tag of an item. If the picture cannot be loaded,
// showDefaultImage() replaces it with the default picture.
function createItemImage(item, className) {
    return `<img class="${className}" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" onerror="showDefaultImage(this)">`;
}

function showDefaultImage(image) {
    image.onerror = null;
    image.src = DEFAULT_IMAGE;
}

// Change the type saved in an item ("lost" or "found") into "Lost" or "Found"
function getTypeText(type) {
    if (type === "found") {
        return "Found";
    }
    return "Lost";
}

// Change "2026-12-14" into "14 Dec 2026"
function formatDate(dateText) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const parts = dateText.split("-");
    if (parts.length !== 3) {
        return dateText;
    }
    return Number(parts[2]) + " " + months[Number(parts[1]) - 1] + " " + parts[0];
}

// Read a value from the page address, for example ?id=L1001
function getPageParam(name) {
    const params = new URLSearchParams(window.location.search);
    const value = params.get(name);
    if (value === null) {
        return "";
    }
    return value;
}

// Fill a <select> with options from a list.
// firstOption is the text of the first empty choice, for example "All Categories".
function fillSelect(selectId, list, firstOption) {
    const select = document.getElementById(selectId);
    let html = "";
    if (firstOption !== "") {
        html = '<option value="">' + firstOption + "</option>";
    }
    for (let i = 0; i < list.length; i++) {
        html += '<option value="' + list[i] + '">' + list[i] + "</option>";
    }
    select.innerHTML = html;
}

/* ---------- FAQ accordion (faq.html) ---------- */

const faqQuestions = document.querySelectorAll(".question");
for (let i = 0; i < faqQuestions.length; i++) {
    faqQuestions[i].addEventListener("click", function () {
        // The answer is inside the same .faq box as the question
        const faqItem = faqQuestions[i].parentElement;
        faqItem.classList.toggle("open");
    });
}
