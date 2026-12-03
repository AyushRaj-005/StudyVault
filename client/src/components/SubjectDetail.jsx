
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { subjectsApi } from "../services/api";

function SubjectDetail({ setSubjects, subjectsLoading }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [subject, setSubject] = useState(null);
  const [newTopic, setNewTopic] = useState("");
  const [topicError, setTopicError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    let active = true;

    async function fetchSubject() {
      try {
        const loadedSubject = await subjectsApi.get(id);

        if (active) {
          setSubject(loadedSubject);
          setRequestError("");
        }
      } catch (error) {
        if (active) {
          setRequestError(error.message);
          setSubject(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    fetchSubject();

    return () => {
      active = false;
    };
  }, [id]);

  function updateSubjectInParent(updatedSubject) {
    setSubject(updatedSubject);

    setSubjects((prev) =>
      prev.map((item) =>
        item._id === updatedSubject._id ? updatedSubject : item
      )
    );
  }

  async function handleAddTopic(event) {
    event.preventDefault();

    if (!newTopic.trim()) {
      setTopicError("Please enter a topic name.");
      return;
    }

    try {
      setRequestError("");

      const topic = await subjectsApi.addTopic(id, {
        name: newTopic.trim(),
        completed: false,
      });

      updateSubjectInParent({
        ...subject,
        topics: [...(subject.topics || []), topic],
      });

      setNewTopic("");
      setTopicError("");
    } catch (error) {
      setRequestError(error.message);
    }
  }

  async function toggleTopicCompletion(topic) {
    try {
      setRequestError("");

      const updatedTopic = await subjectsApi.updateTopic(id, topic._id, {
        completed: !topic.completed,
      });

      updateSubjectInParent({
        ...subject,
        topics: subject.topics.map((item) =>
          item._id === updatedTopic._id ? updatedTopic : item
        ),
      });
    } catch (error) {
      setRequestError(error.message);
    }
  }

  async function deleteTopic(topicId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this topic?"
    );

    if (!confirmed) return;

    try {
      setRequestError("");

      await subjectsApi.removeTopic(id, topicId);

      updateSubjectInParent({
        ...subject,
        topics: subject.topics.filter((topic) => topic._id !== topicId),
      });
    } catch (error) {
      setRequestError(error.message);
    }
  }

  const topics = useMemo(
    () => subject?.topics || [],
    [subject]
  );

  const topicCount = topics.length;
  const completedCount = topics.filter((topic) => topic.completed).length;
  const pendingCount = topicCount - completedCount;

  const progress = topicCount
    ? Math.round((completedCount / topicCount) * 100)
    : 0;

  const filteredTopics = useMemo(() => {
    return topics.filter((topic) => {
      const matchesSearch = topic.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "completed" && topic.completed) ||
        (filter === "pending" && !topic.completed);

      return matchesSearch && matchesFilter;
    });
  }, [topics, search, filter]);

  if (isLoading || subjectsLoading) {
    return (
      <div className="content">
        <div className="sd-loading">Loading your subject...</div>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="content">
        <div className="sd-not-found">
          <div className="sd-not-found-icon">📚</div>
          <h2>Subject not found</h2>
          <p>
            {requestError ||
              "Please select a subject from your Subjects page."}
          </p>
          <button
            className="sd-primary-btn"
            onClick={() => navigate("/subjects")}
          >
            Back to Subjects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="content sd-page">
      <div className="sd-topbar">
        <button className="sd-back-btn" onClick={() => navigate(-1)}>
          ← Back to Subjects
        </button>
        <span className="sd-breadcrumb">
          Workspace / Subjects / Overview
        </span>
      </div>

      <section className="sd-hero">
        <div className="sd-hero-content">
          <span className="sd-eyebrow">✦ YOUR LEARNING SPACE</span>
          <h1>{subject.name}</h1>
          <p>
            {subject.description ||
              "Organize your topics and track your learning progress."}
          </p>

          <div className="sd-code">
            <span>SUBJECT CODE</span>
            <strong>{subject.code || "GENERAL"}</strong>
          </div>
        </div>

        <div className="sd-hero-art">
          <div className="sd-art-circle">📚</div>
          <span className="sd-art-star star-one">✦</span>
          <span className="sd-art-star star-two">✧</span>
          <span className="sd-art-label">Keep Learning!</span>
        </div>
      </section>

      {requestError && (
        <div className="sd-error">⚠ {requestError}</div>
      )}

      <section className="sd-stats-grid">
        <div className="sd-stat-card">
          <div className="sd-stat-icon purple">📖</div>
          <div>
            <span>Total Topics</span>
            <strong>{topicCount}</strong>
          </div>
        </div>

        <div className="sd-stat-card">
          <div className="sd-stat-icon green">✓</div>
          <div>
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </div>

        <div className="sd-stat-card">
          <div className="sd-stat-icon orange">◷</div>
          <div>
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>
        </div>

        <div className="sd-stat-card sd-progress-card">
          <div className="sd-progress-heading">
            <span>Overall Progress</span>
            <strong>{progress}%</strong>
          </div>

          <div className="sd-progress-track">
            <div
              className="sd-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <small>
            {completedCount} of {topicCount} topics completed
          </small>
        </div>
      </section>

      <section className="sd-workspace">
        <div className="sd-section-heading">
          <div>
            <span className="sd-section-eyebrow">STUDY MATERIAL</span>
            <h2>Topic Manager</h2>
            <p>Build your learning checklist and track every topic.</p>
          </div>

          <span className="sd-topic-total">{topicCount} Topics</span>
        </div>

        <form className="sd-add-form" onSubmit={handleAddTopic}>
          <div className="sd-add-icon">＋</div>

          <input
            value={newTopic}
            onChange={(event) => {
              setNewTopic(event.target.value);
              if (topicError) setTopicError("");
            }}
            placeholder="Enter a new topic name..."
            aria-label="New topic name"
          />

          <button type="submit" className="sd-primary-btn">
            + Add Topic
          </button>
        </form>

        {topicError && <p className="sd-field-error">{topicError}</p>}

        <div className="sd-topic-toolbar">
          <div className="sd-filter-tabs">
            <button
              type="button"
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
            >
              All ({topicCount})
            </button>

            <button
              type="button"
              className={filter === "pending" ? "active" : ""}
              onClick={() => setFilter("pending")}
            >
              Pending ({pendingCount})
            </button>

            <button
              type="button"
              className={filter === "completed" ? "active" : ""}
              onClick={() => setFilter("completed")}
            >
              Completed ({completedCount})
            </button>
          </div>

          <input
            className="sd-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="⌕ Search topics..."
            aria-label="Search topics"
          />
        </div>

        <div className="sd-topic-list">
          {filteredTopics.length === 0 ? (
            <div className="sd-empty">
              <div className="sd-empty-icon">
                {topicCount === 0 ? "📝" : "🔍"}
              </div>

              <h3>
                {topicCount === 0
                  ? "No topics added yet"
                  : "No matching topics"}
              </h3>

              <p>
                {topicCount === 0
                  ? "Add your first topic above and start tracking your progress."
                  : "Try another search or select a different filter."}
              </p>
            </div>
          ) : (
            filteredTopics.map((topic, index) => (
              <div
                className={`sd-topic-item ${
                  topic.completed ? "is-completed" : ""
                }`}
                key={topic._id}
              >
                <div className="sd-topic-main">
                  <span className="sd-topic-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="sd-topic-info">
                    <h3>{topic.name}</h3>

                    <span
                      className={
                        topic.completed
                          ? "sd-status-done"
                          : "sd-status-pending"
                      }
                    >
                      {topic.completed ? "✓ Completed" : "◷ Pending"}
                    </span>
                  </div>
                </div>

                <div className="sd-topic-actions">
                  <button
                    type="button"
                    className="sd-complete-btn"
                    onClick={() => toggleTopicCompletion(topic)}
                  >
                    {topic.completed ? "↶ Mark Pending" : "✓ Complete"}
                  </button>

                  <button
                    type="button"
                    className="sd-delete-btn"
                    onClick={() => deleteTopic(topic._id)}
                    aria-label={`Delete ${topic.name}`}
                    title="Delete topic"
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default SubjectDetail;
