
const ordersContainer = document.getElementById("ordersContainer");

// Fetch Orders from MongoDB
async function fetchOrders() {

    const token = localStorage.getItem("token");

    // Check login
    if (!token) {
        alert("Please login to view your order history!");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:5000/api/orders/my-orders",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("token");
            localStorage.removeItem("loggedInUser");

            alert("Your session has expired. Please login again!");
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to fetch orders");
        }

        const orders = await response.json();

        displayOrders(orders);

    } catch (error) {
        console.error("Order History Error:", error);

        ordersContainer.innerHTML =
            "<p>Unable to load orders. Please try again.</p>";
    }
}

// Display Orders
function displayOrders(orders) {

    ordersContainer.innerHTML = "";

    if (orders.length === 0) {
        ordersContainer.innerHTML = "<h3>No orders found!</h3>";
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

            <p><strong>Order Date:</strong>
                ${new Date(order.orderDate).toLocaleDateString()}
            </p>

            <p><strong>Payment:</strong> ${order.paymentMethod}</p>

            <p>
    <strong>Order Status:</strong>
    <span class="order-status">
        ${order.status || "Pending"}
    </span>
</p>

            <div class="order-products">
                ${productsHTML}
            </div>

            <h3>Total Amount: ₹${order.totalAmount}</h3>
        `;

        ordersContainer.appendChild(orderCard);
    });
}

// Initial Load
fetchOrders();
