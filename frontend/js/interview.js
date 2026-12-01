// INTERVIEW PRACTICE TAB
// Wrapped in a function so its names don't clash with the other scripts
(() => {
  const API = "http://localhost:5000/api/interview";

  const select = document.getElementById("interviewSelect");
  const answerBox = document.getElementById("interviewAnswer");
  const button = document.getElementById("analyzeButton");
  const status = document.getElementById("interviewStatus");
  const output = document.getElementById("interviewFeedback");

  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("token")}`
  };

  // textContent only: the model's words must never run as HTML
  function addElement(tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;
    element.className = className;
    output.appendChild(element);
    return element;
  }

  function addList(title, items, color) {
    if (items.length === 0) return;

    addElement("h3", title, `mt-3 font-semibold ${color}`);
    const list = addElement("ul", "", "list-disc ml-5");

    for (const item of items) {
      const entry = document.createElement("li");
      entry.textContent = item;
      list.appendChild(entry);
    }
  }

  async function loadQuestions() {
    try {
      const res = await fetch(`${API}/questions`, { headers });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);

      for (const q of await res.json()) {
        select.add(new Option(q.question, q.id));
      }
      button.disabled = false;
    } catch (err) {
      status.textContent = "⚠️ Could not load the questions";
      console.error(err);
    }
  }

  async function analyze() {
    output.replaceChildren();
    button.disabled = true;
    status.textContent = "Analyzing... this can take a minute the first time";

    try {
      const res = await fetch(`${API}/feedback`, {
        method: "POST",
        headers,
        body: JSON.stringify({ questionId: Number(select.value), answer: answerBox.value })
      });
      const data = await res.json();

      if (!res.ok) {
        status.textContent = `⚠️ ${data.message}`;
        return;
      }

      status.textContent = "";
      addElement("p", `Score: ${data.score}/10`, "text-2xl font-bold");
      addList("Strengths", data.strengths, "text-green-400");
      addList("To improve", data.improvements, "text-yellow-400");
    } catch (err) {
      status.textContent = "⚠️ Server not working";
      console.error(err);
    } finally {
      button.disabled = false;
    }
  }

  select.addEventListener("change", () => {
    answerBox.value = "";
    status.textContent = "";
    output.replaceChildren();
  });
  button.addEventListener("click", analyze);

  loadQuestions();
})();
