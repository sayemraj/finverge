// Transaction Types
export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  icon: string;
  date: Date;
}

export interface Budget {
  category: string;
  limit: number;
  spent: number;
  icon: string;
}

// CRM Types
export type ClientStatus = 'lead' | 'in_progress' | 'completed';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  dealValue: number;
  status: ClientStatus;
  notes: string;
  createdAt: Date;
  avatar?: string;
}

// Task Types
export type TaskPriority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  completed: boolean;
  dueDate?: Date;
  clientId?: string;
  createdAt: Date;
}

// Gamification Types
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  unlocked: boolean;
  unlockedAt?: Date;
}

export interface UserProfile {
  name: string;
  level: number;
  xp: number;
  totalSaved: number;
  tasksCompleted: number;
  avatar: string;
  achievements: Achievement[];
}

// Analytics Types
export interface CategorySpending {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface MonthlyData {
  month: string;
  income: number;
  expense: number;
}

// Onboarding Checklist
export interface OnboardingStep {
  id: string;
  title: string;
  completed: boolean;
  order: number;
}
