let questions = [];
let attemptId = null;
let submitting = false;
const token = localStorage.getItem("token");

// Send the user to login if there is no valid session
function goToLogin() {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
  window.location.href = "login.html";
}

// Show question text as text, even when it contains < or quotes
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
}

// LOAD QUESTIONS
async function loadQuestions() {
  document.getElementById("quiz").innerHTML = `
    <p class="text-center text-gray-400">Loading questions...</p>
  `;

  try {
    const res = await fetch(`${API_URL}/api/questions`, {
      headers: { "Authorization": `Bearer ${token}` }
    });

    if (res.status === 401) return goToLogin();
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);

    const data = await res.json();
    attemptId = data.attemptId;
    questions = data.questions;

    let html = "";

    questions.forEach((q, index) => {
      html += `
        <fieldset class="bg-[#0f172a] p-5 rounded-xl shadow mb-5">
          <legend class="sr-only">Question ${index + 1}</legend>

          <p class="mb-3 font-semibold text-lg">
            Q${index + 1}. ${escapeHtml(q.question)}
          </p>

          <div class="space-y-2">
            ${q.options.map(opt => `
              <label class="flex items-center bg-[#1e293b] p-3 rounded cursor-pointer hover:bg-[#334155] transition">
                <input type="radio" name="q${q.id}" value="${escapeHtml(opt)}" class="mr-3">
                <span>${escapeHtml(opt)}</span>
              </label>
            `).join("")}
          </div>

        </fieldset>
      `;
    });

    document.getElementById("quiz").innerHTML = html;

    // 👉 ADD PROGRESS LISTENER (IMPORTANT)
    document.querySelectorAll("input[type=radio]").forEach(input => {
      input.addEventListener("change", updateProgress);
    });

  } catch (err) {
    document.getElementById("quiz").innerHTML = `
      <p class="text-red-400 text-center">⚠️ Failed to load questions</p>
    `;
    console.error(err);
  }
}

// PROGRESS BAR FUNCTION
function updateProgress() {
  let answered = 0;

  questions.forEach(q => {
    const selected = document.querySelector(`input[name="q${q.id}"]:checked`);
    if (selected) answered++;
  });

  const percent = (answered / questions.length) * 100;
  document.getElementById("progressBar").style.width = percent + "%";
  document.getElementById("progress").setAttribute("aria-valuenow", Math.round(percent));
}

// Ask before throwing away answers that haven't been submitted
function confirmLeave() {
  const submitted = document.getElementById("submitButton").classList.contains("hidden");
  const answered = document.querySelector("input[type=radio]:checked");

  return submitted || !answered || confirm("Leave the test? Your answers will be lost.");
}

// ANSWER REVIEW (shown after submitting)
function showReview(result) {
  const score = result.techScore + result.commScore;
  const total = result.techTotal + result.commTotal;

  const items = result.review.map((r, index) => `
    <div class="bg-[#0f172a] p-5 rounded-xl border-l-4 ${r.correct ? "border-green-500" : "border-red-500"}">
      <p class="mb-2 font-semibold">Q${index + 1}. ${escapeHtml(r.question)}</p>
      <p class="${r.correct ? "text-green-400" : "text-red-400"}">
        ${r.correct ? "✅" : "❌"} Your answer: ${escapeHtml(r.yourAnswer ?? "No answer")}
      </p>
      ${r.correct ? "" : `<p class="text-green-400">Correct answer: ${escapeHtml(r.answer)}</p>`}
    </div>
  `).join("");

  document.getElementById("quiz").innerHTML = `
    <div class="text-center">
      <p class="text-2xl font-bold">You scored ${score} out of ${total}</p>
      <p class="text-gray-400 mt-1">
        Technical ${result.techScore}/${result.techTotal} · Communication ${result.commScore}/${result.commTotal}
      </p>
    </div>
    ${items}
    <div class="flex flex-col sm:flex-row gap-3">
      <a href="dashboard.html" class="flex-1 text-center bg-blue-600 hover:bg-blue-500 py-3 rounded-lg font-semibold">
        Back to dashboard
      </a>
      <a href="test.html" class="flex-1 text-center bg-[#334155] hover:bg-[#475569] py-3 rounded-lg font-semibold">
        Take another test
      </a>
    </div>
  `;

  document.getElementById("submitButton").classList.add("hidden");
  window.scrollTo(0, 0);
}

// SUBMIT TEST
async function submitTest() {
  if (!attemptId || submitting) return;

  let answers = {};
  let unanswered = 0;

  questions.forEach(q => {
    const selected = document.querySelector(`input[name="q${q.id}"]:checked`);
    
    if (selected) {
      answers[q.id] = selected.value;
    } else {
      unanswered++;
    }
  });

  // VALIDATION
  if (unanswered > 0) {
    alert(`⚠️ Please answer all questions (${unanswered} left)`);
    return;
  }

  submitting = true;

  try {
    const res = await fetch(`${API_URL}/api/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ attemptId, answers })
    });

    if (res.status === 401) return goToLogin();
    if (res.status === 409) {
      alert((await res.json()).message);
      window.location.reload();
      return;
    }
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);

    showReview(await res.json());

  } catch (err) {
    submitting = false;
    alert("⚠️ Server error, try again");
    console.error(err);
  }
}

// INIT
if (token) {
  loadQuestions();
} else {
  goToLogin();
}