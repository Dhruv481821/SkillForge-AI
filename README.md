# SkillForge AI 🚀

SkillForge AI is a full-stack skill assessment platform for students. Take a quiz, practise coding and get feedback on interview answers.

---

## ✨ Features

- **Accounts:** sign up and log in (passwords of 8 or more characters), with hashed passwords, expiring sessions and a login attempt limit
- **Skill test:** 10 random questions per attempt from a bank of 60 (Technical and Communication), with an answer review afterwards
- **Dashboard:** latest, average and best scores, plus your past attempts
- **Coding practice:** five JavaScript problems checked against test cases, with a time limit
- **Interview practice:** a score, strengths and improvements from an AI model running on your computer
- **Account settings:** change your name or password, reset a forgotten password, confirm your email, or delete your account
- **Admin panel:** manage questions, read contact messages and see recent server errors
- **Information pages:** home, help, about, contact, privacy, terms and a "page not found" page

---

## 📸 Screenshots

| Dashboard | Skill test |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.jpg) | ![Skill test](docs/screenshots/test.jpg) |

| Coding practice | Interview feedback |
| --- | --- |
| ![Coding practice](docs/screenshots/coding.jpg) | ![Interview feedback](docs/screenshots/interview.jpg) |

---

## 🛠️ Tech Stack

- **Frontend:** HTML, CSS, JavaScript, Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB
- **AI:** [Ollama](https://ollama.com), free and local

---

## 🚀 Run Project

You need:

- Node.js 22 or newer
- A running MongoDB server
- Ollama, only for interview feedback

Download the AI model once:

```bash
ollama pull qwen2.5:7b
```

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Load the questions

```bash
npm run seed
```

### 3. Start the backend

```bash
npm start
```

### 4. Open the frontend

Open `frontend/index.html` with the Live Server extension in VS Code. Opening the file by double-clicking will not work.

---

## 📧 Email links

No email service is connected. Confirmation and password reset links are printed in the backend terminal.

---

## 🛠️ Admin

Sign up in the app, then run this in `backend`:

```bash
npm run make-admin -- you@example.com
```

An **Admin** link then appears on your dashboard. Questions changed there are kept when you run `npm run seed` again.

---

## 💾 Backups

```bash
npm run backup
npm run restore -- backups/<folder> --replace
```

Backups are saved in `backend/backups`. They are not run automatically. They contain user data and password hashes, so keep them private. Git ignores them. `--replace` overwrites the current data.

---

## ⚙️ Settings

All settings are optional. To change one, copy `backend/.env.example` to `backend/.env`.

| Setting | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/skillforge` | Database address |
| `PORT` | `5000` | Backend port |
| `ALLOWED_ORIGINS` | `http://localhost:5500,http://127.0.0.1:5500` | Web addresses allowed to call the API |
| `APP_URL` | `http://localhost:5500` | Address of the web pages, used in emailed links |
| `SIGNUPS_PER_HOUR` | `10` | Signup limit per computer |
| `REQUESTS_PER_15_MIN` | `600` | Overall request limit per computer |
| `SESSION_HOURS` | `24` | How long a login lasts |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Ollama address |
| `OLLAMA_MODEL` | `qwen2.5:7b` | Model used for feedback |

If Live Server uses a port other than 5500, add that address to `ALLOWED_ORIGINS`. If you change `PORT`, also update `frontend/js/config.js`.

---

## 🧪 Tests

With MongoDB running:

```bash
cd backend
npm test
```

The tests use their own temporary database and do not need Ollama.

---

## 📂 Project Structure

```text
skillForge/
├── backend/
│   ├── server.js        starts the app
│   ├── app.js           routes and error handling
│   ├── routes/          auth, quiz and interview endpoints
│   ├── models/          database access
│   ├── data/            quiz and interview questions
│   ├── scripts/         loads the questions
│   └── tests/           API tests
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── dashboard.html
│   ├── test.html
│   ├── css/
│   ├── js/
│   └── assets/
└── docs/screenshots/
```

---

## ⚠️ Limitations

- Coding results are checked in the browser and are not saved, so they can be faked.
- AI feedback is a practice aid. Its scores are not exact.
- The app is not deployed yet.
- No real email is sent yet.
- Rate limits reset when the server restarts.
- Safety headers cover the API only. The web host must add them for the pages, and must be set to show `404.html`.
- The privacy and terms pages are a plain draft, not legal advice.

---

## 🔮 Future Improvements

- Online deployment
- More questions and coding problems
- Saved coding progress
- Score trend chart

---

## 👨‍💻 Author

Dhruv
