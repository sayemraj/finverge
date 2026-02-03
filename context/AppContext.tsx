import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import {
  loadTransactions,
  saveTransactions,
  loadClients,
  saveClients,
  loadTasks,
  saveTasks,
  loadUserProfile,
  saveUserProfile,
  initializeUserProfile,
} from '../utils/storage';
import { Transaction, Client, Task, UserProfile, CategorySpending, MonthlyData } from '../types';
import { Colors } from '../constants/theme';

interface AppState {
  transactions: Transaction[];
  clients: Client[];
  tasks: Task[];
  userProfile: UserProfile | null;
  isLoading: boolean;
}

interface AppContextType extends AppState {
  // Transaction actions
  addTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;

  // Client actions
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => Promise<void>;
  updateClient: (id: string, updates: Partial<Client>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  getClientById: (id: string) => Client | undefined;

  // Task actions
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskComplete: (id: string) => Promise<void>;
  getTaskById: (id: string) => Task | undefined;

  // Computed values
  getNetBalance: () => number;
  getMonthlySpend: () => number;
  getMonthlyIncome: () => number;
  getCategorySpending: () => CategorySpending[];
  getMonthlyData: () => MonthlyData[];
  getRecentTransactions: (limit?: number) => Transaction[];
  getBudgetAlerts: () => { category: string; percentage: number; limit: number }[];
  getTotalPipelineValue: () => number;

  // Profile actions
  addXP: (amount: number) => Promise<void>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

const CATEGORY_COLORS: Record<string, string> = {
  Food: Colors.emerald,
  Transport: Colors.mint,
  Shopping: Colors.warning,
  Entertainment: Colors.danger,
  Bills: Colors.emeraldLight,
  Health: Colors.mintLight,
  Other: Colors.mintPale,
  Salary: Colors.success,
  Freelance: Colors.mint,
  Investment: Colors.emerald,
  Gift: Colors.gold,
};

const BUDGET_LIMITS: Record<string, number> = {
  Food: 500,
  Transport: 300,
  Shopping: 400,
  Entertainment: 200,
  Bills: 1500,
  Health: 300,
  Other: 200,
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>({
    transactions: [],
    clients: [],
    tasks: [],
    userProfile: null,
    isLoading: true,
  });

  // Load initial data
  const refreshData = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));

