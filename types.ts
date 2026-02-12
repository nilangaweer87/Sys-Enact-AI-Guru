export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: Date;
  isPartial?: boolean;
}

export enum ConnectionState {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR',
}

export interface AudioVisualizerData {
  volume: number;
}

export type TicketPriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type TicketStatus = 'Open' | 'In Progress' | 'Escalated' | 'Resolved';

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  category: string; // Module (e.g., AA, FT)
  status: TicketStatus;
  createdBy: string;
  timestamp: number;
  slaDeadline: number;
}

export interface UserProfile {
  firstName: string;
  middleName: string;
  lastName: string;
  nameInFull: string;
  company: string;
  department: string;
  nic: string;
  empId: string;
  contact: string;
  title?: string;
  isAdmin?: boolean;
}