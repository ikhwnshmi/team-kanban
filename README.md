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

Below is the key prompt used to guide the implementation of the kanban board features:

```text
Build a React + Vite kanban board web app with these features:
- columns with add/delete/rename and reorder support
- task cards with title, description, assignee, priority, due date, completion status, and archive/delete actions
- drag-and-drop tasks between columns and reorder columns in a separate manager panel
- task edit modal for updating task details
- filters for search, assignee, color label, completed status, and archived tasks
- persistent storage using localStorage
- a clean responsive UI using Tailwind CSS
- task card styling that highlights priority and uses a small color tag dot
- ability to add new assignees from the UI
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
