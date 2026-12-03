
import { useEffect, useMemo, useState } from "react";
import { vivaApi } from "../services/api";

function VivaVault({ subjects = [], subjectsLoading = false }) {
  const [questions, setQuestions] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    question: "",
    subject: "",
    answer: "",
    difficulty: "Easy",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let active = true;

    vivaApi.list()
      .then((items) => {
        if (active) setQuestions(items);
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

  const practicedCount = questions.filter((q) => q.practiced).length;
  const pendingCount = questions.length - practicedCount;
  const easyCount = questions.filter((q) => q.difficulty === "Easy").length;

  const subjectName = (subjectId) => {
    const id = typeof subjectId === "object" ? subjectId?._id : subjectId;
    return subjects.find((subject) => subject._id === id)?.name || "Unknown subject";
  };

  const filteredQuestions = useMemo(() => {
    return questions.filter((item) => {
      const matchesFilter =
        filter === "All" ||
        (filter === "Practiced" && item.practiced) ||
        (filter === "Not Practiced" && !item.practiced) ||
        item.difficulty === filter;

      const matchesSearch =
        item.question.toLowerCase().includes(search.toLowerCase()) ||
        item.answer.toLowerCase().includes(search.toLowerCase()) ||
        subjectName(item.subject).toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [filter, questions, search, subjects]);

  function handleFormChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFormError("");
  }

  function openModal() {
    setForm({
      question: "",
      subject: subjects[0]?._id || "",
      answer: "",
      difficulty: "Easy",
    });
    setFormError("");
    setRequestError("");
    setIsModalOpen(true);
  }

  async function handleAddQuestion(event) {
    event.preventDefault();

    const subjectId = form.subject || subjects[0]?._id;

    if (!form.question.trim() || !form.answer.trim() || !subjectId) {
      setFormError("Please fill all fields and select a subject.");
      return;
    }

    try {
      setIsSaving(true);
      setFormError("");
      setRequestError("");

      const question = await vivaApi.create({
        question: form.question.trim(),
        subject: subjectId,
        answer: form.answer.trim(),
        difficulty: form.difficulty,
      });

      setQuestions((prev) => [question, ...prev]);
      setIsModalOpen(false);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteQuestion(id) {
    if (!window.confirm("Are you sure you want to delete this question?")) {
      return;
    }

    try {
      setRequestError("");
      await vivaApi.remove(id);
      setQuestions((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      setRequestError(error.message);
    }
  }

  async function handleTogglePracticed(item) {
    try {
      setRequestError("");

      const updated = await vivaApi.update(item._id, {
        practiced: !item.practiced,
      });

      setQuestions((prev) =>
        prev.map((question) =>
          question._id === updated._id ? updated : question
        )
      );
    } catch (error) {
      setRequestError(error.message);
    }
  }

  return (
    <div className="vv-page">
      <div className="vv-hero">
        <div>
          <span className="vv-eyebrow">YOUR EXAM PREPARATION SPACE</span>
          <h1>VivaVault <span>✦</span></h1>
          <p>Build confidence, practice questions and get ready for your viva.</p>
        </div>

        <button className="vv-add-btn" onClick={openModal}>
          <span>＋</span> Add Question
        </button>
      </div>

      <div className="vv-stats">
        <div className="vv-stat-card vv-stat-purple">
          <div className="vv-stat-icon">❓</div>
          <div>
            <span>Total Questions</span>
            <h2>{questions.length}</h2>
          </div>
        </div>

        <div className="vv-stat-card vv-stat-green">
          <div className="vv-stat-icon">✓</div>
          <div>
            <span>Practiced</span>
            <h2>{practicedCount}</h2>
          </div>
        </div>

        <div className="vv-stat-card vv-stat-orange">
          <div className="vv-stat-icon">◷</div>
          <div>
            <span>Pending Practice</span>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="vv-stat-card vv-stat-blue">
          <div className="vv-stat-icon">⚡</div>
          <div>
            <span>Easy Questions</span>
            <h2>{easyCount}</h2>
          </div>
        </div>
      </div>

      <div className="vv-library">
        <div className="vv-library-heading">
          <div>
            <h2>Question Library</h2>
            <p>Manage and revise your viva questions.</p>
          </div>
          <span className="vv-count">{filteredQuestions.length} Questions</span>
        </div>

        <div className="vv-toolbar">
          <div className="vv-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions, answers or subjects..."
            />
          </div>

          <div className="vv-filters">
            {["All", "Easy", "Medium", "Hard", "Practiced", "Not Practiced"].map(
              (option) => (
                <button
                  key={option}
                  className={`vv-filter ${filter === option ? "active" : ""}`}
                  onClick={() => setFilter(option)}
                >
                  {option}
                </button>
              )
            )}
          </div>
        </div>

        {requestError && (
          <div className="vv-error">{requestError}</div>
        )}

        {isLoading || subjectsLoading ? (
          <div className="vv-empty">
            <div className="vv-empty-icon">⌛</div>
            <h3>Loading your questions...</h3>
            <p>Please wait a moment.</p>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="vv-empty">
            <div className="vv-empty-icon">📚</div>
            <h3>No questions found</h3>
            <p>
              {search || filter !== "All"
                ? "Try another search or filter."
                : "Start preparing by adding your first viva question."}
            </p>
            {questions.length === 0 && (
              <button className="vv-add-btn" onClick={openModal}>
                ＋ Add First Question
              </button>
            )}
          </div>
        ) : (
          <div className="vv-question-grid">
            {filteredQuestions.map((item) => (
              <article className="vv-question-card" key={item._id}>
                <div className="vv-card-top">
                  <span className="vv-question-symbol">Q.</span>
                  <span className={`vv-difficulty ${item.difficulty.toLowerCase()}`}>
                    {item.difficulty}
                  </span>
                </div>

                <h3>{item.question}</h3>

                <div className="vv-subject">
                  <span>📘</span> {subjectName(item.subject)}
                </div>

                <div className="vv-answer">
                  <span>ANSWER</span>
                  <p>{item.answer}</p>
                </div>

                <div className="vv-card-bottom">
                  <span className={item.practiced ? "vv-practiced" : "vv-pending"}>
                    {item.practiced ? "✓ Practiced" : "◷ Not Practiced"}
                  </span>

                  <div className="vv-card-actions">
                    <button
                      className="vv-practice-btn"
                      onClick={() => handleTogglePracticed(item)}
                    >
                      {item.practiced ? "Undo" : "Practice"}
                    </button>
                    <button
                      className="vv-delete-btn"
                      onClick={() => handleDeleteQuestion(item._id)}
                      title="Delete question"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div
          className="vv-modal-overlay"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="vv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="vv-modal-header">
              <div>
                <span className="vv-eyebrow">BUILD YOUR QUESTION BANK</span>
                <h2>Add Viva Question</h2>
                <p>Add a question with its answer and difficulty.</p>
              </div>
              <button
                className="vv-close"
                onClick={() => setIsModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddQuestion}>
              <div className="vv-field">
                <label>Question</label>
                <input
                  value={form.question}
                  onChange={(e) => handleFormChange("question", e.target.value)}
                  placeholder="e.g. What is MongoDB?"
                  required
                />
              </div>

              <div className="vv-field">
                <label>Subject</label>
                <select
                  value={form.subject || subjects[0]?._id || ""}
                  onChange={(e) => handleFormChange("subject", e.target.value)}
                  required
                  disabled={subjects.length === 0}
                >
                  <option value="">Select a subject</option>
                  {subjects.map((subject) => (
                    <option key={subject._id} value={subject._id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
                {subjects.length === 0 && (
                  <small>Please add a subject before creating a question.</small>
                )}
              </div>

              <div className="vv-field">
                <label>Answer</label>
                <textarea
                  value={form.answer}
                  onChange={(e) => handleFormChange("answer", e.target.value)}
                  placeholder="Write a short and clear answer..."
                  rows={4}
                  required
                />
              </div>

              <div className="vv-field">
                <label>Difficulty</label>
                <select
                  value={form.difficulty}
                  onChange={(e) => handleFormChange("difficulty", e.target.value)}
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>

              {formError && <div className="vv-error">{formError}</div>}

              <div className="vv-modal-footer">
                <button
                  type="button"
                  className="vv-cancel-btn"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="vv-add-btn"
                  disabled={isSaving || subjects.length === 0}
                >
                  {isSaving ? "Adding..." : "Add Question"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default VivaVault;
