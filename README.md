# Team Kanban Board

## Project Choice

I chose the **Kanban Task Management Board** idea. This project is a team-focused kanban board for managing tasks, assignees, priorities, due dates, archives, and completion status.

## Justification of Tools

- **React + Vite**: fast frontend development with instant hot reload and modern build tools.
- **Tailwind CSS**: easy utility styling for a polished UI without writing bulky CSS.
- **@dnd-kit/core + @dnd-kit/sortable**: robust drag-and-drop support for task and column reordering.
- **LocalStorage**: lightweight persistence for board state, tasks, columns, and assignees without a backend.
- **GitHub**: version control and repository hosting for project submission.

## High-Level Approach

The project was built as a single-page React application with a modular component structure:

- `Board.jsx` manages the main board state, columns, tasks, filters, and drag-and-drop behavior.
- `Column.jsx` renders individual kanban columns and applies task filtering.
- `TaskCard.jsx` renders each task card, including completion, archive, delete, and drag interactions.
- `TaskModal.jsx` handles task creation and editing, including due date, priority, assignee, and completion status.
- `TopBar.jsx` provides search and filter controls for assignee, color label, and completion status.
- `useLocalStorage.js` persists state across reloads.

I used an iterative prompt workflow: start with core functionality, then add features step-by-step and refine the interface based on feedback.

## Final Prompts

These prompt steps document the development workflow used during implementation. They are optional context for reviewers and are not required for a user to run the app.

Below are the main step-by-step prompts used during the Gemini prompt workflow.

### Phase 1: Setup

Open a new Vite React app and install Tailwind:

```bash
npm create vite@latest team-kanban -- --template react
cd team-kanban
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### Phase 2: Prompt Chain

#### Step 1: Data Models & State Management

```text
I am building a client-side Kanban board in React. First, I need to set up my state management using localStorage so data persists on refresh.
Please write a custom React hook called useLocalStorage.
Then, define the initial mock data structure. I need an array of 4 columns ('To Do', 'In Progress', 'In Review', 'Done'), an array of 3 mock users with avatar URLs, and a starting array of tasks (each task should have an id, title, description, columnId, assignee, and color label). Give me the code for the hook and the initial data constants.
```

#### Step 2: The Core UI Shell & Columns

```text
Great. Now let's build the main layout using Tailwind CSS. I want a modern, clean UI with a light gray background (bg-gray-50).
Please create a Board component. It should map over the columns we defined and render a Column component for each.
The Column component should have a slightly darker gray background (bg-gray-100), rounded corners, and a title at the top. For now, just render the column structures side-by-side in a horizontally scrollable flex container.
```

#### Step 3: Task Cards

```text
Now let's create the TaskCard component. This component should take a task object as a prop.
Using Tailwind CSS, style the card to be pure white (bg-white), with a subtle border and a shadow that increases on hover (shadow-sm hover:shadow-md).
Inside the card, display the task title (high contrast, text-gray-900), a truncated description, a colored label pill, and the assignee's avatar image. Update the Column component to map through the tasks and render these cards.
```

#### Step 4: Drag and Drop (The Tricky Part)

```text
I want to add drag-and-drop functionality so users can move tasks between columns. Let's use the @dnd-kit/core and @dnd-kit/sortable libraries.
Please provide the terminal command to install what I need.
Then, show me how to wrap my Board component in a DndContext and update my Column and TaskCard components to be droppable and draggable respectively. Include the onDragEnd logic to update my state when a task changes columns.
```

#### Step 5: The Task Modal

```text
Next, we need a modal for task details. Create a TaskModal component.
When a user clicks on a TaskCard, this modal should open as an overlay over the board.
The modal needs inputs to edit the task title, a textarea for the description, a dropdown to change the assignee, and a way to apply colored labels. Include a 'Save' button that updates the main state and a 'Close' button.
```

#### Step 6: Search & Filtering Control Bar

```text
Finally, let's add a control bar at the top of the board.
Create a TopBar component that includes:

A search input to filter tasks by title.

A dropdown to filter the board by assignee.

A dropdown to filter by colored labels.
Show me how to apply these filters to the tasks array before passing them to the columns so that the board only displays matching tasks.
```

## Instructions

To run this project locally:

1. Open a terminal in the `team-kanban` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the displayed local URL in your browser (for example `http://localhost:5179/`).

To build for production:

```bash
npm run build
```

## How to Use

- The board starts with sample columns and tasks so you can use it immediately.
- Click any task card to open the task edit modal.
- Edit the task title, description, assignee, priority, due date, and completion status.
- Save the modal to update the task.
- Drag tasks between columns to move them through the workflow.
- Use the search and filter controls at the top to find tasks by title, assignee, or color label.
- Completed tasks can be marked with the completion checkbox.
- Archive or delete tasks using the buttons on each card.
- Add new assignees from the UI to assign tasks to team members.
- All changes are saved automatically in browser `localStorage`.

## Notes

- The app begins with example data, and any task or column changes persist across refreshes.
- If you want to restore the original sample board, clear this app's data from your browser local storage.

## Challenges & Iterations

- **Drag-and-drop behavior**: I iterated on `@dnd-kit` configuration and overlay placement to ensure tasks and columns move correctly and the drag preview stays aligned with the cursor.
- **Column management UX**: I separated board column dragging from the column manager panel and added dedicated add/delete/rename controls.
- **Task completion and filtering**: I added completion state support and a filter dropdown so users can easily show completed or incomplete tasks.
- **Visual coordination**: I refined task card layout so priority is shown through a colored banner and the color label is a small dot only.

## Deployment URL

This project can be deployed as a static frontend app using services like Vercel, Netlify, or GitHub Pages. If deployed, add the public URL here.

---

### Notes

- The repo includes all source code, prompts, and documentation needed to understand and run the project.
- If you want to provide a live deployment URL, add it to this README under the `Deployment URL` section.
