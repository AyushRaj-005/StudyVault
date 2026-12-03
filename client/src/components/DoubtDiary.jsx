
import { useEffect, useMemo, useState } from "react";
import { doubtsApi } from "../services/api";

function DoubtDiary({ subjects = [], subjectsLoading = false }) {
  const [doubts, setDoubts] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    doubt: "",
    subject: "",
    topic: "",
    description: "",
    priority: "Low",
    status: "Pending",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [requestError, setRequestError] = useState("");

  useEffect(() => {
    let active = true;

    doubtsApi.list()
      .then((items) => {
        if (active) setDoubts(items);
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
    total: doubts.length,
    pending: doubts.filter((item) => item.status === "Pending").length,
    resolved: doubts.filter((item) => item.status === "Resolved").length,
    high: doubts.filter(
      (item) => item.priority === "High" && item.status === "Pending"
    ).length,
  }), [doubts]);

  const filteredDoubts = useMemo(() => {
    return doubts.filter((item) => {
      const matchesFilter =
        filter === "All" ||
        item.status === filter ||
        item.priority === filter.replace(" Priority", "");

      const searchText = search.toLowerCase();
      const matchesSearch =
        (item.doubt || "").toLowerCase().includes(searchText) ||
        (item.topic || "").toLowerCase().includes(searchText) ||
        subjectName(item.subject).toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [doubts, filter, search, subjects]);

  function handleFormChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function openModal() {
    setRequestError("");
    setForm({
      doubt: "",
      subject: subjects[0]?._id || "",
      topic: "",
      description: "",
      priority: "Low",
      status: "Pending",
    });
    setIsModalOpen(true);
  }

  async function handleAddDoubt() {
    const subjectId = form.subject || subjects[0]?._id;

    if (!form.doubt.trim() || !subjectId || !form.topic.trim()) {
      setRequestError("Please fill in the doubt, subject and topic.");
      return;
    }

    try {
      setIsSaving(true);
      setRequestError("");

      const doubt = await doubtsApi.create({
        ...form,
        subject: subjectId,
        doubt: form.doubt.trim(),
        topic: form.topic.trim(),
        description: form.description.trim(),
      });

      setDoubts((prev) => [doubt, ...prev]);
      setIsModalOpen(false);
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteDoubt(id) {
    if (!window.confirm("Are you sure you want to delete this doubt?")) return;

    try {
      setRequestError("");
      await doubtsApi.remove(id);
      setDoubts((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      setRequestError(error.message);
    }
  }

  async function handleToggleStatus(item) {
    try {
      setRequestError("");

      const updated = await doubtsApi.update(item._id, {
        status: item.status === "Pending" ? "Resolved" : "Pending",
      });

      setDoubts((prev) =>
        prev.map((doubt) =>
          doubt._id === updated._id ? updated : doubt
        )
      );
    } catch (error) {
      setRequestError(error.message);
    }
  }

  const filters = [
    "All",
    "Pending",
    "Resolved",
    "High Priority",
    "Medium Priority",
    "Low Priority",
  ];

  return (
    <div className="dd-page">
      <section className="dd-hero">
        <div className="dd-hero-content">
          <span className="dd-eyebrow">YOUR LEARNING WORKSPACE</span>
          <h1>DoubtDiary</h1>
          <p>
            Keep track of your questions, manage priorities and clear your
            doubts one step at a time.
          </p>
        </div>

        <button className="dd-add-btn" onClick={openModal}>
          <span>＋</span> Add New Doubt
        </button>
      </section>

      <section className="dd-stats">
        <div className="dd-stat-card">
          <div className="dd-stat-icon dd-purple">💭</div>
          <div>
            <span>Total Doubts</span>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="dd-stat-card">
          <div className="dd-stat-icon dd-orange">◷</div>
          <div>
            <span>Pending</span>
            <h2>{stats.pending}</h2>
          </div>
        </div>

        <div className="dd-stat-card">
          <div className="dd-stat-icon dd-green">✓</div>
          <div>
            <span>Resolved</span>
            <h2>{stats.resolved}</h2>
          </div>
        </div>

        <div className="dd-stat-card">
          <div className="dd-stat-icon dd-red">!</div>
          <div>
            <span>High Priority</span>
            <h2>{stats.high}</h2>
          </div>
        </div>
      </section>

      <section className="dd-workspace">
        <div className="dd-section-heading">
          <div>
            <span className="dd-section-label">DOUBT MANAGEMENT</span>
            <h2>Your Doubt Collection</h2>
            <p>Review and manage all your academic doubts.</p>
          </div>
          <span className="dd-count">{filteredDoubts.length} doubts</span>
        </div>

        <div className="dd-toolbar">
          <div className="dd-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search doubts, topics or subjects..."
            />
          </div>

          <div className="dd-filters">
            {filters.map((option) => (
              <button
                key={option}
                className={`dd-filter-btn ${filter === option ? "active" : ""}`}
                onClick={() => setFilter(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {requestError && !isModalOpen && (
          <div className="dd-error">{requestError}</div>
        )}

        {isLoading || subjectsLoading ? (
          <div className="dd-empty">
            <div className="dd-empty-icon">⏳</div>
            <h3>Loading your doubts...</h3>
            <p>Please wait a moment.</p>
          </div>
        ) : filteredDoubts.length === 0 ? (
          <div className="dd-empty">
            <div className="dd-empty-icon">💭</div>
            <h3>
              {search || filter !== "All"
                ? "No matching doubts found"
                : "Your doubt diary is empty"}
            </h3>
            <p>
              {search || filter !== "All"
                ? "Try another search or change the selected filter."
                : "Add your first doubt and keep your learning on track."}
            </p>
            {!search && filter === "All" && (
              <button className="dd-add-btn dd-empty-btn" onClick={openModal}>
                ＋ Add Your First Doubt
              </button>
            )}
          </div>
        ) : (
          <div className="dd-grid">
            {filteredDoubts.map((item) => (
              <article className="dd-card" key={item._id}>
                <div className="dd-card-top">
                  <div className="dd-card-icon">💭</div>

                  <span
                    className={`dd-status ${
                      item.status === "Resolved" ? "resolved" : "pending"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <h3>{item.doubt}</h3>

                <div className="dd-card-details">
                  <div>
                    <span className="dd-detail-label">SUBJECT</span>
                    <strong>{subjectName(item.subject)}</strong>
                  </div>
                  <div>
                    <span className="dd-detail-label">TOPIC</span>
                    <strong>{item.topic || "Not specified"}</strong>
                  </div>
                </div>

                {item.description && (
                  <p className="dd-description">{item.description}</p>
                )}

                <div className="dd-card-bottom">
                  <span
                    className={`dd-priority ${item.priority?.toLowerCase()}`}
                  >
                    <span className="dd-priority-dot"></span>
                    {item.priority} Priority
                  </span>

                  <div className="dd-actions">
                    <button
                      className="dd-resolve-btn"
                      onClick={() => handleToggleStatus(item)}
                    >
                      {item.status === "Pending"
                        ? "✓ Resolve"
                        : "↺ Reopen"}
                    </button>
                    <button
                      className="dd-delete-btn"
                      onClick={() => handleDeleteDoubt(item._id)}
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
          className="dd-modal-overlay"
          onClick={() => !isSaving && setIsModalOpen(false)}
        >
          <div className="dd-modal" onClick={(event) => event.stopPropagation()}>
            <div className="dd-modal-header">
              <div>
                <span className="dd-section-label">DOUBT MANAGEMENT</span>
                <h2>Add New Doubt</h2>
                <p>Save a question you want to understand better.</p>
              </div>
              <button
                className="dd-close-btn"
                onClick={() => setIsModalOpen(false)}
                disabled={isSaving}
              >
                ✕
              </button>
            </div>

            {requestError && <div className="dd-error">{requestError}</div>}

            <div className="dd-form-grid">
              <div className="dd-field dd-full">
                <label>Doubt / Question *</label>
                <input
                  value={form.doubt}
                  onChange={(event) =>
                    handleFormChange("doubt", event.target.value)
                  }
                  placeholder="What do you want to understand?"
                />
              </div>

              <div className="dd-field">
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

              <div className="dd-field">
                <label>Topic *</label>
                <input
                  value={form.topic}
                  onChange={(event) =>
                    handleFormChange("topic", event.target.value)
                  }
                  placeholder="e.g. Normalization"
                />
              </div>

              <div className="dd-field dd-full">
                <label>Description</label>
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    handleFormChange("description", event.target.value)
                  }
                  rows={3}
                  placeholder="Add more details about your doubt..."
                />
              </div>

              <div className="dd-field">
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

              <div className="dd-field">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(event) =>
                    handleFormChange("status", event.target.value)
                  }
                >
                  <option>Pending</option>
                  <option>Resolved</option>
                </select>
              </div>
            </div>

            <div className="dd-modal-footer">
              <button
                className="dd-cancel-btn"
                onClick={() => setIsModalOpen(false)}
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                className="dd-add-btn"
                onClick={handleAddDoubt}
                disabled={isSaving || subjects.length === 0}
              >
                {isSaving ? "Saving..." : "Save Doubt"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoubtDiary;
