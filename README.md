 
<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&height=220&color=0:4F46E5,50:7C3AED,100:06B6D4&text=StudyVault&fontSize=65&fontColor=ffffff&fontAlignY=38&desc=Your%20Personal%20Academic%20Command%20Center&descAlignY=58&descSize=18&animation=twinkling" width="100%" />

# 📚 StudyVault

### Your Learning. Your Progress. Your Success.

A personal academic management and productivity system built with the MERN stack to organize subjects, manage doubts, practice viva questions, track revisions, and never miss important deadlines.

<br/>

![MERN](https://img.shields.io/badge/MERN-Stack-7C3AED?style=for-the-badge)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

<br/>

[![GitHub repo](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/AyushRaj-005/StudyVault)

</div>

---

## ✨ About StudyVault

**StudyVault** is a full-stack academic management platform designed to help students organize their academic activities in one place.

Instead of managing subjects, doubts, revision schedules, viva preparation, and deadlines separately, StudyVault brings everything together through a centralized dashboard.

### 🎯 The StudyVault Workflow

<div align="center">

**LEARN** → **DOUBT** → **REVISE** → **PREPARE** → **COMPLETE**

</div>

---

## 🚀 Key Features

| Module | Description |
|---|---|
| 📊 Dashboard | Centralized overview of academic activities and progress |
| 📚 Subject Management | Create and manage subjects and topics |
| 🎤 VivaVault | Store and practice subject-wise viva questions |
| 💡 DoubtDiary | Record, organize, and resolve academic doubts |
| 🔄 RevisionRadar | Manage revision tasks and track revision status |
| ⏰ DeadlineRadar | Track important academic deadlines |
| 👤 User Profile | Manage personal details and technical skills |
| 🔐 Authentication | Secure registration, login, and protected access |

---

## 🛠️ Tech Stack

<div align="center">

### Frontend

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

### Backend

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)

### Database & Tools

![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)
![VS Code](https://img.shields.io/badge/VS_Code-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white)

</div>

---

## 🏗️ Project Architecture

```mermaid
flowchart TD
    A["👤 Student"] --> B["React + Vite Frontend"]
    B --> C["Express.js REST API"]
    C --> D["Authentication Middleware"]
    D --> E["Controllers"]
    E --> F["Mongoose Models"]
    F --> G[("MongoDB Atlas")]

    E --> H["Subjects"]
    E --> I["VivaVault"]
    E --> J["DoubtDiary"]
    E --> K["RevisionRadar"]
    E --> L["DeadlineRadar"]
    E --> M["User Profile"]

    style A fill:#4F46E5,color:#fff
    style B fill:#7C3AED,color:#fff
    style C fill:#2563EB,color:#fff
    style G fill:#059669,color:#fff
```

---

## 📁 Project Structure

```text
StudyVault/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── public/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Getting Started

Follow these steps to run StudyVault locally.

### 1. Clone the Repository

```bash
git clone https://github.com/AyushRaj-005/StudyVault.git
```

```bash
cd StudyVault
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory if your local API URL needs to be configured:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL shown in your terminal (usually `http://localhost:5173`).

### 4. Database Configuration

- Create a MongoDB Atlas cluster or use a local MongoDB instance.
- Add your database connection string to `server/.env`.
- Configure your MongoDB network access appropriately.
- Never commit `.env` files or expose database credentials.

---

## 🔐 Security

- Protected API routes using authentication middleware.
- Password hashing using bcrypt.
- JWT-based authentication.
- Cookie-based authentication flow.
- User-specific data access.
- Environment variables for sensitive configuration.

---

## 📌 Future Enhancements

- [ ] Academic performance analytics
- [ ] Calendar-based study planner
- [ ] Exportable academic reports
- [ ] Improved progress visualizations
- [ ] Additional productivity features

---

## 👨‍💻 Developer

<div align="center">

### Ayush Raj

MCA Student | Full-Stack Developer

Building practical applications and exploring modern web technologies.

<br/>

[![GitHub](https://img.shields.io/badge/GitHub-AyushRaj--005-181717?style=for-the-badge&logo=github)](https://github.com/AyushRaj-005)

[![Portfolio](https://img.shields.io/badge/Portfolio-Visit-7C3AED?style=for-the-badge&logo=googlechrome&logoColor=white)](http://ayushraj-codes-005.vercel.app/)

</div>

---

<div align="center">

### ⭐ If you find StudyVault interesting, consider giving it a star!

**Made with dedication by Ayush Raj**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:06B6D4,50:7C3AED,100:4F46E5&height=110&section=footer" width="100%" />

</div>