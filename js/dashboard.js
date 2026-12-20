/* =====================================================
   dashboard.js
   Code for: User Dashboard, My Listings, Admin Dashboard
   ===================================================== */

/* ---------- Small functions used in the tables ---------- */

// Count the items in a list that have a certain type ("lost" or "found")
function countType(items, type) {
    let count = 0;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type === type) {
            count++;
        }
    }
    return count;
}

// Count the items in a list that have a certain status ("Active", "Claimed" or "Returned")
function countStatus(items, status) {
    let count = 0;
    for (let i = 0; i < items.length; i++) {
        if (items[i].status === status) {
            count++;
        }
    }
    return count;
}

// Make a small coloured label. kind is "status", "claim" or "user"
// and it chooses the colour in style.css (for example .status-active).
function createBadge(kind, text) {
    return `<span class="badge ${kind}-${text.toLowerCase()}">${text}</span>`;
}

/* ---------- Edit and delete a listing (My Listings and Admin Dashboard) ---------- */

// Draw the lists again after something was changed
function refreshPage() {
    if (document.getElementById("my-lost")) {
        showMyListings();
    }
    if (document.getElementById("admin")) {
        showAdminDashboard();
    }
}

// Prepare the edit form
function setupEditForm() {
    fillSelect("edit-category", CATEGORIES, "");
    fillSelect("edit-location", LOCATIONS, "");
    document.getElementById("edit-date").max = getTodayDate();
    document.getElementById("edit-form").addEventListener("submit", saveEditForm);
    document.getElementById("edit-cancel").addEventListener("click", closeEditForm);
}

// Open the edit form and fill it with the item's details
function openEditForm(itemId) {
    const item = getItemById(itemId);

    document.getElementById("edit-id").value = item.id;
    document.getElementById("edit-name").value = item.name;
    document.getElementById("edit-category").value = item.category;
    document.getElementById("edit-description").value = item.description;

    // The default picture is shown as an empty Image URL input
    if (item.image === DEFAULT_IMAGE) {
        document.getElementById("edit-image").value = "";
    } else {
        document.getElementById("edit-image").value = item.image;
    }
    document.getElementById("edit-location").value = item.location;
    document.getElementById("edit-date").value = item.date;
    document.getElementById("edit-status").value = item.status;
    document.getElementById("edit-title").textContent = "Edit Listing " + item.id;

    document.getElementById("edit-box").classList.remove("hidden");
    document.getElementById("edit-box").scrollIntoView();
}

function closeEditForm() {
    document.getElementById("edit-box").classList.add("hidden");
}

// Save the changes made in the edit form
function saveEditForm(event) {
    event.preventDefault();

    const newName = document.getElementById("edit-name").value.trim();
    const newDescription = document.getElementById("edit-description").value.trim();
    const newDate = document.getElementById("edit-date").value;
    const newImage = document.getElementById("edit-image").value.trim();

    if (newName === "" || newDescription === "" || newDate === "") {
        showMessage("Please fill in the name, description and date.", "error");
        return;
    }
    if (newDate > getTodayDate()) {
        showMessage("The date cannot be in the future.", "error");
        return;
    }
    if (newImage !== "" && !newImage.startsWith("http://") && !newImage.startsWith("https://") && !newImage.startsWith("images/")) {
        showMessage("The image address must start with http://, https:// or images/", "error");
        return;
    }

    const item = getItemById(document.getElementById("edit-id").value);
    item.name = newName;
    item.category = document.getElementById("edit-category").value;
    item.description = newDescription;
    item.location = document.getElementById("edit-location").value;
    item.date = newDate;
    if (newImage === "") {
        item.image = DEFAULT_IMAGE;
    } else {
        item.image = newImage;
    }
    item.status = document.getElementById("edit-status").value;
    updateItem(item);
    addActivity("Listing updated: " + item.name);

    closeEditForm();
    refreshPage();
    showMessage("Listing updated successfully.", "success");
}

// Ask for confirmation, then delete the listing
function deleteListing(itemId) {
    const item = getItemById(itemId);
    if (!confirm('Are you sure you want to delete "' + item.name + '"? This cannot be undone.')) {
        return;
    }

    deleteItem(itemId);
    addActivity("Listing deleted: " + item.name);
    closeEditForm();
    refreshPage();
    showMessage("Listing deleted.", "success");
}

/* ---------- User Dashboard (user-dashboard.html) ---------- */

