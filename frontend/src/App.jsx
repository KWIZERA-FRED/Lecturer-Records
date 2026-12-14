import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/api/lectures";

const EMPTY_FORM = {
  title: "",
  lecturer_name: "",
  course_code: "",
  department: "",
  semester: ""
};

function App() {
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState(EMPTY_FORM);

  // READ: Get all lectures
  async function fetchLectures(showSkeleton = false) {
    if (showSkeleton) setLoading(true);
    try {
      const response = await axios.get(API_URL);
      setLectures(response.data);
      setError("");
    } catch (err) {
      setError("Unable to load lectures.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLectures();
  }, []);

  // Handle form inputs
  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  // CREATE and UPDATE
  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, formData);
      } else {
        await axios.post(API_URL, formData);
      }

      setFormData(EMPTY_FORM);
      setEditingId(null);
      setError("");
      await fetchLectures();
    } catch (err) {
      setError(err.response?.data?.error || "Unable to save lecture.");
    } finally {
      setSubmitting(false);
    }
  }

  // Select lecture for editing
  function handleEdit(lecture) {
    setEditingId(lecture.id);
    setFormData({
      title: lecture.title,
      lecturer_name: lecture.lecturer_name,
      course_code: lecture.course_code,
      department: lecture.department,
      semester: lecture.semester
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // DELETE
  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this lecture?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      await fetchLectures();
      setError("");
    } catch (err) {
      setError("Unable to delete lecture.");
    }
  }

  function handleCancel() {
    setEditingId(null);
    setFormData(EMPTY_FORM);
  }

  // Skeleton table rows
  const skeletonRows = [0, 1, 2, 3];

  return (
    <div className="container">
      <header className="app-header">
        <h1>Lecture Management System</h1>
        <p className="subtitle">Manage university lectures</p>
      </header>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="lecture-form">
        <input
          name="title"
          placeholder="Lecture Title"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <input
          name="lecturer_name"
          placeholder="Lecturer Name"
          value={formData.lecturer_name}
          onChange={handleChange}
          required
        />

        <input
          name="course_code"
          placeholder="Course Code"
          value={formData.course_code}
          onChange={handleChange}
          required
        />

        <input
          name="department"
          placeholder="Department"
          value={formData.department}
          onChange={handleChange}
          required
        />

        <input
          name="semester"
          placeholder="Semester"
          value={formData.semester}
          onChange={handleChange}
          required
        />

        <div className="form-actions">
          <button type="submit" disabled={submitting}>
            {submitting
              ? "Saving..."
              : editingId
              ? "Update Lecture"
              : "Add Lecture"}
          </button>

          {editingId && (
            <button
              type="button"
              className="btn-secondary"
              onClick={handleCancel}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2>Registered Lectures ({loading ? "..." : lectures.length})</h2>

      {loading ? (
        <div className="table-wrapper">
          <table className="skeleton-table" aria-busy="true" aria-label="Loading lectures">
            <thead>
              <tr>
                <th>Title</th>
                <th>Lecturer</th>
                <th>Course Code</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {skeletonRows.map((row) => (
                <tr key={row} className="skeleton-row">
                  <td><span className="skeleton-bar" /></td>
                  <td><span className="skeleton-bar" /></td>
                  <td><span className="skeleton-bar skeleton-bar-sm" /></td>
                  <td><span className="skeleton-bar" /></td>
                  <td><span className="skeleton-bar skeleton-bar-xs" /></td>
                  <td>
                    <div className="skeleton-actions">
                      <span className="skeleton-btn" />
                      <span className="skeleton-btn" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : lectures.length === 0 ? (
        <div className="empty-state">
          <p>No lectures registered yet.</p>
          <span>Use the form above to add your first lecture.</span>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Lecturer</th>
                <th>Course Code</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {lectures.map((lecture) => (
                <tr key={lecture.id}>
                  <td>{lecture.title}</td>
                  <td>{lecture.lecturer_name}</td>
                  <td>
                    <span className="code-badge">{lecture.course_code}</span>
                  </td>
                  <td>{lecture.department}</td>
                  <td>{lecture.semester}</td>

                  <td className="actions-cell">
                    <button
                      type="button"
                      className="btn-edit"
                      onClick={() => handleEdit(lecture)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => handleDelete(lecture.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;