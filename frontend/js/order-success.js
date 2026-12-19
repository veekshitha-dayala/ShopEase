
const order = JSON.parse(localStorage.getItem("lastOrder"));

if (order) {

    document.getElementById("customerName").textContent =
        order.customerName;

    document.getElementById("orderDate").textContent =
        order.orderDate;

    document.getElementById("paymentMethod").textContent =
        order.paymentMethod;

    document.getElementById("orderTotal").textContent =
        "₹" + order.totalAmount;

} else {

    document.querySelector(".success-card").innerHTML = `
        <h1>No Recent Order Found</h1>
        <p>Please place an order before visiting this page.</p>
        <a href="products.html" class="shop-btn">Shop Now</a>
    `;
}
