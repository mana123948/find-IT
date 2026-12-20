/* =====================================================
   items.js
   Shows item listings on the pages:
   Home, Lost Items, Found Items, Categories, Item Details
   ===================================================== */

/* ---------- Shared functions ---------- */

// Build the HTML of one item card
function createItemCard(item) {
    // Shorten long descriptions on the card
    let description = item.description;
    if (description.length > 90) {
        description = description.substring(0, 90) + "...";
    }

    // Only found items that are still active can be claimed
    let claimButton = "";
    if (item.type === "found" && item.status === "Active") {
        claimButton = `<a class="btn btn-accent btn-small" href="claim-item.html?id=${item.id}">Claim Item</a>`;
    }

    return `
        <article class="card">
            ${createItemImage(item, "card-image")}
            <div class="card-body">
                <div class="badges">
                    <span class="badge badge-${item.type}">${getTypeText(item.type)}</span>
                    <span class="badge status-${item.status.toLowerCase()}">${item.status}</span>
                </div>
                <h3>${escapeHTML(item.name)}</h3>
                <p class="card-category">${item.category}</p>
                <p class="card-text">${escapeHTML(description)}</p>
                <p class="meta">📍 ${item.location}</p>
                <p class="meta">📅 ${formatDate(item.date)}</p>
                <div class="card-buttons">
                    <a class="btn btn-primary btn-small" href="item-details.html?id=${item.id}">View Details</a>
                    ${claimButton}
                </div>
            </div>
        </article>`;
}

// Put a list of items on the page inside the box with the given ID.
// emptyText is the message shown when the list has no items.
function showItems(items, containerId, emptyText) {
    const container = document.getElementById(containerId);
    if (items.length === 0) {
        container.innerHTML = '<p class="empty">' + emptyText + "</p>";
        return;
    }

    let html = "";
    for (let i = 0; i < items.length; i++) {
        html += createItemCard(items[i]);
    }
    container.innerHTML = html;
}

// Return only the items that match the search word and the filters.
// An empty filter ("") means "show everything".
function filterItems(items, keyword, category, location, type, status) {
    const results = [];
    keyword = keyword.trim().toLowerCase();

    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const searchText = (item.name + " " + item.description + " " + item.category + " " + item.location + " " + item.id).toLowerCase();

        if (keyword !== "" && !searchText.includes(keyword)) {
            continue;
        }
        if (category !== "" && item.category !== category) {
            continue;
        }
        if (location !== "" && item.location !== location) {
            continue;
        }
        if (type !== "" && item.type !== type) {
            continue;
        }
        if (status !== "" && item.status !== status) {
            continue;
        }
        results.push(item);
    }
    return results;
}

// Sort items by the time they were reported
function sortItems(items, order) {
    items.sort(function (a, b) {
        if (order === "oldest") {
            return a.createdAt - b.createdAt;
        }
        return b.createdAt - a.createdAt;
    });
    return items;
}

// Count how many items are in one category
function countCategory(categoryName) {
    const items = getItems();
    let count = 0;
    for (let i = 0; i < items.length; i++) {
        if (items[i].category === categoryName) {
            count++;
        }
    }
    return count;
}

// Show the category cards (used on Home and Categories pages)
function showCategoryCards(containerId, selectedCategory) {
    let html = "";
    for (let i = 0; i < CATEGORIES.length; i++) {
        let selectedClass = "";
        if (CATEGORIES[i] === selectedCategory) {
            selectedClass = " selected";
        }
        html += `
            <a class="category${selectedClass}" href="categories.html?category=${encodeURIComponent(CATEGORIES[i])}">
                <img src="${CATEGORY_IMAGES[i]}" alt="">
                <span class="icon">${CATEGORY_ICONS[i]}</span>
                <h3>${CATEGORIES[i]}</h3>
                <p>${countCategory(CATEGORIES[i])} items</p>
            </a>`;
    }
    document.getElementById(containerId).innerHTML = html;
}

/* ---------- Home page ---------- */

// Read the saved items from LocalStorage and draw the Home page.
// Nothing is hardcoded: every number and card comes from getItems().
function showHomeItems() {
    const items = getItems();
    let lostCount = 0;
    let foundCount = 0;
    let returnedCount = 0;

    for (let i = 0; i < items.length; i++) {
        if (items[i].type === "lost") {
            lostCount++;
        } else {
            foundCount++;
        }
        if (items[i].status === "Returned") {
            returnedCount++;
        }
    }

    // Website statistics
    document.getElementById("stat-lost").textContent = lostCount;
    document.getElementById("stat-found").textContent = foundCount;
    document.getElementById("stat-returned").textContent = returnedCount;
    document.getElementById("stat-claims").textContent = getClaims().length;

    // The 6 newest items
    const newestItems = sortItems(items, "newest").slice(0, 6);
    showItems(newestItems, "recent", "No items reported yet. Be the first to report a lost or found item!");

    // The category cards are always shown, even when there are no items
    showCategoryCards("categories", "");
}

function showHomePage() {
    showHomeItems();

    // If an item is added, edited or deleted in another tab,
    // LocalStorage changes and the Home page is drawn again
    window.addEventListener("storage", showHomeItems);

    // The search bar sends the user to the Search page
    document.getElementById("search-form").addEventListener("submit", function (event) {
        event.preventDefault();
        const keyword = document.getElementById("search").value.trim();
        window.location.href = "search.html?q=" + encodeURIComponent(keyword);
    });
}

