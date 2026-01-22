import React from "react";
import { format } from "date-fns";
import { FaCheck, FaTimes, FaEdit, FaTrash } from "react-icons/fa";
import { updateTask, deleteTask } from "../services/api";

const TaskItem = ({ task, onEdit, onUpdate, onDelete }) => {
  const priorityColors = {
    low: "priority-low",
    medium: "priority-medium",
    high: "priority-high",
  };

  const toggleComplete = async () => {
    try {
      const updatedTask = await updateTask(task._id, {
        completed: !task.completed,
      });
      onUpdate(updatedTask);
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      try {
        await deleteTask(task._id);
        onDelete(task._id);
      } catch (error) {
        console.error("Error deleting task:", error);
      }
    }
  };

  return (
    <div className={`task-item ${task.completed ? "completed" : ""}`}>
      <div className="task-header">
        <div className="task-title">
          <h3>{task.title}</h3>
          <span className={`priority-badge ${priorityColors[task.priority]}`}>
            {task.priority}
          </span>
        </div>
        <div className="task-actions">
          <button
            onClick={toggleComplete}
            className="btn-icon"
            title={task.completed ? "Mark as incomplete" : "Mark as complete"}
          >
            {task.completed ? <FaTimes /> : <FaCheck />}
          </button>
          <button
            onClick={() => onEdit(task)}
            className="btn-icon"
            title="Edit"
          >
            <FaEdit />
          </button>
          <button
            onClick={handleDelete}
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
        <span className="task-date">
          Created: {format(new Date(task.createdAt), "MMM dd, yyyy")}
        </span>
        {task.dueDate && (
          <span
            className={`due-date ${new Date(task.dueDate) < new Date() ? "overdue" : ""}`}
          >
            Due: {format(new Date(task.dueDate), "MMM dd, yyyy")}
          </span>
        )}
        {task.completed && <span className="completed-badge">Completed</span>}
      </div>
    </div>
  );
};

export default TaskItem;
