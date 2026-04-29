import React from 'react';

function TopBar({
  searchTerm,
  onSearchChange,
  assigneeFilter,
  onAssigneeFilterChange,
  colorFilter,
  onColorFilterChange,
  completedFilter,
  onCompletedFilterChange,
  users,
  colorOptions // Pass available color options
}) {
  return (
    <div className="bg-white p-4 shadow-md mb-6 rounded-lg flex flex-wrap items-center gap-4">
      {/* Search Input */}
      <div className="flex-grow">
        <label htmlFor="search" className="sr-only">Search tasks</label>
        <input
          type="text"
          id="search"
          placeholder="Search tasks by title..."
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {/* Assignee Filter Dropdown */}
      <div className="w-full sm:w-auto">
        <label htmlFor="assigneeFilter" className="sr-only">Filter by assignee</label>
        <select
          id="assigneeFilter"
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={assigneeFilter}
          onChange={(e) => onAssigneeFilterChange(e.target.value)}
        >
          <option value="">All Assignees</option>
          {users.map(user => (
            <option key={user.id} value={user.id}>{user.name}</option>
          ))}
        </select>
      </div>

      {/* Color Label Filter Dropdown */}
      <div className="w-full sm:w-auto">
        <label htmlFor="colorFilter" className="sr-only">Filter by color label</label>
        <select
          id="colorFilter"
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={colorFilter}
          onChange={(e) => onColorFilterChange(e.target.value)}
        >
          <option value="">All Labels</option>
          {colorOptions.map(color => (
            <option key={color} value={color}>{color.charAt(0).toUpperCase() + color.slice(1)}</option>
          ))}
        </select>
      </div>

      {/* Completed Status Filter Dropdown */}
      <div className="w-full sm:w-auto">
        <label htmlFor="completedFilter" className="sr-only">Filter by completion status</label>
        <select
          id="completedFilter"
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={completedFilter}
          onChange={(e) => onCompletedFilterChange(e.target.value)}
        >
          <option value="">All Tasks</option>
          <option value="completed">Completed</option>
          <option value="incomplete">Incomplete</option>
        </select>
      </div>
    </div>
  );
}

export default TopBar;