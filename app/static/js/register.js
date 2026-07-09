// =============================
// BASE URL
// =============================
const BASE_URL = "http://127.0.0.1:8000";

// =============================
// ELEMENTS
// =============================
const registerForm = document.getElementById("registerForm");
const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const message = document.getElementById("message");
const btnRegister = document.getElementById("btnRegister");

// =============================
// REGISTER
// =============================
registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    message.innerHTML = "";
    message.className = "";

    // Validate passwords match
    if (password.value !== confirmPassword.value) {
        message.innerHTML = "Passwords do not match.";
        return;
    }

    const registerData = {
        full_name: fullName.value,
        email: email.value,
        password: password.value
    };

    btnRegister.disabled = true;
    btnRegister.innerText = "Registering...";

    try {
        const response = await fetch(
            BASE_URL + "/admin/register",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(registerData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            message.innerHTML = data.detail || "Registration Failed";
            btnRegister.disabled = false;
            btnRegister.innerText = "Register Admin";
            return;
        }

        // Success
        message.className = "success-text";
        message.innerHTML = "Admin registered successfully! Redirecting to login...";
        
        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

    } catch (error) {
        console.error(error);
        message.innerHTML = "Unable to connect to server.";
        btnRegister.disabled = false;
        btnRegister.innerText = "Register Admin";
    }
});
