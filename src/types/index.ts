export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export type UserRole = 'patient' | 'reception' | 'doctor' | 'ai-scientist' | 'admin';

export interface Patient {
  id: string;
  name: string;
  email: string;
  consentSettings: {
    allowScanSharing: boolean;
    allowAITraining: boolean;
  };
}

export interface Scan {
  id: string;
  patientId: string;
  patientName: string;
  type: 'MRI' | 'CT' | 'X-Ray' | 'Ultrasound';
  date: string;
  hospital: string;
  cvfScore: number;
  status: 'pending' | 'reviewing' | 'completed';
  urgency: 'low' | 'medium' | 'high' | 'critical';
  doctorId?: string;
  doctorName?: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  userRole: UserRole;
  details: string;
}

export interface AIMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  lastTrainingDate: string;
  totalDatasets: number;
}

export interface ComplianceItem {
  id: string;
  category: 'HIPAA' | 'GDPR' | 'Security';
  item: string;
  status: 'compliant' | 'warning' | 'violation';
  lastCheck: string;
}

export interface SystemHealth {
  storage: {
    used: number;
    total: number;
    percentage: number;
  };
  blockchainNodes: {
    active: number;
    total: number;
  };
  encryptionService: 'online' | 'offline' | 'degraded';
}