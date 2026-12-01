// CODING PRACTICE TAB
const TIME_LIMIT_MS = 3000;

const select = document.getElementById("problemSelect");
const codeInput = document.getElementById("codeInput");
const runButton = document.getElementById("runButton");
const summary = document.getElementById("summary");
const results = document.getElementById("results");

const drafts = {}; // keeps your code while you switch problems
let current = 0;
let stopRun = null;

function starterCode(problem) {
  return `function ${problem.functionName}(${problem.params}) {\n  // write your code here\n}\n`;
}

function showProblem(index) {
  if (stopRun) stopRun();
  current = index;

  const problem = PROBLEMS[index];
  document.getElementById("problemTitle").textContent = problem.title;
  document.getElementById("problemText").textContent = problem.description;
  codeInput.value = drafts[index] ?? starterCode(problem);
  summary.textContent = "";
  results.replaceChildren();
}

// textContent everywhere: results come from user code and must never run as HTML
function addResult(problem, index, passed, actual) {
  const test = problem.tests[index];
  const item = document.createElement("li");

  item.className = `p-2 rounded bg-[#1e293b] ${passed ? "text-green-400" : "text-red-400"}`;
  item.textContent =
    `${passed ? "✅" : "❌"} ${problem.functionName}(${test.args.map(a => JSON.stringify(a)).join(", ")})` +
    ` → ${actual}` +
    (passed ? "" : ` (expected ${JSON.stringify(test.expected)})`);

  results.appendChild(item);
}

function runCode() {
  if (stopRun) stopRun();

  const problem = PROBLEMS[current];
  const worker = new Worker("js/code-worker.js");
  let passed = 0;

  results.replaceChildren();
  summary.textContent = "Running...";
  runButton.disabled = true;

  function finish(message) {
    clearTimeout(timer);
    worker.terminate();
    stopRun = null;
    runButton.disabled = false;
    summary.textContent = message;
  }

  const timer = setTimeout(
    () => finish(`⏱️ Stopped after ${TIME_LIMIT_MS / 1000} seconds. Check for an endless loop.`),
    TIME_LIMIT_MS
  );
  stopRun = () => finish("");

  worker.onmessage = ({ data }) => {
    if (data.type === "result") {
      if (data.passed) passed++;
      addResult(problem, data.index, data.passed, data.actual);
    } else if (data.type === "error") {
      finish(`❌ ${data.message}`);
    } else if (data.type === "done") {
      const total = problem.tests.length;
      finish(passed === total ? `✅ All ${total} tests passed` : `${passed} of ${total} tests passed`);
    }
  };

  worker.onerror = event => {
    event.preventDefault();
    finish(`❌ ${event.message || "Could not run the code"}`);
  };

  worker.postMessage({ code: codeInput.value, functionName: problem.functionName, tests: problem.tests });
}

PROBLEMS.forEach((problem, i) => select.add(new Option(`${i + 1}. ${problem.title}`, i)));
select.addEventListener("change", () => showProblem(Number(select.value)));
codeInput.addEventListener("input", () => { drafts[current] = codeInput.value; });
runButton.addEventListener("click", runCode);

showProblem(0);
