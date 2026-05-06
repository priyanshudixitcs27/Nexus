  async function login() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const errorMsg = document.getElementById("errorMsg");
    const btn = document.getElementById("loginBtn");

    // Clear previous error
    errorMsg.className = "alert";
    errorMsg.textContent = "";

    if (!email || !password) {
      errorMsg.className = "alert error";
      errorMsg.textContent = "Please enter both email and password.";
      return;
    }

    btn.disabled = true;
    btn.textContent = "Signing in...";

    try {
      const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Save user to localStorage
        localStorage.setItem("user", JSON.stringify(data.user));

        // Redirect based on role
        if (data.user.role === "admin") {
          window.location.href = "admin-dashboard.html";
        } else {
          window.location.href = "student-dashboard.html";
        }
      } else {
        errorMsg.className = "alert error";
        errorMsg.textContent = data.message || "Login failed. Try again.";
      }
    } catch (err) {
      errorMsg.className = "alert error";
      errorMsg.textContent = "Cannot connect to server. Make sure backend is running.";
    }

    btn.disabled = false;
    btn.textContent = "Sign In";
  }

  // Allow Enter key to submit
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") login();
  });