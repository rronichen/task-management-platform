import { Task, User, STATUS_LABELS } from '../types';
import StatusChangeForm from './StatusChangeForm';

interface Props {
  task: Task;
  users: User[];
  onRefresh: () => void;
}

export default function TaskCard({ task, users, onRefresh }: Props) {
  const statusLabel = STATUS_LABELS[task.taskType]?.[task.currentStatus] ?? `Status ${task.currentStatus}`;

  const customData = task.customData 
    ? JSON.parse(task.customData) 
    : {};

  return (
    <div className={`task-card ${task.isClosed ? 'task-card--closed' : ''}`}>
      <div className="task-card__header">
        <div>
          <span className={`badge badge-type badge-type--${task.taskType.toLowerCase()}`}>
            {task.taskType}
          </span>
          <span className="task-id">#{task.id}</span>
        </div>
        <span className="task-assigned">👤 {task.assignedUser?.name ?? '—'}</span>
      </div>

      <div className="task-card__status">
        <div className="status-track">
          {Array.from({ length: task.taskType === 'Procurement' ? 3 : 4 }, (_, i) => i + 1).map(s => (
            <div
              key={s}
              className={`status-dot ${s < task.currentStatus ? 'done' : s === task.currentStatus ? 'current' : ''}`}
              title={STATUS_LABELS[task.taskType][s]}
            />
          ))}
        </div>
        <p className="status-label">{statusLabel}</p>
      </div>

      {/* Custom fields summary */}
    {customData && Object.keys(customData).length > 0 && (
        <div className="task-card__data">
            {Object.entries(customData as Record<string, string>)
            .filter(([, v]) => v)
            .map(([k, v]) => (
                <div key={k} className="data-row">
                <span className="data-key">{k}:</span>
                <span className="data-val">{v as string}</span>
                </div>
            ))}
        </div>
    )}

      <div className="task-card__footer">
        <StatusChangeForm task={task} users={users} onDone={onRefresh} />
      </div>
    </div>
  );
}
