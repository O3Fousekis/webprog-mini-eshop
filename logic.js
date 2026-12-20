const openButton = document.getElementById("open-auth-btn");
const closeButton = document.getElementById("close-auth-btn");
const modal = document.getElementById("auth-modal");

openButton.addEventListener("click", () => {
    modal.hidden=false;
});

closeButton.addEventListener("click", () => {
    modal.hidden=true;
    registerForm.reset();
    resetRegisterValidation();
    setTodayDate();
    editIdInput.value = "";
    registerSubmitBtn.textContent = "Δημιουργία Λογαριασμού";
    resetAllPasswordPeeks();
});

//auth window

const tabLogin= document.getElementById("tab-login");
const tabRegister= document.getElementById("tab-register");
const loginForm= document.getElementById("login-form");
const registerForm= document.getElementById("register-form");

tabLogin.addEventListener("click", () => {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    loginForm.hidden = false;
    registerForm.hidden = true;
    resetAllPasswordPeeks();
});

tabRegister.addEventListener("click", () => {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    registerForm.hidden = false;
    loginForm.hidden = true;
    registerForm.reset();
    resetRegisterValidation();
    if (editIdInput.value === "") setTodayDate();
    resetAllPasswordPeeks();
});

// login window

const loginEmailInput = document.getElementById("login-email");
const loginPasswordInput = document.getElementById("login-password");
const loginErrorMsg = document.getElementById("login-error-msg");

loginEmailInput.addEventListener("input", () => (loginErrorMsg.hidden = true));
loginPasswordInput.addEventListener("input", () => (loginErrorMsg.hidden = true));

loginForm.addEventListener("submit", (e) => {
    e.preventDefault(); // prevents refresh

    const email = loginEmailInput.value.trim().toLowerCase();
    const password = loginPasswordInput.value;

    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const foundUser = users.find(
        (u) => u.email.toLowerCase() === email && u.password === password
    );

    if (foundUser) {
            loginErrorMsg.hidden = true;
            alert(`Καλώς ήρθατε, ${foundUser.firstName}!`);
            loginForm.reset();
            resetAllPasswordPeeks();
            modal.hidden = true;
        } else {
            loginErrorMsg.hidden = false;
        }
    });

// register window, live validation

const editIdInput = document.getElementById("edit-user-id");
const registerSubmitBtn = document.getElementById("register-submit-btn");

const firstNameInput = document.getElementById("firstName");
const lastNameInput = document.getElementById("lastName");
const emailInput = document.getElementById("email");
const roleSelect = document.getElementById("role");
const regDateInput = document.getElementById("regDate");

function setTodayDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    regDateInput.value = `${year}-${month}-${day}`;
}

setTodayDate();

const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const NAME_REGEX = /^[Α-Ω]+(?:[ \-][Α-Ω]+)*$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setFeedback(input, msgId, isValid, message) {
    const msgEl = document.getElementById(msgId);
    input.classList.toggle("is-valid", isValid);
    input.classList.toggle("is-invalid", !isValid);
    if (msgEl) {
        msgEl.textContent = isValid ? "Έγκυρο" : message;
        msgEl.className = `validation-msg ${isValid ? "valid" : "invalid"}`;
    }
}

function validateName(input, msgId, label) {
    const val = input.value;
    if (!val.trim()) {
        input.setCustomValidity(`Το ${label} είναι υποχρεωτικό.`);
    } else if (!NAME_REGEX.test(val)) {
        input.setCustomValidity("Μόνο κεφαλαία ελληνικά χωρίς τόνους (κενό ή παύλα).");
    } else {
        input.setCustomValidity("");
    }
    const ok = input.checkValidity();
    setFeedback(input, msgId, ok, input.validationMessage);
    return ok;
}