function showProfile() {
    const user = getCurrentUser();

    document.getElementById("welcome").textContent = "Welcome, " + user.name + "!";
    document.getElementById("profile-avatar").textContent = user.name.charAt(0);
    document.getElementById("profile-name").textContent = user.name;
    document.getElementById("profile-email").textContent = user.email;
    document.getElementById("profile-id").textContent = user.studentId;
    document.getElementById("profile-joined").textContent = formatDate(user.joined);
}

// The claim requests made by the student who is logged in
function getMyClaims() {
    const user = getCurrentUser();
    const claims = getClaims();
    const myClaims = [];
    for (let i = 0; i < claims.length; i++) {
        if (claims[i].userId === user.id) {
            myClaims.push(claims[i]);
        }
    }
    return myClaims;
}

// The numbers in the statistics boxes
function showMyStats() {
    const myItems = getMyItems();
    document.getElementById("my-total-count").textContent = myItems.length;
    document.getElementById("my-lost-count").textContent = countType(myItems, "lost");
    document.getElementById("my-found-count").textContent = countType(myItems, "found");
    document.getElementById("my-active-count").textContent = countStatus(myItems, "Active");
    document.getElementById("my-returned-count").textContent = countStatus(myItems, "Returned");

    // Count the claims that are still waiting for the administrator
    const myClaims = getMyClaims();
    let pendingCount = 0;
    for (let i = 0; i < myClaims.length; i++) {
        if (myClaims[i].status === "Pending") {
            pendingCount++;
        }
    }
    document.getElementById("my-pending-count").textContent = pendingCount;
}

// Table with the 5 newest listings of the user
function showMyRecentListings() {
    const myItems = sortItems(getMyItems(), "newest");
    let rows = "";

    for (let i = 0; i < myItems.length && i < 5; i++) {
        const item = myItems[i];
        rows += `
            <tr>
                <td>${item.id}</td>
                <td>${escapeHTML(item.name)}</td>
                <td>${getTypeText(item.type)}</td>
                <td>${formatDate(item.date)}</td>
                <td>${createBadge("status", item.status)}</td>
                <td><a href="item-details.html?id=${item.id}">View</a></td>
            </tr>`;
    }
    if (rows === "") {
        rows = `<tr><td colspan="6">You haven't reported any items yet.</td></tr>`;
    }
    document.getElementById("my-recent").innerHTML = rows;
}

// Table with the user's claim requests and their status
function showMyClaims() {
    const myClaims = getMyClaims();
    let rows = "";

    for (let i = 0; i < myClaims.length; i++) {
        const claim = myClaims[i];
        rows += `
            <tr>
                <td>${claim.id}</td>
                <td>${escapeHTML(claim.itemName)} (${claim.itemId})</td>
                <td>${formatDate(claim.date)}</td>
                <td>${createBadge("claim", claim.status)}</td>
            </tr>`;
    }
    if (rows === "") {
        rows = `<tr><td colspan="4">You haven't submitted any claims yet.</td></tr>`;
    }
    document.getElementById("my-claims").innerHTML = rows;
}

// List of the items the user saved with the "Save Item" button
function showSavedItems() {
    const savedIds = getSavedIds();
    let html = "";

    for (let i = 0; i < savedIds.length; i++) {
        const item = getItemById(savedIds[i]);
        if (item !== null) {
            html += `
                <div class="listing">
                    ${createItemImage(item, "listing-image")}
                    <div class="listing-info">
                        <h3>${escapeHTML(item.name)}</h3>
                        <p>${getTypeText(item.type)} · ${item.location} · ${formatDate(item.date)}</p>
                    </div>
                    <div class="listing-buttons">
                        <a class="btn btn-primary btn-small" href="item-details.html?id=${item.id}">View Details</a>
                        <button class="btn btn-outline btn-small" onclick="removeSavedItem('${item.id}')">Remove</button>
                    </div>
                </div>`;
        }
    }
    if (html === "") {
        html = '<p class="empty">No saved items. Open an item and press "Save Item".</p>';
    }
    document.getElementById("saved").innerHTML = html;
}

function removeSavedItem(itemId) {
    toggleSaved(itemId);
    showSavedItems();
    showMessage("Item removed from saved items.", "success");
}

// Draw every part of the user dashboard
function showUserDashboard() {
    showProfile();
    showMyStats();
    showMyRecentListings();
    showMyClaims();
    showSavedItems();
}

// Show the login and registration forms to a logged-out visitor,
// or the dashboard to a logged-in student
function showUserPage() {
    if (getCurrentUser() === null) {
        document.getElementById("welcome").textContent = "User Dashboard";
        document.getElementById("auth").classList.remove("hidden");
        document.getElementById("dashboard").classList.add("hidden");
    } else {
        document.getElementById("auth").classList.add("hidden");
        document.getElementById("dashboard").classList.remove("hidden");
        showUserDashboard();
    }
}

