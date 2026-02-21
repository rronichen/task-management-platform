import { useState, useEffect, useCallback } from 'react';
import { User, Task } from './types';
import { getUsers, getUserTasks } from './api/api';
import CreateTaskForm from './components/CreateTaskForm';
import TaskCard from './components/TaskCard';
import './App.css';

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [error, setError] = useState('');

  // Load users on mount
  useEffect(() => {
    getUsers()
      .then(data => {
        setUsers(data);
        if (data.length > 0) setSelectedUserId(data[0].id);
      })
      .catch(() => setError('Could not connect to server.'));
  }, []);

  const loadTasks = useCallback(async () => {
    if (!selectedUserId) return;
    setLoadingTasks(true);
    try {
      const data = await getUserTasks(selectedUserId);
      setTasks(data);
    } catch {
      setError('Failed to load tasks.');
    } finally {
      setLoadingTasks(false);
    }
  }, [selectedUserId]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const openTasks = tasks.filter(t => !t.isClosed);
  const closedTasks = tasks.filter(t => t.isClosed);

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <h1 className="app-title">Task<span className="accent">Flow</span></h1>
          <div className="user-selector">
            <label className="label">Viewing as:</label>
            <select
              className="select"
              value={selectedUserId ?? ''}
              onChange={e => setSelectedUserId(Number(e.target.value))}
            >
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="app-main">
        {error && <div className="error-banner">{error}</div>}

        {selectedUserId !== null && (
          <CreateTaskForm
            users={users}
            currentUserId={selectedUserId}
            onCreated={loadTasks}
          />
        )}

        <section>
          <h2 className="section-title">
            Active Tasks
            <span className="count">{openTasks.length}</span>
          </h2>
          {loadingTasks ? (
            <p className="muted">Loading...</p>
          ) : openTasks.length === 0 ? (
            <p className="muted">No active tasks.</p>
          ) : (
            <div className="task-grid">
              {openTasks.map(t => (
                <TaskCard key={t.id} task={t} users={users} onRefresh={loadTasks} />
              ))}
            </div>
          )}
        </section>

        {closedTasks.length > 0 && (
          <section>
            <h2 className="section-title">
              Closed Tasks
              <span className="count">{closedTasks.length}</span>
            </h2>
            <div className="task-grid">
              {closedTasks.map(t => (
                <TaskCard key={t.id} task={t} users={users} onRefresh={loadTasks} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