function validateEmail() {
    const val = emailInput.value.trim().toLowerCase();
    const editId = editIdInput.value; // "" αν είναι νέα εγγραφή, ή το index αν είναι edit
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const exists = users.some(
        (u, idx) => u.email.toLowerCase() === val && String(idx) !== editId
    );

    if (!val) {
        emailInput.setCustomValidity("Το email είναι υποχρεωτικό.");
    } else if (!EMAIL_REGEX.test(val)) {
        emailInput.setCustomValidity("Μη έγκυρη μορφή email.");
    } else if (exists) {
        emailInput.setCustomValidity("Αυτό το email υπάρχει ήδη.");
    } else {
        emailInput.setCustomValidity("");
    }
    const ok = emailInput.checkValidity();
    setFeedback(emailInput, "email-msg", ok, emailInput.validationMessage);
    return ok;
}

function validateRole() {
    roleSelect.setCustomValidity(roleSelect.value ? "" : "Επιλέξτε ρόλο.");
    const ok = roleSelect.checkValidity();
    setFeedback(roleSelect, "role-msg", ok, roleSelect.validationMessage);
    return ok;
}

function validateRegDate() {
    regDateInput.setCustomValidity(regDateInput.value ? "" : "Επιλέξτε ημερομηνία.");
    const ok = regDateInput.checkValidity();
    setFeedback(regDateInput, "regDate-msg", ok, regDateInput.validationMessage);
    return ok;
}

function checkPasswordRules() {
    const pw = passwordInput.value;
    const rules = [
        { id: "rule-length", ok: pw.length >= 8, text: "Τουλάχιστον 8 χαρακτήρες" },
        { id: "rule-letter", ok: /[A-Za-zΑ-Ωα-ω]/.test(pw), text: "Τουλάχιστον ένα γράμμα" },
        { id: "rule-number", ok: /\d/.test(pw), text: "Τουλάχιστον έναν αριθμό" },
        { id: "rule-symbol", ok: /[!@#$%^&*]/.test(pw), text: "Τουλάχιστον ένα σύμβολο (!@#$%^&*)" },
    ];

    rules.forEach((rule) => {
        const li = document.getElementById(rule.id);
        if (!li) return;
        li.className = rule.ok ? "valid" : "invalid";
        li.textContent = `${rule.ok ? "✔" : "✘"} ${rule.text}`;
    });

    if (!pw) {
        passwordInput.setCustomValidity("Το password είναι υποχρεωτικό.");
    } else if (!rules[0].ok) {
        passwordInput.setCustomValidity("Τουλάχιστον 8 χαρακτήρες.");
    } else if (!rules[1].ok) {
        passwordInput.setCustomValidity("Λείπει τουλάχιστον ένα γράμμα.");
    } else if (!rules[2].ok) {
        passwordInput.setCustomValidity("Λείπει τουλάχιστον ένας αριθμός.");
    } else if (!rules[3].ok) {
        passwordInput.setCustomValidity("Λείπει ένα σύμβολο (!@#$%^&*).");
    } else {
        passwordInput.setCustomValidity("");
    }

    const ok = passwordInput.checkValidity();
    setFeedback(passwordInput, "password-msg", ok, passwordInput.validationMessage);
    if (confirmPasswordInput.value) validateConfirmPassword();
    return ok;
}

function validateConfirmPassword() {
    const val = confirmPasswordInput.value;
    if (!val) {
        confirmPasswordInput.setCustomValidity("Επιβεβαιώστε το password.");
    } else if (val !== passwordInput.value) {
        confirmPasswordInput.setCustomValidity("Τα passwords δεν ταιριάζουν.");
    } else {
        confirmPasswordInput.setCustomValidity("");
    }
    const ok = confirmPasswordInput.checkValidity();
    setFeedback(confirmPasswordInput, "confirmPassword-msg", ok, confirmPasswordInput.validationMessage);
    return ok;
}

// live events
firstNameInput.addEventListener("input", () => validateName(firstNameInput, "firstName-msg", "όνομα"));
lastNameInput.addEventListener("input", () => validateName(lastNameInput, "lastName-msg", "επώνυμο"));
emailInput.addEventListener("input", validateEmail);
roleSelect.addEventListener("change", validateRole);
regDateInput.addEventListener("change", validateRegDate);
passwordInput.addEventListener("input", checkPasswordRules);
confirmPasswordInput.addEventListener("input", validateConfirmPassword);

// submit registration / Αποθήκευση Επεξεργασίας
registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const allValid =
        validateName(firstNameInput, "firstName-msg", "όνομα") &
        validateName(lastNameInput, "lastName-msg", "επώνυμο") &
        validateEmail() &
        validateRole() &
        validateRegDate() &
        checkPasswordRules() &
        validateConfirmPassword();

    if (!allValid) return;

    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const userData = {
        firstName: firstNameInput.value.trim(),
        lastName: lastNameInput.value.trim(),
        email: emailInput.value.trim().toLowerCase(),
        role: roleSelect.value,
        regDate: regDateInput.value,
        password: passwordInput.value,
    };

    const editId = editIdInput.value;
    if (editId !== "") {
        users[Number(editId)] = userData;
        alert("Οι αλλαγές αποθηκεύτηκαν.");
    } else {
        users.push(userData);
        alert("Επιτυχής εγγραφή.");
    }

    localStorage.setItem("users", JSON.stringify(users));
    renderUsers();

    registerForm.reset();
    resetRegisterValidation();
    setTodayDate();
    resetAllPasswordPeeks();
    editIdInput.value = "";
    registerSubmitBtn.textContent = "Δημιουργία Λογαριασμού";
    checkPasswordRules();
    modal.hidden = true;
});

