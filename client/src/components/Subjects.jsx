
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { subjectsApi } from "../services/api";

const subjectColors = [
  "subject-purple",
  "subject-blue",
  "subject-orange",
  "subject-green",
  "subject-pink",
];

function Subjects({ subjects = [], setSubjects, subjectsLoading }) {
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    code: "",
    description: "",
  });

  const [errors, setErrors] = useState({});
  const [requestError, setRequestError] = useState("");
  const [modalError, setModalError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState("");

  const subjectCountText =
    subjects.length === 1
      ? "1 Subject"
      : `${subjects.length} Subjects`;

  const filteredSubjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return subjects;

    return subjects.filter((subject) =>
      [subject.name, subject.code, subject.description]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [subjects, search]);

  function handleFieldChange(field, value) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));

    setModalError("");
  }

  function isFormValid() {
    const validation = {};

    if (!form.name.trim()) {
      validation.name = "Subject name is required.";
    }

    if (!form.code.trim()) {
      validation.code = "Subject code is required.";
    }

    if (!form.description.trim()) {
      validation.description = "Description is required.";
    }

    setErrors(validation);

    return Object.keys(validation).length === 0;
  }

  async function handleAddSubject(event) {
    event?.preventDefault();

    if (isSaving) return;

    setModalError("");

    if (!isFormValid()) return;

    setIsSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        icon: "📘",
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
      };

      console.log("Creating subject:", payload);

      const newSubject = await subjectsApi.create(payload);

      console.log("Create subject response:", newSubject);

      if (!newSubject || !newSubject._id) {
        throw new Error(
          "Invalid server response. Please check the API response."
        );
      }

      setSubjects((prev) => [
        newSubject,
        ...prev,
      ]);

      setForm({
        name: "",
        code: "",
        description: "",
      });

      setErrors({});
      setModalError("");
      setRequestError("");
      setIsModalOpen(false);

    } catch (error) {
      console.error("CREATE SUBJECT ERROR:", error);

      setModalError(
        error.message || "Unable to create subject. Please try again."
      );

    } finally {
      setIsSaving(false);
    }
  }

  function handleOpenSubject(subject) {
    navigate(`/subjects/${subject._id}`);
  }

  async function handleDeleteSubject(subjectId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this subject? This action cannot be undone."
    );

    if (!confirmed) return;

    setRequestError("");

    try {
      await subjectsApi.remove(subjectId);

      setSubjects((prev) =>
        prev.filter((subject) => subject._id !== subjectId)
      );

    } catch (error) {
      console.error("DELETE SUBJECT ERROR:", error);

      setRequestError(
        error.message || "Unable to delete subject."
      );
    }
  }

  function handleOpenModal() {
    setModalError("");
    setRequestError("");
    setErrors({});
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    if (isSaving) return;

    setIsModalOpen(false);
    setModalError("");
    setErrors({});
  }

  return (
    <div className="subjects-page premium-subjects">

      {/* Page Heading */}
      <div className="subjects-hero">
        <div>
          <div className="subjects-eyebrow">
            <span>✦</span> YOUR LEARNING SPACE
          </div>

          <h1>My Subjects</h1>

          <p>
            Organize your academic life, explore subjects and stay
            on top of your learning journey.
          </p>

          <div className="subjects-hero-stats">
            <span className="hero-stat-icon">▤</span>
            <strong>{subjectCountText}</strong>
            <span className="hero-stat-dot">•</span>
            <span>Academic workspace</span>
          </div>
        </div>

        <div className="subjects-hero-art">
          <div className="hero-art-circle">
            <span>📚</span>
          </div>

          <div className="hero-art-star star-one">✦</div>
          <div className="hero-art-star star-two">✧</div>
        </div>
      </div>

      {/* Search and Actions */}
      <div className="subjects-toolbar">
        <div className="subjects-toolbar-title">
          <h2>All Subjects</h2>
          <span>{subjects.length}</span>
        </div>

        <div className="subjects-toolbar-actions">
          <div className="subject-search">
            <span>⌕</span>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search subjects..."
              aria-label="Search subjects"
            />
          </div>

          <button
            type="button"
            className="add-button premium-add-button"
            onClick={handleOpenModal}
          >
            <span>＋</span> Add Subject
          </button>
        </div>
      </div>

      {/* General Error */}
      {requestError && (
        <div className="form-error">
          {requestError}
        </div>
      )}

      {/* Loading */}
      {subjectsLoading ? (
        <div className="subjects-empty premium-empty">
          <div className="empty-illustration">⏳</div>
          <h3>Loading your subjects</h3>
          <p>Please wait while we fetch your academic data.</p>
        </div>

      ) : subjects.length === 0 ? (

        /* No Subjects */
        <div className="subjects-empty premium-empty">
          <div className="empty-illustration">📚</div>

          <h3>Your learning space is waiting!</h3>

          <p>
            Add your first subject and start organizing your academic journey.
          </p>

          <button
            type="button"
            className="add-button premium-add-button"
            onClick={handleOpenModal}
          >
            ＋ Add Your First Subject
          </button>
        </div>

      ) : filteredSubjects.length === 0 ? (

        /* No Search Results */
        <div className="subjects-empty premium-empty">
          <div className="empty-illustration">🔎</div>

          <h3>No matching subjects</h3>

          <p>
            Try searching with a different subject name or code.
          </p>

          <button
            type="button"
            className="secondary-button"
            onClick={() => setSearch("")}
          >
            Clear Search
          </button>
        </div>

      ) : (

        /* Subject Cards */
        <div className="subjects-grid premium-subjects-grid">
          {filteredSubjects.map((subject, index) => (
            <div
              className={`subject-card premium-subject-card ${
                subjectColors[index % subjectColors.length]
              }`}
              key={subject._id}
            >
              <div className="premium-card-top">
                <div className="subject-icon premium-subject-icon">
                  {subject.icon || "📘"}
                </div>

                <button
                  type="button"
                  className="delete-button premium-delete-button"
                  title="Delete subject"
                  aria-label={`Delete ${subject.name}`}
                  onClick={() => handleDeleteSubject(subject._id)}
                >
                  ×
                </button>
              </div>

              <div className="premium-card-content">
                <span className="subject-code">
                  {subject.code || "SUBJECT"}
                </span>

                <h2>{subject.name}</h2>

                <p className="premium-subject-description">
                  {subject.description ||
                    "Explore topics and organize your learning."}
                </p>
              </div>

              <div className="premium-card-footer">
                <div className="topic-count">
                  <span>▤</span>
                  {subject.topics?.length || 0} Topics
                </div>

                <button
                  type="button"
                  className="open-button premium-open-button"
                  onClick={() => handleOpenSubject(subject)}
                >
                  Explore <span>→</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Subject Modal */}
      {isModalOpen && (
        <div
          className="modal-overlay premium-modal-overlay"
          onClick={handleCloseModal}
        >
          <div
            className="modal-card premium-subject-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="modal-header premium-modal-header">
              <div>
                <div className="modal-heading-icon">📚</div>

                <h3>Add New Subject</h3>

                <p>
                  Fill in the details to create your subject.
                </p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={handleCloseModal}
                disabled={isSaving}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Creation Error - Inside Modal */}
            {modalError && (
              <div className="form-error sd-create-error">
                <strong>Subject creation failed</strong>
                <p>{modalError}</p>
              </div>
            )}

            <form onSubmit={handleAddSubject}>

              <div className="modal-field">
                <label htmlFor="subject-name">
                  Subject Name
                </label>

                <input
                  id="subject-name"
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    handleFieldChange("name", event.target.value)
                  }
                  className={errors.name ? "input-error" : ""}
                  placeholder="e.g. Database Management System"
                  disabled={isSaving}
                />

                {errors.name && (
                  <span className="field-error">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="modal-field">
                <label htmlFor="subject-code">
                  Subject Code
                </label>

                <input
                  id="subject-code"
                  type="text"
                  value={form.code}
                  onChange={(event) =>
                    handleFieldChange("code", event.target.value)
                  }
                  className={errors.code ? "input-error" : ""}
                  placeholder="e.g. MCA101"
                  disabled={isSaving}
                />

                {errors.code && (
                  <span className="field-error">
                    {errors.code}
                  </span>
                )}
              </div>

              <div className="modal-field">
                <label htmlFor="subject-description">
                  Description
                </label>

                <textarea
                  id="subject-description"
                  value={form.description}
                  onChange={(event) =>
                    handleFieldChange("description", event.target.value)
                  }
                  className={errors.description ? "input-error" : ""}
                  rows={4}
                  placeholder="Write a short summary of this subject..."
                  disabled={isSaving}
                />

                {errors.description && (
                  <span className="field-error">
                    {errors.description}
                  </span>
                )}
              </div>

              <div className="modal-footer premium-modal-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleCloseModal}
                  disabled={isSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-button premium-add-button"
                  disabled={isSaving}
                >
                  {isSaving ? "Creating..." : "＋ Create Subject"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Subjects;