// Runs when the student presses the Log Out button
function logoutStudent() {
    logoutUser();
    showUserPage();
    showMessage("You have logged out.", "success");
}

/* ---------- My Listings (my-listings.html) ---------- */

// Build the HTML of one listing with its View, Edit and Delete buttons
function createListingRow(item) {
    return `
        <div class="listing">
            ${createItemImage(item, "listing-image")}
            <div class="listing-info">
                <h3>${escapeHTML(item.name)}</h3>
                <p>${item.id} · ${item.category} · ${item.location}</p>
                <p>Listed on ${formatDate(item.date)} ${createBadge("status", item.status)}</p>
            </div>
            <div class="listing-buttons">
                <a class="btn btn-primary btn-small" href="item-details.html?id=${item.id}">View Details</a>
                <button class="btn btn-outline btn-small" onclick="openEditForm('${item.id}')">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteListing('${item.id}')">Delete</button>
            </div>
        </div>`;
}

// Show the user's lost items in one list and found items in another list
function showMyListings() {
    const myItems = sortItems(getMyItems(), "newest");
    let lostHtml = "";
    let foundHtml = "";

    for (let i = 0; i < myItems.length; i++) {
        if (myItems[i].type === "lost") {
            lostHtml += createListingRow(myItems[i]);
        } else {
            foundHtml += createListingRow(myItems[i]);
        }
    }

    if (lostHtml === "") {
        lostHtml = `<p class="empty">You haven't reported any lost items yet.</p>`;
    }
    if (foundHtml === "") {
        foundHtml = `<p class="empty">You haven't reported any found items yet.</p>`;
    }
    document.getElementById("my-lost").innerHTML = lostHtml;
    document.getElementById("my-found").innerHTML = foundHtml;
}

/* ---------- Admin Dashboard: statistics ---------- */

// Draw a simple bar chart using <div> boxes (no chart library).
// Each bar's width is a percentage of the biggest value.
function drawBarChart(containerId, labels, values) {
    let biggest = 1;
    for (let i = 0; i < values.length; i++) {
        if (values[i] > biggest) {
            biggest = values[i];
        }
    }

    let html = "";
    for (let i = 0; i < labels.length; i++) {
        const width = (values[i] / biggest) * 100;
        html += `
            <div class="bar-row">
                <span class="bar-label">${labels[i]}</span>
                <div class="bar-track"><div class="bar-fill" style="width: ${width}%"></div></div>
                <span class="bar-value">${values[i]}</span>
            </div>`;
    }
    document.getElementById(containerId).innerHTML = html;
}

// Statistics boxes and charts at the top of the admin dashboard
function showAdminStats() {
    const items = getItems();
    const lostCount = countType(items, "lost");
    const foundCount = countType(items, "found");
    const activeCount = countStatus(items, "Active");
    const claimedCount = countStatus(items, "Claimed");
    const returnedCount = countStatus(items, "Returned");

    document.getElementById("total-users").textContent = getUsers().length;
    document.getElementById("total-lost").textContent = lostCount;
    document.getElementById("total-found").textContent = foundCount;
    document.getElementById("total-claims").textContent = getClaims().length;
    document.getElementById("total-returned").textContent = returnedCount;

    // Chart 1: number of items in each category
    const categoryCounts = [];
    for (let i = 0; i < CATEGORIES.length; i++) {
        categoryCounts.push(countCategory(CATEGORIES[i]));
    }
    drawBarChart("category-chart", CATEGORIES, categoryCounts);

    // Chart 2: number of items of each type and status
    const labels = ["Lost", "Found", "Active", "Claimed", "Returned"];
    const values = [lostCount, foundCount, activeCount, claimedCount, returnedCount];
    drawBarChart("status-chart", labels, values);
}

/* ---------- Admin Dashboard: manage listings ---------- */

// Build the options of the status dropdown. The item's status is selected.
function createStatusOptions(currentStatus) {
    const statuses = ["Active", "Claimed", "Returned"];
    let html = "";
    for (let i = 0; i < statuses.length; i++) {
        if (statuses[i] === currentStatus) {
            html += `<option selected>${statuses[i]}</option>`;
        } else {
            html += `<option>${statuses[i]}</option>`;
        }
    }
    return html;
}

