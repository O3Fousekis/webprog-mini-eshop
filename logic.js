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
});

tabRegister.addEventListener("click", () => {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    registerForm.hidden = false;
    loginForm.hidden = true;
    registerForm.reset();
    resetRegisterValidation();
    if (editIdInput.value === "") setTodayDate();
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
        editBtn.style.marginRight = "6px";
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

        tdActions.appendChild(editBtn);
        tdActions.appendChild(deleteBtn);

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

renderUsers();