
import { useEffect, useMemo, useState } from "react";
import { revisionsApi } from "../services/api";

function RevisionRadar({ subjects = [], subjectsLoading = false }) {
  const [revisions, setRevisions] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    subject: "",
    topic: "",
    date: "Today",
    priority: "Low",
    status: "Pending",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [requestError, setRequestError] = useState("");

  useEffect(() => {
    let active = true;

    revisionsApi.list()
      .then((items) => {
        if (active) setRevisions(items);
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

  const subjectName = (subjectValue) => {
    const subjectId =
      typeof subjectValue === "object" ? subjectValue?._id : subjectValue;

    return (
      subjects.find((subject) => subject._id === subjectId)?.name ||
      (typeof subjectValue === "object" ? subjectValue?.name : null) ||
      "Unknown subject"
    );
  };

  const stats = useMemo(() => ({
    total: revisions.length,
    pending: revisions.filter((item) => item.status === "Pending").length,
    revised: revisions.filter((item) => item.status === "Revised").length,
    high: revisions.filter(
      (item) => item.priority === "High" && item.status === "Pending"
    ).length,
  }), [revisions]);

  const filteredRevisions = useMemo(() => {
    return revisions.filter((item) => {
      const matchesFilter =
        filter === "All" ||
        item.status === filter ||
        item.priority === filter.replace(" Priority", "");

      const searchText = search.toLowerCase();

      const matchesSearch =
        (item.topic || "").toLowerCase().includes(searchText) ||
        subjectName(item.subject).toLowerCase().includes(searchText) ||
        (item.date || "").toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [revisions, filter, search, subjects]);

  function handleFormChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function openModal() {
    setRequestError("");
    setForm({
      subject: subjects[0]?._id || "",
      topic: "",
      date: "Today",
      priority: "Low",
      status: "Pending",
    });
    setIsModalOpen(true);
  }

  async function handleAddRevision() {
    const subjectId = form.subject || subjects[0]?._id;

    if (!subjectId || !form.topic.trim()) {
      setRequestError("Please select a subject and enter a topic.");
      return;
    }

    try {
      setIsSaving(true);
      setRequestError("");

      const revision = await revisionsApi.create({
        ...form,
        subject: subjectId,
        topic: form.topic.trim(),
      });

      setRevisions((prev) => [revision, ...prev]);
      setIsModalOpen(false);
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteRevision(id) {
    if (!window.confirm("Are you sure you want to delete this revision?")) {
      return;
    }

    try {
      setRequestError("");
      await revisionsApi.remove(id);
      setRevisions((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      setRequestError(error.message);
    }
  }

  async function handleToggleStatus(item) {
    try {
      setRequestError("");

      const updated = await revisionsApi.update(item._id, {
        status: item.status === "Pending" ? "Revised" : "Pending",
      });

      setRevisions((prev) =>
        prev.map((revision) =>
          revision._id === updated._id ? updated : revision
        )
      );
    } catch (error) {
      setRequestError(error.message);
    }
  }

  const filters = [
    "All",
    "Pending",
    "Revised",
    "High Priority",
    "Medium Priority",
    "Low Priority",
  ];

  return (
    <div className="rr-page">
      <section className="rr-hero">
        <div>
          <span className="rr-eyebrow">YOUR REVISION WORKSPACE</span>
          <h1>RevisionRadar</h1>
          <p>
            Organize your revision schedule, track progress and stay prepared
            for your exams.
          </p>
        </div>

        <button className="rr-add-btn" onClick={openModal}>
          <span>＋</span> Add Revision
        </button>
      </section>

      <section className="rr-stats">
        <div className="rr-stat-card">
          <div className="rr-stat-icon rr-purple">🔄</div>
          <div>
            <span>Total Revisions</span>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="rr-stat-card">
          <div className="rr-stat-icon rr-orange">◷</div>
          <div>
            <span>Pending</span>
            <h2>{stats.pending}</h2>
          </div>
        </div>

        <div className="rr-stat-card">
          <div className="rr-stat-icon rr-green">✓</div>
          <div>
            <span>Revised</span>
            <h2>{stats.revised}</h2>
          </div>
        </div>

        <div className="rr-stat-card">
          <div className="rr-stat-icon rr-red">!</div>
          <div>
            <span>High Priority</span>
            <h2>{stats.high}</h2>
          </div>
        </div>
      </section>

      <section className="rr-workspace">
        <div className="rr-section-heading">
          <div>
            <span className="rr-section-label">REVISION MANAGEMENT</span>
            <h2>Your Revision Schedule</h2>
            <p>Keep your important topics organized and up to date.</p>
          </div>

          <span className="rr-count">
            {filteredRevisions.length} revisions
          </span>
        </div>

        <div className="rr-toolbar">
          <div className="rr-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search topics, subjects or dates..."
            />
          </div>

          <div className="rr-filters">
            {filters.map((option) => (
              <button
                key={option}
                className={`rr-filter-btn ${
                  filter === option ? "active" : ""
                }`}
                onClick={() => setFilter(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {requestError && !isModalOpen && (
          <div className="rr-error">{requestError}</div>
        )}

        {isLoading || subjectsLoading ? (
          <div className="rr-empty">
            <div className="rr-empty-icon">⏳</div>
            <h3>Loading revisions...</h3>
            <p>Please wait a moment.</p>
          </div>
        ) : filteredRevisions.length === 0 ? (
          <div className="rr-empty">
            <div className="rr-empty-icon">🔄</div>
            <h3>
              {search || filter !== "All"
                ? "No matching revisions found"
                : "Your revision schedule is empty"}
            </h3>
            <p>
              {search || filter !== "All"
                ? "Try another search or change the selected filter."
                : "Add your first revision topic to start preparing."}
            </p>

            {!search && filter === "All" && (
              <button
                className="rr-add-btn rr-empty-btn"
                onClick={openModal}
              >
                ＋ Add Your First Revision
              </button>
            )}
          </div>
        ) : (
          <div className="rr-grid">
            {filteredRevisions.map((item) => (
              <article className="rr-card" key={item._id}>
                <div className="rr-card-top">
                  <div className="rr-card-icon">🔄</div>

                  <span
                    className={`rr-status ${
                      item.status === "Revised" ? "revised" : "pending"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <h3>{item.topic}</h3>

                <div className="rr-card-details">
                  <div>
                    <span className="rr-detail-label">SUBJECT</span>
                    <strong>{subjectName(item.subject)}</strong>
                  </div>

                  <div>
                    <span className="rr-detail-label">REVISION DATE</span>
                    <strong>{item.date}</strong>
                  </div>
                </div>

                <div className="rr-card-bottom">
                  <span
                    className={`rr-priority ${item.priority?.toLowerCase()}`}
                  >
                    <span className="rr-priority-dot"></span>
                    {item.priority} Priority
                  </span>

                  <div className="rr-actions">
                    <button
                      className="rr-revise-btn"
                      onClick={() => handleToggleStatus(item)}
                    >
                      {item.status === "Pending"
                        ? "✓ Mark Revised"
                        : "↺ Reopen"}
                    </button>

                    <button
                      className="rr-delete-btn"
                      onClick={() => handleDeleteRevision(item._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {isModalOpen && (
        <div
          className="rr-modal-overlay"
          onClick={() => !isSaving && setIsModalOpen(false)}
        >
          <div
            className="rr-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="rr-modal-header">
              <div>
                <span className="rr-section-label">
                  REVISION MANAGEMENT
                </span>
                <h2>Add New Revision</h2>
                <p>Choose a subject and add a topic to your schedule.</p>
              </div>

              <button
                className="rr-close-btn"
                onClick={() => setIsModalOpen(false)}
                disabled={isSaving}
              >
                ✕
              </button>
            </div>

            {requestError && (
              <div className="rr-error">{requestError}</div>
            )}

            <div className="rr-form-grid">
              <div className="rr-field rr-full">
                <label>Subject *</label>
                <select
                  value={form.subject || subjects[0]?._id || ""}
                  onChange={(event) =>
                    handleFormChange("subject", event.target.value)
                  }
                  disabled={subjects.length === 0}
                >
                  <option value="">Select a subject</option>
                  {subjects.map((subject) => (
                    <option key={subject._id} value={subject._id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rr-field rr-full">
                <label>Topic *</label>
                <input
                  value={form.topic}
                  onChange={(event) =>
                    handleFormChange("topic", event.target.value)
                  }
                  placeholder="e.g. Normalization"
                />
              </div>

              <div className="rr-field">
                <label>Revision Date</label>
                <select
                  value={form.date}
                  onChange={(event) =>
                    handleFormChange("date", event.target.value)
                  }
                >
                  <option>Today</option>
                  <option>Tomorrow</option>
                  <option>Upcoming</option>
                  <option>Overdue</option>
                </select>
              </div>

              <div className="rr-field">
                <label>Priority</label>
                <select
                  value={form.priority}
                  onChange={(event) =>
                    handleFormChange("priority", event.target.value)
                  }
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>

              <div className="rr-field rr-full">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(event) =>
                    handleFormChange("status", event.target.value)
                  }
                >
                  <option>Pending</option>
                  <option>Revised</option>
                </select>
              </div>
            </div>

            <div className="rr-modal-footer">
              <button
                className="rr-cancel-btn"
                onClick={() => setIsModalOpen(false)}
                disabled={isSaving}
              >
                Cancel
              </button>

              <button
                className="rr-add-btn"
                onClick={handleAddRevision}
                disabled={isSaving || subjects.length === 0}
              >
                {isSaving ? "Saving..." : "Save Revision"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RevisionRadar;