// Table of all listings with search and filters
function showAdminListings() {
    const keyword = document.getElementById("search").value;
    const type = document.getElementById("type").value;
    const status = document.getElementById("status").value;

    let items = filterItems(getItems(), keyword, "", "", type, status);
    items = sortItems(items, "newest");

    let rows = "";
    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        rows += `
            <tr>
                <td>${item.id}</td>
                <td>${escapeHTML(item.name)}</td>
                <td>${getTypeText(item.type)}</td>
                <td>${item.category}</td>
                <td>${formatDate(item.date)}</td>
                <td>
                    <select onchange="changeItemStatus('${item.id}', this.value)">${createStatusOptions(item.status)}</select>
                </td>
                <td class="table-buttons">
                    <a class="btn btn-outline btn-small" href="item-details.html?id=${item.id}">View</a>
                    <button class="btn btn-outline btn-small" onclick="openEditForm('${item.id}')">Edit</button>
                    <button class="btn btn-danger btn-small" onclick="deleteListing('${item.id}')">Delete</button>
                </td>
            </tr>`;
    }
    if (rows === "") {
        rows = '<tr><td colspan="7">No listings to show.</td></tr>';
    }
    document.getElementById("listings").innerHTML = rows;
}

// Runs when the admin picks a new status in the dropdown of a listing
function changeItemStatus(itemId, newStatus) {
    const item = getItemById(itemId);
    item.status = newStatus;
    updateItem(item);
    addActivity("Status of " + item.name + " changed to " + newStatus);
    showAdminDashboard();
    showMessage("Status updated to " + newStatus + ".", "success");
}

/* ---------- Admin Dashboard: claim requests ---------- */

// Table of claim requests with Approve and Reject buttons
function showAdminClaims() {
    const claims = getClaims();
    let rows = "";

    // Show the newest claims first by going backwards through the list
    for (let i = claims.length - 1; i >= 0; i--) {
        const claim = claims[i];

        // Only pending claims can be approved or rejected
        let buttons = "-";
        if (claim.status === "Pending") {
            buttons = `
                <button class="btn btn-accent btn-small" onclick="decideClaim('${claim.id}', 'Approved')">Approve</button>
                <button class="btn btn-danger btn-small" onclick="decideClaim('${claim.id}', 'Rejected')">Reject</button>`;
        }

        rows += `
            <tr>
                <td>${claim.id}</td>
                <td>${escapeHTML(claim.itemName)} (${claim.itemId})</td>
                <td>${escapeHTML(claim.claimantName)}<br><small>${escapeHTML(claim.email)}</small></td>
                <td>${escapeHTML(claim.reason)}<br><small>${escapeHTML(claim.extraInfo)}</small></td>
                <td>${formatDate(claim.date)}</td>
                <td>${createBadge("claim", claim.status)}</td>
                <td class="table-buttons">${buttons}</td>
            </tr>`;
    }
    if (rows === "") {
        rows = '<tr><td colspan="7">No claim requests yet.</td></tr>';
    }
    document.getElementById("claims").innerHTML = rows;
}

// Approve or reject a claim. decision is "Approved" or "Rejected".
function decideClaim(claimId, decision) {
    const claim = getClaimById(claimId);
    updateClaimStatus(claimId, decision);

    // When a claim is approved, the item is marked as Claimed
    if (decision === "Approved") {
        const item = getItemById(claim.itemId);
        item.status = "Claimed";
        updateItem(item);
    }

    addActivity("Claim " + decision.toLowerCase() + " for " + claim.itemName);
    showAdminDashboard();
    showMessage("Claim " + claimId + " was " + decision.toLowerCase() + ".", "success");
}

/* ---------- Admin Dashboard: user records ---------- */

// Count how many listings one user has reported
function countUserListings(userId) {
    const items = getItems();
    let count = 0;
    for (let i = 0; i < items.length; i++) {
        if (items[i].userId === userId) {
            count++;
        }
    }
    return count;
}

// Table of user records
function showAdminUsers() {
    const users = getUsers();
    let rows = "";

    for (let i = 0; i < users.length; i++) {
        const user = users[i];

        let blockText = "Block";
        if (user.status === "Blocked") {
            blockText = "Unblock";
        }

        rows += `
            <tr>
                <td>${user.id}</td>
                <td>${escapeHTML(user.name)}</td>
                <td>${escapeHTML(user.email)}</td>
                <td>${escapeHTML(user.studentId)}</td>
                <td>${countUserListings(user.id)}</td>
                <td>${createBadge("user", user.status)}</td>
                <td class="table-buttons">
                    <button class="btn btn-outline btn-small" onclick="toggleUserBlock('${user.id}')">${blockText}</button>
                    <button class="btn btn-danger btn-small" onclick="deleteUser('${user.id}')">Delete</button>
                </td>
            </tr>`;
    }
    if (rows === "") {
        rows = '<tr><td colspan="7">No students have registered yet.</td></tr>';
    }
    document.getElementById("users").innerHTML = rows;
}