function resetRegisterValidation() {
    registerForm.querySelectorAll("input, select").forEach((el) => {
        el.classList.remove("is-valid", "is-invalid");
        el.setCustomValidity("");
    });
    registerForm.querySelectorAll(".validation-msg").forEach((msg) => {
        msg.textContent = "";
        msg.className = "validation-msg";
    });
    ["rule-length", "rule-letter", "rule-number", "rule-symbol"].forEach((id) => {
        const li = document.getElementById(id);
        if (!li) return;
        li.className = "invalid";
        li.textContent = li.textContent.replace(/^✔/, "✘");
    });
}

const userBody = document.getElementById("user-body");

function renderUsers() {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    userBody.innerHTML = "";

    if (users.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 6;
        td.textContent = "Δεν υπάρχουν αποθηκευμένοι χρήστες";
        td.style.textAlign = "center";
        tr.appendChild(td);
        userBody.appendChild(tr);
        return;
    }

    users.forEach((user, index) => {
        const tr = document.createElement("tr");

        [user.firstName, user.lastName, user.email, user.role, user.regDate].forEach((val) => {
            const td = document.createElement("td");
            td.textContent = val;
            tr.appendChild(td);
        });

        // actions

        const tdActions = document.createElement("td");
        const actionButtons = document.createElement("div");
        actionButtons.className = "action-buttons";

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.textContent = "Διαγραφή";
        deleteBtn.className = "btn-delete";
        deleteBtn.addEventListener("click", () => {
            if (confirm(`Διαγραφή του χρήστη ${user.firstName} ${user.lastName};`)) {
                users.splice(index, 1);
                localStorage.setItem("users", JSON.stringify(users));
                renderUsers();
            }
        });

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.textContent = "Επεξεργασία";
        editBtn.className = "btn-edit";
        editBtn.addEventListener("click", () => {
            editIndexInput.value = String(index);
            editFirstName.value = user.firstName;
            editLastName.value = user.lastName;
            editEmail.value = user.email;
            editRole.value = user.role;
            editRegDate.value = user.regDate || "";

            validateEditField(editFirstName, "edit-firstName-msg", checkEditName);
            validateEditField(editLastName, "edit-lastName-msg", checkEditName);
            validateEditField(editEmail, "edit-email-msg", checkEditEmail);
            validateEditField(editRole, "edit-role-msg", checkEditRole);

            editModal.hidden = false;
        });

        actionButtons.appendChild(editBtn);
        actionButtons.appendChild(deleteBtn);
        tdActions.appendChild(actionButtons);

        tr.appendChild(tdActions);
        userBody.appendChild(tr);
    });
}

