
import { useLocation } from "react-router-dom";

const pageTitles = [
  { path: "/", title: "Dashboard", subtitle: "Your academic overview" },
  { path: "/subjects", title: "My Subjects", subtitle: "Manage your learning subjects" },
  { path: "/vivavault", title: "VivaVault", subtitle: "Prepare and practice viva questions" },
  { path: "/doubtdiary", title: "DoubtDiary", subtitle: "Keep track of your doubts" },
  { path: "/revisionradar", title: "RevisionRadar", subtitle: "Plan your revision activities" },
  { path: "/deadlineradar", title: "DeadlineRadar", subtitle: "Stay ahead of your deadlines" },
  { path: "/profile", title: "My Profile", subtitle: "Your personal academic profile" },
];

function Navbar() {
  const location = useLocation();

  const currentPage =
    pageTitles.find((page) => page.path === location.pathname) ||
    (location.pathname.startsWith("/subjects/")
      ? { title: "Subject Details", subtitle: "Explore your subject" }
      : pageTitles[0]);

  return (
    <header className="header">
      <div className="header-heading">
        <div className="breadcrumb">STUDYVAULT <span>/</span> WORKSPACE</div>
        <h2>{currentPage.title}</h2>
        <p>{currentPage.subtitle}</p>
      </div>

      <div className="header-right">
        <div className="header-date">
          <span className="date-icon">▦</span>
          <span>
            <small>YOUR WORKSPACE</small>
            <strong>Stay productive</strong>
          </span>
        </div>

        <div className="header-avatar">S</div>
      </div>
    </header>
  );
}

export default Navbar;
