
let products = [];

const productContainer = document.getElementById("productContainer");
const searchInput = document.getElementById("searchInput");
const cartCountElement = document.getElementById("cartCount");

// Fetch products from MongoDB
async function fetchProducts() {
    try {
        const response = await fetch("http://localhost:5000/api/products");

        if (!response.ok) {
            throw new Error("Unable to fetch products");
        }

        products = await response.json();

        displayProducts(products);
        updateCartCount();

    } catch (error) {
        console.error("Error:", error);

        if (productContainer) {
            productContainer.innerHTML =
                "<p>Unable to load products. Please try again.</p>";
        }
    }
}

// Display Products
function displayProducts(productList) {
    if (!productContainer) return;

    productContainer.innerHTML = "";

    if (productList.length === 0) {
        productContainer.innerHTML =
            "<p class='no-products'>No products found. Try another search!</p>";
        return;
    }

    productList.forEach(product => {
        const card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">

            <div class="product-info">
                <h3>${product.name}</h3>
                <p>⭐ ${product.rating}</p>
                <p class="price">₹${product.price}</p>

                <div class="d-flex flex-row">
                <button class="add-btn">Add to Cart</button>
                </div>
                
                <button class="view-btn">View Details</button>
            </div>
        `;

        card.querySelector(".add-btn").addEventListener("click", () => {
            addToCart(product);
        });

        card.querySelector(".view-btn").addEventListener("click", () => {
            window.location.href =
                `product-details.html?id=${product.id}`;
        });

        productContainer.appendChild(card);
    });
}

// Add Product to Cart
function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existingProduct = cart.find(item =>
        item.name === product.name && !item.size
    );

    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    updateCartCount();

    alert(product.name + " added to cart!");
}

// Update Cart Count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

// Search Products by Name or Category
if (searchInput) {
    searchInput.addEventListener("input", function() {
        const searchValue = this.value.trim().toLowerCase();

        const filteredProducts = products.filter(product => {
            const productName = String(product.name || "").toLowerCase();
            const productCategory = String(product.category || "").toLowerCase();

            return productName.includes(searchValue) ||
                   productCategory.includes(searchValue);
        });

        displayProducts(filteredProducts);
    });

    // Press Enter to view search results
    searchInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter" && this.value.trim() !== "") {
            document.getElementById("products").scrollIntoView({
                behavior: "smooth"
            });
        }
    });
}

// Initial Display
fetchProducts();
