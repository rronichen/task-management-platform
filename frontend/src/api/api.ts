import axios from 'axios';
import { Task, User, CreateTaskRequest, ChangeStatusRequest } from '../types';

const BASE_URL = 'http://localhost:5000/api';

const client = axios.create({ baseURL: BASE_URL });

export const getUsers = (): Promise<User[]> =>
  client.get<User[]>('/users').then((r:any) => r.data);

export const getUserTasks = (userId: number): Promise<Task[]> =>
  client.get<Task[]>(`/tasks/user/${userId}`).then((r:any) => r.data);

export const getTask = (taskId: number): Promise<Task> =>
  client.get<Task>(`/tasks/${taskId}`).then((r:any) => r.data);

export const createTask = (req: CreateTaskRequest): Promise<Task> =>
  client.post<Task>('/tasks', req).then((r:any) => r.data);

export const changeStatus = (taskId: number, req: ChangeStatusRequest): Promise<Task> =>
  client.post<Task>(`/tasks/${taskId}/status`, req).then((r:any) => r.data);

export const closeTask = (taskId: number): Promise<Task> =>
  client.post<Task>(`/tasks/${taskId}/close`).then((r:any) => r.data);