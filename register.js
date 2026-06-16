document.getElementById("registerForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value.trim();

    // Check variables payload constraints
    if (name === "" || email === "" || password === "") {
        alert("Please fill in all registration fields!");
        return;
    }

    // Core Database Engine: Create structured object profile mapping
    const userPayload = {
        name: name,
        email: email,
        password: password
    };

    // Push explicitly into local browser memory database space
    localStorage.setItem("user", JSON.stringify(userPayload));

    alert("Registration Successful! Account created for " + name);

    // Smoothly route back directly to login window system flow
    window.location.replace("login.html");
});