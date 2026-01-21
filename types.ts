
export interface TechStackItem {
  category: string;
  name: string;
  reasoning: string;
  alternatives: string[];
}

export interface ArchitectureResponse {
  projectName: string;
  summary: string;
  stack: TechStackItem[];
  diagramDescription: string;
}

export interface NewsItem {
  title: string;
  summary: string;
  url: string;
  source: string;
}

export interface TrendData {
  name: string;
  value: number;
  category: 'Frontend' | 'Backend' | 'Database' | 'DevOps' | 'AI/ML' | 'Cloud' | 'Language';
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  isRemoving?: boolean;
  createdAt: number;
}

export enum AppSection {
  DASHBOARD = 'DASHBOARD',
  ARCHITECT = 'ARCHITECT',
  CHAT = 'CHAT',
  NEURAL_LINK = 'NEURAL_LINK',
  IMAGE_LAB = 'IMAGE_LAB',
  NEWS = 'NEWS',
  TRENDS = 'TRENDS',
  TASKS = 'TASKS',
  SUBSCRIPTION = 'SUBSCRIPTION'
}

export type FeedbackType = 'BUG' | 'FEATURE' | 'GENERAL';

export interface FeedbackSubmission {
  type: FeedbackType;
  subject: string;
  message: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
