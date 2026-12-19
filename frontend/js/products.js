
let products = [];

const productContainer = document.getElementById("productContainer");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const filterButtons = document.querySelectorAll(".filter-btn");

const params = new URLSearchParams(window.location.search);

let selectedCategory = params.get("category") || "All";
let searchValue = "";
let sortOrder = "default";

// Fetch products from backend
async function fetchProducts() {
    try {
        const response = await fetch("http://localhost:5000/api/products");

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        products = await response.json();

        const categoryExists =
            selectedCategory === "All" ||
            products.some(product =>
                product.category.toLowerCase() ===
                selectedCategory.toLowerCase()
            );

        if (!categoryExists) {
            selectedCategory = "All";
        }

        filterButtons.forEach(button => {
            button.classList.remove("active");

            if (
                button.dataset.category.toLowerCase() ===
                selectedCategory.toLowerCase()
            ) {
                button.classList.add("active");
            }
        });

        applyFilters();

    } catch (error) {
        console.error("Error fetching products:", error);

        if (productContainer) {
            productContainer.innerHTML =
                "<p>Unable to load products. Please try again.</p>";
        }
    }
}

// Apply search, category and sorting
function applyFilters() {
    let filteredProducts = [...products];

    if (selectedCategory !== "All") {
        filteredProducts = filteredProducts.filter(product =>
            product.category.toLowerCase() ===
            selectedCategory.toLowerCase()
        );
    }

    if (searchValue.trim() !== "") {
        filteredProducts = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(searchValue) ||
            product.category.toLowerCase().includes(searchValue)
        );
    }

    if (sortOrder === "low-high") {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "high-low") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    displayProducts(filteredProducts);
}

// Display products
function displayProducts(productList) {
    if (!productContainer) return;

    productContainer.innerHTML = "";

    if (productList.length === 0) {
        productContainer.innerHTML =
            "<p>No products found. Try another search or category.</p>";
        return;
    }

    const wishlist =
        JSON.parse(localStorage.getItem("wishlist")) || [];

    productList.forEach(product => {

        const isWishlisted = wishlist.some(
            item => item.id === product.id
        );

        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <div class="product-image">
                <img
                    src="${product.image}"
                    alt="${product.name}"
                    onerror="this.src='https://placehold.co/500x400?text=Product+Image'"
                >

                <button
                    class="wishlist-btn ${isWishlisted ? "wishlisted" : ""}"
                    onclick="toggleWishlist(${product.id})"
                    aria-label="${isWishlisted ? "Remove from wishlist" : "Add to wishlist"}"
                    title="${isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}"
                >
                    ${isWishlisted ? "♥" : "♡"}
                </button>
            </div>

            <div class="product-info">
                <h3>${product.name}</h3>

                <p class="product-rating">
                    ⭐ ${product.rating}
                </p>

                <p class="price">₹${product.price}</p>

                <div class="product-actions">
                    <button
                        class="view-details-btn"
                        onclick="window.location.href='product-details.html?id=${product.id}'"
                    >
                        View Details
                    </button>

                    <button
                        class="add-btn"
                        onclick="addToCart(${product.id})"
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        `;

        productContainer.appendChild(card);
    });
}

// Add product to cart
function addToCart(productId) {
    const selectedProduct = products.find(
        product => product.id === productId
    );

    if (!selectedProduct) return;

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existingProduct = cart.find(
        item => item.id === selectedProduct.id
    );

    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.push({
            ...selectedProduct,
            quantity: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    alert(selectedProduct.name + " added to cart!");
}

// Add or remove product from wishlist
function toggleWishlist(productId) {
    let wishlist =
        JSON.parse(localStorage.getItem("wishlist")) || [];

    const selectedProduct = products.find(
        product => product.id === productId
    );

    if (!selectedProduct) return;

    const existingProduct = wishlist.find(
        product => product.id === productId
    );

    if (existingProduct) {
        wishlist = wishlist.filter(
            product => product.id !== productId
        );

        alert(selectedProduct.name + " removed from Wishlist!");
    } else {
        wishlist.push(selectedProduct);

        alert(selectedProduct.name + " added to Wishlist!");
    }

    localStorage.setItem("wishlist", JSON.stringify(wishlist));

    applyFilters();
}

// Category filter buttons
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedCategory = button.dataset.category;

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        applyFilters();
    });
});

// Search products
if (searchInput) {
    searchInput.addEventListener("input", function() {
        searchValue = this.value.toLowerCase().trim();
        applyFilters();
    });
}

// Sort products
if (sortSelect) {
    sortSelect.addEventListener("change", function() {
        sortOrder = this.value;
        applyFilters();
    });
}

// Initial display
fetchProducts();
