// A button, not automatic, so email scanners that open links don't use it up
onSubmit("verifyForm", "verifyStatus", async form => {
  const token = new URLSearchParams(window.location.search).get("token");
  const res = await apiRequest("/auth/verify", { method: "POST", body: { token } });

  if (res.ok) form.classList.add("hidden");
  return res.data.message;
});