/* ---------- Lost Items and Found Items pages ---------- */

// Both pages use the same code. The page says which type it shows
// with data-type="lost" or data-type="found" on the items box.
function showListPage() {
    const type = document.getElementById("items").getAttribute("data-type");
    const keyword = document.getElementById("search").value;
    const category = document.getElementById("category").value;
    const location = document.getElementById("location").value;
    const status = document.getElementById("status").value;

    let results = filterItems(getItems(), keyword, category, location, type, status);
    results = sortItems(results, "newest");

    let emptyText = "No lost items reported yet.";
    if (type === "found") {
        emptyText = "No found items available.";
    }

    document.getElementById("count").textContent = results.length + " item(s) shown";
    showItems(results, "items", emptyText);
}

function setupListPage() {
    fillSelect("category", CATEGORIES, "All Categories");
    fillSelect("location", LOCATIONS, "All Locations");

    // Update the list every time a filter changes
    document.getElementById("search").addEventListener("input", showListPage);
    document.getElementById("category").addEventListener("change", showListPage);
    document.getElementById("location").addEventListener("change", showListPage);
    document.getElementById("status").addEventListener("change", showListPage);

    document.getElementById("clear").addEventListener("click", function () {
        document.getElementById("search").value = "";
        document.getElementById("category").value = "";
        document.getElementById("location").value = "";
        document.getElementById("status").value = "";
        showListPage();
    });

    showListPage();
}

/* ---------- Categories page ---------- */

function showCategoriesPage() {
    // The chosen category comes from the address: categories.html?category=Keys
    const selectedCategory = getPageParam("category");
    showCategoryCards("category-cards", selectedCategory);

    const title = document.getElementById("category-title");
    if (selectedCategory === "") {
        title.textContent = "Choose a category above to see its listings";
        document.getElementById("category-items").innerHTML = "";
        return;
    }

    title.textContent = "Listings in " + selectedCategory;
    let results = filterItems(getItems(), "", selectedCategory, "", "", "");
    results = sortItems(results, "newest");
    showItems(results, "category-items", "No items in this category yet.");
}

/* ---------- Item Details page ---------- */

function showItemDetails() {
    const container = document.getElementById("details");
    const item = getItemById(getPageParam("id"));

    if (item === null) {
        container.innerHTML = `
            <div class="empty-box">
                <h2>Item not found</h2>
                <p>This listing does not exist or it was deleted.</p>
                <a class="btn btn-primary" href="search.html">Search Items</a>
            </div>`;
        return;
    }

    // typeText is "Lost" or "Found"
    const typeText = getTypeText(item.type);

    let claimButton = "";
    if (item.type === "found" && item.status === "Active") {
        claimButton = `<a class="btn btn-accent" href="claim-item.html?id=${item.id}">Claim Item</a>`;
    }

    // Only a logged-in student can save items
    let saveButton = '<a class="btn btn-outline" href="user-dashboard.html">Log In to Save Item</a>';
    if (getCurrentUser() !== null) {
        if (isSaved(item.id)) {
            saveButton = '<button class="btn btn-outline" id="save-btn">Remove from Saved</button>';
        } else {
            saveButton = '<button class="btn btn-outline" id="save-btn">Save Item</button>';
        }
    }

    container.innerHTML = `
        <div class="details">
            ${createItemImage(item, "details-image")}
            <div class="details-info">
                <div class="badges">
                    <span class="badge badge-${item.type}">${getTypeText(item.type)}</span>
                    <span class="badge status-${item.status.toLowerCase()}">${item.status}</span>
                </div>
                <h2>${escapeHTML(item.name)}</h2>
                <p class="details-description">${escapeHTML(item.description)}</p>
                <table class="details-table">
                    <tr><th>Reference ID</th><td>${item.id}</td></tr>
                    <tr><th>Category</th><td>${item.category}</td></tr>
                    <tr><th>Location ${typeText}</th><td>${item.location}</td></tr>
                    <tr><th>Date ${typeText}</th><td>${formatDate(item.date)}</td></tr>
                    <tr><th>Status</th><td>${item.status}</td></tr>
                    <tr><th>Reported By</th><td>${escapeHTML(item.contactName)}</td></tr>
                    <tr><th>Email</th><td>${escapeHTML(item.email)}</td></tr>
                    <tr><th>Phone</th><td>${escapeHTML(item.phone)}</td></tr>
                </table>
                <div class="card-buttons">
                    ${claimButton}
                    ${saveButton}
                    <a class="btn btn-outline" href="${item.type}-items.html">Back to ${typeText} Items</a>
                </div>
            </div>
        </div>`;

    // The Save button only exists when a student is logged in
    if (getCurrentUser() === null) {
        return;
    }

    // Save or remove the item, then draw the page again
    document.getElementById("save-btn").addEventListener("click", function () {
        toggleSaved(item.id);
        if (isSaved(item.id)) {
            showMessage("Item saved to your dashboard.", "success");
        } else {
            showMessage("Item removed from saved items.", "success");
        }
        showItemDetails();
    });
}

/* ---------- Start the right code for the page that is open ---------- */

if (document.getElementById("recent")) {
    showHomePage();
}
if (document.getElementById("items")) {
    setupListPage();
}
if (document.getElementById("category-cards")) {
    showCategoriesPage();
}
if (document.getElementById("details")) {
    showItemDetails();
}
