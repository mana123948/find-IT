/* =====================================================
   search.js
   Search Items page (search.html)
   Uses filterItems(), sortItems() and showItems() from items.js
   ===================================================== */

// Read all the filters and show the matching items
function runSearch() {
    const keyword = document.getElementById("keyword").value;
    const category = document.getElementById("category").value;
    const location = document.getElementById("location").value;
    const type = document.getElementById("type").value;
    const order = document.getElementById("sort").value;

    let results = filterItems(getItems(), keyword, category, location, type, "");
    results = sortItems(results, order);

    document.getElementById("count").textContent = results.length + " result(s) found";
    showItems(results, "results", "No items match your search.");
}

// Put all filters back to their starting values
function clearSearchFilters() {
    document.getElementById("keyword").value = "";
    document.getElementById("category").value = "";
    document.getElementById("location").value = "";
    document.getElementById("type").value = "";
    document.getElementById("sort").value = "newest";
    runSearch();
}

function setupSearchPage() {
    fillSelect("category", CATEGORIES, "All Categories");
    fillSelect("location", LOCATIONS, "All Locations");

    // If the user came from the home page search bar, use that word
    document.getElementById("keyword").value = getPageParam("q");

    // Results change as soon as the user types or picks a filter
    document.getElementById("keyword").addEventListener("input", runSearch);
    document.getElementById("category").addEventListener("change", runSearch);
    document.getElementById("location").addEventListener("change", runSearch);
    document.getElementById("type").addEventListener("change", runSearch);
    document.getElementById("sort").addEventListener("change", runSearch);
    document.getElementById("clear").addEventListener("click", clearSearchFilters);

    // Stop the form from reloading the page when Enter is pressed
    document.getElementById("search-form").addEventListener("submit", function (event) {
        event.preventDefault();
        runSearch();
    });

    runSearch();
}

setupSearchPage();
