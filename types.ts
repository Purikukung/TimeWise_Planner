
export enum Priority {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export enum Category {
  WORK = 'Work',
  PERSONAL = 'Personal',
  STUDY = 'Study',
  EXAM = 'Exam',
  SHOPPING = 'Shopping',
  GAME_QUEST = 'Game Quest',
  PAYMENT = 'Payment',
  OTHER = 'Other',
}

export enum FilterType {
  ALL = 'All',
  DAILY = 'Daily',
  WEEKLY = 'Weekly',
  MONTHLY = 'Monthly',
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // ISO String
  isCompleted: boolean;
  priority: Priority;
  category: Category;
}

// Interface for AI-generated task advice
export interface AITaskResponse {
  steps: string[];
  motivation: string;
}