const editModal = document.getElementById("edit-modal");
const closeEditBtn = document.getElementById("close-edit-btn");
const editForm = document.getElementById("edit-user-form");
const editIndexInput = document.getElementById("edit-user-index");
const editFirstName = document.getElementById("edit-firstName");
const editLastName = document.getElementById("edit-lastName");
const editEmail = document.getElementById("edit-email");
const editRole = document.getElementById("edit-role");
const editRegDate = document.getElementById("edit-regDate");

closeEditBtn.addEventListener("click", () => {
    editModal.hidden = true;
    editForm.reset();
});

function validateEditField(input, msgId, validatorFn) {
    const res = validatorFn(input.value, Number(editIndexInput.value));
    input.setCustomValidity(res.ok ? "" : res.msg);
    setFeedback(input, msgId, res.ok, res.msg);
    return res.ok;
}

function checkEditName(val) {
    if (!val.trim()) return { ok: false, msg: "Το πεδίο είναι υποχρεωτικό." };
    if (!NAME_REGEX.test(val.trim())) return { ok: false, msg: "Μόνο κεφαλαία ελληνικά χωρίς τόνους." };
    return { ok: true, msg: "" };
}

function checkEditEmail(val, currentIdx) {
    const clean = val.trim().toLowerCase();
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    if (!clean) return { ok: false, msg: "Το email είναι υποχρεωτικό." };
    if (!EMAIL_REGEX.test(clean)) return { ok: false, msg: "Μη έγκυρη μορφή email." };
    if (users.some((u, i) => u.email.toLowerCase() === clean && i !== currentIdx)) {
        return { ok: false, msg: "Αυτό το email υπάρχει ήδη." };
    }
    return { ok: true, msg: "" };
}

function checkEditRole(val) {
    return val ? { ok: true, msg: "" } : { ok: false, msg: "Επιλέξτε ρόλο." };
}

editFirstName.addEventListener("input", () => validateEditField(editFirstName, "edit-firstName-msg", checkEditName));
editLastName.addEventListener("input", () => validateEditField(editLastName, "edit-lastName-msg", checkEditName));
editEmail.addEventListener("input", () => validateEditField(editEmail, "edit-email-msg", checkEditEmail));
editRole.addEventListener("change", () => validateEditField(editRole, "edit-role-msg", checkEditRole));

editForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok =
        validateEditField(editFirstName, "edit-firstName-msg", checkEditName) &
        validateEditField(editLastName, "edit-lastName-msg", checkEditName) &
        validateEditField(editEmail, "edit-email-msg", checkEditEmail) &
        validateEditField(editRole, "edit-role-msg", checkEditRole);

    if (!ok) return;

    const idx = Number(editIndexInput.value);
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    if (!users[idx]) return;

    users[idx] = {
        ...users[idx],
        firstName: editFirstName.value.trim(),
        lastName: editLastName.value.trim(),
        email: editEmail.value.trim().toLowerCase(),
        role: editRole.value,
    };

    localStorage.setItem("users", JSON.stringify(users));
    renderUsers();
    editModal.hidden = true;
    alert("Οι αλλαγές αποθηκεύτηκαν.");
});

renderUsers();class Product {
    constructor({ id, name, category, price, availability }) {
        this.id = id || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        this.name = String(name).trim();
        this.category = String(category).trim();
        this.price = Number(price);
        this.availability = Number(availability);
    }
}

