import type { Checkpoint } from './types';

export type CheckpointInput = Pick<Checkpoint, 'title' | 'description' | 'status' | 'order'>;

function getErrorMessage(payload: unknown): string {
  if (payload && typeof payload === 'object') {
    if ('error' in payload && typeof payload.error === 'string') return payload.error;
    if ('database' in payload && payload.database === 'non connecté') {
      return 'MongoDB n’est pas connecté. Vérifiez la variable MONGODB_URI.';
    }
  }
  return 'La requête a échoué';
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers }
  });
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) throw new Error(`La requête a échoué (HTTP ${response.status}).`);
    throw new Error('Le serveur a renvoyé une réponse invalide.');
  }
  if (!response.ok) {
    throw new Error(getErrorMessage(payload));
  }
  return payload as T;
}

export const api = {
  health: () => request<{ status: string; database: string }>('/api/health'),
  list: () => request<Checkpoint[]>('/api/checkpoints'),
  create: (data: CheckpointInput) => request<Checkpoint>('/api/checkpoints', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  update: (id: string, data: CheckpointInput) => request<Checkpoint>(`/api/checkpoints/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  remove: (id: string) => request<{ deleted: boolean }>(`/api/checkpoints/${id}`, { method: 'DELETE' })
};
