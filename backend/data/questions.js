// QUESTION BANK
// Each row: [question, correct answer, wrong answer, wrong answer, ...]
// Options are shuffled when served. Run "npm run seed" after editing.
// A question's id comes from its position, so add new ones at the end of a list.

const technical = [
  ["What is Java?", "A programming language", "A database", "An operating system"],
  ["What does HTML stand for?", "HyperText Markup Language", "HighText Machine Language", "Hyperlink and Text Management Language"],
  ["What is CSS mainly used for?", "Styling web pages", "Storing data", "Running servers"],
  ["Which keyword declares a constant in JavaScript?", "const", "var", "static"],
  ["What does `typeof []` return in JavaScript?", "\"object\"", "\"array\"", "\"list\""],
  ["Which operator checks value and type equality in JavaScript?", "===", "==", "="],
  ["Which data structure works as first in, first out?", "Queue", "Stack", "Tree"],
  ["Which data structure works as last in, first out?", "Stack", "Queue", "Hash table"],
  ["What is the time complexity of binary search?", "O(log n)", "O(n)", "O(n²)"],
  ["What must be true before using binary search?", "The data is sorted", "The data is unique", "The data is numeric"],
  ["What does SQL stand for?", "Structured Query Language", "Simple Question Language", "Server Quality Logic"],
  ["Which SQL clause filters rows?", "WHERE", "ORDER BY", "SELECT"],
  ["What does a primary key do?", "Uniquely identifies a row", "Encrypts a table", "Sorts a column"],
  ["Which of these is a NoSQL database?", "MongoDB", "MySQL", "PostgreSQL"],
  ["What does HTTP status 404 mean?", "Not found", "Server error", "Unauthorized"],
  ["What does HTTP status 500 mean?", "Server error", "Success", "Not found"],
  ["Which HTTP method is normally used to read data?", "GET", "DELETE", "POST"],
  ["What does API stand for?", "Application Programming Interface", "Applied Program Internet", "Automatic Process Integration"],
  ["What is Git used for?", "Version control", "Image editing", "Hosting databases"],
  ["Which command records staged changes in Git?", "git commit", "git add", "git clone"],
  ["What is Node.js?", "A JavaScript runtime", "A CSS framework", "A web browser"],
  ["Which file lists a Node.js project's dependencies?", "package.json", "index.html", "style.css"],
  ["In OOP, what is inheritance?", "A class reusing another class's members", "Hiding data inside a class", "Running two threads together"],
  ["In OOP, what is encapsulation?", "Bundling data with methods and limiting access", "Creating many classes", "Copying objects"],
  ["What is a function that calls itself?", "Recursive", "Iterative", "Abstract"],
  ["What is the index of the first element in a Java array?", "0", "1", "-1"],
  ["What does RAM provide?", "Temporary working memory", "Permanent storage", "Network access"],
  ["What does DNS do?", "Translates domain names to IP addresses", "Encrypts web pages", "Compiles code"],
  ["What does HTTPS add to HTTP?", "Encryption", "Faster hardware", "A database"],
  ["How should passwords be stored?", "As salted hashes", "As plain text", "In a cookie"]
];

const communication = [
  ["Choose the correct sentence.", "He goes to school.", "He go to school.", "He going school."],
  ["Choose the correct sentence.", "She doesn't like coffee.", "She don't like coffee.", "She not like coffee."],
  ["Choose the correct sentence.", "I have been working here since 2024.", "I am working here since 2024.", "I work here from 2024."],
  ["Choose the correct sentence.", "There are many options.", "There is many options.", "There be many options."],
  ["Choose the correct sentence.", "Neither answer is correct.", "Neither answer are correct.", "Neither answers is correct."],
  ["Choose the correct sentence.", "Please send me the report.", "Please send to me report.", "Please sending me the report."],
  ["Fill in the blank: I look forward to ___ from you.", "hearing", "hear", "heard"],
  ["Fill in the blank: She is good ___ solving problems.", "at", "in", "on"],
  ["Fill in the blank: The meeting is ___ Monday.", "on", "in", "at"],
  ["Fill in the blank: If I ___ time, I will help you.", "have", "will have", "had had"],
  ["Fill in the blank: Each of the students ___ a laptop.", "has", "have", "are having"],
  ["Which word is spelled correctly?", "Receive", "Recieve", "Receeve"],
  ["Which word is spelled correctly?", "Definitely", "Definately", "Definitly"],
  ["Which word is spelled correctly?", "Separate", "Seperate", "Separete"],
  ["Choose the right word: The change will ___ every user.", "affect", "effect", "affection"],
  ["Choose the right word: ___ going to present today.", "They're", "Their", "There"],
  ["Choose the right word: The company updated ___ website.", "its", "it's", "its'"],
  ["What is a synonym of \"concise\"?", "Brief", "Confusing", "Lengthy"],
  ["What is an antonym of \"flexible\"?", "Rigid", "Adaptable", "Open"],
  ["Which email subject line is clearest?", "Project demo moved to Friday 3 PM", "Update", "Important!!!"],
  ["Which request is most professional?", "Could you share the file by 5 PM?", "Send the file now.", "Where's my file??"],
  ["You do not understand a task. What is best?", "Ask a specific clarifying question", "Guess and stay silent", "Wait until the deadline"],
  ["You will miss a deadline. What is best?", "Tell your team early with a new estimate", "Say nothing until asked", "Blame the requirements"],
  ["What shows active listening?", "Summarising what the speaker said", "Planning your reply while they talk", "Interrupting with advice"],
  ["A teammate disagrees with your idea. What is best?", "Ask about their concern and discuss it", "Repeat your point louder", "Ignore them"],
  ["What is the best way to give feedback?", "Be specific about the work and suggest a fix", "Criticise the person", "Say only that it is bad"],
  ["How should you start a formal email to someone unknown?", "Dear Sir or Madam,", "Hey there!", "Yo,"],
  ["In an interview, you do not know an answer. What is best?", "Say so and explain how you would find out", "Invent an answer", "Stay silent"],
  ["What helps most when explaining a technical idea to a non-technical person?", "Plain words and an example", "More jargon", "Speaking faster"],
  ["What should a meeting summary include?", "Decisions, owners and next steps", "Every word spoken", "Only the attendees"]
];

function build(rows, category, firstId) {
  return rows.map(([question, answer, ...wrong], i) => ({
    id: firstId + i,
    question,
    options: [answer, ...wrong],
    answer,
    category
  }));
}

module.exports = [
  ...build(technical, "Technical", 1),
  ...build(communication, "Communication", 1001)
];
