
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

async function apiRequest(path, options = {}) {
  const requestOptions = {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  };

  if (
    requestOptions.body &&
    typeof requestOptions.body !== "string"
  ) {
    requestOptions.body = JSON.stringify(requestOptions.body);
  }

  let response;

  try {
    response = await fetch(
      `${API_BASE_URL}${path}`,
      requestOptions
    );
  } catch {
    throw new Error(
      "Unable to connect to the StudyVault server."
    );
  }

  let result;

  try {
    result = await response.json();
  } catch {
    // Response JSON format mein nahi hai.
  }

  if (!response.ok) {
    throw new Error(
      result?.message ||
      `Request failed with status ${response.status}.`
    );
  }

  return result?.data ?? result;
}

// Subjects API
const subjectsApi = {
  list: () => apiRequest("/api/subjects"),

  create: (subject) =>
    apiRequest("/api/subjects", {
      method: "POST",
      body: subject,
    }),

  get: (id) =>
    apiRequest(`/api/subjects/${id}`),

  update: (id, subject) =>
    apiRequest(`/api/subjects/${id}`, {
      method: "PUT",
      body: subject,
    }),

  remove: (id) =>
    apiRequest(`/api/subjects/${id}`, {
      method: "DELETE",
    }),

  addTopic: (id, topic) =>
    apiRequest(`/api/subjects/${id}/topics`, {
      method: "POST",
      body: topic,
    }),

  updateTopic: (subjectId, topicId, topic) =>
    apiRequest(
      `/api/subjects/${subjectId}/topics/${topicId}`,
      {
        method: "PUT",
        body: topic,
      }
    ),

  removeTopic: (subjectId, topicId) =>
    apiRequest(
      `/api/subjects/${subjectId}/topics/${topicId}`,
      {
        method: "DELETE",
      }
    ),
};

// Common API for feature modules
function createFeatureApi(path) {
  return {
    list: (query = "") =>
      apiRequest(
        `/api/${path}${query ? `?${query}` : ""}`
      ),

    get: (id) =>
      apiRequest(`/api/${path}/${id}`),

    create: (record) =>
      apiRequest(`/api/${path}`, {
        method: "POST",
        body: record,
      }),

    update: (id, record) =>
      apiRequest(`/api/${path}/${id}`, {
        method: "PUT",
        body: record,
      }),

    remove: (id) =>
      apiRequest(`/api/${path}/${id}`, {
        method: "DELETE",
      }),
  };
}

// Profile API
export const profileApi = {
  get: () =>
    apiRequest("/api/auth/me"),

  update: (profile) =>
    apiRequest("/api/auth/profile", {
      method: "PUT",
      body: profile,
    }),
};

// Existing exports - preserve all
export {
  API_BASE_URL,
  apiRequest,
  subjectsApi,
};

export const vivaApi = createFeatureApi("viva");

export const doubtsApi = createFeatureApi("doubts");

export const revisionsApi = createFeatureApi("revisions");

export const deadlinesApi = createFeatureApi("deadlines");
