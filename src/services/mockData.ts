import { User, Patient, Scan, AuditEvent, AIMetrics, ComplianceItem, SystemHealth } from '../types';

export const mockUsers: User[] = [
  { id: '1', name: 'John Patient', email: 'john@example.com', role: 'patient' },
  { id: '2', name: 'Sarah Reception', email: 'sarah@hospital.com', role: 'reception' },
  { id: '3', name: 'Dr. Michael Chen', email: 'mchen@hospital.com', role: 'doctor' },
  { id: '4', name: 'Dr. AI Researcher', email: 'ai@research.com', role: 'ai-scientist' },
  { id: '5', name: 'Admin Johnson', email: 'admin@system.com', role: 'admin' }
];

export const mockPatients: Patient[] = [
  {
    id: '1',
    name: 'John Patient',
    email: 'john@example.com',
    consentSettings: {
      allowScanSharing: true,
      allowAITraining: false
    }
  },
  {
    id: '2',
    name: 'Alice Smith',
    email: 'alice@example.com',
    consentSettings: {
      allowScanSharing: false,
      allowAITraining: true
    }
  }
];

export const mockScans: Scan[] = [
  {
    id: '1',
    patientId: '1',
    patientName: 'John Patient',
    type: 'MRI',
    date: '2024-01-15',
    hospital: 'General Hospital',
    cvfScore: 4.2,
    status: 'pending',
    urgency: 'high'
  },
  {
    id: '2',
    patientId: '2',
    patientName: 'Alice Smith',
    type: 'CT',
    date: '2024-01-14',
    hospital: 'City Medical Center',
    cvfScore: 2.1,
    status: 'reviewing',
    urgency: 'medium',
    doctorId: '3',
    doctorName: 'Dr. Michael Chen'
  },
  {
    id: '3',
    patientId: '1',
    patientName: 'John Patient',
    type: 'X-Ray',
    date: '2024-01-13',
    hospital: 'General Hospital',
    cvfScore: 1.5,
    status: 'completed',
    urgency: 'low',
    doctorId: '3',
    doctorName: 'Dr. Michael Chen'
  }
];

export const mockAuditEvents: AuditEvent[] = [
  {
    id: '1',
    timestamp: '2024-01-15T10:30:00Z',
    action: 'Scan Access',
    user: 'Dr. Michael Chen',
    userRole: 'doctor',
    details: 'Accessed MRI scan for John Patient'
  },
  {
    id: '2',
    timestamp: '2024-01-15T09:15:00Z',
    action: 'Upload',
    user: 'Sarah Reception',
    userRole: 'reception',
    details: 'Uploaded new MRI scan for John Patient'
  },
  {
    id: '3',
    timestamp: '2024-01-14T14:20:00Z',
    action: 'Consent Update',
    user: 'John Patient',
    userRole: 'patient',
    details: 'Updated scan sharing preferences'
  }
];

export const mockAIMetrics: AIMetrics = {
  accuracy: 0.94,
  precision: 0.92,
  recall: 0.91,
  f1Score: 0.915,
  lastTrainingDate: '2024-01-10',
  totalDatasets: 15420
};

export const mockComplianceItems: ComplianceItem[] = [
  {
    id: '1',
    category: 'HIPAA',
    item: 'Patient data encryption',
    status: 'compliant',
    lastCheck: '2024-01-15'
  },
  {
    id: '2',
    category: 'GDPR',
    item: 'Consent management',
    status: 'compliant',
    lastCheck: '2024-01-15'
  },
  {
    id: '3',
    category: 'Security',
    item: 'Access control policies',
    status: 'warning',
    lastCheck: '2024-01-14'
  }
];

export const mockSystemHealth: SystemHealth = {
  storage: {
    used: 750,
    total: 1000,
    percentage: 75
  },
  blockchainNodes: {
    active: 8,
    total: 10
  },
  encryptionService: 'online'
};