    try {
      const [transactions, clients, tasks, profile] = await Promise.all([
        loadTransactions(),
        loadClients(),
        loadTasks(),
        initializeUserProfile(),
      ]);

      // Initialize with sample data if empty
      let finalClients = clients;
      let finalTasks = tasks;

      if (clients.length === 0) {
        finalClients = [
          {
            id: '1',
            name: 'John Alexander Smith',
            email: 'john@example.com',
            phone: '+1 234 567 8900',
            company: 'Tech Corp',
            dealValue: 15000,
            status: 'lead',
            notes: 'Interested in premium package',
            createdAt: new Date(),
          },
          {
            id: '2',
            name: 'Sarah Marie Johnson',
            email: 'sarah@startup.com',
            phone: '+1 345 678 9012',
            company: 'Startup Inc',
            dealValue: 25000,
            status: 'lead',
            notes: 'Looking for enterprise solution',
            createdAt: new Date(),
          },
          {
            id: '3',
            name: 'Michael David Chen',
            email: 'michael@enterprise.com',
            phone: '+1 456 789 0123',
            company: 'Enterprise Ltd',
            dealValue: 50000,
            status: 'in_progress',
            notes: 'Negotiating contract terms',
            createdAt: new Date(),
          },
        ] as Client[];
        await saveClients(finalClients);
      }

      if (tasks.length === 0) {
        finalTasks = [
          {
            id: '1',
            title: 'Send Contract to Client A',
            description: 'Prepare and send the final contract for review',
            priority: 'high',
            completed: false,
            clientId: '1',
            createdAt: new Date(),
          },
          {
            id: '2',
            title: 'Schedule Kickoff Meeting',
            description: 'Set up initial meeting with new client team',
            priority: 'medium',
            completed: false,
            clientId: '3',
            createdAt: new Date(),
          },
          {
            id: '3',
            title: 'Follow up on Lead B',
            description: 'Send follow-up email to interested prospect',
            priority: 'low',
            completed: false,
            clientId: '2',
            createdAt: new Date(),
          },
        ] as Task[];
        await saveTasks(finalTasks);
      }

      setState({
        transactions,
        clients: finalClients,
        tasks: finalTasks,
        userProfile: profile,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error loading data:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Transaction actions
  const addTransaction = useCallback(async (transactionData: Omit<Transaction, 'id' | 'date'>) => {
    const newTransaction: Transaction = {
      ...transactionData,
      id: Date.now().toString(),
      date: new Date(),
    };

    const updatedTransactions = [newTransaction, ...state.transactions];
    await saveTransactions(updatedTransactions);

    // Add XP for logging transaction
    const xpGain = transactionData.type === 'income' ? 50 : 25;

    setState(prev => ({
      ...prev,
      transactions: updatedTransactions,
    }));

    await addXP(xpGain);
  }, [state.transactions]);

  const deleteTransaction = useCallback(async (id: string) => {
    const updatedTransactions = state.transactions.filter(t => t.id !== id);
    await saveTransactions(updatedTransactions);
    setState(prev => ({ ...prev, transactions: updatedTransactions }));
  }, [state.transactions]);

  // Client actions
  const addClient = useCallback(async (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient: Client = {
      ...clientData,
      id: Date.now().toString(),
      createdAt: new Date(),
    };

    const updatedClients = [newClient, ...state.clients];
    await saveClients(updatedClients);
    setState(prev => ({ ...prev, clients: updatedClients }));

    // Add XP for adding client
    await addXP(30);
  }, [state.clients]);

  const updateClient = useCallback(async (id: string, updates: Partial<Client>) => {
    const updatedClients = state.clients.map(c =>
      c.id === id ? { ...c, ...updates } : c
    );
    await saveClients(updatedClients);
    setState(prev => ({ ...prev, clients: updatedClients }));
  }, [state.clients]);

  const deleteClient = useCallback(async (id: string) => {
    const updatedClients = state.clients.filter(c => c.id !== id);
    await saveClients(updatedClients);
    setState(prev => ({ ...prev, clients: updatedClients }));
  }, [state.clients]);

  const getClientById = useCallback((id: string) => {
    return state.clients.find(c => c.id === id);
  }, [state.clients]);

  // Task actions
  const addTask = useCallback(async (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: Date.now().toString(),
      createdAt: new Date(),
    };

    const updatedTasks = [newTask, ...state.tasks];
    await saveTasks(updatedTasks);
    setState(prev => ({ ...prev, tasks: updatedTasks }));

    // Add XP for adding task
    await addXP(15);
  }, [state.tasks]);

  const updateTask = useCallback(async (id: string, updates: Partial<Task>) => {
    const updatedTasks = state.tasks.map(t =>
      t.id === id ? { ...t, ...updates } : t
    );
    await saveTasks(updatedTasks);
    setState(prev => ({ ...prev, tasks: updatedTasks }));
  }, [state.tasks]);

  const deleteTask = useCallback(async (id: string) => {
    const updatedTasks = state.tasks.filter(t => t.id !== id);
    await saveTasks(updatedTasks);
    setState(prev => ({ ...prev, tasks: updatedTasks }));
  }, [state.tasks]);

  const toggleTaskComplete = useCallback(async (id: string) => {
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;

    const wasCompleted = task.completed;
    const updatedTasks = state.tasks.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    await saveTasks(updatedTasks);
    setState(prev => ({ ...prev, tasks: updatedTasks }));

    // Add XP and update stats for completing task
    if (!wasCompleted) {
      await addXP(40);
      if (state.userProfile) {
        const updatedProfile = {
          ...state.userProfile,
          tasksCompleted: state.userProfile.tasksCompleted + 1,
        };
        await saveUserProfile(updatedProfile);
        setState(prev => ({ ...prev, userProfile: updatedProfile }));
      }
    }
  }, [state.tasks, state.userProfile]);

  const getTaskById = useCallback((id: string) => {
    return state.tasks.find(t => t.id === id);
  }, [state.tasks]);

  // Computed values
  const getNetBalance = useCallback(() => {
    return state.transactions.reduce((total, t) => {
      return t.type === 'income' ? total + t.amount : total - t.amount;
    }, 0);
  }, [state.transactions]);

  const getMonthlySpend = useCallback(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    return state.transactions
      .filter(t => t.type === 'expense' && new Date(t.date) >= startOfMonth)
      .reduce((total, t) => total + t.amount, 0);
  }, [state.transactions]);

  const getMonthlyIncome = useCallback(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    return state.transactions
      .filter(t => t.type === 'income' && new Date(t.date) >= startOfMonth)
      .reduce((total, t) => total + t.amount, 0);
  }, [state.transactions]);

