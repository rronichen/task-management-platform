export type TaskType = 'Procurement' | 'Development';

export interface User {
  id: number;
  name: string;
}


export interface Task {
  id: number;
  taskType: TaskType;
  currentStatus: number;
  isClosed: boolean;
  assignedUserId: number;
  assignedUser: User;
  createdAt: string;
  customData?: string; // JSON string
}

export interface CreateTaskRequest {
  taskType: TaskType;
  assignedUserId: number;
}

export interface ChangeStatusRequest {
  toStatus: number;
  assignedUserId: number;
  data: Record<string, string>;
}

export interface FieldDefinition {
  key: string;
  label: string;
  placeholder?: string;
}

// Defines which fields are required when moving to each status
export const REQUIRED_FIELDS: Record<TaskType, Record<number, FieldDefinition[]>> = {
  Procurement: {
    2: [
      { key: 'priceQuote1', label: 'Price Quote 1', placeholder: 'e.g. Supplier A - $500' },
      { key: 'priceQuote2', label: 'Price Quote 2', placeholder: 'e.g. Supplier B - $450' },
    ],
    3: [
      { key: 'receipt', label: 'Receipt', placeholder: 'e.g. REC-2024-001' },
    ],
  },
  Development: {
    2: [
      { key: 'specificationText', label: 'Specification', placeholder: 'Describe the spec...' },
    ],
    3: [
      { key: 'branchName', label: 'Branch Name', placeholder: 'e.g. feature/my-feature' },
    ],
    4: [
      { key: 'versionNumber', label: 'Version Number', placeholder: 'e.g. 1.2.0' },
    ],
  },
};

export const MAX_STATUS: Record<TaskType, number> = {
  Procurement: 3,
  Development: 4,
};

export const STATUS_LABELS: Record<TaskType, Record<number, string>> = {
  Procurement: {
    1: 'Created',
    2: 'Supplier Offers Received',
    3: 'Purchase Completed',
  },
  Development: {
    1: 'Created',
    2: 'Specification Completed',
    3: 'Development Completed',
    4: 'Distribution Completed',
  },
};
