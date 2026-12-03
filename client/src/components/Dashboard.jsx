
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  subjectsApi,
  vivaApi,
  doubtsApi,
  revisionsApi,
  deadlinesApi,
} from "../services/api";

function Dashboard() {
  const [stats, setStats] = useState({
    subjects: 0,
    viva: 0,
    doubts: 0,
    revisions: 0,
  });

  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const results = await Promise.all([
          subjectsApi.list().catch(() => null),
          vivaApi.list().catch(() => null),
          doubtsApi.list().catch(() => null),
          revisionsApi.list().catch(() => null),
          deadlinesApi.list().catch(() => null),
        ]);

        if (!active) return;

        const [subjects, viva, doubts, revisions, deadlines] = results;

        const getArray = (data) =>
          Array.isArray(data) ? data : [];

        const subjectList = getArray(subjects);
        const vivaList = getArray(viva);
        const doubtList = getArray(doubts);
        const revisionList = getArray(revisions);
        const deadlineList = getArray(deadlines);

        setStats({
          subjects: subjectList.length,
          viva: vivaList.length,
          doubts: doubtList.filter(
            (item) => item.status === "Pending"
          ).length,
          revisions: revisionList.filter(
            (item) => item.status === "Pending"
          ).length,
        });

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcoming = deadlineList
          .filter((item) => {
            if (item.status === "Completed" || !item.dueDate) {
              return false;
            }

            const dueDate = new Date(
              `${String(item.dueDate).slice(0, 10)}T00:00:00`
            );

            return !Number.isNaN(dueDate.getTime()) && dueDate >= today;
          })
          .sort(
            (a, b) =>
              new Date(a.dueDate).getTime() -
              new Date(b.dueDate).getTime()
          )
          .slice(0, 3);

        setUpcomingDeadlines(upcoming);

        setLoadError(results.some((result) => result === null));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  function formatDueDate(dateString) {
    const dueDate = new Date(
      `${String(dateString).slice(0, 10)}T00:00:00`
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const difference = Math.round(
      (dueDate - today) / (1000 * 60 * 60 * 24)
    );

    if (difference === 0) return "Today";
    if (difference === 1) return "Tomorrow";

    return `${difference} days left`;
  }

  return (
    <div className="content">
      <div className="welcome">
        <h1>Welcome to StudyVault!</h1>
        <p>Your personal academic command center.</p>
      </div>

      <div className="dashboard-cards">
        <Link to="/subjects" className="dashboard-card">
          <span className="card-icon">📚</span>
          <h3>Subjects</h3>
          <strong>{loading ? "..." : stats.subjects}</strong>
          <p>Active subjects</p>
        </Link>

        <Link to="/vivavault" className="dashboard-card">
          <span className="card-icon">🎯</span>
          <h3>VivaVault</h3>
          <strong>{loading ? "..." : stats.viva}</strong>
          <p>Total viva questions</p>
        </Link>

        <Link to="/doubtdiary" className="dashboard-card">
          <span className="card-icon">❓</span>
          <h3>DoubtDiary</h3>
          <strong>{loading ? "..." : stats.doubts}</strong>
          <p>Pending doubts</p>
        </Link>

        <Link to="/revisionradar" className="dashboard-card">
          <span className="card-icon">📖</span>
          <h3>RevisionRadar</h3>
          <strong>{loading ? "..." : stats.revisions}</strong>
          <p>Pending revisions</p>
        </Link>
      </div>

      <Link to="/deadlineradar" className="deadlines-link">
        <div className="deadlines">
          <h2>Upcoming Deadlines</h2>

          {loading ? (
            <p>Loading deadlines...</p>
          ) : upcomingDeadlines.length === 0 ? (
            <p>No upcoming deadlines.</p>
          ) : (
            upcomingDeadlines.map((deadline) => (
              <div className="deadline" key={deadline._id}>
                <div>
                  <strong>📌 {deadline.title}</strong>
                  <p>
                    Due Date:{" "}
                    {new Date(
                      `${String(deadline.dueDate).slice(0, 10)}T00:00:00`
                    ).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <span>{formatDueDate(deadline.dueDate)}</span>
              </div>
            ))
          )}
        </div>
      </Link>

      {loadError && (
        <p>Some dashboard data could not be loaded. Please refresh.</p>
      )}
    </div>
  );
}

export default Dashboard;
