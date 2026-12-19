
const wishlistContainer = document.getElementById("wishlistContainer");

// Get Wishlist from localStorage
function getWishlist() {
    return JSON.parse(localStorage.getItem("wishlist")) || [];
}

// Display Wishlist Products
function displayWishlist() {
    const wishlist = getWishlist();

    wishlistContainer.innerHTML = "";

    if (wishlist.length === 0) {
        wishlistContainer.innerHTML = `
            <p>Your wishlist is empty. Start adding your favourite products! ❤️</p>
            <a href="products.html">
                <button>Explore Products</button>
            </a>
        `;
        return;
    }

    wishlist.forEach(product => {
        wishlistContainer.innerHTML += `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}">

                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p>⭐ ${product.rating}</p>
                    <p class="price">₹${product.price}</p>

                    <button onclick="window.location.href='product-details.html?id=${product.id}'">
                        View Details
                    </button>

                    <button class="add-btn" onclick="removeFromWishlist(${product.id})">
                        Remove ❤️
                    </button>
                </div>
            </div>
        `;
    });
}

// Remove Product from Wishlist
function removeFromWishlist(productId) {
    let wishlist = getWishlist();

    wishlist = wishlist.filter(
        product => product.id !== productId
    );

    localStorage.setItem("wishlist", JSON.stringify(wishlist));

    displayWishlist();
}

// Initial Display
displayWishlist();
