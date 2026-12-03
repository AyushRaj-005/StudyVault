
import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Dashboard", icon: "⌂", end: true },
  { to: "/subjects", label: "Subjects", icon: "▤" },
  { to: "/vivavault", label: "VivaVault", icon: "✧" },
  { to: "/doubtdiary", label: "DoubtDiary", icon: "☷" },
  { to: "/revisionradar", label: "RevisionRadar", icon: "↻" },
  { to: "/deadlineradar", label: "DeadlineRadar", icon: "◷" },
  { to: "/profile", label: "My Profile", icon: "♙" },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">S</div>
        <div>
          <h2>StudyVault</h2>
          <span>ACADEMIC WORKSPACE</span>
        </div>
      </div>

      <div className="sidebar-label">MENU</div>

      <nav className="nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            aria-label={item.to === "/profile" ? "My Profile" : undefined}
            title={item.to === "/profile" ? "My Profile" : undefined}
            className={({ isActive }) =>
              `nav-item${isActive ? " active" : ""}`
            }
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            <span className="nav-arrow">›</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <div className="tip-icon">✦</div>
          <strong>Stay on track!</strong>
          <p>Small progress every day leads to big results.</p>
        </div>

        <div className="sidebar-version">StudyVault · Student Edition</div>
      </div>
    </aside>
  );
}

export default Sidebar;
