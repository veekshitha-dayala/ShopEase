
// Check user authentication
const token = localStorage.getItem("token");

if (!token) {
    alert("Please login before placing an order!");
    window.location.href = "login.html";
}

// Get cart products
const cart = JSON.parse(localStorage.getItem("cart")) || [];

const checkoutItems = document.getElementById("checkoutItems");

let subtotal = 0;

// Display Cart Products
cart.forEach(item => {
    const itemTotal = item.price * item.quantity;

    subtotal += itemTotal;

    checkoutItems.innerHTML += `
        <div class="checkout-product">
            <span>${item.name} × ${item.quantity}</span>
            <span>₹${itemTotal}</span>
        </div>
    `;
});

// Calculate Total
const delivery = subtotal > 0 ? 50 : 0;

document.getElementById("checkoutSubtotal").textContent =
    "₹" + subtotal;

document.getElementById("checkoutTotal").textContent =
    "₹" + (subtotal + delivery);

// Place Order
document.getElementById("checkoutForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    // Check login again
    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
        alert("Your session has expired. Please login again!");
        window.location.href = "login.html";
        return;
    }

    if (cart.length === 0) {
        alert("Your cart is empty!");
        window.location.href = "products.html";
        return;
    }

    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();
    const city = document.getElementById("city").value.trim();
    const pincode = document.getElementById("pincode").value.trim();

    const paymentOption = document.querySelector(
        'input[name="payment"]:checked'
    );

    if (!paymentOption) {
        alert("Please select a payment method!");
        return;
    }

    const order = {
        phone: phone,
        address: address,
        city: city,
        pincode: pincode,
        paymentMethod: paymentOption.value,
        products: cart
    };

    try {
        const response = await fetch("http://localhost:5000/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${currentToken}`
            },
            body: JSON.stringify(order)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Order placement failed");
        }

        // Save last order for success page
        localStorage.setItem("lastOrder", JSON.stringify(result.order));

        // Clear cart only after successful database save
        localStorage.removeItem("cart");

        alert("Your order has been placed successfully!");

        window.location.href = "order-success.html";

    } catch (error) {
        console.error("Order Error:", error);
        alert("Unable to place order: " + error.message);
    }
});
