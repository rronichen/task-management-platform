import { useState } from 'react';
import { Task, User, REQUIRED_FIELDS } from '../types';
import { changeStatus, closeTask } from '../api/api';

interface Props {
  task: Task;
  users: User[];
  onDone: () => void;
}

type ActionType = 'advance' | 'back' | 'close' | null;

export default function StatusChangeForm({ task, users, onDone }: Props) {
  const [action, setAction] = useState<ActionType>(null);
  const [assignedUserId, setAssignedUserId] = useState<number>(task.assignedUserId);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const maxStatus = task.taskType === 'Procurement' ? 3 : 4;
  const canAdvance = !task.isClosed && task.currentStatus < maxStatus;
  const canBack = !task.isClosed && task.currentStatus > 1;
  const canClose = !task.isClosed && task.currentStatus === maxStatus;

  const targetStatus = action === 'advance'
    ? task.currentStatus + 1
    : action === 'back'
    ? task.currentStatus - 1
    : null;

  const requiredFields = targetStatus
    ? (REQUIRED_FIELDS[task.taskType]?.[targetStatus] ?? [])
    : [];

  const handleConfirm = async () => {
    setLoading(true);
    setError('');
    try {
      if (action === 'close') {
        await closeTask(task.id);
      } else if (targetStatus !== null) {
        await changeStatus(task.id, {
          toStatus: targetStatus,
          assignedUserId,
          data: fieldValues,
        });
      }
      setAction(null);
      setFieldValues({});
      onDone();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(message || 'Action failed.');
    } finally {
      setLoading(false);
    }
  };

  if (task.isClosed) {
    return <span className="badge badge-closed">Closed</span>;
  }

  return (
    <div>
      {/* Action buttons */}
      {action === null && (
        <div className="action-buttons">
          {canBack && (
            <button className="btn btn-secondary" onClick={() => setAction('back')}>
              ← Back
            </button>
          )}
          {canAdvance && (
            <button className="btn btn-primary" onClick={() => setAction('advance')}>
              Advance →
            </button>
          )}
          {canClose && (
            <button className="btn btn-danger" onClick={() => setAction('close')}>
              Close Task
            </button>
          )}
        </div>
      )}

      {/* Confirm panel */}
      {action !== null && (
        <div className="confirm-panel">
          <p className="confirm-label">
            {action === 'close'
              ? 'Close this task?'
              : `Move to Status ${targetStatus}`}
          </p>

          {/* Dynamic fields */}
          {requiredFields.map(field => (
            <div key={field.key} className="form-group">
              <label className="label">{field.label}</label>
              <input
                className="input"
                placeholder={field.placeholder}
                value={fieldValues[field.key] ?? ''}
                onChange={e =>
                  setFieldValues(prev => ({ ...prev, [field.key]: e.target.value }))
                }
              />
            </div>
          ))}

          {/* Assign next user (not needed for close) */}
          {action !== 'close' && (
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
          )}

          {error && <p className="error">{error}</p>}

          <div className="action-buttons">
            <button className="btn btn-ghost" onClick={() => { setAction(null); setError(''); }}>
              Cancel
            </button>
            <button
              className={`btn ${action === 'close' ? 'btn-danger' : 'btn-primary'}`}
              onClick={handleConfirm}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Confirm'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