// Change a user between Active and Blocked
function toggleUserBlock(userId) {
    const users = getUsers();
    for (let i = 0; i < users.length; i++) {
        if (users[i].id === userId) {
            if (users[i].status === "Active") {
                users[i].status = "Blocked";
            } else {
                users[i].status = "Active";
            }
            addActivity("User " + users[i].name + " is now " + users[i].status);
        }
    }
    saveData(USERS_KEY, users);
    showAdminDashboard();
    showMessage("User record updated.", "success");
}

function deleteUser(userId) {
    if (!confirm("Are you sure you want to delete this user record?")) {
        return;
    }

    // Keep every user except the deleted one
    const users = getUsers();
    const remainingUsers = [];
    for (let i = 0; i < users.length; i++) {
        if (users[i].id !== userId) {
            remainingUsers.push(users[i]);
        }
    }
    saveData(USERS_KEY, remainingUsers);
    addActivity("User record deleted: " + userId);
    showAdminDashboard();
    showMessage("User record deleted.", "success");
}

/* ---------- Admin Dashboard: messages and activity ---------- */

// Messages sent from the Contact Us page (newest first)
function showAdminMessages() {
    const messages = getFeedback();
    let rows = "";
    for (let i = messages.length - 1; i >= 0; i--) {
        rows += `
            <tr>
                <td>${formatDate(messages[i].date)}</td>
                <td>${escapeHTML(messages[i].name)}<br><small>${escapeHTML(messages[i].email)}</small></td>
                <td>${escapeHTML(messages[i].subject)}</td>
                <td>${escapeHTML(messages[i].message)}</td>
            </tr>`;
    }
    if (rows === "") {
        rows = '<tr><td colspan="4">No messages yet.</td></tr>';
    }
    document.getElementById("messages").innerHTML = rows;
}

function showAdminActivity() {
    const activity = getActivity();
    let html = "";
    for (let i = 0; i < activity.length; i++) {
        html += `<li><span>${escapeHTML(activity[i].text)}</span><small>${formatDate(activity[i].date)}</small></li>`;
    }
    if (html === "") {
        html = "<li>No activity yet.</li>";
    }
    document.getElementById("activity").innerHTML = html;
}

// Draw every part of the admin dashboard
function showAdminDashboard() {
    showAdminStats();
    showAdminListings();
    showAdminClaims();
    showAdminUsers();
    showAdminMessages();
    showAdminActivity();
}

/* ---------- Admin Dashboard: demo login ---------- */

// NOTE: this login is for academic demonstration only. The password is
// written in storage.js and anyone can read it, so it is NOT real security.

// Show the login box or the dashboard
function showAdminPage() {
    if (localStorage.getItem(ADMIN_LOGIN_KEY) === "yes") {
        document.getElementById("login").classList.add("hidden");
        document.getElementById("admin").classList.remove("hidden");
        showAdminDashboard();
    } else {
        document.getElementById("login").classList.remove("hidden");
        document.getElementById("admin").classList.add("hidden");
    }
}

function loginAdmin(event) {
    event.preventDefault();
    const passwordInput = document.getElementById("password");

    if (passwordInput.value === ADMIN_PASSWORD) {
        localStorage.setItem(ADMIN_LOGIN_KEY, "yes");
        passwordInput.value = "";
        showAdminPage();
        showMessage("Logged in as administrator.", "success");
    } else {
        showMessage("Wrong password. Please try again.", "error");
    }
}

function logoutAdmin() {
    localStorage.removeItem(ADMIN_LOGIN_KEY);
    showAdminPage();
    showMessage("You have logged out.", "success");
}

function setupAdminPage() {
    setupEditForm();

    document.getElementById("login-form").addEventListener("submit", loginAdmin);
    document.getElementById("logout").addEventListener("click", logoutAdmin);

    // Update the listings table when the search or a filter changes
    document.getElementById("search").addEventListener("input", showAdminListings);
    document.getElementById("type").addEventListener("change", showAdminListings);
    document.getElementById("status").addEventListener("change", showAdminListings);

    showAdminPage();
}

/* ---------- Start the right code for the page that is open ---------- */

if (document.getElementById("welcome")) {
    document.getElementById("user-logout").addEventListener("click", logoutStudent);
    showUserPage();
}
// My Listings needs a logged-in student
if (document.getElementById("my-lost") && requireLogin()) {
    setupEditForm();
    showMyListings();
}
if (document.getElementById("admin")) {
    setupAdminPage();
}
