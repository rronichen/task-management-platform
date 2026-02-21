import { useState } from 'react';
import { User, TaskType } from '../types';
import { createTask } from '../api/api';

interface Props {
  users: User[];
  currentUserId: number;
  onCreated: () => void;
}

export default function CreateTaskForm({ users, currentUserId, onCreated }: Props) {
  const [taskType, setTaskType] = useState<TaskType>('Procurement');
  const [assignedUserId, setAssignedUserId] = useState<number>(currentUserId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      await createTask({ taskType, assignedUserId });
      onCreated();
    } catch {
      setError('Failed to create task.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="section-title">New Task</h2>
      <div className="form-row">
        <div className="form-group">
          <label className="label">Task Type</label>
          <select
            className="select"
            value={taskType}
            onChange={e => setTaskType(e.target.value as TaskType)}
          >
            <option value="Procurement">Procurement</option>
            <option value="Development">Development</option>
          </select>
        </div>
        <div className="form-group">
          <label className="label">Assign To</label>
          <select
            className="select"
            value={assignedUserId}
            onChange={e => setAssignedUserId(Number(e.target.value))}
          >
            {users.map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Creating...' : '+ Create'}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
