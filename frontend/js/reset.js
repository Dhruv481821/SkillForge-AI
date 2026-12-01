const resetToken = new URLSearchParams(window.location.search).get("token");

if (resetToken) {
  document.getElementById("requestForm").classList.add("hidden");
  document.getElementById("resetForm").classList.remove("hidden");
}

onSubmit("requestForm", "resetStatus", async () => {
  const email = document.getElementById("resetEmail").value;
  return (await apiRequest("/auth/forgot", { method: "POST", body: { email } })).data.message;
});

onSubmit("resetForm", "resetStatus", async form => {
  const password = document.getElementById("newPassword").value;
  const res = await apiRequest("/auth/reset", { method: "POST", body: { token: resetToken, password } });

  if (res.ok) {
    signOutLocally();
    form.classList.add("hidden");
  }
  return res.data.message;
});
