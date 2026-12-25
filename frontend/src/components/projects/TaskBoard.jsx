import { useState } from "react";
import { api } from "../../api/client";
import { daysLeft } from "../../lib/format";
import { validateTask } from "../../utils/validators";
import Button from "../ui/Button";

const STAGES = [
  { key: "todo", label: "To do", tint: "bg-paper-2" },
  { key: "in_progress", label: "In progress", tint: "bg-paper-2" },
  { key: "review", label: "Review", tint: "bg-tape/30" },
  { key: "done", label: "Done", tint: "bg-ok/10" },
];

function dueText(task) {
  if (!task.due_date) return "";
  const left = daysLeft(task.due_date);
  if (task.stage === "done") return task.due_date;
  if (left < 0) return `Overdue · ${task.due_date}`;
  if (left === 0) return "Due today";
  return `Due ${task.due_date}`;
}

// The Kanban board: drag a card to another column, or use the "Move to" menu (works on phones).
// `editable` is false for clients and for approved projects, so the board becomes read-only.
export default function TaskBoard({ projectId, tasks, setTasks, editable, onChange }) {
  const [dragId, setDragId] = useState(null);
  const [overStage, setOverStage] = useState(null);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");

  async function moveTask(task, stage) {
    if (task.stage === stage) return;
    const position = tasks.filter((t) => t.stage === stage).length;
    const before = tasks;
    setTasks(tasks.map((t) => (t.id === task.id ? { ...t, stage, position } : t)));
    try {
      await api.updateTask(task.id, { stage, position });
      onChange?.();
    } catch (err) {
      setTasks(before);
      setError(err.message);
    }
  }

  async function addTask(e) {
    e.preventDefault();
    const problem = validateTask(title);
    setError(problem);
    if (problem) return;
    try {
      const res = await api.addTask(projectId, { title: title.trim(), dueDate });
      setTasks([...tasks, res.task]);
      setTitle("");
      setDueDate("");
      onChange?.();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeTask(task) {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await api.deleteTask(task.id);
      setTasks(tasks.filter((t) => t.id !== task.id));
      onChange?.();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      {editable && (
        <form onSubmit={addTask} noValidate className="mb-6 flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1">
            <label htmlFor="task-title" className="label text-ink-2!">New task</label>
            <input
              id="task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Colour grade interior scenes"
              className="mt-1 w-full border-b-2 border-ink bg-transparent py-2 placeholder:text-mute/70 focus:border-safe focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="task-due" className="label text-ink-2!">Due</label>
            <input
              id="task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 block border-b-2 border-ink bg-transparent py-2 focus:border-safe focus:outline-none"
            />
          </div>
          <Button type="submit" variant="accent">Add task</Button>
        </form>
      )}
      {error && <p role="alert" className="mb-4 text-sm font-medium text-bad">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => {
          const column = tasks.filter((t) => t.stage === stage.key).sort((a, b) => a.position - b.position || a.id - b.id);
          return (
            <section
              key={stage.key}
              aria-label={stage.label}
              onDragOver={(e) => {
                if (!editable) return;
                e.preventDefault();
                setOverStage(stage.key);
              }}
              onDragLeave={() => setOverStage(null)}
              onDrop={(e) => {
                e.preventDefault();
                setOverStage(null);
                const task = tasks.find((t) => t.id === dragId);
                if (task && editable) moveTask(task, stage.key);
                setDragId(null);
              }}
              className={`min-h-44 border-2 p-3 transition-colors ${overStage === stage.key ? "border-safe bg-tape/40" : `border-ink ${stage.tint}`}`}
            >
              <h3 className="label mb-3 flex justify-between text-ink!">
                <span>{stage.label}</span>
                <span>{column.length}</span>
              </h3>
              <ul className="flex flex-col gap-2.5">
                {column.map((task) => (
                  <li
                    key={task.id}
                    draggable={editable}
                    onDragStart={() => setDragId(task.id)}
                    onDragEnd={() => setDragId(null)}
                    className={`border-2 border-ink bg-paper p-3 ${editable ? "cursor-grab active:cursor-grabbing" : ""} ${dragId === task.id ? "opacity-40" : ""}`}
                  >
                    <p className="font-semibold break-words">{task.title}</p>
                    {task.due_date && (
                      <p className={`label mt-1 ${task.stage !== "done" && daysLeft(task.due_date) < 0 ? "text-bad!" : ""}`}>{dueText(task)}</p>
                    )}
                    {editable && (
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <select
                          aria-label={`Move "${task.title}" to`}
                          value={task.stage}
                          onChange={(e) => moveTask(task, e.target.value)}
                          className="border border-ink bg-transparent px-1 py-0.5 text-xs"
                        >
                          {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                        </select>
                        <button type="button" onClick={() => removeTask(task)} className="label cursor-pointer text-bad! underline">
                          Delete
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
