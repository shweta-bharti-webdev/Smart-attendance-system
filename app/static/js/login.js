// =============================
// BASE URL
// =============================

const BASE_URL = "http://127.0.0.1:8000";

// =============================
// ELEMENTS
// =============================

const loginForm = document.getElementById("loginForm");

const email = document.getElementById("email");

const password = document.getElementById("password");

const message = document.getElementById("message");

const togglePassword = document.getElementById("togglePassword");

// =============================
// SHOW / HIDE PASSWORD
// =============================

togglePassword.addEventListener("click", () => {

    if (password.type === "password") {

        password.type = "text";

        togglePassword.innerHTML =
            '<i class="fa-solid fa-eye-slash"></i>';

    }

    else {

        password.type = "password";

        togglePassword.innerHTML =
            '<i class="fa-solid fa-eye"></i>';

    }

});

// =============================
// LOGIN
// =============================

loginForm.addEventListener("submit", async function (e) {

    e.preventDefault();

    message.innerHTML = "";

    const role =
        document.querySelector(
            'input[name="role"]:checked'
        ).value;

    const loginData = {

        email: email.value,

        password: password.value

    };

    let endpoint = "";

    if (role === "admin") {

        endpoint = "/admin/login";

    }

    else {

        endpoint = "/employee/login";

    }

    try {

        const response = await fetch(

            BASE_URL + endpoint,

            {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify(loginData)

            }

        );

        const data = await response.json();

        if (!response.ok) {

            message.innerHTML =
                data.detail || "Login Failed";

            return;

        }

        // ======================
        // SAVE TOKEN
        // ======================

        localStorage.setItem(

            "token",

            data.access_token

        );

        localStorage.setItem(

            "role",

            role

        );

        if (role === "employee" && data.first_login !== undefined) {

            localStorage.setItem(

                "first_login",

                data.first_login ? "true" : "false"

            );

        }

        // ======================
        // REDIRECT
        // ======================

        if (role === "admin") {

            window.location.href =
                "admin_dashboard.html";

        }

        else {

            window.location.href =
                "employee_dashboard.html";

        }

    }

    catch (error) {

        console.log(error);

        message.innerHTML =
            "Unable to connect to server.";

    }

});