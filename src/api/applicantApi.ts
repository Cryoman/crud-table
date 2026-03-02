import type {
  Applicant,
  ApplicantListParams,
  ApplicantListResponse
} from '@/types/applicantTypes.ts';

function buildQuery(params: ApplicantListParams): string {
  const q = new URLSearchParams();
  q.set('page', String(params.page));
  q.set('perPage', String(params.perPage));
  if (params.search) q.set('search', params.search);
  if (params.status && params.status !== 'all') q.set('status', params.status);
  q.set('sortBy', params.sortBy);
  q.set('sortDir', params.sortDir);
  return q.toString();
}

export async function fetchApplicants(params: ApplicantListParams): Promise<ApplicantListResponse> {
  const query = buildQuery(params);
  const res = await fetch(`/api/applicants?${query}`);
  if (!res.ok) {
    throw new Error('Failed to load applicants');
  }
  return res.json();
}

export type ApplicantCreatePayload = Omit<Applicant, 'id' | 'createdAt'>;
export type ApplicantUpdatePayload = Partial<Omit<Applicant, 'id' | 'createdAt'>>;

export async function createApplicant(payload: ApplicantCreatePayload): Promise<Applicant> {
  const res = await fetch('/api/applicants', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || 'Ошибка при создании нового пользователя');
  }
  return res.json();
}

export async function updateApplicant(
  id: number,
  payload: ApplicantUpdatePayload
): Promise<Applicant> {
  const res = await fetch(`/api/applicants/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || 'Ошибка при обновлении пользователя');
  }
  return res.json();
}

export async function deleteApplicant(id: number): Promise<void> {
  const res = await fetch(`/api/applicants/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || 'Ошибка при удалении пользователя');
  }
}

export async function liveTick(): Promise<Applicant | null> {
  const res = await fetch('/api/applicants/live-tick', {
    method: 'POST'
  });
  if (!res.ok) return null;
  const body = (await res.json()) as { applicant: Applicant } | null;
  return body?.applicant ?? null;
}

