
import React, { useState } from "react";

const Task = () => {

  const [tasks, setTasks] = useState([]);

  const [taskName, setTaskName] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("Pending");

  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  // Clear Form
  const clearForm = () => {
    setTaskName("");
    setDate("");
    setStatus("Pending");
    setEditId(null);
    setError("");
  };

  // Add and Update
  const handleSubmit = () => {

    // Validation
    if (
      taskName.trim() === "" ||
      date === "" ||
      status === ""
    ) {
      setError("All fields are required");
      return;
    }

    setError("");

    if (editId !== null) {

      // Update Task
      setTasks(
        tasks.map((task) =>
          task.id === editId
            ? {
                ...task,
                name: taskName.trim(),
                date: date,
                status: status
              }
            : task
        )
      );

    } else {

      // Add Task
      const newTask = {
        id: crypto.randomUUID(),
        name: taskName.trim(),
        date: date,
        status: status
      };

      setTasks([...tasks, newTask]);
    }

    clearForm();
  };

  // Edit Task
  const handleEdit = (task) => {
    setTaskName(task.name);
    setDate(task.date);
    setStatus(task.status);
    setEditId(task.id);
    setError("");
  };

  // Delete Task
  const handleDelete = (id) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow-lg">

        <h1 className="text-3xl font-bold text-center mb-6">
          Task Management
        </h1>

        {/* Task Name */}
        <label className="font-semibold">
          Task Name
        </label>

        <input
          type="text"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          placeholder="Enter task name"
          className="w-full border p-3 rounded-lg mt-2 mb-4"
        />

        {/* Date */}
        <label className="font-semibold">
          Date
        </label>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border p-3 rounded-lg mt-2 mb-4"
        />

        {/* Status Dropdown */}
        <label className="font-semibold">
          Status
        </label>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full border p-3 rounded-lg mt-2 mb-4"
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        {/* Error Message */}
        {error && (
          <p className="text-red-500 mb-3">
            {error}
          </p>
        )}

        {/* Add / Update */}
        <button
          onClick={handleSubmit}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
        >
          {editId !== null ? "Update Task" : "Add Task"}
        </button>

        {/* Cancel Edit */}
        {editId !== null && (
          <button
            onClick={clearForm}
            className="bg-gray-500 hover:bg-gray-600 text-white px-5 py-2 rounded-lg ml-2"
          >
            Cancel
          </button>
        )}

      </div>

      {/* Task List */}
      <div className="max-w-xl mx-auto mt-6">

        {tasks.map((task) => (

          <div
            key={task.id}
            className="bg-white p-5 rounded-xl shadow mb-4"
          >

            <h2 className="text-xl font-bold">
              {task.name}
            </h2>

            <p className="text-gray-600">
              Date: {task.date}
            </p>

            <p className="text-gray-600">
              Status: {task.status}
            </p>

            <div className="mt-4">

              <button
                onClick={() => handleEdit(task)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg mr-2"
              >
                Edit
              </button>

              <button
                onClick={() => handleDelete(task.id)}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
              >
                Delete
              </button>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
};

export default Task;
