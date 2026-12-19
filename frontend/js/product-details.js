
let product = null;
let selectedSize = null;

// Get product ID from URL
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

// Fetch selected product from MongoDB
async function fetchProductDetails() {
    try {
        if (!productId) {
            throw new Error("Please select a product first.");
        }

        const response = await fetch(
            `http://localhost:5000/api/products/${productId}`
        );

        if (!response.ok) {
            throw new Error("Product not found.");
        }

        product = await response.json();

        // Display product details
        document.getElementById("productImage").src = product.image;
        document.getElementById("productImage").alt = product.name;
        document.getElementById("productName").textContent = product.name;
        document.getElementById("productRating").textContent =
            `⭐ ${product.rating}/5`;
        document.getElementById("productPrice").textContent =
            `₹${product.price}`;

        // Show shoe sizes only for footwear
        if (product.category !== "Footwear") {
            document.getElementById("sizeSection").style.display = "none";
        }

        // Load customer reviews
        fetchReviews();

    } catch (error) {
        document.getElementById("productName").textContent = error.message;
        document.getElementById("productImage").style.display = "none";
        console.error(error);
    }
}

// Size Selection
const sizeButtons = document.querySelectorAll(".size-btn");

sizeButtons.forEach(button => {
    button.addEventListener("click", function() {
        sizeButtons.forEach(btn => btn.classList.remove("selected"));

        this.classList.add("selected");
        selectedSize = this.dataset.size;
    });
});

// Get Selected Product Details
function getSelectedProduct() {
    if (!product) {
        alert("Product is not loaded yet!");
        return null;
    }

    const quantity = parseInt(document.getElementById("quantity").value);

    if (product.category === "Footwear" && !selectedSize) {
        alert("Please select a shoe size!");
        return null;
    }

    if (isNaN(quantity) || quantity < 1) {
        alert("Please enter a valid quantity!");
        return null;
    }

    return {
        ...product,
        ...(product.category === "Footwear" ? { size: selectedSize } : {}),
        quantity: quantity
    };
}

// Add to Cart
function addProductToCart() {
    const selectedProduct = getSelectedProduct();

    if (!selectedProduct) {
        return false;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existingProduct = cart.find(item =>
        item.name === selectedProduct.name &&
        item.size === selectedProduct.size
    );

    if (existingProduct) {
        existingProduct.quantity += selectedProduct.quantity;
    } else {
        cart.push(selectedProduct);
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    return true;
}

// Add to Cart Button
document.getElementById("addToCartBtn").addEventListener("click", function() {
    if (addProductToCart()) {
        alert("Product added to cart successfully!");
        window.location.href = "cart.html";
    }
});

// Buy Now Button
document.getElementById("buyNowBtn").addEventListener("click", function() {
    if (addProductToCart()) {
        window.location.href = "checkout.html";
    }
});


// ======================================
// CUSTOMER REVIEWS AND RATINGS
// ======================================

// Fetch and Display Reviews
async function fetchReviews() {
    try {
        const response = await fetch(
            `http://localhost:5000/api/products/${productId}/reviews`
        );

        if (!response.ok) {
            throw new Error("Unable to load reviews.");
        }

        const reviews = await response.json();

        const reviewsContainer = document.getElementById("reviewsContainer");
        const averageRating = document.getElementById("averageRating");
        const totalReviews = document.getElementById("totalReviews");

        reviewsContainer.innerHTML = "";

        if (reviews.length === 0) {
            averageRating.textContent = "⭐ No ratings yet";
            totalReviews.textContent = "No customer reviews yet.";

            reviewsContainer.textContent = "Be the first to review this product!";
            return;
        }

        // Calculate average rating
        const totalRating = reviews.reduce(
            (sum, review) => sum + review.rating, 0
        );

        const average = (totalRating / reviews.length).toFixed(1);

        averageRating.textContent = `⭐ ${average}/5`;
        totalReviews.textContent =
            `${reviews.length} Customer Review(s)`;

        // Display individual reviews
        reviews.forEach(review => {
            const reviewCard = document.createElement("div");
            reviewCard.className = "review-card";

            const reviewerName = document.createElement("h4");
            reviewerName.textContent = review.userName;

            const reviewerRating = document.createElement("p");
            reviewerRating.textContent =
                "⭐".repeat(review.rating) + ` (${review.rating}/5)`;

            const reviewerComment = document.createElement("p");
            reviewerComment.textContent = review.comment;

            const reviewDate = document.createElement("small");
            reviewDate.textContent =
                new Date(review.createdAt).toLocaleDateString();

            reviewCard.appendChild(reviewerName);
            reviewCard.appendChild(reviewerRating);
            reviewCard.appendChild(reviewerComment);
            reviewCard.appendChild(reviewDate);

            reviewsContainer.appendChild(reviewCard);
        });

    } catch (error) {
        console.error("Review loading error:", error);

        document.getElementById("reviewsContainer").textContent =
            "Unable to load reviews. Please try again later.";
    }
}


// Submit Customer Review
document.getElementById("submitReviewBtn").addEventListener("click", async function() {

    const token = localStorage.getItem("token");

    const rating = Number(
        document.getElementById("reviewRating").value
    );

    const comment = document.getElementById("reviewComment").value.trim();

    const message = document.getElementById("reviewMessage");

    message.textContent = "";

    // Check login
    if (!token) {
        message.textContent = "Please login to submit a review.";
        message.style.color = "red";
        return;
    }

    // Validate comment
    if (!comment) {
        message.textContent = "Please write your review.";
        message.style.color = "red";
        return;
    }

    try {
        this.disabled = true;

        const response = await fetch(
            `http://localhost:5000/api/products/${productId}/reviews`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    rating: rating,
                    comment: comment
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to submit review.");
        }

        message.textContent = "Review submitted successfully!";
        message.style.color = "green";

        document.getElementById("reviewComment").value = "";

        // Reload reviews
        await fetchReviews();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";

    } finally {
        this.disabled = false;
    }
});


// Load product details
fetchProductDetails();
