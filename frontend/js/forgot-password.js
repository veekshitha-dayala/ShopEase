
const forgotForm = document.getElementById("forgotForm");

forgotForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("forgotEmail").value.trim();

    const users = JSON.parse(localStorage.getItem("users")) || [];

    const existingUser = users.find(user => user.email === email);

    if (existingUser) {
        alert("Account found! Password reset functionality will be added with the backend.");
    } else {
        alert("No account found with this email address.");
    }
});
