findIT - Campus Lost & Found Portal
"Lost Something? Let's Find It Together."
====================================================

This project is made with only HTML5, CSS3 and Vanilla JavaScript.
It does not need Node.js, npm or a server.


1. HOW TO EXTRACT THE ZIP FILE
------------------------------
- Windows: right-click findIT.zip and choose "Extract All...".
- Mac: double-click findIT.zip.
You will get one folder named "findIT".


2. HOW TO OPEN THE PROJECT IN VS CODE
-------------------------------------
- Open VS Code.
- Click File > Open Folder...
- Select the "findIT" folder and click "Select Folder".
- All files will appear in the Explorer panel on the left side.


3. HOW TO OPEN THE WEBSITE IN A BROWSER
---------------------------------------
- Open the "findIT" folder on your computer.
- Double-click index.html. It opens in your browser (Chrome, Edge or Firefox).
- From VS Code you can also right-click index.html and choose
  "Reveal in File Explorer", then double-click the file.
- Optional: if you have the "Live Server" extension in VS Code,
  right-click index.html and choose "Open with Live Server".
  This is not required.


4. HOW TO NAVIGATE BETWEEN THE PAGES
------------------------------------
Use the navigation bar at the top of every page:
  Home, About Us, Lost Items, Found Items, Report Item (dropdown),
  Search Items, User Dashboard, Admin Dashboard, Contact Us.
On a phone, press the menu button (three lines) to open the menu.
Categories, My Listings, Claim an Item and FAQ are linked in the footer.

The 15 pages:
   1. index.html            Home
   2. about.html            About Us
   3. user-dashboard.html   User Dashboard
   4. lost-items.html       Lost Items
   5. found-items.html      Found Items
   6. report-lost.html      Report Lost Item
   7. report-found.html     Report Found Item
   8. search.html           Search Items
   9. categories.html       Categories
  10. item-details.html     Item Details (opened with View Details)
  11. claim-item.html       Claim Item
  12. my-listings.html      My Listings
  13. admin-dashboard.html  Admin Dashboard
  14. contact.html          Contact Us
  15. faq.html              FAQ


5. FILES IN THE PROJECT
-----------------------
css/style.css     All the styles (colours, layout, responsive design)
js/storage.js     LocalStorage functions, users and login session
js/script.js      Navigation bar, messages, helper functions, FAQ
js/items.js       Item cards, Lost/Found pages, Categories, Item Details
js/search.js      Search Items page
js/forms.js       Report forms, Claim form, Contact form, Registration,
                  Login and validation
js/dashboard.js   User Dashboard, My Listings, Admin Dashboard
images/           Logo, default picture and some item pictures


6. REGISTRATION AND LOGIN
-------------------------
The website starts empty. There are no sample students or sample items.

Register:
- Open "User Dashboard" in the navigation bar.
- Fill in the Register form: Full Name, Student ID, Email Address,
  Password and Confirm Password.
- The form checks that every field is filled, the email is not already
  registered, the password has at least 6 characters and both passwords
  are the same.
- The new student is saved in LocalStorage (findIT_users).

Log in:
- Type your email and password in the Log In form on the same page.
- If they match a registered student, the student's ID is saved in
  LocalStorage (findIT_currentUser). This is the login session, so you
  stay logged in after refreshing or closing the page.
- Press "Log Out" on the User Dashboard to log out.

What needs a login:
- User Dashboard, My Listings, Report Lost Item, Report Found Item and
  Claim Item. If you are logged out, these pages send you to the login
  form on the User Dashboard page.
- Each student sees only their own listings, claims and saved items.

Administrator:
- Open "Admin Dashboard" and type the password:  admin123
- The admin login is separate from the student login. Students cannot
  open the admin tools without this password.
- Press "Log Out" on the Admin Dashboard to log out.

IMPORTANT: this is a demonstration login for a class project. Accounts
and passwords are saved as normal text in the browser and the admin
password is written in js/storage.js, so it is NOT secure and must not
be used on a real website. A real website needs a server and a database
for safe login.


7. HOW LOCALSTORAGE WORKS IN THIS PROJECT
-----------------------------------------
LocalStorage is a small storage area inside the browser. The website
uses it instead of a database. Data stays saved after you refresh the
page, move to another page or close the browser.

LocalStorage can only keep text, so the code uses:
  JSON.stringify()  to change an array into text before saving
  JSON.parse()      to change the text back into an array

Two small functions in js/storage.js do all the work:
  getData(key)        reads an array from LocalStorage
  saveData(key, data) saves an array to LocalStorage

Data saved by the website:
  findIT_users          registered students
  findIT_currentUser    ID of the student who is logged in
  findIT_items          lost and found reports (type is "lost" or "found")
  findIT_claims         claim requests
  findIT_feedback       messages from the Contact Us form
  findIT_saved_U1001    saved items of one student (one list per student)
  findIT_activity       recent activity shown to the admin
  findIT_nextId         the number used for the next new ID
  findIT_adminLoggedIn  "yes" while the administrator is logged in

IDs: students start with U (U1001), lost items with L, found items
with F, claims with C and contact messages with M.

Every item and claim keeps the ID of the student who made it (userId).
The dashboard uses this ID to show a student only their own records.

To see the data: open the browser, press F12, open the "Application"
tab (Chrome/Edge) or "Storage" tab (Firefox) and click "Local Storage".


8. ITEM IMAGES (IMAGE URL)
--------------------------
Pictures are not uploaded. The report forms have an optional field
named "Item Image URL". Only the address of the picture is saved.

To use a picture from the internet:
  1. Search for the item on Google Images.
  2. Click the picture to open it.
  3. Right-click the picture and choose "Copy image address".
  4. Paste the address into the Item Image URL field.
  5. A preview appears under the field before you submit the form.

To use a picture from the project: copy it into the "images" folder and
type its path, for example  images/keys.jpg
(some pictures are already in the folder, for example images/keys.jpg,
images/wallet.jpg and images/backpack.jpg).

- Press "Remove Image" to empty the field.
- To change the picture later, open My Listings and press Edit.
- If the field is empty or the picture cannot be loaded, the website
  shows the default picture images/no-image.svg.
- Pictures from the internet need an internet connection to show.
