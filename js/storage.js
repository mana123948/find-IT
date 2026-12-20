/* =====================================================
   storage.js
   This file does all the LocalStorage work for findIT.

   LocalStorage can only keep text, so:
   - JSON.stringify() turns an array into text before saving
   - JSON.parse() turns the text back into an array
   ===================================================== */

// Names (keys) used inside LocalStorage
const USERS_KEY = "findIT_users";               // registered students
const CURRENT_USER_KEY = "findIT_currentUser";  // ID of the student who is logged in
const ITEMS_KEY = "findIT_items";               // lost and found reports
const CLAIMS_KEY = "findIT_claims";             // claim requests
const FEEDBACK_KEY = "findIT_feedback";         // contact form messages
const SAVED_KEY = "findIT_saved";               // IDs of saved items (one list for each student)
const ACTIVITY_KEY = "findIT_activity";         // recent activity list
const NEXT_ID_KEY = "findIT_nextId";            // number for the next new ID
const ADMIN_LOGIN_KEY = "findIT_adminLoggedIn"; // "yes" when admin is logged in

// Picture shown when an item has no image
const DEFAULT_IMAGE = "images/no-image.svg";

// Demo admin password (NOT secure - only for the class demonstration)
const ADMIN_PASSWORD = "admin123";

// Lists used in forms and filters on many pages
const CATEGORIES = [
    "Electronics",
    "Accessories",
    "Books & Stationery",
    "Keys",
    "Personal Items",
    "Bags"
];

// One small icon and one picture for each category (same order as CATEGORIES)
const CATEGORY_ICONS = ["💻", "⌚", "📚", "🔑", "👛", "🎒"];
const CATEGORY_IMAGES = [
    "images/earbuds.jpg",
    "images/watch.jpg",
    "images/textbook.jpg",
    "images/keys.jpg",
    "images/wallet.jpg",
    "images/backpack.jpg"
];

const LOCATIONS = [
    "Main Library",
    "Cafeteria",
    "Computer Lab",
    "Lecture Hall A",
    "Lecture Hall B",
    "Sports Complex",
    "Parking Area",
    "Admin Block",
    "Hostel",
    "Other"
];

/* ---------- Basic read and save functions ---------- */

// Read an array from LocalStorage
function getData(key) {
    const text = localStorage.getItem(key);
    if (text === null) {
        return [];
    }
    return JSON.parse(text);
}

// Save an array to LocalStorage. Returns true if it worked.
function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        // This happens when LocalStorage is full
        alert("Could not save. Browser storage is full. Please delete some listings.");
        return false;
    }
}

/* ---------- Small helper functions ---------- */

// Today's date as text, for example "2026-12-17"
function getTodayDate() {
    const today = new Date();
    let month = today.getMonth() + 1;
    let day = today.getDate();
    if (month < 10) {
        month = "0" + month;
    }
    if (day < 10) {
        day = "0" + day;
    }
    return today.getFullYear() + "-" + month + "-" + day;
}

// Make a new unique ID, for example "U1001", "L1002", "F1003" or "C1004"
function getNextId(prefix) {
    let number = Number(localStorage.getItem(NEXT_ID_KEY));
    // The first ID of the website is 1001
    if (number === 0) {
        number = 1001;
    }
    localStorage.setItem(NEXT_ID_KEY, number + 1);
    return prefix + number;
}

/* ---------- Items (lost and found listings) ---------- */

function getItems() {
    return getData(ITEMS_KEY);
}

// Find one item by its ID. Returns null if it does not exist.
function getItemById(itemId) {
    const items = getItems();
    for (let i = 0; i < items.length; i++) {
        if (items[i].id === itemId) {
            return items[i];
        }
    }
    return null;
}

// Add a new item to the list
function addItem(item) {
    const items = getItems();
    items.push(item);
    return saveData(ITEMS_KEY, items);
}

// Replace an old item with its updated version
function updateItem(updatedItem) {
    const items = getItems();
    for (let i = 0; i < items.length; i++) {
        if (items[i].id === updatedItem.id) {
            items[i] = updatedItem;
        }
    }
    return saveData(ITEMS_KEY, items);
}

