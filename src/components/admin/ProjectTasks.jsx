import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/admin/Field";
import { today } from "@/lib/billing";

// `update` takes a function from the current tasks to the new ones.
export default function ProjectTasks({ tasks, update }) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const patch = (id, values) =>
    update((current) => current.map((task) => (task.id === id ? { ...task, ...values } : task)));

  const add = (event) => {
    event.preventDefault();
    const task = { id: crypto.randomUUID(), title: title.trim(), due_date: dueDate, done: false };
    if (!task.title) return;
    update((current) => [...current, task]);
    setTitle("");
    setDueDate("");
  };

  return (
    <section className="border border-border bg-card/40 p-5 lg:p-6">
      <h2 className="font-display text-lg font-bold">
        Tasks{" "}
        <span className="text-muted-foreground">
          {tasks.filter((task) => task.done).length} of {tasks.length}
        </span>
      </h2>
      <ul className="mt-4 space-y-2">
        {tasks.map((task) => (
          <li key={task.id} className="grid grid-cols-[24px_1fr_32px] items-center gap-2 sm:grid-cols-[24px_1fr_150px_32px]">
            <input
              type="checkbox"
              aria-label={`Done: ${task.title}`}
              checked={task.done}
              onChange={(event) => patch(task.id, { done: event.target.checked })}
              className="h-5 w-5 accent-primary"
            />
            <input
              aria-label="Task"
              defaultValue={task.title}
              onBlur={(event) => {
                const next = event.target.value.trim();
                if (!next) event.target.value = task.title;
                else if (next !== task.title) patch(task.id, { title: next });
              }}
              className={`${inputClass} ${task.done ? "text-muted-foreground line-through" : ""}`}
            />
            <input
              type="date"
              aria-label={`Due date for ${task.title}`}
              value={task.due_date || ""}
              onChange={(event) => patch(task.id, { due_date: event.target.value })}
              className={`${inputClass} order-last col-start-2 sm:order-none sm:col-start-auto ${
                !task.done && task.due_date && task.due_date < today() ? "border-primary text-primary" : ""
              }`}
            />
            <button
              type="button"
              aria-label={`Delete ${task.title}`}
              onClick={() => update((current) => current.filter((item) => item.id !== task.id))}
              className="inline-flex h-8 items-center justify-center text-muted-foreground hover:text-primary"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="mt-4 grid gap-2 border-t border-border pt-4 sm:grid-cols-[1fr_150px_auto]">
        <input
          aria-label="New task"
          placeholder="Add a task"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className={inputClass}
        />
        <input
          type="date"
          aria-label="New task due date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          className={inputClass}
        />
        <Button type="submit" className="h-[42px] font-bold">
          Add
        </Button>
      </form>
    </section>
  );
}