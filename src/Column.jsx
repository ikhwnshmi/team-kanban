import React from 'react';
import TaskCard from './TaskCard'; // Import the new TaskCard component
import { useDroppable } from '@dnd-kit/core'; // For making the column a droppable area
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'; // For sorting items within the column

function Column({ columnName, tasks, users, onEditClick, onArchiveTask, onUnarchiveTask, onDeleteTask, onToggleCompleteTask, searchTerm, assigneeFilter, colorFilter, completedFilter }) {
  // Make the column a droppable area
  const { setNodeRef, isOver } = useDroppable({
    id: columnName, // The ID of this droppable area will be the column's name
    data: {
      droppable: true, // Mark this container as a droppable target for empty column drops
    },
  });

  // Get ALL tasks for this column. This is used by SortableContext.
  const columnTasks = tasks.filter(task => task.columnId === columnName);
  const columnTaskIds = columnTasks.map(task => task.id); // Get IDs for SortableContext

  // Filter the tasks that will be VISUALLY rendered based on the filters from TopBar.
  const visibleTasks = columnTasks.filter(task => {
    const searchMatch = searchTerm ? task.title.toLowerCase().includes(searchTerm.toLowerCase()) : true;
    const assigneeMatch = assigneeFilter ? task.assigneeId === assigneeFilter : true;
    const colorMatch = colorFilter ? task.colorLabel === colorFilter : true;
    const completedMatch = completedFilter === 'completed' ? task.isCompleted : completedFilter === 'incomplete' ? !task.isCompleted : true;
    return searchMatch && assigneeMatch && colorMatch && completedMatch;
  });

  return (
    <div
      ref={setNodeRef} // Assign the ref from useDroppable to this div
      className={`flex-shrink-0 w-80 bg-gray-100 p-3 rounded-lg shadow-md ${isOver ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`} // Add visual feedback when a task is dragged over
    >
      <h2 className="font-bold text-lg mb-4 text-gray-700">{columnName}</h2> {/* Title at the top */}
      <SortableContext id={columnName} items={columnTaskIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {visibleTasks.map(task => (
            <TaskCard
            key={task.id}
            task={task}
            onEditClick={onEditClick} // Pass the onEditClick handler
            onArchiveTask={onArchiveTask} // Pass the archive handler
            onUnarchiveTask={onUnarchiveTask} // Pass the unarchive handler
            onDeleteTask={onDeleteTask} // Pass the delete handler
            onToggleCompleteTask={onToggleCompleteTask} // Pass the toggle complete handler
            assignee={users.find(user => user.id === task.assigneeId)} // Find and pass the assignee object
          />
        ))}
          {/* Placeholder for tasks to give some height, only if no tasks are present */}
          {visibleTasks.length === 0 && <div className="min-h-[50px] text-gray-500 text-sm text-center py-4">No tasks in this column.</div>}
        </div>
      </SortableContext>
    </div>
  );
}

export default Column;