// Διαχειρίζεται προϊόντα, CRUD και μόνιμη αποθήκευση.
class ProductStore {
    constructor() {
        this.storageKey = "products";
        this.products = this.load();
    }

    // Φορτώνει τα προϊόντα από το localStorage και απορρίπτει μη έγκυρα δεδομένα.
    load() {
        const savedProducts = localStorage.getItem(this.storageKey);

        if (savedProducts === null) {
            return [];
        }

        try {
            const parsedProducts = JSON.parse(savedProducts);

            if (!Array.isArray(parsedProducts)) {
                throw new Error("Τα αποθηκευμένα προϊόντα δεν έχουν έγκυρη μορφή.");
            }

            return parsedProducts
                .map((product) => new Product(product))
                .filter((product) => this.isValidProduct(product));
        } catch (error) {
            console.error("Δεν ήταν δυνατή η ανάγνωση των αποθηκευμένων προϊόντων.", error);
            localStorage.removeItem(this.storageKey);
            return [];
        }
    }

    // Αποθηκεύει ολόκληρη τη λίστα ως JSON στο localStorage.
    save() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.products));
    }

    // Ελέγχει τα βασικά αριθμητικά και υποχρεωτικά πεδία προϊόντος.
    isValidProduct(product) {
        return Boolean(product.name)
            && Boolean(product.category)
            && Number.isFinite(product.price)
            && product.price > 0
            && Number.isFinite(product.availability)
            && product.availability >= 0
            && Number.isInteger(product.availability);
    }

    // Επιστρέφει αντίγραφο της λίστας ώστε να μην τροποποιείται απευθείας το εσωτερικό array.
    getAll() {
        return [...this.products];
    }

    // Αναζητά ένα προϊόν με βάση το μοναδικό του id.
    findById(id) {
        return this.products.find((product) => product.id === id);
    }

    // Φιλτράρει προϊόντα με βάση λέξη-κλειδί στο όνομά τους.
    searchByName(query) {
        const normalizedQuery = query.trim().toLocaleLowerCase();

        return this.products.filter((product) =>
            product.name.toLocaleLowerCase().includes(normalizedQuery)
        );
    }

    // CRUD: προσθέτει έγκυρο προϊόν και αποθηκεύει τη νέα λίστα.
    add(productData) {
        const product = productData instanceof Product
            ? productData
            : new Product(productData);

        if (!this.isValidProduct(product)) {
            throw new Error("Τα στοιχεία του προϊόντος δεν είναι έγκυρα.");
        }

        if (this.findById(product.id)) {
            throw new Error("Υπάρχει ήδη προϊόν με αυτό το αναγνωριστικό.");
        }

        this.products.push(product);
        this.save();
        return product;
    }

    // CRUD: ενημερώνει το προϊόν με το συγκεκριμένο id.
    update(id, changes) {
        const productIndex = this.products.findIndex((product) => product.id === id);

        if (productIndex === -1) {
            throw new Error("Το προϊόν που προσπαθείς να ενημερώσεις δεν βρέθηκε.");
        }

        const updatedProduct = new Product({
            ...this.products[productIndex],
            ...changes,
            id
        });

        if (!this.isValidProduct(updatedProduct)) {
            throw new Error("Τα στοιχεία του προϊόντος δεν είναι έγκυρα.");
        }

        this.products[productIndex] = updatedProduct;
        this.save();
        return this.products[productIndex];
    }

    // CRUD: αφαιρεί το προϊόν και επιστρέφει τα δεδομένα του για πιθανή αναίρεση.
    delete(id) {
        const productIndex = this.products.findIndex((product) => product.id === id);

        if (productIndex === -1) {
            throw new Error("Το προϊόν που προσπαθείς να διαγράψεις δεν βρέθηκε.");
        }

        const [deletedProduct] = this.products.splice(productIndex, 1);
        this.save();
        return deletedProduct;
    }

    // BONUS αναίρεσης: επαναφέρει προϊόν στην προηγούμενη θέση και ενημερώνει το localStorage.
    restore(product, index) {
        if (this.findById(product.id)) {
            throw new Error("Το προϊόν υπάρχει ήδη στον κατάλογο.");
        }

        const restoredProduct = product instanceof Product
            ? product
            : new Product(product);

        if (!this.isValidProduct(restoredProduct)) {
            throw new Error("Το προϊόν που προσπαθείς να ανακτήσεις δεν είναι έγκυρο.");
        }

        const safeIndex = Number.isInteger(index)
            ? Math.max(0, Math.min(index, this.products.length))
            : this.products.length;
        this.products.splice(safeIndex, 0, restoredProduct);
        this.save();
        return restoredProduct;
    }
}

