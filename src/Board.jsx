import React, { useState } from 'react';
import useLocalStorage from './useLocalStorage';
import { COLUMNS, INITIAL_TASKS, USERS } from './mockData';
import TaskModal from './TaskModal'; // Import the new TaskModal component
import TopBar from './TopBar'; // Import the new TopBar component
import Column from './Column'; // Import the new Column component
import { DndContext, DragOverlay, closestCorners, useSensor, useSensors, PointerSensor } from '@dnd-kit/core'; // For core DND functionality
import { arrayMove, SortableContext, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable'; // For reordering arrays and sortable columns
import { CSS } from '@dnd-kit/utilities';

function ColumnManagerItem({ columnName, index, editingColumn, editingColumnName, onStartRename, onDelete, onChangeEditingName, onSaveRename, onCancelRename }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: index.toString(),
    data: { type: 'column', columnName },
  });

  const style = {
    transform: isDragging ? undefined : CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 p-3 bg-gray-100 rounded-xl shadow-sm cursor-grab active:cursor-grabbing ${isDragging ? 'opacity-50' : ''}`}
      {...listeners}
      {...attributes}
    >
      <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-gray-300 text-left hover:bg-gray-50">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M6 4a1 1 0 011 1v1a1 1 0 11-2 0V5a1 1 0 011-1zm0 5a1 1 0 011 1v1a1 1 0 11-2 0V10a1 1 0 011-1zm0 5a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zm4-10a1 1 0 011 1v1a1 1 0 11-2 0V5a1 1 0 011-1zm0 5a1 1 0 011 1v1a1 1 0 11-2 0V10a1 1 0 011-1zm0 5a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1z" clipRule="evenodd" />
        </svg>
        {editingColumn === columnName ? (
          <input
            type="text"
            value={editingColumnName}
            onChange={(e) => onChangeEditingName(e.target.value)}
            className="w-full bg-transparent focus:outline-none"
          />
        ) : (
          <span className="font-medium text-gray-700">{columnName}</span>
        )}
      </div>

      {editingColumn === columnName ? (
        <>
          <button
            type="button"
            onClick={onSaveRename}
            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            Save
          </button>
          <button
            type="button"
            onClick={onCancelRename}
            className="text-sm font-semibold text-gray-500 hover:text-gray-700"
          >
            Cancel
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => onStartRename(columnName)}
            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            Rename
          </button>
          <button
            type="button"
            onClick={() => onDelete(columnName)}
            className="text-sm font-semibold text-red-600 hover:text-red-800"
          >
            Delete
          </button>
        </>
      )}
    </div>
  );
}

function Board() {
  const [columns, setColumns] = useLocalStorage('kanban-columns', COLUMNS);
  const [tasks, setTasks] = useLocalStorage('kanban-tasks', INITIAL_TASKS);
  const [users, setUsers] = useLocalStorage('kanban-users', USERS);

  const [searchTerm, setSearchTerm] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState(''); // Stores assignee ID
  const [colorFilter, setColorFilter] = useState(''); // Stores color label
  const [completedFilter, setCompletedFilter] = useState(''); // Stores completion filter: '', 'completed', 'incomplete'
  const [newColumnName, setNewColumnName] = useState('');
  const [newAssigneeName, setNewAssigneeName] = useState('');
  const [editingColumn, setEditingColumn] = useState(null);
  const [editingColumnName, setEditingColumnName] = useState('');
  const [isColumnsOpen, setIsColumnsOpen] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isCreatingNewTask, setIsCreatingNewTask] = useState(false); // New state to differentiate create/edit
  const [showConfirmDialog, setShowConfirmDialog] = useState(false); // State for confirmation dialog
  const [taskIdToDelete, setTaskIdToDelete] = useState(null); // State to store ID of task to delete
  const [isLoading, setIsLoading] = useState(false); // New state for loading indicator
  const [activeId, setActiveId] = useState(null); // Track the currently dragged task
  const [showArchived, setShowArchived] = useState(false); // State to toggle archived tasks view
  const [isArchiving, setIsArchiving] = useState(false); // State to track if we're archiving or deleting

  const activeTask = tasks.find(task => task.id === activeId);

  const handleDragStart = ({ active }) => {
    setActiveId(active.id);
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  // Configure sensors for better drag interaction (e.g., a small delay before drag starts)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px movement before activating drag
      },
    })
  );

  // Handler for when a draggable item is dropped
  const handleDragEnd = (event) => { // This function handles both moving between columns and sorting within a column
    const { active, over } = event;

    // If dropped outside any droppable area, do nothing
    if (!over) {
      setActiveId(null);
      return;
    }

    const activeType = active.data.current?.type;
    const overType = over.data.current?.type;

    // Column reorder
    if (active.data.current?.type === 'column' && over.data.current?.type === 'column') {
      const oldIndex = parseInt(active.id);
      const newIndex = parseInt(over.id);
      if (!isNaN(oldIndex) && !isNaN(newIndex)) {
        const newColumns = arrayMove(columns, oldIndex, newIndex);
        setColumns(newColumns);
      }
      setActiveId(null);
      return;
    }

    const activeTaskId = active.id;
    const activeTask = tasks.find(task => task.id === activeTaskId);
    if (!activeTask) {
      setActiveId(null);
      return;
    }

    const activeColumnId = activeTask.columnId;

    let overColumnId;
    let overIsTask = false;

    if (over.data.current?.sortable) { // Dropped over another sortable task
      overColumnId = over.data.current.sortable.containerId;
      overIsTask = true;
    } else if (over.data.current?.droppable || columns.includes(over.id)) {
      // If dropped over an empty column or the column root
      if (columns.includes(over.id)) {
        overColumnId = over.id;
      } else {
        setActiveId(null);
        return;
      }
    } else {
      // This case might happen if dropping outside any valid droppable/sortable
      setActiveId(null);
      return;
    }

    // IMPORTANT: Validate that overColumnId is actually one of our defined columns
    // This check is now integrated into the droppable branch for more precision.
    // If overColumnId is still undefined here, it means it was an invalid drop target.
    if (!overColumnId) {
      setActiveId(null);
      return;
    }

    // Case 1: Moving between columns
    if (activeColumnId !== overColumnId) {
      setTasks(prevTasks => {
        return prevTasks.map(task =>
          task.id === activeTaskId ? { ...task, columnId: overColumnId } : task
        );
      });
    }
    // Case 2: Sorting within the same column OR dropping into an empty column
    else {
      setTasks(prevTasks => {
        const tasksInActiveColumn = prevTasks.filter(task => task.columnId === activeColumnId);
        const otherTasks = prevTasks.filter(task => task.columnId !== activeColumnId);

        const oldIndex = tasksInActiveColumn.findIndex(task => task.id === activeTaskId);
        let newIndex = overIsTask ? tasksInActiveColumn.findIndex(task => task.id === over.id) : tasksInActiveColumn.length; // If dropped on column, place at end

        const newOrderTasksInColumn = arrayMove(tasksInActiveColumn, oldIndex, newIndex);

        return [...otherTasks, ...newOrderTasksInColumn];
      });
    }

    setActiveId(null);
  };

  // Handler for opening the task details modal
  const handleTaskClick = (taskId) => {
    const taskToEdit = tasks.find(task => task.id === taskId);
    setIsCreatingNewTask(false); // Ensure we are in edit mode
    setSelectedTask(taskToEdit);
    setIsModalOpen(true);
  };

  // Handler for opening the modal to create a new task
  const handleCreateNewTask = () => {
    setIsCreatingNewTask(true);
    // Provide a default structure for a new task
    setSelectedTask({
      id: `task-${Date.now()}`, // Simple unique ID generation
      title: '',
      description: '',
      columnId: columns[0] || 'To Do', // Default to the first available column
      assigneeId: users[0]?.id || '', // Default to first user or empty
      colorLabel: 'blue', // Default color
      priority: 'Medium',
      dueDate: '',
      isCompleted: false, // New tasks are not completed by default
      isArchived: false, // New tasks are not archived
    });
    setIsModalOpen(true);
  };

  // Handler for closing the task details modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTask(null);
    setIsCreatingNewTask(false); // Reset creation mode
  };

  // Handler for saving changes from the modal
  const handleSaveTask = (updatedTask) => {
    if (isCreatingNewTask) {
      setTasks(prevTasks => [...prevTasks, updatedTask]); // Add new task
    } else {
      setTasks(prevTasks =>
        prevTasks.map(task => (task.id === updatedTask.id ? updatedTask : task))
      );
    }
    handleCloseModal();
  };

  // Handler for initiating task archiving (opens confirmation dialog)
  const handleArchiveTask = (taskId) => {
    setTaskIdToDelete(taskId);
    setIsArchiving(true);
    setShowConfirmDialog(true);
  };

  // Handler for initiating task deletion (opens confirmation dialog)
  const handleDeleteTask = (taskId) => {
    setTaskIdToDelete(taskId);
    setIsArchiving(false);
    setShowConfirmDialog(true);
  };

  // Handler for confirming the archiving
  const handleConfirmArchive = () => {
    if (taskIdToDelete) {
      setTasks(prevTasks => prevTasks.map(task =>
        task.id === taskIdToDelete ? { ...task, isArchived: true } : task
      ));
      // If the archived task was the one open in the modal, close the modal
      if (selectedTask && selectedTask.id === taskIdToDelete) {
        handleCloseModal();
      }
    }
    setTaskIdToDelete(null);
    setShowConfirmDialog(false);
  };

  // Handler for confirming the deletion
  const handleConfirmDelete = () => {
    if (taskIdToDelete) {
      setTasks(prevTasks => prevTasks.filter(task => task.id !== taskIdToDelete));
      // If the deleted task was the one open in the modal, close the modal
      if (selectedTask && selectedTask.id === taskIdToDelete) {
        handleCloseModal();
      }
    }
    setTaskIdToDelete(null);
    setShowConfirmDialog(false);
  };

  // Handler for canceling the archiving
  const handleCancelArchive = () => {
    setTaskIdToDelete(null);
    setShowConfirmDialog(false);
  };

  // Handler for canceling the deletion
  const handleCancelDelete = () => {
    setTaskIdToDelete(null);
    setShowConfirmDialog(false);
  };

  const handleAddColumn = () => {
    const trimmedName = newColumnName.trim();
    if (!trimmedName) return;
    if (columns.some(column => column.toLowerCase() === trimmedName.toLowerCase())) {
      alert('A column with that name already exists.');
      return;
    }
    setColumns(prevColumns => [...prevColumns, trimmedName]);
    setNewColumnName('');
  };

  const handleStartRenameColumn = (columnName) => {
    setEditingColumn(columnName);
    setEditingColumnName(columnName);
  };

  const handleSaveRenameColumn = () => {
    const trimmedName = editingColumnName.trim();
    if (!editingColumn || !trimmedName) {
      setEditingColumn(null);
      setEditingColumnName('');
      return;
    }
    if (columns.some(column => column.toLowerCase() === trimmedName.toLowerCase() && column !== editingColumn)) {
      alert('A column with that name already exists.');
      return;
    }

    setColumns(prevColumns => prevColumns.map(column => column === editingColumn ? trimmedName : column));
    setTasks(prevTasks => prevTasks.map(task =>
      task.columnId === editingColumn ? { ...task, columnId: trimmedName } : task
    ));
    setEditingColumn(null);
    setEditingColumnName('');
  };

  const handleCancelRenameColumn = () => {
    setEditingColumn(null);
    setEditingColumnName('');
  };

  const handleDeleteColumn = (columnName) => {
    if (columns.length <= 1) {
      alert('You must keep at least one column.');
      return;
    }
    const confirmation = window.confirm('Delete this column? Tasks in the deleted column will move to the first remaining column.');
    if (!confirmation) return;

    const updatedColumns = columns.filter(column => column !== columnName);
    const fallbackColumn = updatedColumns[0];

    setColumns(updatedColumns);
    setTasks(prevTasks => prevTasks.map(task =>
      task.columnId === columnName ? { ...task, columnId: fallbackColumn } : task
    ));
  };

  // Handler for unarchiving a task
  const handleUnarchiveTask = (taskId) => {
    setTasks(prevTasks => prevTasks.map(task =>
      task.id === taskId ? { ...task, isArchived: false } : task
    ));
  };

  // Handler for toggling task completion
  const handleToggleCompleteTask = (taskId) => {
    setTasks(prevTasks => prevTasks.map(task =>
      task.id === taskId ? { ...task, isCompleted: !task.isCompleted } : task
    ));
  };

  // Handler for adding a new assignee
  const handleAddAssignee = () => {
    const trimmedName = newAssigneeName.trim();
    if (!trimmedName) return;

    const newUser = {
      id: `user-${Date.now()}`,
      name: trimmedName,
      avatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70) + 1}`,
    };

    setUsers(prevUsers => [...prevUsers, newUser]);
    setNewAssigneeName('');
  };

  // Handler for resetting the board to its initial state
  const handleResetBoard = () => {
    window.localStorage.removeItem('kanban-tasks');
    window.localStorage.removeItem('kanban-columns');
    window.localStorage.removeItem('kanban-users');
    window.location.reload();
  };

  // Extract unique color options from tasks for the filter dropdown
  const colorOptions = [...new Set(INITIAL_TASKS.map(task => task.colorLabel))];

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners} // Strategy to determine what's being dragged over
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd} // Our custom handler for drag end
      onDragCancel={handleDragCancel}
    >
      <div className="p-4 bg-gray-50 min-h-screen">
        <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">Team Kanban Board</h1>
        <div className="mb-4">
          <div className="bg-white p-4 rounded-lg shadow-md">
            <button
              type="button"
              onClick={() => setIsColumnsOpen(prev => !prev)}
              className="w-full flex items-center justify-between text-left"
            >
              <div>
                <h2 className="text-lg font-semibold text-gray-800">Columns</h2>
                <p className="text-sm text-gray-500">Manage your column names, add new columns, and reorder by dragging</p>
              </div>
              <span className="text-sm font-semibold text-blue-600">{isColumnsOpen ? 'Hide' : 'Show'}</span>
            </button>

            {isColumnsOpen && (
              <div className="mt-4">
                <SortableContext items={columns.map((_, index) => index.toString())} strategy={horizontalListSortingStrategy}>
                  <div className="space-y-3 mb-4">
                    {columns.map((columnName, index) => (
                      <ColumnManagerItem
                        key={columnName}
                        columnName={columnName}
                        index={index}
                        editingColumn={editingColumn}
                        editingColumnName={editingColumnName}
                        onStartRename={handleStartRenameColumn}
                        onDelete={handleDeleteColumn}
                        onChangeEditingName={setEditingColumnName}
                        onSaveRename={handleSaveRenameColumn}
                        onCancelRename={handleCancelRenameColumn}
                      />
                    ))}
                  </div>
                </SortableContext>

                <div className="flex flex-wrap gap-2 items-center mb-4">
                  <input
                    type="text"
                    placeholder="New column name"
                    value={newColumnName}
                    onChange={(e) => setNewColumnName(e.target.value)}
                    className="flex-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleAddColumn}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors duration-200"
                  >
                    Add Column
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    type="text"
                    placeholder="New assignee name"
                    value={newAssigneeName}
                    onChange={(e) => setNewAssigneeName(e.target.value)}
                    className="flex-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <button
                    onClick={handleAddAssignee}
                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors duration-200"
                  >
                    Add Assignee
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowArchived(!showArchived)}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors duration-200"
            >
              {showArchived ? 'Hide Archived' : 'Show Archived'}
            </button>
            <button
              onClick={handleCreateNewTask}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors duration-200"
            >
              + Create New Task
            </button>
            <button
              onClick={handleResetBoard}
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors duration-200"
            >
              Reset Board
            </button>
          </div>
        </div>
        <TopBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          assigneeFilter={assigneeFilter}
          onAssigneeFilterChange={setAssigneeFilter}
          colorFilter={colorFilter}
          onColorFilterChange={setColorFilter}
          completedFilter={completedFilter}
          onCompletedFilterChange={setCompletedFilter}
          users={users}
          colorOptions={colorOptions}
        />
        <div className="flex overflow-x-auto space-x-4 pb-4 mt-4"> {/* Added mt-4 for spacing */}
          {columns.map((columnName) => (
            <div key={columnName} className="flex-shrink-0 min-w-[20rem]">
              <Column
                columnName={columnName}
                tasks={tasks.filter(task => showArchived ? task.isArchived : !task.isArchived)} // Filter tasks based on showArchived
                users={users}
                onEditClick={handleTaskClick} // Pass the handler to open the modal
                onArchiveTask={handleArchiveTask} // Pass the archive handler
                onUnarchiveTask={handleUnarchiveTask} // Pass the unarchive handler
                onDeleteTask={handleDeleteTask} // Pass the delete handler
                onToggleCompleteTask={handleToggleCompleteTask} // Pass the toggle complete handler
                // Pass filter state down to the column
                searchTerm={searchTerm}
                assigneeFilter={assigneeFilter}
                colorFilter={colorFilter}
                completedFilter={completedFilter}
              />
            </div>
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="relative bg-white border border-gray-200 rounded-md p-3 shadow-2xl cursor-grabbing w-80">
              <h3 className="font-semibold text-md text-gray-900 mb-1">{activeTask.title}</h3>
              <p className="text-sm text-gray-600 mb-2 truncate">{activeTask.description}</p>
              <div className="flex items-center justify-between mt-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${{
                  blue: 'bg-blue-500',
                  green: 'bg-green-500',
                  purple: 'bg-purple-500',
                  orange: 'bg-orange-500',
                  red: 'bg-red-500',
                }[activeTask.colorLabel] || 'bg-gray-500'}`}>
                  {activeTask.colorLabel}
                </span>
                {users.find(user => user.id === activeTask.assigneeId) ? (
                  <img
                    src={users.find(user => user.id === activeTask.assigneeId).avatar}
                    alt={users.find(user => user.id === activeTask.assigneeId).name}
                    className="w-6 h-6 rounded-full"
                  />
                ) : null}
              </div>
            </div>
          ) : activeId && !isNaN(parseInt(activeId)) ? (
            <div className="flex items-center gap-2 p-3 bg-gray-100 rounded-xl shadow-2xl cursor-grabbing transform -translate-y-2">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-gray-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M6 4a1 1 0 011 1v1a1 1 0 11-2 0V5a1 1 0 011-1zm0 5a1 1 0 011 1v1a1 1 0 11-2 0V10a1 1 0 011-1zm0 5a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zm4-10a1 1 0 011 1v1a1 1 0 11-2 0V5a1 1 0 011-1zm0 5a1 1 0 011 1v1a1 1 0 11-2 0V10a1 1 0 011-1zm0 5a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                <span className="font-medium text-gray-700">{columns[parseInt(activeId)]}</span>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </div>

      {isModalOpen && selectedTask && (
        <TaskModal
          task={selectedTask}
          users={users}
          columns={columns} // Pass columns if needed for future features (e.g., changing column from modal)
          isNewTask={isCreatingNewTask} // Inform modal if it's a new task
          isLoading={isLoading} // Pass loading state to modal
          onSave={handleSaveTask}
          onClose={handleCloseModal}
        />
      )}

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm">
            <h2 className="text-xl font-bold mb-4 text-gray-800">{isArchiving ? 'Confirm Archiving' : 'Confirm Deletion'}</h2>
            <p className="text-gray-700 mb-6">{isArchiving ? 'Are you sure you want to archive this task? You can view archived tasks later.' : 'Are you sure you want to delete this task? This action cannot be undone.'}</p>
            <div className="flex justify-end gap-2">
              <button
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                onClick={isArchiving ? handleCancelArchive : handleCancelDelete}
              >
                Cancel
              </button>
              <button
                className={`font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center justify-center ${isArchiving ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}`}
                onClick={isArchiving ? handleConfirmArchive : handleConfirmDelete}
                disabled={isLoading} // Disable button when loading
              >
                {isLoading ? (
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  isArchiving ? 'Archive' : 'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </DndContext>
  );
}

export default Board;