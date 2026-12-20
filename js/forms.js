/* =====================================================
   forms.js
   Form validation and saving for:
   Report Lost, Report Found, Claim Item, Contact Us,
   Registration and Login
   ===================================================== */

/* ---------- Validation functions ---------- */

// This becomes true when at least one input has an error
let formHasErrors = false;

// Show a red error message under one input
function showError(inputId, message) {
    document.getElementById(inputId).classList.add("input-error");
    document.getElementById(inputId + "-error").textContent = message;
    formHasErrors = true;
}

// Remove all error messages from the page
function clearErrors() {
    const errorTexts = document.querySelectorAll(".error-text");
    for (let i = 0; i < errorTexts.length; i++) {
        errorTexts[i].textContent = "";
    }
    const errorInputs = document.querySelectorAll(".input-error");
    for (let i = 0; i < errorInputs.length; i++) {
        errorInputs[i].classList.remove("input-error");
    }
    formHasErrors = false;
}

// Read what the user typed in an input (without spaces at the start and end)
function getValue(inputId) {
    return document.getElementById(inputId).value.trim();
}

// The input must not be empty
function checkRequired(inputId, message) {
    if (getValue(inputId) === "") {
        showError(inputId, message);
    }
}

// The input must have at least 10 characters
function checkLongText(inputId, message) {
    if (getValue(inputId).length < 10) {
        showError(inputId, message);
    }
}

// The email must look like name@student.edu
function checkEmail(inputId) {
    const email = getValue(inputId);
    const atPosition = email.indexOf("@");
    const dotPosition = email.lastIndexOf(".");

    if (email === "") {
        showError(inputId, "Please enter an email address.");
    } else if (email.includes(" ") || atPosition < 1 || dotPosition < atPosition + 2 || dotPosition === email.length - 1) {
        showError(inputId, "Please enter a valid email, for example name@student.edu");
    }
}

// The phone number must have 10 to 15 digits (spaces, dashes and + are allowed)
function checkPhone(inputId) {
    const phone = getValue(inputId);
    const digits = phone.replaceAll(" ", "").replaceAll("-", "").replaceAll("+", "");

    if (phone === "") {
        showError(inputId, "Please enter a phone number.");
    } else if (isNaN(digits) || digits.length < 10 || digits.length > 15) {
        showError(inputId, "Phone number must have 10 to 15 digits.");
    }
}

// Fill the contact inputs with the logged-in student's details
function fillContactDetails() {
    const user = getCurrentUser();
    document.getElementById("name").value = user.name;
    document.getElementById("email").value = user.email;
}

// Hide the form and show the green confirmation box with the new ID
function showSuccessBox(formId, newId) {
    document.getElementById(formId).classList.add("hidden");
    document.getElementById("new-id").textContent = newId;
    document.getElementById("success-box").classList.remove("hidden");
    window.scrollTo(0, 0);
}

/* ---------- Image URL and preview ---------- */

// An image address must be a web address (http:// or https://)
// or a picture in the project's images folder (images/keys.jpg)
function isImageUrl(url) {
    return url.startsWith("http://") || url.startsWith("https://") || url.startsWith("images/");
}

// Show the picture under the Image URL input while the user types
function previewImage() {
    const url = getValue("image");
    const preview = document.getElementById("preview");

    document.getElementById("image").classList.remove("input-error");
    document.getElementById("image-error").textContent = "";

    // Nothing typed, so there is nothing to preview
    if (url === "") {
        preview.classList.add("hidden");
        document.getElementById("remove-image").classList.add("hidden");
        return;
    }

    document.getElementById("remove-image").classList.remove("hidden");
    preview.src = url;
    preview.classList.remove("hidden");
}

// Runs when the picture in the preview cannot be loaded
function showPreviewError() {
    document.getElementById("preview").classList.add("hidden");
    document.getElementById("image").classList.add("input-error");
    document.getElementById("image-error").textContent = "This image could not be loaded. Please check the address.";
}

// Empty the Image URL input and hide the preview
function removeImage() {
    document.getElementById("image").value = "";
    previewImage();
}

/* ---------- Report Lost Item and Report Found Item ---------- */

