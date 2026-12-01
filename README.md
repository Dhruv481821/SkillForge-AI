# SkillForge AI 🚀

SkillForge AI is a beginner full-stack skill assessment platform built using HTML, CSS, JavaScript, Node.js, and Express.js.

---

## ✨ Features

- User Authentication
- Skill Assessment Test
- Dashboard Analytics
- Coding Practice Section
- Interview Feedback Section
- Progress Tracking
- Dynamic Quiz System

---

## 🛠️ Tech Stack

### Frontend
- HTML
- CSS
- JavaScript
- Tailwind CSS

### Backend
- Node.js
- Express.js

---

## 📂 Project Structure

skillForge/
│
├── backend/
│ ├── server.js
│ ├── package.json
│
├── frontend/
│ ├── assets/
│ ├── css/
│ ├── js/
│ ├── index.html
│ ├── login.html
│ ├── dashboard.html
│ └── test.html

---

## 🚀 Run Project

You need Node.js 20.12 or newer and a running MongoDB server.

Interview feedback also needs [Ollama](https://ollama.com) with a model. It is free and runs on your computer:

```bash
ollama pull qwen2.5:7b
```

### Install dependencies

```bash
cd backend
npm install
```

### Settings (optional)

Copy `backend/.env.example` to `backend/.env` to change the database address, port, session length or AI model.

### Load the questions

```bash
npm run seed
```

### Start backend server

```bash
npm start
```

### Run frontend

Open `index.html` using Live Server.

---

## 🔮 Future Improvements

- JWT Authentication
- Real Code Compiler
- User Performance History

---

## 👨‍💻 Author

Dhruv