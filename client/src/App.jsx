import { useEffect, useMemo, useState } from "react";
import { Check, Circle, ClipboardList, Plus, Trash2, Zap } from "lucide-react";

const API = "/api";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Request failed");
    return data;
  }

  async function loadTasks() {
    try {
      setError("");
      setTasks(await request("/tasks"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadTasks(); }, []);

  async function addTask(event) {
    event.preventDefault();
    if (!title.trim()) return;
    try {
      const task = await request("/tasks", {
        method: "POST",
        body: JSON.stringify({ title: title.trim() })
      });
      setTasks((current) => [task, ...current]);
      setTitle("");
    } catch (err) { setError(err.message); }
  }

  async function toggleTask(task) {
    try {
      const updated = await request(`/tasks/${task._id}`, {
        method: "PATCH",
        body: JSON.stringify({ completed: !task.completed })
      });
      setTasks((current) => current.map((item) => item._id === task._id ? updated : item));
    } catch (err) { setError(err.message); }
  }

  async function deleteTask(id) {
    try {
      await request(`/tasks/${id}`, { method: "DELETE" });
      setTasks((current) => current.filter((task) => task._id !== id));
    } catch (err) { setError(err.message); }
  }

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  }), [tasks, filter]);

  const completed = tasks.filter((task) => task.completed).length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <main className="page-shell">
      <nav className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><Zap size={18} /></span> taskflow</a>
        <span className="api-status"><i /> API connected</span>
      </nav>

      <section className="hero">
        <div className="eyebrow"><span /> YOUR PERSONAL WORKSPACE</div>
        <h1>Make space for<br /><span>what matters.</span></h1>
        <p>A clear mind starts with a clear plan. Capture your tasks, keep your momentum, and get things done.</p>
      </section>

      <section className="dashboard">
        <div className="summary-card">
          <div className="summary-top">
            <div><span className="muted-label">YOUR PROGRESS</span><h2>{progress}% <small>completed</small></h2></div>
            <div className="progress-icon"><ClipboardList size={22} /></div>
          </div>
          <div className="progress-track"><div style={{ width: `${progress}%` }} /></div>
          <div className="stats"><span>{tasks.length} total tasks</span><span>{completed} completed · {tasks.length - completed} remaining</span></div>
        </div>

        <div className="tasks-card">
          <div className="section-heading">
            <div><span className="muted-label">STAY ON TRACK</span><h2>Your tasks</h2></div>
            <span className="task-count">{visibleTasks.length} ITEMS</span>
          </div>

          <form className="add-form" onSubmit={addTask}>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs to get done?" maxLength={160} />
            <button type="submit" aria-label="Add task" disabled={!title.trim()}><Plus size={19} /> Add task</button>
          </form>

          <div className="filters">
            {["all", "active", "completed"].map((item) => (
              <button key={item} className={filter === item ? "filter active" : "filter"} onClick={() => setFilter(item)}>
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          {error && <div className="error-message">{error} <button onClick={loadTasks}>Retry</button></div>}
          {loading ? <div className="empty-state">Loading your tasks…</div> : visibleTasks.length === 0 ? (
            <div className="empty-state"><span className="empty-icon"><ClipboardList size={25} /></span><strong>{tasks.length ? "Nothing in this filter" : "Your list is a blank canvas"}</strong><span>Add a task above and make today count.</span></div>
          ) : (
            <div className="task-list">
              {visibleTasks.map((task) => (
                <article className={`task-row ${task.completed ? "is-complete" : ""}`} key={task._id}>
                  <button className="check-button" onClick={() => toggleTask(task)} aria-label={task.completed ? "Mark active" : "Mark completed"}>
                    {task.completed ? <Check size={16} /> : <Circle size={19} />}
                  </button>
                  <span className="task-title">{task.title}</span>
                  <span className="task-date">{new Date(task.createdAt).toLocaleDateString()}</span>
                  <button className="delete-button" onClick={() => deleteTask(task._id)} aria-label="Delete task"><Trash2 size={17} /></button>
                </article>
              ))}
            </div>
          )}
        </div>
        <footer>Built with React, Express & MongoDB <span>·</span> Keep moving forward.</footer>
      </section>
    </main>
  );
}