// Both report pages have the same inputs, so they share this code.
function setupReportForm() {
    fillSelect("category", CATEGORIES, "Select a category");
    fillSelect("location", LOCATIONS, "Select a location");
    fillContactDetails();

    // The date cannot be in the future
    document.getElementById("date").max = getTodayDate();

    document.getElementById("image").addEventListener("input", previewImage);
    document.getElementById("preview").addEventListener("error", showPreviewError);
    document.getElementById("remove-image").addEventListener("click", removeImage);
    document.getElementById("report-form").addEventListener("submit", submitReport);
}

// Runs when the Submit Report button is pressed
function submitReport(event) {
    event.preventDefault();
    clearErrors();

    // Step 1: check every input
    checkRequired("item", "Please enter the item name.");
    checkRequired("category", "Please select a category.");
    checkLongText("description", "Please describe the item (at least 10 characters).");
    checkRequired("location", "Please select a location.");
    checkRequired("name", "Please enter your name.");
    checkEmail("email");
    checkPhone("phone");

    if (getValue("date") === "") {
        showError("date", "Please choose the date.");
    } else if (getValue("date") > getTodayDate()) {
        showError("date", "The date cannot be in the future.");
    }

    // The image is optional, but if an address is typed it must look correct
    if (getValue("image") !== "" && !isImageUrl(getValue("image"))) {
        showError("image", "The address must start with http://, https:// or images/");
    }

    if (formHasErrors) {
        showMessage("Please fix the errors in the form.", "error");
        return;
    }

    // Step 2: the form says which type it is with data-type="lost" or "found".
    // Lost IDs start with L and found IDs start with F.
    const type = document.getElementById("report-form").getAttribute("data-type");
    let prefix = "L";
    if (type === "found") {
        prefix = "F";
    }

    // Use the default picture if the user did not give an image address
    let image = DEFAULT_IMAGE;
    if (getValue("image") !== "") {
        image = getValue("image");
    }

    // Step 3: make the new item and save it
    const newItem = {
        id: getNextId(prefix),
        type: type,
        name: getValue("item"),
        category: getValue("category"),
        description: getValue("description"),
        location: getValue("location"),
        date: getValue("date"),
        image: image,
        contactName: getValue("name"),
        email: getValue("email"),
        phone: getValue("phone"),
        status: "Active",
        userId: getCurrentUser().id,
        createdAt: Date.now()
    };

    if (!addItem(newItem)) {
        return;
    }
    addActivity("New " + type + " item reported: " + newItem.name);

    // Step 4: show the confirmation
    document.getElementById("new-link").href = "item-details.html?id=" + newItem.id;
    showSuccessBox("report-form", newItem.id);
    showMessage("Your report was saved successfully.", "success");
}

/* ---------- Claim Item ---------- */

function setupClaimForm() {
    fillContactDetails();

    // Fill in the item when the page is opened from a Claim Item button
    document.getElementById("ref").value = getPageParam("id");
    fillClaimItemName();

    document.getElementById("ref").addEventListener("change", fillClaimItemName);
    document.getElementById("claim-form").addEventListener("submit", submitClaim);
}

// When the user types a reference ID, look up the item and show its name
function fillClaimItemName() {
    const item = getItemById(getValue("ref").toUpperCase());
    if (item !== null) {
        document.getElementById("ref").value = item.id;
        document.getElementById("item").value = item.name;
    }
}

// Runs when the Submit Claim button is pressed
function submitClaim(event) {
    event.preventDefault();
    clearErrors();

    // The reference ID must belong to a found item that is still active
    const item = getItemById(getValue("ref").toUpperCase());
    if (getValue("ref") === "") {
        showError("ref", "Please enter the item reference ID.");
    } else if (item === null) {
        showError("ref", "No item exists with this reference ID.");
    } else if (item.type !== "found") {
        showError("ref", "Only found items can be claimed.");
    } else if (item.status !== "Active") {
        showError("ref", "This item has already been claimed or returned.");
    }

    checkRequired("item", "Please enter the item name.");
    checkRequired("name", "Please enter your name.");
    checkEmail("email");
    checkPhone("phone");
    checkLongText("reason", "Please explain why this item is yours (at least 10 characters).");

    if (formHasErrors) {
        showMessage("Please fix the errors in the form.", "error");
        return;
    }

    const newClaim = {
        id: getNextId("C"),
        itemId: item.id,
        itemName: item.name,
        claimantName: getValue("name"),
        email: getValue("email"),
        phone: getValue("phone"),
        reason: getValue("reason"),
        extraInfo: getValue("extra"),
        status: "Pending",
        userId: getCurrentUser().id,
        date: getTodayDate()
    };

    if (!addClaim(newClaim)) {
        return;
    }
    addActivity("New claim request for " + item.name);

    showSuccessBox("claim-form", newClaim.id);
    showMessage("Your claim request was sent.", "success");
}

