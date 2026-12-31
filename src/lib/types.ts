import { JOBS, type Job, type JobQuestion } from '../data/jobs';

export type AppStatus = 'pending' | 'review' | 'accepted' | 'rejected';

export interface AppForm {
  fullName: string;
  age: string;
  country: string;
  discord: string;
  minecraft: string;
  characterName: string;
  gang: string;
  jobId: string;
  jobAnswers: Record<string, string>;
  backstory: string;
  experience: string;
  hoursPerWeek: string;
  hasMic: string;
  whyJoin: string;
  rulesAgreed: boolean;
  originalAgreed: boolean;
}

export interface Application extends AppForm {
  id: string;
  createdAt: number;
  updatedAt: number;
  status: AppStatus;
  adminNote: string;
  jobTitle: string;
  jobCategory: string;
  uid: string;
  email: string;
  sample?: boolean;
}

export const STATUS_LABELS: Record<AppStatus, string> = {
  pending: 'Pending',
  review: 'In Review',
  accepted: 'Accepted',
  rejected: 'Rejected',
};

export const HOURS_OPTIONS = ['Under 5 hours', '5 – 10 hours', '10 – 20 hours', '20+ hours'];

export const EMPTY_FORM: AppForm = {
  fullName: '',
  age: '',
  country: '',
  discord: '',
  minecraft: '',
  characterName: '',
  gang: '',
  jobId: '',
  jobAnswers: {},
  backstory: '',
  experience: '',
  hoursPerWeek: '',
  hasMic: '',
  whyJoin: '',
  rulesAgreed: false,
  originalAgreed: false,
};

/** Questions every freelance job uses — official departments bring their own list. */
export const GENERIC_JOB_QUESTIONS: JobQuestion[] = [
  {
    id: 'plan',
    q: 'How do you plan to play this job in the city?',
    hint: 'Where will you work, who are your customers, how do you make it fun for others?',
    min: 50,
    max: 500,
    rows: 4,
  },
];

export function jobsById(): Map<string, Job> {
  return new Map(JOBS.map((j) => [j.id, j]));
}

export function getJob(jobId: string): Job | undefined {
  return JOBS.find((j) => j.id === jobId);
}

export function questionsForJob(job: Job | undefined): JobQuestion[] {
  if (!job) return [];
  return job.questions && job.questions.length ? job.questions : GENERIC_JOB_QUESTIONS;
}

export function isOfficialJob(job: Job | undefined): boolean {
  return Boolean(job?.dept);
}

// ---------------------------------------------------------------------------
// Store orders
// ---------------------------------------------------------------------------
export type OrderStatus = 'pending' | 'paid' | 'delivered' | 'cancelled';

export interface OrderForm {
  itemId: string;
  itemName: string;
  itemCategory: string;
  price: number;
  minecraft: string;
  discord: string;
  note: string;
}

export interface Order extends OrderForm {
  id: string;
  createdAt: number;
  updatedAt: number;
  status: OrderStatus;
  adminNote: string;
  uid: string;
  email: string;
  sample?: boolean;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const ORDER_FLOW: OrderStatus[] = ['pending', 'paid', 'delivered', 'cancelled'];

export const EMPTY_ORDER: OrderForm = {
  itemId: '',
  itemName: '',
  itemCategory: '',
  price: 0,
  minecraft: '',
  discord: '',
  note: '',
};
