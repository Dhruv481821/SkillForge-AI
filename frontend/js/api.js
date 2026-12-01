// Small helpers shared by the newer pages
async function apiRequest(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/api${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { "Authorization": `Bearer ${token}` })
    },
    body: body && JSON.stringify(body)
  });

  return { ok: res.ok, status: res.status, data: await res.json().catch(() => ({})) };
}

function signOutLocally() {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
}

// Runs a form's action once, and shows what happened under the form
function onSubmit(formId, statusId, action) {
  const form = document.getElementById(formId);
  const status = document.getElementById(statusId);

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    status.textContent = "Please wait...";

    try {
      status.textContent = (await action(form)) ?? "";
    } catch (err) {
      status.textContent = "Server not working";
      console.error(err);
    } finally {
      button.disabled = false;
    }
  });
}
