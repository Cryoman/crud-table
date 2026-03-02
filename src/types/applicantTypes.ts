export type ApplicantStatus = 'new' | 'in_work' | 'done';

export interface Applicant {
  id: number;
  fullName: string;
  phone: string;
  status: ApplicantStatus;
  createdAt: string;
}

export interface ApplicantListItem extends Applicant {}

export interface ApplicantListParams {
  page: number;
  perPage: number;
  search: string;
  status: ApplicantStatus | 'all';
  sortBy: 'fullName' | 'createdAt';
  sortDir: 'asc' | 'desc';
}

export interface ApplicantListResponse {
  items: ApplicantListItem[];
  total: number;
  page: number;
  perPage: number;
}