  const getCategorySpending = useCallback((): CategorySpending[] => {
    const categoryTotals: Record<string, number> = {};

    state.transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      });

    const total = Object.values(categoryTotals).reduce((sum, val) => sum + val, 0);

    return Object.entries(categoryTotals)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
        color: CATEGORY_COLORS[category] || Colors.mint,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [state.transactions]);

  const getMonthlyData = useCallback((): MonthlyData[] => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const result: MonthlyData[] = [];

    // Get last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = months[date.getMonth()];

      const monthTransactions = state.transactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === date.getMonth() && tDate.getFullYear() === date.getFullYear();
      });

      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const expense = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      result.push({ month, income: income / 10, expense: expense / 10 }); // Scale for chart
    }

    return result;
  }, [state.transactions]);

  const getRecentTransactions = useCallback((limit = 5) => {
    return state.transactions.slice(0, limit);
  }, [state.transactions]);

  const getBudgetAlerts = useCallback(() => {
    const categorySpending = getCategorySpending();
    const alerts: { category: string; percentage: number; limit: number }[] = [];

    categorySpending.forEach(({ category, amount }) => {
      const limit = BUDGET_LIMITS[category];
      if (limit) {
        const percentage = (amount / limit) * 100;
        if (percentage >= 80) {
          alerts.push({ category, percentage: Math.round(percentage), limit });
        }
      }
    });

    return alerts;
  }, [getCategorySpending]);

  const getTotalPipelineValue = useCallback(() => {
    return state.clients.reduce((sum, c) => sum + c.dealValue, 0);
  }, [state.clients]);

  // Profile actions
  const addXP = useCallback(async (amount: number) => {
    if (!state.userProfile) return;

    let newXP = state.userProfile.xp + amount;
    let newLevel = state.userProfile.level;
    const xpPerLevel = 5000;

    // Check for level up
    while (newXP >= xpPerLevel) {
      newXP -= xpPerLevel;
      newLevel++;
    }

    // Calculate total saved from income - expense
    const totalSaved = state.transactions.reduce((total, t) => {
      return t.type === 'income' ? total + t.amount : total - t.amount;
    }, 0);

    const updatedProfile: UserProfile = {
      ...state.userProfile,
      xp: newXP,
      level: newLevel,
      totalSaved: Math.max(0, totalSaved),
    };

    // Check for achievement unlocks
    const achievements = [...state.userProfile.achievements];

    // Saving Sensei - Save $10,000
    if (totalSaved >= 10000 && !achievements.find(a => a.id === '1')?.unlocked) {
      const idx = achievements.findIndex(a => a.id === '1');
      if (idx !== -1) {
        achievements[idx] = { ...achievements[idx], unlocked: true, unlockedAt: new Date() };
      }
    }

    // Productivity Pro - Complete 50 tasks
    if (updatedProfile.tasksCompleted >= 50 && !achievements.find(a => a.id === '2')?.unlocked) {
      const idx = achievements.findIndex(a => a.id === '2');
      if (idx !== -1) {
        achievements[idx] = { ...achievements[idx], unlocked: true, unlockedAt: new Date() };
      }
    }

    updatedProfile.achievements = achievements;

    await saveUserProfile(updatedProfile);
    setState(prev => ({ ...prev, userProfile: updatedProfile }));
  }, [state.userProfile, state.transactions]);

  const value: AppContextType = {
    ...state,
    addTransaction,
    deleteTransaction,
    addClient,
    updateClient,
    deleteClient,
    getClientById,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    getTaskById,
    getNetBalance,
    getMonthlySpend,
    getMonthlyIncome,
    getCategorySpending,
    getMonthlyData,
    getRecentTransactions,
    getBudgetAlerts,
    getTotalPipelineValue,
    addXP,
    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