const productStore = new ProductStore();

// Συνδέσεις των στοιχείων HTML με τις λειτουργίες του πίνακα και της φόρμας.
const productForm = document.getElementById("product-form");
const productsTbody = document.getElementById("products-tbody");
const emptyMessage = document.getElementById("empty-message");
const productIdInput = document.getElementById("product-id");
const submitButton = document.getElementById("product-submit-btn");
const cancelButton = document.getElementById("product-cancel-btn");
const formStatus = document.getElementById("product-form-status");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const undoBanner = document.getElementById("undo-banner");
const undoMessage = document.getElementById("undo-message");
const undoDeleteButton = document.getElementById("undo-delete-btn");
let sortField = null;
let sortDirection = "ascending";
let deletedProduct = null;
let deletedProductIndex = -1;
let undoTimer = null;
const euroFormatter = new Intl.NumberFormat("el-GR", {
    style: "currency",
    currency: "EUR"
});

// Επαναφέρει τη φόρμα στη λειτουργία προσθήκης και καθαρίζει τα μηνύματα.
function resetProductForm() {
    productForm.reset();
    productIdInput.value = "";
    submitButton.textContent = "Προσθήκη Προϊόντος";
    cancelButton.hidden = true;
    formStatus.hidden = true;
    formStatus.textContent = "";

    productForm.querySelectorAll("input").forEach((input) => {
        input.setCustomValidity("");
    });
}

// Ελέγχει τιμή και διαθεσιμότητα και χρησιμοποιεί το Constraint Validation API.
function validateProductForm() {
    const nameInput = productForm.elements.namedItem("productName");
    const priceInput = productForm.elements.namedItem("productPrice");
    const availabilityInput = productForm.elements.namedItem("productAvailability");

    nameInput.setCustomValidity(
        nameInput.value.trim() === "" ? "Το όνομα του προϊόντος δεν μπορεί να είναι κενό." : ""
    );

    const price = Number(priceInput.value);
    priceInput.setCustomValidity(
        priceInput.value === "" || !Number.isFinite(price) || price <= 0
            ? "Η τιμή πρέπει να είναι μεγαλύτερη από 0."
            : ""
    );

    const availability = Number(availabilityInput.value);
    availabilityInput.setCustomValidity(
        availabilityInput.value === ""
            || !Number.isFinite(availability)
            || availability < 0
            || !Number.isInteger(availability)
            ? "Η διαθεσιμότητα πρέπει να είναι μη αρνητικός ακέραιος."
            : ""
    );

    return productForm.checkValidity();
}

function setPasswordVisibility(inputId, visible) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.type = visible ? "text" : "password";
}

function resetAllPasswordPeeks() {
    document.querySelectorAll(".peek-btn").forEach((btn) => {
        btn.classList.remove("is-peeking");
        setPasswordVisibility(btn.dataset.target, false);
    });
}

