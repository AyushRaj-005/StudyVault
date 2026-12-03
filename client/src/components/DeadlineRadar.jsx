
import { useEffect, useMemo, useState } from "react";
import { deadlinesApi } from "../services/api";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(date) {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function isOverdue(item) {
  if (item.status === "Completed" || !item.dueDate) return false;

  const due = new Date(item.dueDate);
  const today = new Date();
  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  return due < today;
}

function DeadlineRadar({ subjects = [], subjectsLoading = false }) {
  const [deadlines, setDeadlines] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [requestError, setRequestError] = useState("");

  const [form, setForm] = useState({
    title: "",
    subject: "",
    dueDate: getTodayDate(),
    status: "Pending",
  });

  useEffect(() => {
    let active = true;

    deadlinesApi.list()
      .then((items) => {
        if (active) setDeadlines(Array.isArray(items) ? items : []);
      })
      .catch((error) => {
        if (active) setRequestError(error.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => ({
    total: deadlines.length,
    pending: deadlines.filter(
      (item) => item.status === "Pending" && !isOverdue(item)
    ).length,
    completed: deadlines.filter(
      (item) => item.status === "Completed"
    ).length,
    overdue: deadlines.filter(isOverdue).length,
  }), [deadlines]);

  const filteredDeadlines = useMemo(() => {
    return deadlines.filter((item) => {
      const overdue = isOverdue(item);

      const matchesFilter =
        filter === "All" ||
        (filter === "Overdue" && overdue) ||
        (filter === "Pending" && item.status === "Pending" && !overdue) ||
        (filter === "Completed" && item.status === "Completed");

      const subject = subjects.find(
        (s) => s._id === (item.subject?._id || item.subject)
      );

      const subjectText = subject?.name || item.subject?.name || "";

      const matchesSearch =
        item.title?.toLowerCase().includes(search.toLowerCase()) ||
        subjectText.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [deadlines, filter, search, subjects]);

  function subjectName(subjectValue) {
    if (subjectValue && typeof subjectValue === "object") {
      return subjectValue.name || "Unknown subject";
    }

    return subjects.find((subject) => subject._id === subjectValue)?.name
      || "Unknown subject";
  }

  function handleFormChange(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function openModal() {
    setRequestError("");
    setForm({
      title: "",
      subject: subjects[0]?._id || "",
      dueDate: getTodayDate(),
      status: "Pending",
    });
    setIsModalOpen(true);
  }

  async function handleAddDeadline() {
    const subjectId = form.subject || subjects[0]?._id;

    if (!form.title.trim() || !subjectId || !form.dueDate) {
      setRequestError("Please fill in all required fields.");
      return;
    }

    try {
      setIsSaving(true);
      setRequestError("");

      const deadline = await deadlinesApi.create({
        title: form.title.trim(),
        subject: subjectId,
        dueDate: form.dueDate,
        status: form.status,
      });

      setDeadlines((previous) => [...previous, deadline]);
      setIsModalOpen(false);
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleStatus(item) {
    try {
      setRequestError("");

      const updated = await deadlinesApi.update(item._id, {
        status: item.status === "Pending" ? "Completed" : "Pending",
      });

      setDeadlines((previous) =>
        previous.map((deadline) =>
          deadline._id === updated._id ? updated : deadline
        )
      );
    } catch (error) {
      setRequestError(error.message);
    }
  }

  async function handleDeleteDeadline(id) {
    if (!window.confirm("Are you sure you want to delete this deadline?")) {
      return;
    }

    try {
      setRequestError("");
      await deadlinesApi.remove(id);

      setDeadlines((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (error) {
      setRequestError(error.message);
    }
  }

  return (
    <div className="dr-page">
      <section className="dr-hero">
        <div>
          <span className="dr-eyebrow">YOUR ACADEMIC PLANNER</span>
          <h1>DeadlineRadar</h1>
          <p>Stay ahead of submissions, assignments and important academic dates.</p>
        </div>

        <button className="dr-primary-btn" onClick={openModal}>
          + Add Deadline
        </button>
      </section>

      {requestError && (
        <div className="dr-error" role="alert">{requestError}</div>
      )}

      <section className="dr-stats">
        <div className="dr-stat-card">
          <span className="dr-stat-icon dr-icon-purple">▦</span>
          <div>
            <p>Total Deadlines</p>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="dr-stat-card">
          <span className="dr-stat-icon dr-icon-orange">◷</span>
          <div>
            <p>Pending</p>
            <h2>{stats.pending}</h2>
          </div>
        </div>

        <div className="dr-stat-card">
          <span className="dr-stat-icon dr-icon-green">✓</span>
          <div>
            <p>Completed</p>
            <h2>{stats.completed}</h2>
          </div>
        </div>

        <div className="dr-stat-card">
          <span className="dr-stat-icon dr-icon-red">!</span>
          <div>
            <p>Overdue</p>
            <h2>{stats.overdue}</h2>
          </div>
        </div>
      </section>

      <section className="dr-workspace">
        <div className="dr-section-heading">
          <div>
            <span className="dr-eyebrow">DEADLINE MANAGEMENT</span>
            <h2>Your Academic Deadlines</h2>
            <p>Track upcoming work and keep every submission on schedule.</p>
          </div>
          <span className="dr-count">
            {filteredDeadlines.length} {filteredDeadlines.length === 1 ? "deadline" : "deadlines"}
          </span>
        </div>

        <div className="dr-toolbar">
          <div className="dr-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search deadlines or subjects..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="dr-filters">
            {["All", "Pending", "Completed", "Overdue"].map((option) => (
              <button
                key={option}
                className={`dr-filter ${filter === option ? "active" : ""}`}
                onClick={() => setFilter(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {isLoading || subjectsLoading ? (
          <div className="dr-empty">
            <div className="dr-empty-icon">◷</div>
            <h3>Loading deadlines...</h3>
            <p>Your academic schedule is being prepared.</p>
          </div>
        ) : filteredDeadlines.length === 0 ? (
          <div className="dr-empty">
            <div className="dr-empty-icon">◷</div>
            <h3>
              {deadlines.length === 0
                ? "Your deadline schedule is empty"
                : "No deadlines found"}
            </h3>
            <p>
              {deadlines.length === 0
                ? "Add your first academic deadline to stay organized."
                : "Try another filter or search for a different deadline."}
            </p>

            {deadlines.length === 0 && (
              <button className="dr-primary-btn" onClick={openModal}>
                + Add Your First Deadline
              </button>
            )}
          </div>
        ) : (
          <div className="dr-grid">
            {filteredDeadlines.map((item) => {
              const overdue = isOverdue(item);

              return (
                <article className="dr-card" key={item._id}>
                  <div className="dr-card-top">
                    <div className="dr-card-symbol">◷</div>
                    <span className={`dr-status ${
                      item.status === "Completed"
                        ? "dr-completed"
                        : overdue
                          ? "dr-overdue"
                          : "dr-pending"
                    }`}>
                      {item.status === "Completed"
                        ? "Completed"
                        : overdue
                          ? "Overdue"
                          : "Pending"}
                    </span>
                  </div>

                  <h3>{item.title}</h3>
                  <p className="dr-subject">
                    <span>SUBJECT</span>
                    {subjectName(item.subject)}
                  </p>

                  <div className="dr-date-row">
                    <span>Due date</span>
                    <strong>{formatDate(item.dueDate)}</strong>
                  </div>

                  <div className="dr-card-actions">
                    <button
                      className="dr-secondary-btn"
                      onClick={() => handleToggleStatus(item)}
                    >
                      {item.status === "Pending"
                        ? "✓ Mark Completed"
                        : "↺ Reopen"}
                    </button>

                    <button
                      className="dr-delete-btn"
                      onClick={() => handleDeleteDeadline(item._id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {isModalOpen && (
        <div
          className="dr-modal-overlay"
          onClick={() => !isSaving && setIsModalOpen(false)}
        >
          <div className="dr-modal" onClick={(event) => event.stopPropagation()}>
            <div className="dr-modal-header">
              <div>
                <span className="dr-eyebrow">NEW TASK</span>
                <h2>Add Deadline</h2>
              </div>

              <button
                className="dr-close-btn"
                onClick={() => setIsModalOpen(false)}
                disabled={isSaving}
              >
                ×
              </button>
            </div>

            {requestError && (
              <div className="dr-error">{requestError}</div>
            )}

            <div className="dr-field">
              <label>Deadline Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(event) =>
                  handleFormChange("title", event.target.value)
                }
                placeholder="e.g. DBMS Assignment"
              />
            </div>

            <div className="dr-field">
              <label>Subject *</label>
              <select
                value={form.subject || subjects[0]?._id || ""}
                onChange={(event) =>
                  handleFormChange("subject", event.target.value)
                }
              >
                <option value="">Select a subject</option>
                {subjects.map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.name}
                  </option>
                ))}
              </select>
              {subjects.length === 0 && (
                <small>Add a subject first before creating a deadline.</small>
              )}
            </div>

            <div className="dr-field">
              <label>Due Date *</label>
              <input
                type="date"
                min={getTodayDate()}
                value={form.dueDate}
                onChange={(event) =>
                  handleFormChange("dueDate", event.target.value)
                }
              />
            </div>

            <div className="dr-field">
              <label>Status</label>
              <select
                value={form.status}
                onChange={(event) =>
                  handleFormChange("status", event.target.value)
                }
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="dr-modal-footer">
              <button
                className="dr-cancel-btn"
                onClick={() => setIsModalOpen(false)}
                disabled={isSaving}
              >
                Cancel
              </button>

              <button
                className="dr-primary-btn"
                onClick={handleAddDeadline}
                disabled={isSaving || subjects.length === 0}
              >
                {isSaving ? "Saving..." : "Add Deadline"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeadlineRadar;
