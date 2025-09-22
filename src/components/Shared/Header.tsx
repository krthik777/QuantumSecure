import React from 'react';
import { LogOut, User } from 'lucide-react';
import { User as UserType } from '../../types';

interface HeaderProps {
  user: UserType;
  onLogout: () => void;
}

const roleColors = {
  patient: 'bg-blue-100 text-blue-800',
  reception: 'bg-green-100 text-green-800',
  doctor: 'bg-purple-100 text-purple-800',
  'ai-scientist': 'bg-orange-100 text-orange-800',
  admin: 'bg-red-100 text-red-800'
};

const roleLabels = {
  patient: 'Patient',
  reception: 'Reception',
  doctor: 'Doctor',
  'ai-scientist': 'AI Scientist',
  admin: 'Admin'
};

export default function Header({ user, onLogout }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">QS</span>
            </div>
            <h1 className="text-xl font-semibold text-gray-900">QuantumSecure MedCloud</h1>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${roleColors[user.role]}`}>
            {roleLabels[user.role]}
          </span>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <User className="w-4 h-4" />
            <span>{user.name}</span>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}