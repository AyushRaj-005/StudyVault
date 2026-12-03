
import "./App.css";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import Subjects from "./components/Subjects";
import SubjectDetail from "./components/SubjectDetail";
import VivaVault from "./components/VivaVault";
import DoubtDiary from "./components/DoubtDiary";
import RevisionRadar from "./components/RevisionRadar";
import DeadlineRadar from "./components/DeadlineRadar";
import Profile from "./components/Profile";
import Login from "./components/Login";
import Register from "./components/Register";

import { subjectsApi, profileApi } from "./services/api";

function AppContent() {
  const location = useLocation();

  const [authResult, setAuthResult] = useState({
    path: null,
    status: "checking",
  });

  const [subjects, setSubjects] = useState([]);

  const [subjectsResult, setSubjectsResult] = useState({
    authStatus: null,
    loading: true,
  });

  // Authentication status for the current route.
  const authStatus =
    authResult.path === location.pathname
      ? authResult.status
      : "checking";

  const subjectsLoading =
    authStatus !== "authenticated" ||
    subjectsResult.authStatus !== "authenticated" ||
    subjectsResult.loading;

  const isAuthRoute =
    location.pathname === "/login" ||
    location.pathname === "/signup";

  // Verify backend login session using the HTTP-only cookie.
  useEffect(() => {
    let active = true;

    async function verifySession() {
      try {
        await profileApi.get();

        if (active) {
          setAuthResult({
            path: location.pathname,
            status: "authenticated",
          });
        }
      } catch {
  if (active) {
    setSubjects([]);

    setAuthResult({
      path: location.pathname,
      status: "unauthenticated",
    });
  }
}
    }

    verifySession();

    return () => {
      active = false;
    };
  }, [location.pathname]);

  // Load subjects only after authentication is confirmed.
  useEffect(() => {
    if (authStatus !== "authenticated") {
      return;
    }

    let active = true;

    async function loadSubjects() {
      try {
        const loadedSubjects = await subjectsApi.list();

        if (active) {
          setSubjects(
            Array.isArray(loadedSubjects) ? loadedSubjects : []
          );

          setSubjectsResult({
            authStatus: "authenticated",
            loading: false,
          });
        }
      } catch (error) {
        console.error("SUBJECTS LOAD ERROR:", error);

        if (active) {
          setSubjects([]);

          setSubjectsResult({
            authStatus: "authenticated",
            loading: false,
          });
        }
      }
    }

    loadSubjects();

    return () => {
      active = false;
    };
  }, [authStatus]);

  if (authStatus === "checking") {
    return (
      <div className="auth-loading-screen">
        <div className="auth-loading-card">
          <div className="auth-loading-icon">S</div>
          <h2>StudyVault</h2>
          <p>Checking your login session...</p>
        </div>
      </div>
    );
  }

  if (authStatus === "unauthenticated" && !isAuthRoute) {
    return <Navigate replace to="/login" />;
  }

  if (authStatus === "authenticated" && isAuthRoute) {
    return <Navigate replace to="/" />;
  }

  return (
    <div className={`app${isAuthRoute ? " app-login" : ""}`}>
      {!isAuthRoute && <Sidebar />}

      <div className={isAuthRoute ? "main main-login" : "main"}>
        {!isAuthRoute && <Navbar />}

        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Register />} />

          <Route path="/" element={<Dashboard />} />

          <Route
            path="/subjects"
            element={
              <Subjects
                subjects={subjects}
                setSubjects={setSubjects}
                subjectsLoading={subjectsLoading}
              />
            }
          />

          <Route
            path="/subjects/:id"
            element={
              <SubjectDetail
                subjects={subjects}
                setSubjects={setSubjects}
                subjectsLoading={subjectsLoading}
              />
            }
          />

          <Route
            path="/vivavault"
            element={
              <VivaVault
                subjects={subjects}
                subjectsLoading={subjectsLoading}
              />
            }
          />

          <Route
            path="/doubtdiary"
            element={
              <DoubtDiary
                subjects={subjects}
                subjectsLoading={subjectsLoading}
              />
            }
          />

          <Route
            path="/revisionradar"
            element={
              <RevisionRadar
                subjects={subjects}
                subjectsLoading={subjectsLoading}
              />
            }
          />

          <Route
            path="/deadlineradar"
            element={
              <DeadlineRadar
                subjects={subjects}
                subjectsLoading={subjectsLoading}
              />
            }
          />

          <Route path="/profile" element={<Profile />} />

          <Route
            path="*"
            element={<Navigate replace to="/" />}
          />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
