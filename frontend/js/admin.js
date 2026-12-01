// textContent is used throughout: messages come from the public and must never run as HTML
const byId = id => document.getElementById(id);
let editingId = null;

function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function row(lines, actions = []) {
  const item = element("li", "", "bg-[#1e293b] rounded-lg p-3 break-words");
  lines.forEach((line, i) => item.appendChild(element("p", line, i === 0 ? "font-semibold" : "text-gray-400")));

  for (const [label, run] of actions) {
    const button = element("button", label, "mr-4 mt-1 underline text-blue-400");
    button.type = "button";
    button.addEventListener("click", run);
    item.appendChild(button);
  }
  return item;
}

function fill(id, rows, empty) {
  byId(id).replaceChildren(...(rows.length ? rows : [element("li", empty, "text-gray-400")]));
}

function resetForm() {
  editingId = null;
  byId("questionForm").reset();
  byId("questionFormTitle").textContent = "Add a question";
  byId("cancelEdit").classList.add("hidden");
}

function edit(q) {
  editingId = q.id;
  byId("questionText").value = q.question;
  byId("questionCategory").value = q.category;
  byId("questionOptions").value = q.options.join("\n");
  byId("questionAnswer").value = q.answer;
  byId("questionFormTitle").textContent = "Edit question";
  byId("cancelEdit").classList.remove("hidden");
  byId("questionText").focus();
}

async function remove(path, question) {
  if (!confirm(question)) return;
  const res = await apiRequest(path, { method: "DELETE" });
  byId("adminStatus").textContent = res.data.message;
  await load();
}

async function load() {
  const overview = await apiRequest("/admin/overview");

  if (!overview.ok) {
    byId("adminStatus").textContent = overview.data.message || "Could not load the admin panel";
    return;
  }

  byId("overview").replaceChildren(...Object.entries(overview.data).map(([name, value]) => {
    const box = element("div", "", "bg-[#1e293b] rounded-lg p-3 text-center");
    box.append(element("dt", name, "text-gray-400 capitalize"), element("dd", value, "text-2xl font-bold"));
    return box;
  }));

  const [questions, messages, errors] = await Promise.all(
    ["questions", "messages", "errors"].map(async name => (await apiRequest(`/admin/${name}`)).data));

  fill("questionList", questions.map(q => row(
    [q.question, `${q.category} · Answer: ${q.answer}`],
    [["Edit", () => edit(q)], ["Delete", () => remove(`/admin/questions/${q.id}`, `Delete "${q.question}"?`)]]
  )), "No questions yet");

  fill("messageList", messages.map(m => row(
    [`${m.name} <${m.email}>`, new Date(m.createdAt).toLocaleString(), m.message],
    [["Delete", () => remove(`/admin/messages/${m.id}`, "Delete this message?")]]
  )), "No messages");

  fill("errorList", errors.map(e => row(
    [e.message, `${new Date(e.createdAt).toLocaleString()} · ${e.method ?? ""} ${e.path ?? ""}`]
  )), "No errors recorded");

  byId("adminArea").classList.remove("hidden");
}

onSubmit("questionForm", "questionStatus", async () => {
  const body = {
    question: byId("questionText").value,
    category: byId("questionCategory").value,
    options: byId("questionOptions").value.split("\n").map(o => o.trim()).filter(Boolean),
    answer: byId("questionAnswer").value
  };
  const res = await apiRequest(editingId === null ? "/admin/questions" : `/admin/questions/${editingId}`,
    { method: editingId === null ? "POST" : "PUT", body });

  if (!res.ok) return res.data.message;

  resetForm();
  await load();
  return "Question saved";
});

byId("cancelEdit").addEventListener("click", resetForm);

if (localStorage.getItem("token")) {
  load().catch(() => { byId("adminStatus").textContent = "Server not working"; });
} else {
  window.location.href = "login.html";
}
