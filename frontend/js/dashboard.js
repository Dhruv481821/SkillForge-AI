// LOAD USER
const user = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

if (!user || !token) {
  // Also clears data saved by the old version, which included the password
  localStorage.removeItem("user");
  window.location.href = "index.html";
} else {
  document.getElementById("username").innerText = user.name;
  loadHistory();
  loadAccountDetails();
}

// ACCOUNT: current name, email reminder and admin link
async function loadAccountDetails() {
  try {
    const res = await fetch(`${API_URL}/api/account`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) return;

    const account = await res.json();
    document.getElementById("username").innerText = account.name;
    document.getElementById("verifyBanner").classList.toggle("hidden", account.emailVerified);
    document.getElementById("adminLink").classList.toggle("hidden", !account.isAdmin);
  } catch (err) {
    console.error(err);
  }
}

// LOAD HISTORY
function percent(score, total) {
  return total ? Math.round((score / total) * 100) : 0;
}

function showMessage(text) {
  document.getElementById("scoreSection").innerHTML =
    `<div class="bg-[#1e293b] p-6 rounded sm:col-span-2 text-center">${text}</div>`;
}

function scoreCard(title, color, attempts, prefix) {
  const values = attempts.map(a => percent(a[`${prefix}Score`], a[`${prefix}Total`]));
  const average = Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);

  return `
    <div class="bg-[#1e293b] p-6 rounded">
      ${title}: <span class="${color} text-2xl font-bold">${values[0]}%</span>
      <p class="text-gray-400 text-sm mt-2">
        Average ${average}% · Best ${Math.max(...values)}% · ${values.length} attempt(s)
      </p>
    </div>
  `;
}

async function loadHistory() {
  showMessage("Loading scores...");

  try {
    const res = await fetch(`${API_URL}/api/attempts`, {
      headers: { "Authorization": `Bearer ${token}` }
    });

    if (res.status === 401) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      window.location.href = "login.html";
      return;
    }
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);

    const attempts = await res.json();

    if (attempts.length === 0) {
      showMessage('No test taken yet. Click "Start Test"');
      return;
    }

    document.getElementById("scoreSection").innerHTML =
      scoreCard("Technical", "text-blue-400", attempts, "tech") +
      scoreCard("Communication", "text-green-400", attempts, "comm");

    document.getElementById("historyRows").innerHTML = attempts.map(a => `
      <tr class="border-t border-gray-700">
        <td class="p-3">${new Date(a.submittedAt).toLocaleString()}</td>
        <td class="p-3">${a.techScore}/${a.techTotal} (${percent(a.techScore, a.techTotal)}%)</td>
        <td class="p-3">${a.commScore}/${a.commTotal} (${percent(a.commScore, a.commTotal)}%)</td>
      </tr>
    `).join("");
    document.getElementById("historySection").classList.remove("hidden");

  } catch (err) {
    showMessage("⚠️ Could not load your scores");
    console.error(err);
  }
}

// TAB SWITCH
function showTab(tab) {
  document.querySelectorAll(".tab").forEach(t => t.classList.add("hidden"));
  document.getElementById(tab).classList.remove("hidden");

  // Tells screen readers which section is open
  document.querySelectorAll("[data-tab]").forEach(button => {
    if (button.dataset.tab === tab) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
}

// LOGOUT
async function logout() {
  try {
    await fetch(`${API_URL}/api/auth/logout`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}` }
    });
  } catch (err) {
    console.error(err); // still log out locally if the server is down
  }

  localStorage.removeItem("user");
  localStorage.removeItem("token");
  window.location.href = "index.html";
}

// GO TO TEST
function startTest() {
  window.location.href = "test.html";
}
