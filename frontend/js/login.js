
const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        alert("Please enter email and password!");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Login failed!");
            return;
        }

        // Save JWT token
        localStorage.setItem("token", data.token);

        // Save logged-in customer details
        localStorage.setItem("loggedInUser", JSON.stringify(data.user));

        alert("Login Successful! Welcome " + data.user.name);

        window.location.href = "index.html";

    } catch (error) {
        console.error("Login error:", error);
        alert("Unable to connect to server. Please try again.");
    }
});
