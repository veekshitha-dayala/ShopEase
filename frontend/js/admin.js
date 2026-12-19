
const adminOrdersContainer = document.getElementById("adminOrdersContainer");
const adminProductsContainer = document.getElementById("adminProductsContainer");

const productForm = document.getElementById("productForm");
const productFormTitle = document.getElementById("productFormTitle");
const productSubmitBtn = document.getElementById("productSubmitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

const token = localStorage.getItem("token");

let editingProductId = null;

// ================= ADMIN ACCESS =================

async function checkAdmin() {
    if (!token) {
        alert("Please login as admin!");
        window.location.href = "login.html";
        return false;
    }

    try {
        const response = await fetch("http://localhost:5000/api/me", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Invalid session");
        }

        const data = await response.json();

        if (data.user.role !== "admin") {
            alert("Access denied! Admins only.");
            window.location.href = "index.html";
            return false;
        }

        return true;

    } catch (error) {
        alert("Please login again!");
        window.location.href = "login.html";
        return false;
    }
}

// ================= PRODUCT MANAGEMENT =================

// Fetch Products
async function fetchAdminProducts() {
    try {
        const response = await fetch("http://localhost:5000/api/products");

        if (!response.ok) {
            throw new Error("Unable to fetch products");
        }

        const products = await response.json();

        displayAdminProducts(products);

    } catch (error) {
        console.error(error);
        adminProductsContainer.innerHTML =
            "<p>Unable to load products.</p>";
    }
}

// Display Products
function displayAdminProducts(products) {
    adminProductsContainer.innerHTML = "";

    if (products.length === 0) {
        adminProductsContainer.innerHTML = "<p>No products available.</p>";
        return;
    }

    products.forEach(product => {
        const productCard = document.createElement("div");

        productCard.className = "admin-product";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;

        const info = document.createElement("div");
        info.className = "admin-product-info";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.textContent = "Category: " + product.category;

        const price = document.createElement("p");
        price.textContent = "Price: ₹" + product.price;

        const rating = document.createElement("p");
        rating.textContent = "Rating: " + product.rating;

        info.append(name, category, price, rating);

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editProduct(product);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-product-btn";

        deleteButton.addEventListener("click", () => {
            deleteProduct(product.id);
        });

        productCard.append(
            image,
            info,
            editButton,
            deleteButton
        );

        adminProductsContainer.appendChild(productCard);
    });
}

// Add or Update Product
productForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const productData = {
        name: document.getElementById("productName").value.trim(),
        category: document.getElementById("productCategory").value.trim(),
        price: Number(document.getElementById("productPrice").value),
        rating: Number(document.getElementById("productRating").value),
        image: document.getElementById("productImage").value.trim()
    };

    const url = editingProductId === null
        ? "http://localhost:5000/api/products"
        : `http://localhost:5000/api/products/${editingProductId}`;

    const method = editingProductId === null ? "POST" : "PUT";

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(productData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Product operation failed");
        }

        alert(result.message);

        resetProductForm();
        fetchAdminProducts();

    } catch (error) {
        alert(error.message);
    }
});

// Edit Product
function editProduct(product) {
    editingProductId = product.id;

    document.getElementById("productName").value = product.name;
    document.getElementById("productCategory").value = product.category;
    document.getElementById("productPrice").value = product.price;
    document.getElementById("productRating").value = product.rating;
    document.getElementById("productImage").value = product.image;

    productFormTitle.textContent = "Edit Product";
    productSubmitBtn.textContent = "Update Product";
    cancelEditBtn.hidden = false;

    productForm.scrollIntoView({
        behavior: "smooth"
    });
}

// Delete Product
async function deleteProduct(productId) {
    const confirmation = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmation) return;

    try {
        const response = await fetch(
            `http://localhost:5000/api/products/${productId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete product");
        }

        alert(result.message);

        if (editingProductId === productId) {
            resetProductForm();
        }

        fetchAdminProducts();

    } catch (error) {
        alert(error.message);
    }
}

// Reset Form
function resetProductForm() {
    productForm.reset();

    editingProductId = null;

    productFormTitle.textContent = "Add New Product";
    productSubmitBtn.textContent = "Add Product";
    cancelEditBtn.hidden = true;
}

cancelEditBtn.addEventListener("click", resetProductForm);

// ================= ORDER MANAGEMENT =================

// Fetch All Orders
async function fetchAdminOrders() {
    try {
        const response = await fetch(
            "http://localhost:5000/api/admin/orders",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to fetch orders");
        }

        const orders = await response.json();

        displayAdminOrders(orders);

    } catch (error) {
        console.error(error);

        adminOrdersContainer.innerHTML =
            "<p>Unable to load customer orders.</p>";
    }
}

// Display All Orders
function displayAdminOrders(orders) {
    adminOrdersContainer.innerHTML = "";

    if (orders.length === 0) {
        adminOrdersContainer.innerHTML = "<h3>No orders found!</h3>";
        return;
    }

    orders.forEach(order => {
        const orderCard = document.createElement("div");

        orderCard.className = "order-card";

        const productsHTML = order.products.map(item => `
            <div class="order-product">
                <span>${item.name} × ${item.quantity}</span>
                <span>₹${item.price * item.quantity}</span>
            </div>
        `).join("");

        orderCard.innerHTML = `
            <h3>Order ID: ${order._id}</h3>

            <p><strong>Customer:</strong> ${order.customerName}</p>
            <p><strong>Email:</strong> ${order.email}</p>
            <p><strong>Phone:</strong> ${order.phone}</p>
            <p><strong>Address:</strong> ${order.address}, ${order.city}</p>

            <p><strong>Order Date:</strong>
                ${new Date(order.orderDate).toLocaleDateString()}
            </p>

            <p><strong>Payment:</strong> ${order.paymentMethod}</p>

            <div class="order-products">
                ${productsHTML}
            </div>

            <h3>Total Amount: ₹${order.totalAmount}</h3>

            <label>Update Order Status:</label>

            <select class="status-select">
                <option value="Pending" ${order.status === "Pending" ? "selected" : ""}>Pending</option>
                <option value="Processing" ${order.status === "Processing" ? "selected" : ""}>Processing</option>
                <option value="Shipped" ${order.status === "Shipped" ? "selected" : ""}>Shipped</option>
                <option value="Delivered" ${order.status === "Delivered" ? "selected" : ""}>Delivered</option>
            </select>

            <button class="update-status-btn">Update Status</button>
        `;

        const statusSelect = orderCard.querySelector(".status-select");
        const updateButton = orderCard.querySelector(".update-status-btn");

        updateButton.addEventListener("click", async function() {
            await updateOrderStatus(order._id, statusSelect.value);
        });

        adminOrdersContainer.appendChild(orderCard);
    });
}

// Update Order Status
async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(
            `http://localhost:5000/api/orders/${orderId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Status update failed");
        }

        alert("Order status updated successfully!");

        fetchAdminOrders();

    } catch (error) {
        alert(error.message);
    }
}

// ================= LOGOUT =================

document.getElementById("adminLogout").addEventListener("click", function() {
    localStorage.removeItem("token");
    localStorage.removeItem("loggedInUser");

    alert("Admin logged out successfully!");

    window.location.href = "login.html";
});

// ================= INITIAL LOAD =================

async function initializeAdminDashboard() {
    const isAdmin = await checkAdmin();

    if (isAdmin) {
        fetchAdminProducts();
        fetchAdminOrders();
    }
}

initializeAdminDashboard();
