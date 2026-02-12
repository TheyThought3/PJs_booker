export enum Role {
  EMPLOYEE = 'EMPLOYEE',
  MANAGER = 'MANAGER',
}

export interface User {
  id: string;
  name: string;
  role: Role;
  phoneNumber: string;
  password?: string;
  // Avatar removed
}

export interface DailyStatus {
  isAvailable: boolean; // Main toggle for weekdays
  morning?: boolean;    // Specific for weekends
  night?: boolean;      // Specific for weekends
}

// Global store: Record<UserId, Record<DateString, DailyStatus>>
export type BookingState = Record<string, Record<string, DailyStatus>>;

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}