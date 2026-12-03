
import {
  useEffect,
  useState,
  useCallback,
} from "react";

import { useNavigate } from "react-router-dom";
import { apiRequest, profileApi } from "../services/api";

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const [form, setForm] = useState({
    name: "",
    course: "",
    university: "",
    skills: "",
  });

  const getUserData = (result) => {
    return (
      result?.user ||
      result?.data?.user ||
      result?.data ||
      result
    );
  };

  const updateProfileState = (user) => {
    setProfile(user);

    setForm({
      name: user.name || "",
      course: user.course || "MCA",
      university:
        user.university ||
        "Lovely Professional University",
      skills: Array.isArray(user.skills)
        ? user.skills.join(", ")
        : user.skills || "",
    });
  };

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await profileApi.get();
      const user = getUserData(result);

      if (!user || !user.email) {
        throw new Error("User profile data not found.");
      }

      updateProfileState(user);

      return user;
    } catch (err) {
      console.error("Profile loading error:", err);

      setError(err.message || "Unable to load profile.");

      if (
        err.message?.toLowerCase().includes("authentication")
      ) {
        navigate("/login", { replace: true });
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      try {
        const result = await profileApi.get();
        const user = getUserData(result);

        if (!user || !user.email) {
          throw new Error("User profile data not found.");
        }

        if (cancelled) return;

        setProfile(user);

        setForm({
          name: user.name || "",
          course: user.course || "MCA",
          university:
            user.university ||
            "Lovely Professional University",
          skills: Array.isArray(user.skills)
            ? user.skills.join(", ")
            : user.skills || "",
        });
      } catch (err) {
        if (cancelled) return;

        console.error("Profile loading error:", err);

        setError(
          err.message || "Unable to load profile."
        );

        if (
          err.message?.toLowerCase().includes("authentication")
        ) {
          navigate("/login", { replace: true });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openEdit = () => {
    setError("");
    setSuccess("");

    setForm({
      name: profile?.name || "",
      course: profile?.course || "MCA",
      university:
        profile?.university ||
        "Lovely Professional University",
      skills: Array.isArray(profile?.skills)
        ? profile.skills.join(", ")
        : profile?.skills || "",
    });

    setIsEditing(true);
  };

  const saveChanges = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updatedData = {
        name: form.name.trim(),
        course: form.course.trim(),
        university: form.university.trim(),
        skills: form.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      };

      await profileApi.update(updatedData);

      const updatedUser = await loadProfile();

      setProfile((previous) => ({
        ...previous,
        ...updatedUser,
      }));

      setIsEditing(false);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    try {
      await apiRequest("/api/auth/logout", {
        method: "POST",
      });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      sessionStorage.removeItem("isLoggedIn");
      navigate("/login", { replace: true });
    }
  };

  if (loading) {
    return (
      <div className="pr-page">
        <div className="pr-loading">
          <div className="pr-spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="pr-page">
        <div className="pr-error-card">
          <div className="pr-error-icon">!</div>

          <h2>Unable to load profile</h2>

          <p>{error || "Please try again."}</p>

          <button
            className="pr-primary-btn"
            onClick={loadProfile}
          >
            Try Again
          </button>

          <button
            className="pr-secondary-btn"
            onClick={() => navigate("/login")}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const skills = Array.isArray(profile.skills)
    ? profile.skills
    : typeof profile.skills === "string"
      ? profile.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean)
      : [];

  const initial = profile.name
    ? profile.name.charAt(0).toUpperCase()
    : "S";

  const course = profile.course || form.course || "MCA";

  const university =
    profile.university ||
    form.university ||
    "Lovely Professional University";

  return (
    <div className="pr-page">

      {/* Header */}
      <div className="pr-header">
        <div>
          <span className="pr-eyebrow">
            ACCOUNT SETTINGS
          </span>

          <h1>My Profile</h1>

          <p>
            Manage your personal information and account.
          </p>
        </div>

        <button
          type="button"
          className="pr-logout-btn"
          onClick={handleLogout}
        >
          ↪ Logout
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="pr-alert pr-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="pr-alert pr-alert-success">
          {success}
        </div>
      )}

      {/* Profile Hero */}
      <div className="pr-hero">
        <div className="pr-avatar">
          {initial}
        </div>

        <div className="pr-hero-info">
          <span className="pr-member-label">
            STUDYVAULT MEMBER
          </span>

          <h2>{profile.name || "Student"}</h2>

          <p>{profile.email}</p>

          <span className="pr-role">
            {profile.role || "Student"}
          </span>
        </div>

        <button
          type="button"
          className="pr-edit-btn"
          onClick={openEdit}
        >
          ✎ Edit Profile
        </button>
      </div>

      {/* Personal Information */}
      <div className="pr-section-heading">
        <div>
          <h2>Personal Information</h2>
          <p>Your registered account details</p>
        </div>
      </div>

      <div className="pr-info-grid">

        <div className="pr-info-card">
          <div className="pr-info-icon">👤</div>
          <div>
            <span>Full Name</span>
            <h3>{profile.name || "Not provided"}</h3>
          </div>
        </div>

        <div className="pr-info-card">
          <div className="pr-info-icon">✉</div>
          <div>
            <span>Email Address</span>
            <h3>{profile.email || "Not provided"}</h3>
          </div>
        </div>

        <div className="pr-info-card">
          <div className="pr-info-icon">🎓</div>
          <div>
            <span>Course</span>
            <h3>{course}</h3>
          </div>
        </div>

        <div className="pr-info-card">
          <div className="pr-info-icon">🏛</div>
          <div>
            <span>University</span>
            <h3>{university}</h3>
          </div>
        </div>

        <div className="pr-info-card">
          <div className="pr-info-icon">🔐</div>
          <div>
            <span>Account Role</span>
            <h3>{profile.role || "Student"}</h3>
          </div>
        </div>

      </div>

      {/* Skills */}
      <div className="pr-skills-card">
        <div className="pr-section-heading">
          <div>
            <h2>My Skills</h2>
            <p>Your technical skills</p>
          </div>
        </div>

        {skills.length > 0 ? (
          <div className="pr-skills-list">
            {skills.map((skill, index) => (
              <span
                className="pr-skill-tag"
                key={`${skill}-${index}`}
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="pr-no-skills">
            No skills added yet. Click Edit Profile to add skills.
          </p>
        )}
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div
          className="pr-modal-overlay"
          onClick={() => setIsEditing(false)}
        >
          <form
            className="pr-modal"
            onSubmit={saveChanges}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pr-modal-header">
              <div>
                <h2>Edit Profile</h2>
                <p>Update your personal information</p>
              </div>

              <button
                type="button"
                className="pr-close-btn"
                onClick={() => setIsEditing(false)}
              >
                ×
              </button>
            </div>

            <div className="pr-form-field">
              <label htmlFor="profile-name">
                Full Name
              </label>

              <input
                id="profile-name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="pr-form-field">
              <label htmlFor="profile-course">
                Course
              </label>

              <input
                id="profile-course"
                type="text"
                name="course"
                value={form.course}
                onChange={handleChange}
                placeholder="e.g. MCA"
              />
            </div>

            <div className="pr-form-field">
              <label htmlFor="profile-university">
                University
              </label>

              <input
                id="profile-university"
                type="text"
                name="university"
                value={form.university}
                onChange={handleChange}
                placeholder="Enter university name"
              />
            </div>

            <div className="pr-form-field">
              <label htmlFor="profile-skills">
                Skills
              </label>

              <textarea
                id="profile-skills"
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="Java, React, JavaScript, MySQL"
                rows="3"
              />

              <small>
                Separate skills using commas.
              </small>
            </div>

            <div className="pr-modal-actions">
              <button
                type="button"
                className="pr-cancel-btn"
                onClick={() => setIsEditing(false)}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="pr-primary-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}

export default Profile;
