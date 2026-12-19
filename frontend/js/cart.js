
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const cartItems = document.getElementById("cartItems");

function displayCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty!</h3>
                <p>Add some products to your cart.</p>
            </div>
        `;
    }

    cart.forEach((item, index) => {

        cartItems.innerHTML += `
            <div class="cart-item">

                <img src="${item.image}" alt="${item.name}">

                <div class="cart-item-info">
                    <h3>${item.name}</h3>
                    <p>Price: ₹${item.price}</p>

                    ${item.size ? `<p>Size: ${item.size}</p>` : ""}

                    <div class="quantity-controls">
                        <button onclick="changeQuantity(${index}, -1)">-</button>

                        <span>${item.quantity}</span>

                        <button onclick="changeQuantity(${index}, 1)">+</button>
                    </div>

                    <button class="remove-btn"
                        onclick="removeItem(${index})">
                        Remove
                    </button>
                </div>

                <h3>₹${item.price * item.quantity}</h3>

            </div>
        `;
    });

    updateTotal();
}

// Change Quantity
function changeQuantity(index, change) {

    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
}

// Remove Product
function removeItem(index) {

    cart.splice(index, 1);

    saveCart();
}

// Calculate Total

function updateTotal() {

    let subtotal = 0;

    cart.forEach(item => {
        subtotal += Number(item.price) * Number(item.quantity);
    });

    const delivery = subtotal > 0 ? 50 : 0;
    const total = subtotal + delivery;

    document.getElementById("subtotal").textContent =
        "₹" + subtotal.toLocaleString("en-IN");

    document.getElementById("delivery").textContent =
        "₹" + delivery.toLocaleString("en-IN");

    document.getElementById("total").textContent =
        "₹" + total.toLocaleString("en-IN");
}


// Save Cart
function saveCart() {

    localStorage.setItem("cart", JSON.stringify(cart));

    displayCart();
}

// Checkout
function checkout() {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    window.location.href = "checkout.html";
}

// Initial Display
displayCart();
