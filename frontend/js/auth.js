
const userActions = document.getElementById("userActions");

if (userActions) {
    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

    if (loggedInUser) {
        let adminLink = "";

        // Show Admin Dashboard link only to admin users
        if (loggedInUser.role === "admin") {
            adminLink = `
                <a href="admin.html" class="cart-btn">Admin Dashboard</a>
            `;
        }

        userActions.innerHTML = `
            <span>Welcome, ${loggedInUser.name}</span>
            ${adminLink}
            <button id="logoutBtn">Logout</button>
        `;

        document.getElementById("logoutBtn").addEventListener("click", function() {
            localStorage.removeItem("loggedInUser");
            localStorage.removeItem("token");

            alert("You have logged out successfully!");

            window.location.href = "index.html";
        });
    }
}
