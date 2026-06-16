document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    // Fetch account entries array from localized browser DB
    const savedUser = JSON.parse(localStorage.getItem("user"));

    if (savedUser && savedUser.email === email && savedUser.password === password) {
        alert("Login Successful!");
        
        // Save live operational active session identity profile variables map
        localStorage.setItem("activeSession", JSON.stringify({
            name: savedUser.name,
            email: savedUser.email
        }));

        window.location.replace("dashboard.html");
    } else {
        alert("Invalid Email or Password! Please verify credentials or register first.");
    }
});