/* ---------- Contact Us ---------- */

// Runs when the Send Message button is pressed
function submitContact(event) {
    event.preventDefault();
    clearErrors();

    checkRequired("name", "Please enter your name.");
    checkEmail("email");
    checkRequired("subject", "Please enter a subject.");
    checkLongText("message", "Please write your message (at least 10 characters).");

    if (formHasErrors) {
        showMessage("Please fix the errors in the form.", "error");
        return;
    }

    const newMessage = {
        id: getNextId("M"),
        name: getValue("name"),
        email: getValue("email"),
        subject: getValue("subject"),
        message: getValue("message"),
        date: getTodayDate()
    };

    if (!addFeedback(newMessage)) {
        return;
    }
    addActivity("New message from " + newMessage.name);

    document.getElementById("contact-form").reset();
    showMessage("Thank you! Your message has been sent.", "success");
}

/* ---------- Registration (user-dashboard.html) ---------- */

// Runs when the Register button is pressed
function submitRegister(event) {
    event.preventDefault();
    clearErrors();

    checkRequired("reg-name", "Please enter your full name.");
    checkRequired("reg-student-id", "Please enter your student ID.");
    checkEmail("reg-email");

    // The email must not belong to another account
    if (getUserByEmail(getValue("reg-email")) !== null) {
        showError("reg-email", "This email is already registered. Please log in.");
    }

    // Passwords are read without trim() so spaces are not removed
    const password = document.getElementById("reg-password").value;
    const confirmPassword = document.getElementById("reg-confirm").value;

    if (password.length < 6) {
        showError("reg-password", "The password must have at least 6 characters.");
    }
    if (confirmPassword !== password) {
        showError("reg-confirm", "The two passwords do not match.");
    }

    if (formHasErrors) {
        showMessage("Please fix the errors in the form.", "error");
        return;
    }

    const newUser = {
        id: getNextId("U"),
        name: getValue("reg-name"),
        studentId: getValue("reg-student-id"),
        email: getValue("reg-email").toLowerCase(),
        password: password,
        joined: getTodayDate(),
        status: "Active"
    };

    if (!addUser(newUser)) {
        return;
    }
    addActivity("New student registered: " + newUser.name);

    // Empty the form and put the email in the login form
    document.getElementById("register-form").reset();
    document.getElementById("login-email").value = newUser.email;
    showMessage("Account created. You can now log in.", "success");
}

/* ---------- Login (user-dashboard.html) ---------- */

// Runs when the Log In button is pressed
function submitLogin(event) {
    event.preventDefault();
    clearErrors();

    const user = getUserByEmail(getValue("login-email"));
    const password = document.getElementById("login-password").value;

    // The email must be registered and the password must be the same
    if (user === null || user.password !== password) {
        showError("login-password", "Incorrect email or password.");
        showMessage("Incorrect email or password.", "error");
        return;
    }
    if (user.status === "Blocked") {
        showError("login-password", "This account is blocked. Please contact the administrator.");
        return;
    }

    // Save the session, then show the student's dashboard
    loginUser(user.id);
    document.getElementById("login-form").reset();
    showUserPage();
    showMessage("Welcome, " + user.name + "!", "success");
}

/* ---------- Start the right code for the page that is open ---------- */

// The report and claim pages need a logged-in student.
// requireLogin() sends logged-out visitors to the login page.
if (document.getElementById("report-form") && requireLogin()) {
    setupReportForm();
}
if (document.getElementById("claim-form") && requireLogin()) {
    setupClaimForm();
}
if (document.getElementById("contact-form")) {
    document.getElementById("contact-form").addEventListener("submit", submitContact);
}
if (document.getElementById("register-form")) {
    document.getElementById("register-form").addEventListener("submit", submitRegister);
    document.getElementById("login-form").addEventListener("submit", submitLogin);
}
