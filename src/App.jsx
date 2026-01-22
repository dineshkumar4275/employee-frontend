import React, { useState, useEffect } from "react";
import axios from "axios";
import { format } from "date-fns";
import {
  FaPlus,
  FaCheck,
  FaTimes,
  FaEdit,
  FaTrash,
  FaFilter,
} from "react-icons/fa";
import "./App.css";

const API_URL = "http://localhost:5000/api";

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState("all");

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    dueDate: "",
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/tasks`);

      // Ensure we have a valid array
      const tasksData = response.data?.data || [];
      setTasks(Array.isArray(tasksData) ? tasksData : []);
      setError("");
    } catch (err) {
      setError(
        "Failed to load tasks. Make sure backend is running on port 5000.",
      );
      console.error("Error fetching tasks:", err);
      setTasks([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert("Please enter a task title");
      return;
    }

    try {
      if (editingTask) {
        // Update existing task
        const response = await axios.put(
          `${API_URL}/tasks/${editingTask._id}`,
          formData,
        );
        setTasks(
          tasks.map((task) =>
            task?._id === editingTask._id ? response.data.data : task,
          ),
        );
        setEditingTask(null);
      } else {
        // Create new task
        const response = await axios.post(`${API_URL}/tasks`, formData);
        setTasks([response.data.data, ...tasks]);
      }

      // Reset form
      setFormData({
        title: "",
        description: "",
        priority: "medium",
        dueDate: "",
      });
      setShowForm(false);
      setError("");
    } catch (err) {
      setError("Error saving task. Please try again.");
      console.error("Error saving task:", err);
    }
  };

  const handleEdit = (task) => {
    if (!task) return;

    setEditingTask(task);
    setFormData({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "medium",
      dueDate: task.dueDate ? format(new Date(task.dueDate), "yyyy-MM-dd") : "",
    });
    setShowForm(true);
  };

  const handleDelete = async (taskId) => {
    if (
      !taskId ||
      !window.confirm("Are you sure you want to delete this task?")
    )
      return;

    try {
      await axios.delete(`${API_URL}/tasks/${taskId}`);
      setTasks(tasks.filter((task) => task?._id !== taskId));
    } catch (err) {
      setError("Error deleting task. Please try again.");
      console.error("Error deleting task:", err);
    }
  };

  const toggleComplete = async (taskId, completed) => {
    if (!taskId) return;

    try {
      const response = await axios.put(`${API_URL}/tasks/${taskId}`, {
        completed: !completed,
      });
      setTasks(
        tasks.map((task) => (task?._id === taskId ? response.data.data : task)),
      );
    } catch (err) {
      console.error("Error updating task:", err);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTask(null);
    setFormData({
      title: "",
      description: "",
      priority: "medium",
      dueDate: "",
    });
  };

  // Filter tasks with safety checks
  const filteredTasks = (tasks || []).filter((task) => {
    if (!task) return false;

    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  // Stats with safety checks
  const stats = {
    total: (tasks || []).length,
    active: (tasks || []).filter((t) => t && !t.completed).length,
    completed: (tasks || []).filter((t) => t && t.completed).length,
  };

  // Priority colors
  const priorityColors = {
    low: "priority-low",
    medium: "priority-medium",
    high: "priority-high",
  };

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <h1>📝 Task Manager</h1>
          <p>Organize your tasks efficiently</p>
        </div>
      </header>

      <main className="main">
        <div className="container">
          {error && (
            <div className="error-alert">
              <p>{error}</p>
              <button onClick={() => setError("")}>✕</button>
            </div>
          )}

          {/* Stats */}
          <div className="stats">
            <div className="stat-card">
              <h3>Total</h3>
              <p className="stat-number">{stats.total}</p>
            </div>
            <div className="stat-card">
              <h3>Active</h3>
              <p className="stat-number active">{stats.active}</p>
            </div>
            <div className="stat-card">
              <h3>Completed</h3>
              <p className="stat-number completed">{stats.completed}</p>
            </div>
          </div>

          {/* Action Bar */}
          <div className="action-bar">
            <button
              className="btn btn-primary"
              onClick={() => setShowForm(!showForm)}
            >
              <FaPlus /> {showForm ? "Cancel" : "Add New Task"}
            </button>

            <div className="filters">
              <FaFilter />
              <button
                className={`filter-btn ${filter === "all" ? "active" : ""}`}
                onClick={() => setFilter("all")}
              >
                All
              </button>
              <button
                className={`filter-btn ${filter === "active" ? "active" : ""}`}
                onClick={() => setFilter("active")}
              >
                Active
              </button>
              <button
                className={`filter-btn ${filter === "completed" ? "active" : ""}`}
                onClick={() => setFilter("completed")}
              >
                Completed
              </button>
            </div>
          </div>

          {/* Task Form */}
          {showForm && (
            <div className="task-form-card">
              <h2>{editingTask ? "Edit Task" : "Create New Task"}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter task title"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Enter task description (optional)"
                    rows="3"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Priority</label>
                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleInputChange}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Due Date</label>
                    <input
                      type="date"
                      name="dueDate"
                      value={formData.dueDate}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingTask ? "Update Task" : "Create Task"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Tasks List */}
          <div className="tasks-section">
            <h2>Tasks ({filteredTasks.length})</h2>

            {loading ? (
              <div className="loading">Loading tasks...</div>
            ) : filteredTasks.length === 0 ? (
              <div className="empty-state">
                <p>
                  No tasks found.{" "}
                  {filter !== "all" && "Try changing the filter."}
                </p>
                {!showForm && (
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowForm(true)}
                  >
                    <FaPlus /> Create Your First Task
                  </button>
                )}
              </div>
            ) : (
              <div className="tasks-grid">
                {filteredTasks.map((task) => {
                  if (!task) return null;

                  return (
                    <div
                      key={task._id || Math.random()}
                      className={`task-card ${task.completed ? "completed" : ""}`}
                    >
                      <div className="task-header">
                        <div className="task-title">
                          <h3>{task.title || "Untitled Task"}</h3>
                          <span
                            className={`priority-badge ${priorityColors[task.priority] || "priority-medium"}`}
                          >
                            {task.priority || "medium"}
                          </span>
                        </div>
                        <div className="task-actions">
                          <button
                            onClick={() =>
                              toggleComplete(task._id, task.completed)
                            }
                            className="btn-icon"
                            title={
                              task.completed
                                ? "Mark as incomplete"
                                : "Mark as complete"
                            }
                          >
                            {task.completed ? <FaTimes /> : <FaCheck />}
                          </button>
                          <button
                            onClick={() => handleEdit(task)}
                            className="btn-icon"
                            title="Edit"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDelete(task._id)}
                            className="btn-icon delete"
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>

                      {task.description && (
                        <p className="task-description">{task.description}</p>
                      )}

                      <div className="task-footer">
                        <div className="task-dates">
                          <span className="created-date">
                            Created:{" "}
                            {task.createdAt
                              ? format(new Date(task.createdAt), "MMM dd, yyyy")
                              : "Unknown date"}
                          </span>
                          {task.dueDate && (
                            <span
                              className={`due-date ${new Date(task.dueDate) < new Date() ? "overdue" : ""}`}
                            >
                              Due:{" "}
                              {format(new Date(task.dueDate), "MMM dd, yyyy")}
                            </span>
                          )}
                        </div>
                        {task.completed && (
                          <span className="completed-badge">Completed</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <p>Task Manager App • Backend running on: http://localhost:5000</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
