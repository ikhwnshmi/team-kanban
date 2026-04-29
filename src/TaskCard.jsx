import React from 'react';
import { useSortable } from '@dnd-kit/sortable'; // For making the task card sortable
import { CSS } from '@dnd-kit/utilities'; // For applying transform styles to sortable items

function TaskCard({ task, assignee, onEditClick, onArchiveTask, onUnarchiveTask, onDeleteTask, onToggleCompleteTask }) {
  // Make the task card sortable (includes draggable functionality)
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: task.id, // The ID of this draggable item will be the task's ID
  });

  // Apply transform for visual feedback during dragging
  const style = {
    transform: CSS.Transform.toString(transform),
    transition, // Apply transition for smooth sorting animation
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

  const labelColorClass = colorMap[task.colorLabel] || 'bg-gray-500'; // Default to gray if color not found

  return (
    <div
      ref={setNodeRef}
      style={style} // Apply the transform style for dragging
      {...listeners} // Apply event listeners for dragging (e.g., onMouseDown)
      {...attributes} // Apply accessibility attributes (e.g., role="button")
      className={`relative bg-white border border-gray-200 rounded-md p-3 shadow-sm hover:shadow-md transition-shadow duration-200 ease-in-out cursor-grab ${task.isCompleted ? 'opacity-60 border-green-400' : ''}`} // Add cursor-grab for visual cue, and completed styling
      onClick={() => onEditClick(task.id)} // Add onClick to open modal
    >
      <div className={`absolute inset-x-0 top-0 h-1 rounded-t-md ${
        task.priority === 'High' ? 'bg-red-500' : task.priority === 'Medium' ? 'bg-yellow-400' : 'bg-green-500'
      }`} />
      <div className="pt-3">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${labelColorClass}`} aria-hidden="true" />
            <h3 className={`font-semibold text-md text-gray-900 ${task.isCompleted ? 'line-through' : ''}`}>{task.title}</h3>
          </div>
          <span className={`text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ${
            task.priority === 'High' ? 'bg-red-100 text-red-700' : task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-emerald-700'
          }`}>
            {task.priority || 'Medium'}
          </span>
        </div>
        <p className={`text-sm text-gray-600 mb-3 truncate ${task.isCompleted ? 'line-through' : ''}`}>{task.description}</p>
      </div>

      {/* Completion Checkbox */}
      <div className="flex items-center mb-2" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          id={`complete-${task.id}`}
          checked={task.isCompleted || false}
          onChange={(e) => {
            e.stopPropagation();
            onToggleCompleteTask(task.id);
          }}
          className="mr-2 h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
        />
        <label htmlFor={`complete-${task.id}`} className="text-sm text-gray-700 cursor-pointer" onClick={(e) => e.stopPropagation()}>
          {task.isCompleted ? 'Completed' : 'Mark as complete'}
        </label>
      </div>
      <div className="flex items-center justify-between mt-3 gap-2 text-xs text-gray-500">
        <span className={`h-2.5 w-2.5 rounded-full ${labelColorClass}`} aria-hidden="true" />
        <span className={`font-semibold uppercase tracking-wide px-2 py-1 rounded-full ${
          task.priority === 'High' ? 'bg-red-100 text-red-700' : task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-emerald-700'
        }`}>
          {task.priority || 'Medium'}
        </span>
      </div>
      <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
        {task.dueDate ? (
          <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>
        ) : (
          <span>No due date</span>
        )}
        {assignee && (
          <div className="flex items-center gap-2">
            <img src={assignee.avatar} alt={assignee.name} className="w-6 h-6 rounded-full" />
            <span className="text-xs text-gray-600">{assignee.name}</span>
          </div>
        )}
      </div>
      {/* Bottom buttons */}
      <div className="flex justify-end items-center mt-2 pt-2 border-t border-gray-200 gap-1">
        <button
          onClick={(e) => { e.stopPropagation(); task.isArchived ? onUnarchiveTask(task.id) : onArchiveTask(task.id); }}
          className={`text-gray-400 ${task.isArchived ? 'hover:text-green-500' : 'hover:text-blue-500'} transition-colors duration-200 p-1 rounded-full hover:bg-gray-100`}
          title={task.isArchived ? "Unarchive Task" : "Archive Task"}
        >
          {task.isArchived ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          )}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }}
          className="text-gray-400 hover:text-red-500 transition-colors duration-200 p-1 rounded-full hover:bg-gray-100"
          title="Delete Task"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default TaskCard;