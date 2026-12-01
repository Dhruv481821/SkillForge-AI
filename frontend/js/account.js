const byId = id => document.getElementById(id);

async function loadAccount() {
  const res = await apiRequest("/account");

  if (res.status === 401) {
    signOutLocally();
    window.location.href = "login.html";
    return;
  }
  if (!res.ok) return;

  byId("accountEmail").textContent = res.data.email;
  byId("accountName").value = res.data.name;
  byId("verifiedText").textContent = res.data.emailVerified ? "✅ Email confirmed" : "Email not confirmed yet";
  byId("verificationForm").classList.toggle("hidden", res.data.emailVerified);
}

onSubmit("verificationForm", "verificationStatus", async () =>
  (await apiRequest("/account/verification", { method: "POST" })).data.message);

onSubmit("nameForm", "nameStatus", async () => {
  const res = await apiRequest("/account", { method: "PATCH", body: { name: byId("accountName").value } });
  if (!res.ok) return res.data.message;

  const user = JSON.parse(localStorage.getItem("user"));
  localStorage.setItem("user", JSON.stringify({ ...user, name: res.data.name }));
  return "Name saved";
});

onSubmit("passwordForm", "passwordStatus", async form => {
  const res = await apiRequest("/account/password", {
    method: "POST",
    body: { currentPassword: byId("currentPassword").value, newPassword: byId("nextPassword").value }
  });

  if (res.ok) form.reset();
  return res.data.message;
});

onSubmit("deleteForm", "deleteStatus", async () => {
  if (!confirm("Delete your account and all test history? This cannot be undone.")) return "";

  const res = await apiRequest("/account/delete", { method: "POST", body: { password: byId("deletePassword").value } });
  if (!res.ok) return res.data.message;

  signOutLocally();
  window.location.href = "index.html";
});

if (localStorage.getItem("token")) {
  loadAccount().catch(() => { byId("verifiedText").textContent = "Server not working"; });
} else {
  window.location.href = "login.html";
}