document.querySelectorAll(".peek-btn").forEach((btn) => {
    const targetId = btn.dataset.target;

    const show = (e) => {
        e.preventDefault();
        btn.classList.add("is-peeking");
        setPasswordVisibility(targetId, true);
    };

    const hide = () => {
        btn.classList.remove("is-peeking");
        setPasswordVisibility(targetId, false);
    };

    btn.addEventListener("pointerdown", show);
    btn.addEventListener("pointerup", hide);
    btn.addEventListener("pointerleave", hide);
    btn.addEventListener("pointercancel", hide);
});

window.addEventListener("pointerup", resetAllPasswordPeeks);
window.addEventListener("blur", resetAllPasswordPeeks);

// BONUS αναίρεσης: κρύβει την ειδοποίηση και ακυρώνει το χρονόμετρο.
function hideUndoBanner() {
    if (undoTimer) {
        clearTimeout(undoTimer);
        undoTimer = null;
    }

    deletedProduct = null;
    deletedProductIndex = -1;
    undoBanner.hidden = true;
}

// BONUS αναίρεσης: εμφανίζει την επιλογή επαναφοράς για επτά δευτερόλεπτα.
function showUndoBanner(product, index) {
    deletedProduct = product;
    deletedProductIndex = index;
    undoMessage.textContent = `Το προϊόν «${product.name}» διαγράφηκε.`;
    undoBanner.hidden = false;

    if (undoTimer) {
        clearTimeout(undoTimer);
    }

    undoTimer = setTimeout(hideUndoBanner, 7000);
}

// Συνδυάζει αναζήτηση, φίλτρο κατηγορίας και ταξινόμηση.
function getVisibleProducts() {
    let products = productStore.searchByName(searchInput.value);

    if (categoryFilter.value !== "ALL") {
        products = products.filter((product) => product.category === categoryFilter.value);
    }

    if (sortField) {
        products.sort((first, second) => {
            const firstValue = first[sortField];
            const secondValue = second[sortField];
            const comparison = typeof firstValue === "number"
                ? firstValue - secondValue
                : firstValue.localeCompare(secondValue, "el", { sensitivity: "base" });

            return sortDirection === "ascending" ? comparison : -comparison;
        });
    }

    return products;
}

// Ενημερώνει τα βέλη και την προσβάσιμη ένδειξη της ενεργής ταξινόμησης.
function updateSortIndicators() {
    document.querySelectorAll("button[data-sort]").forEach((button) => {
        const indicator = button.querySelector(".sort-indicator");
        const header = button.closest("th");
        const isActive = button.dataset.sort === sortField;

        indicator.textContent = isActive
            ? (sortDirection === "ascending" ? "▲" : "▼")
            : "";

        if (isActive) {
            header.setAttribute("aria-sort", sortDirection);
        } else {
            header.removeAttribute("aria-sort");
        }
    });
}

// Ξαναδημιουργεί τις γραμμές του πίνακα και το μήνυμα μηδενικών αποτελεσμάτων.
function renderProducts(products = getVisibleProducts()) {
    productsTbody.replaceChildren();
    emptyMessage.hidden = products.length > 0;

    products.forEach((product) => {
        const row = document.createElement("tr");
        row.dataset.productId = product.id;

        const values = [
            product.name,
            product.category,
            euroFormatter.format(product.price),
            `${product.availability} τεμ.`
        ];

        values.forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        });

        const actionsCell = document.createElement("td");
        const actionButtons = document.createElement("div");
        actionButtons.className = "action-buttons";
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.dataset.action = "edit";
        editButton.className = "btn btn-secondary";
        editButton.textContent = "Επεξεργασία";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.dataset.action = "delete";
        deleteButton.className = "btn btn-small";
        deleteButton.textContent = "Διαγραφή";

        actionButtons.append(editButton, deleteButton);
        actionsCell.append(actionButtons);
        row.append(actionsCell);
        productsTbody.append(row);
    });
}

