class Product {
    constructor({ id, name, category, price, availability }) {
        this.id = id || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        this.name = String(name).trim();
        this.category = String(category).trim();
        this.price = Number(price);
        this.availability = Number(availability);
    }
}

class ProductStore {
    constructor() {
        this.storageKey = "products";
        this.products = this.load();
    }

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

    save() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.products));
    }

    isValidProduct(product) {
        return Boolean(product.name)
            && Boolean(product.category)
            && Number.isFinite(product.price)
            && product.price > 0
            && Number.isFinite(product.availability)
            && product.availability >= 0
            && Number.isInteger(product.availability);
    }

    getAll() {
        return [...this.products];
    }

    findById(id) {
        return this.products.find((product) => product.id === id);
    }

    searchByName(query) {
        const normalizedQuery = query.trim().toLocaleLowerCase();

        return this.products.filter((product) =>
            product.name.toLocaleLowerCase().includes(normalizedQuery)
        );
    }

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

    delete(id) {
        const productIndex = this.products.findIndex((product) => product.id === id);

        if (productIndex === -1) {
            throw new Error("Το προϊόν που προσπαθείς να διαγράψεις δεν βρέθηκε.");
        }

        const [deletedProduct] = this.products.splice(productIndex, 1);
        this.save();
        return deletedProduct;
    }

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

const productForm = document.getElementById("product-form");
const productsTbody = document.getElementById("products-tbody");
const emptyMessage = document.getElementById("empty-message");
const productIdInput = document.getElementById("product-id");
const submitButton = document.getElementById("product-submit-btn");
const cancelButton = document.getElementById("product-cancel-btn");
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

function resetProductForm() {
    productForm.reset();
    productIdInput.value = "";
    submitButton.textContent = "Προσθήκη Προϊόντος";
    cancelButton.hidden = true;

    productForm.querySelectorAll("input").forEach((input) => {
        input.setCustomValidity("");
    });
}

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

function hideUndoBanner() {
    if (undoTimer) {
        clearTimeout(undoTimer);
        undoTimer = null;
    }

    deletedProduct = null;
    deletedProductIndex = -1;
    undoBanner.hidden = true;
}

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

        actionsCell.append(editButton, deleteButton);
        row.append(actionsCell);
        productsTbody.append(row);
    });
}

productForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateProductForm()) {
        productForm.reportValidity();
        return;
    }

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
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});

["productName", "productPrice", "productAvailability"].forEach((fieldName) => {
    productForm.elements.namedItem(fieldName).addEventListener("input", validateProductForm);
});

productForm.elements.namedItem("productCategory").addEventListener("change", validateProductForm);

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

searchInput.addEventListener("input", () => renderProducts());
categoryFilter.addEventListener("change", () => renderProducts());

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

renderProducts();