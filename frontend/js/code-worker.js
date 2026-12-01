// Runs the user's code away from the page, so an endless loop can be stopped

function isSame(a, b) {
  if (Array.isArray(b)) {
    return Array.isArray(a) && a.length === b.length && b.every((v, i) => isSame(a[i], v));
  }
  return a === b;
}

function show(value) {
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

self.onmessage = async ({ data }) => {
  const { code, functionName, tests } = data;
  let fn;

  try {
    // functionName comes from our own problem list, never from the user
    fn = new Function(`${code}\n;return typeof ${functionName} === "function" ? ${functionName} : null;`)();
  } catch (err) {
    self.postMessage({ type: "error", message: String(err) });
    return;
  }

  if (!fn) {
    self.postMessage({ type: "error", message: `Define a function called ${functionName}` });
    return;
  }

  for (let i = 0; i < tests.length; i++) {
    const { args, expected } = tests[i];

    try {
      // A copy, so code that changes its input doesn't change what we display
      const actual = await fn(...structuredClone(args));
      self.postMessage({ type: "result", index: i, passed: isSame(actual, expected), actual: show(actual) });
    } catch (err) {
      self.postMessage({ type: "result", index: i, passed: false, actual: String(err) });
    }
  }

  self.postMessage({ type: "done" });
};