// Υποβολή φόρμας: επικύρωση, προσθήκη/επεξεργασία, αποθήκευση και μήνυμα επιτυχίας.
productForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateProductForm()) {
        productForm.reportValidity();
        return;
    }

    const isEditing = Boolean(productIdInput.value);
    const formData = new FormData(productForm);
    const productData = {
        name: String(formData.get("productName")).trim(),
        category: String(formData.get("productCategory")),
        price: Number(formData.get("productPrice")),
        availability: Number(formData.get("productAvailability"))
    };

    try {
        if (productIdInput.value) {
            productStore.update(productIdInput.value, productData);
        } else {
            productStore.add(productData);
        }

        resetProductForm();
        renderProducts();
        formStatus.textContent = isEditing
            ? "Οι αλλαγές στο προϊόν αποθηκεύτηκαν."
            : "Το προϊόν προστέθηκε με επιτυχία.";
        formStatus.hidden = false;
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});

["productName", "productPrice", "productAvailability"].forEach((fieldName) => {
    productForm.elements.namedItem(fieldName).addEventListener("input", validateProductForm);
});

// Επανελέγχει τη φόρμα καθώς ο χρήστης αλλάζει τα πεδία.
productForm.elements.namedItem("productCategory").addEventListener("change", validateProductForm);

// Χειρίζεται τα κουμπιά επεξεργασίας και διαγραφής κάθε γραμμής.
productsTbody.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const row = button.closest("tr");
    const productId = row.dataset.productId;

    if (button.dataset.action === "edit") {
        const product = productStore.findById(productId);

        if (!product) {
            throw new Error("Το προϊόν που προσπαθείς να επεξεργαστείς δεν βρέθηκε.");
        }

        productIdInput.value = product.id;
        productForm.elements.namedItem("productName").value = product.name;
        productForm.elements.namedItem("productCategory").value = product.category;
        productForm.elements.namedItem("productPrice").value = product.price;
        productForm.elements.namedItem("productAvailability").value = product.availability;
        submitButton.textContent = "Αποθήκευση Αλλαγών";
        cancelButton.hidden = false;
        productForm.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
    }

    if (button.dataset.action === "delete") {
        const product = productStore.findById(productId);

        if (!product) {
            throw new Error("Το προϊόν που προσπαθείς να διαγράψεις δεν βρέθηκε.");
        }

        if (!confirm(`Να διαγραφεί το προϊόν «${product.name}»;`)) {
            return;
        }

        const deletedProductIndex = productStore.products.findIndex(
            (storedProduct) => storedProduct.id === productId
        );
        productStore.delete(productId);
        showUndoBanner(product, deletedProductIndex);

        if (productIdInput.value === productId) {
            resetProductForm();
        }

        renderProducts();
    }
});

cancelButton.addEventListener("click", resetProductForm);

// BONUS αναίρεσης: επαναφέρει το προϊόν πριν λήξει η ειδοποίηση.
undoDeleteButton.addEventListener("click", () => {
    if (!deletedProduct) {
        return;
    }

    try {
        productStore.restore(deletedProduct, deletedProductIndex);
        hideUndoBanner();
        renderProducts();
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});

// Ανανεώνει τα αποτελέσματα όταν αλλάζει αναζήτηση ή φίλτρο.
searchInput.addEventListener("input", () => renderProducts());
categoryFilter.addEventListener("change", () => renderProducts());

// Κάθε πάτημα αλλάζει πεδίο ταξινόμησης ή εναλλάσσει αύξουσα/φθίνουσα σειρά.
document.querySelectorAll("button[data-sort]").forEach((button) => {
    button.addEventListener("click", () => {
        if (sortField === button.dataset.sort) {
            sortDirection = sortDirection === "ascending" ? "descending" : "ascending";
        } else {
            sortField = button.dataset.sort;
            sortDirection = "ascending";
        }

        updateSortIndicators();
        renderProducts();
    });
});

// Αρχική εμφάνιση προϊόντων κατά το άνοιγμα της σελίδας.
renderProducts();