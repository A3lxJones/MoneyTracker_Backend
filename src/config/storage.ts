import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { logger } from '../utils/logger';

// Data directory path
const DATA_DIR = join(__dirname, '../../data');
const USERS_FILE = join(DATA_DIR, 'users.json');
const BACKUPS_DIR = join(DATA_DIR, 'backups');

// Ensure directories exist
export function initStorage(): void {
    if (!existsSync(DATA_DIR)) {
        mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!existsSync(BACKUPS_DIR)) {
        mkdirSync(BACKUPS_DIR, { recursive: true });
    }
    if (!existsSync(USERS_FILE)) {
        writeFileSync(USERS_FILE, JSON.stringify({ users: [] }, null, 2));
    }
    logger.info('✅ File storage initialized');
}

// User storage interface
export interface StoredUser {
    id: string;
    email: string;
    password_hash: string;
    name?: string;
    created_at: string;
    updated_at: string;
}

interface UsersData {
    users: StoredUser[];
}

// Read all users
export function getUsers(): StoredUser[] {
    try {
        const data = readFileSync(USERS_FILE, 'utf-8');
        const parsed: UsersData = JSON.parse(data);
        return parsed.users;
    } catch {
        return [];
    }
}

// Find user by email
export function findUserByEmail(email: string): StoredUser | undefined {
    const users = getUsers();
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

// Find user by ID
export function findUserById(id: string): StoredUser | undefined {
    const users = getUsers();
    return users.find((u) => u.id === id);
}

// Create new user
export function createUser(user: StoredUser): void {
    const users = getUsers();
    users.push(user);
    writeFileSync(USERS_FILE, JSON.stringify({ users }, null, 2));
}

// Update user
export function updateUser(id: string, updates: Partial<StoredUser>): StoredUser | undefined {
    const users = getUsers();
    const index = users.findIndex((u) => u.id === id);

    if (index === -1) return undefined;

    users[index] = { ...users[index], ...updates, updated_at: new Date().toISOString() };
    writeFileSync(USERS_FILE, JSON.stringify({ users }, null, 2));

    return users[index];
}

// Backup data interface
export interface BackupData {
    accounts: unknown[];
    transactions: unknown[];
    categories: unknown[];
    exportedAt: string;
    version: string;
}

// Save user backup
export function saveBackup(userId: string, data: BackupData): string {
    const filename = `${userId}_${Date.now()}.json`;
    const filepath = join(BACKUPS_DIR, filename);
    writeFileSync(filepath, JSON.stringify(data, null, 2));
    return filename;
}

// Get user backup
export function getBackup(userId: string, filename: string): BackupData | null {
    try {
        // Security: ensure filename belongs to user
        if (!filename.startsWith(userId)) {
            return null;
        }
        const filepath = join(BACKUPS_DIR, filename);
        if (!existsSync(filepath)) return null;
        const data = readFileSync(filepath, 'utf-8');
        return JSON.parse(data);
    } catch {
        return null;
    }
}

// List user backups
export function listBackups(userId: string): string[] {
    try {
        const { readdirSync } = require('fs');
        const files: string[] = readdirSync(BACKUPS_DIR);
        return files.filter((f: string) => f.startsWith(userId) && f.endsWith('.json'));
    } catch {
        return [];
    }
}
