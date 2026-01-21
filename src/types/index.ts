// Account Types
export interface Account {
    id: string;
    name: string;
    type: AccountType;
    balance: number;
    currency: string;
    description?: string;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}

export type AccountType =
    | 'checking'
    | 'savings'
    | 'investment'
    | 'cash'
    | 'credit_card'
    | 'other';

// Category Types
export interface Category {
    id: string;
    name: string;
    type: CategoryType;
    color?: string;
    icon?: string;
}

export type CategoryType = 'income' | 'expense';

// Transaction Types
export interface Transaction {
    id: string;
    account_id: string;
    category_id: string;
    amount: number;
    type: TransactionType;
    description?: string;
    transaction_date: Date;
    created_at: Date;
    updated_at: Date;
}

export type TransactionType = 'income' | 'expense';

// Monthly Report Types
export interface MonthlyReport {
    id: string;
    month_year: string; // 'YYYY-MM'
    total_income: number;
    total_expenses: number;
    net_savings: number;
    account_balances: Record<string, number>;
    created_at: Date;
}

// User Types
export interface User {
    id: string;
    email: string;
    password_hash: string;
    name?: string;
    created_at: Date;
    updated_at: Date;
}

// API Response Types
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: {
        message: string;
        stack?: string;
    };
    meta?: {
        page?: number;
        limit?: number;
        total?: number;
    };
}

// Pagination Types
export interface PaginationParams {
    page: number;
    limit: number;
}

export interface PaginatedResult<T> {
    data: T[];
    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}