import React, { useState, useEffect } from 'react';

function TaskModal({ task, users, columns, onSave, onClose, isNewTask, isLoading }) {
  const [editedTitle, setEditedTitle] = useState(task.title);
  const [editedDescription, setEditedDescription] = useState(task.description);
  const [editedAssigneeId, setEditedAssigneeId] = useState(task.assigneeId);
  const [editedColorLabel, setEditedColorLabel] = useState(task.colorLabel);
  const [editedColumnId, setEditedColumnId] = useState(task.columnId); // Allow changing column from modal
  const [editedDueDate, setEditedDueDate] = useState(task.dueDate || '');
  const [editedPriority, setEditedPriority] = useState(task.priority || 'Medium');
  const [editedIsCompleted, setEditedIsCompleted] = useState(task.isCompleted || false); // New state for completion status

  // Update local state if the task prop changes (e.g., when a new task is selected)
  useEffect(() => {
    setEditedTitle(task.title);
    setEditedDescription(task.description);
    setEditedAssigneeId(task.assigneeId);
    setEditedColorLabel(task.colorLabel);
    setEditedColumnId(task.columnId);
    setEditedDueDate(task.dueDate || '');
    setEditedPriority(task.priority || 'Medium');
    setEditedIsCompleted(task.isCompleted || false);
  }, [task]);

  const handleSave = () => {
    onSave({
      ...task, // Keep existing task properties
      title: editedTitle,
      description: editedDescription,
      assigneeId: editedAssigneeId,
      colorLabel: editedColorLabel,
      columnId: editedColumnId, // Include edited column ID
      dueDate: editedDueDate,
      priority: editedPriority,
      isCompleted: editedIsCompleted, // Include completion status
    });
  };

  // Define a mapping for color labels to Tailwind CSS background colors
  const colorMap = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
    // Add more colors as needed
  };

  const colorOptions = ['blue', 'green', 'purple', 'orange', 'red']; // Define available colors

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">{isNewTask ? 'Create New Task' : 'Edit Task'}</h2>

        <div className="mb-4">
          <label htmlFor="title" className="block text-gray-700 text-sm font-bold mb-2">Title</label>
          <input
            type="text"
            id="title"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label htmlFor="description" className="block text-gray-700 text-sm font-bold mb-2">Description</label>
          <textarea
            id="description"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline h-24 resize-none"
            value={editedDescription}
            onChange={(e) => setEditedDescription(e.target.value)}
          ></textarea>
        </div>

        <div className="mb-4">
          <label htmlFor="assignee" className="block text-gray-700 text-sm font-bold mb-2">Assignee</label>
          <select
            id="assignee"
            className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            value={editedAssigneeId}
            onChange={(e) => setEditedAssigneeId(e.target.value)}
          >
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="dueDate" className="block text-gray-700 text-sm font-bold mb-2">Due Date</label>
            <input
              type="date"
              id="dueDate"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={editedDueDate}
              onChange={(e) => setEditedDueDate(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="priority" className="block text-gray-700 text-sm font-bold mb-2">Priority</label>
            <select
              id="priority"
              className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={editedPriority}
              onChange={(e) => setEditedPriority(e.target.value)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        {/* Column Dropdown (only if not a new task, or if we want to allow changing for new tasks) */}
        <div className="mb-4">
          <label htmlFor="column" className="block text-gray-700 text-sm font-bold mb-2">Column</label>
          <select
            id="column"
            className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            value={editedColumnId}
            onChange={(e) => setEditedColumnId(e.target.value)}
          >
            {columns.map(col => (
              <option key={col} value={col}>{col}</option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">Color Label</label>
          <div className="flex gap-2">
            {colorOptions.map(color => (
              <button
                key={color}
                className={`w-8 h-8 rounded-full border-2 ${editedColorLabel === color ? 'border-blue-500' : 'border-transparent'} ${colorMap[color]}`}
                onClick={() => setEditedColorLabel(color)}
                title={color}
              ></button>
            ))}
          </div>
        </div>

        {/* Is Completed Checkbox */}
        <div className="mb-4 flex items-center">
          <input
            type="checkbox"
            id="isCompleted"
            className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            checked={editedIsCompleted}
            onChange={(e) => setEditedIsCompleted(e.target.checked)}
            disabled={isLoading}
          />
          <label htmlFor="isCompleted" className="text-gray-700 text-sm font-bold">Mark as Completed</label>
        </div>


        <div className="flex justify-end items-center mt-6 gap-2">
          <button className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline" onClick={onClose}>Close</button>
          <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center justify-center" onClick={handleSave} disabled={isLoading}>
            {isLoading ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : (
              'Save'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskModal;