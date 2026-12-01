onSubmit("contactForm", "contactStatus", async form => {
  const res = await apiRequest("/contact", {
    method: "POST",
    body: {
      name: document.getElementById("contactName").value,
      email: document.getElementById("contactEmail").value,
      message: document.getElementById("contactMessage").value
    }
  });

  if (res.ok) form.reset();
  return res.data.message;
});