// Delete an item and also the claims made for it
function deleteItem(itemId) {
    const items = getItems();
    const remainingItems = [];
    for (let i = 0; i < items.length; i++) {
        if (items[i].id !== itemId) {
            remainingItems.push(items[i]);
        }
    }
    saveData(ITEMS_KEY, remainingItems);

    const claims = getClaims();
    const remainingClaims = [];
    for (let i = 0; i < claims.length; i++) {
        if (claims[i].itemId !== itemId) {
            remainingClaims.push(claims[i]);
        }
    }
    saveData(CLAIMS_KEY, remainingClaims);
}

// Items reported by the student who is logged in
function getMyItems() {
    const user = getCurrentUser();
    const items = getItems();
    const myItems = [];
    for (let i = 0; i < items.length; i++) {
        if (items[i].userId === user.id) {
            myItems.push(items[i]);
        }
    }
    return myItems;
}

/* ---------- Claims ---------- */

function getClaims() {
    return getData(CLAIMS_KEY);
}

function addClaim(claim) {
    const claims = getClaims();
    claims.push(claim);
    return saveData(CLAIMS_KEY, claims);
}

// Find one claim by its ID. Returns null if it does not exist.
function getClaimById(claimId) {
    const claims = getClaims();
    for (let i = 0; i < claims.length; i++) {
        if (claims[i].id === claimId) {
            return claims[i];
        }
    }
    return null;
}

// Change a claim to "Approved" or "Rejected"
function updateClaimStatus(claimId, newStatus) {
    const claims = getClaims();
    for (let i = 0; i < claims.length; i++) {
        if (claims[i].id === claimId) {
            claims[i].status = newStatus;
        }
    }
    saveData(CLAIMS_KEY, claims);
}

/* ---------- Users, registration and login ---------- */

// NOTE: this is a demonstration login for a class project. Passwords are
// saved as normal text in LocalStorage, so it is NOT secure. A real website
// needs a server and a database for safe login.

function getUsers() {
    return getData(USERS_KEY);
}

// Find a registered user by email. Returns null if the email is not registered.
function getUserByEmail(email) {
    const users = getUsers();
    for (let i = 0; i < users.length; i++) {
        if (users[i].email === email.toLowerCase()) {
            return users[i];
        }
    }
    return null;
}

// Add a newly registered user to the list
function addUser(user) {
    const users = getUsers();
    users.push(user);
    return saveData(USERS_KEY, users);
}

// The student who is logged in now. Returns null if nobody is logged in.
function getCurrentUser() {
    const userId = localStorage.getItem(CURRENT_USER_KEY);
    const users = getUsers();
    for (let i = 0; i < users.length; i++) {
        if (users[i].id === userId) {
            return users[i];
        }
    }
    return null;
}

// Remember which student is logged in (this is the login session)
function loginUser(userId) {
    localStorage.setItem(CURRENT_USER_KEY, userId);
}

function logoutUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
}

// Used on pages that need a logged-in student. If nobody is logged in,
// the browser goes to the login page and the function returns false.
function requireLogin() {
    if (getCurrentUser() === null) {
        window.location.href = "user-dashboard.html";
        return false;
    }
    return true;
}

/* ---------- Saved items ---------- */

// Every student has their own saved list, for example "findIT_saved_U1001"
function getSavedKey() {
    return SAVED_KEY + "_" + getCurrentUser().id;
}

function getSavedIds() {
    return getData(getSavedKey());
}

function isSaved(itemId) {
    return getSavedIds().includes(itemId);
}

// Save the item if it is not saved, or remove it if it is already saved
function toggleSaved(itemId) {
    const savedIds = getSavedIds();
    const position = savedIds.indexOf(itemId);
    if (position === -1) {
        savedIds.push(itemId);
    } else {
        savedIds.splice(position, 1);
    }
    saveData(getSavedKey(), savedIds);
}

/* ---------- Feedback and activity ---------- */

function getFeedback() {
    return getData(FEEDBACK_KEY);
}

function addFeedback(feedback) {
    const messages = getFeedback();
    messages.push(feedback);
    return saveData(FEEDBACK_KEY, messages);
}

function getActivity() {
    return getData(ACTIVITY_KEY);
}

// Add one line to the "Recent activity" list (newest first)
function addActivity(text) {
    const activity = getActivity();
    activity.unshift({ text: text, date: getTodayDate() });
    // Keep only the 15 newest entries
    if (activity.length > 15) {
        activity.pop();
    }
    saveData(ACTIVITY_KEY, activity);
}
