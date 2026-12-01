let isLogin = true;

function toggleForm() {
  isLogin = !isLogin;

  document.getElementById("formTitle").innerText = isLogin ? "Login" : "Sign Up";
  document.getElementById("name").style.display = isLogin ? "none" : "block";
  document.getElementById("password").placeholder = isLogin ? "Password" : "Password (8+ characters)";

  document.getElementById("toggleText").innerHTML = isLogin
    ? `Don't have an account? <button type="button" class="link-button" onclick="toggleForm()">Sign Up</button>`
    : `Already have an account? <button type="button" class="link-button" onclick="toggleForm()">Login</button>`;
}

async function handleSubmit() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if (!email || !password || (!isLogin && !name)) {
    alert("Please fill all fields");
    return;
  }

  const url = isLogin
    ? `${API_URL}/api/auth/login`
    : `${API_URL}/api/auth/register`;

  const body = isLogin
    ? { email, password }
    : { name, email, password };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Something went wrong");
      return;
    }

    if (isLogin) {
      // Save session (no password)
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);

      window.location.href = "dashboard.html";
    } else {
      alert("Signup successful! Please login. A link to confirm your email has been sent.");
      toggleForm();
    }

  } catch (err) {
    alert("Server not working");
    console.error(err);
  }
}