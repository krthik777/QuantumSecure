import React, { useState } from 'react';
import { Shield, Users, AlertTriangle, CheckCircle, Database, Activity, Eye, Settings, Plus } from 'lucide-react';
import StatCard from '../Shared/StatCard';
import { mockAuditEvents, mockComplianceItems, mockSystemHealth, mockUsers } from '../../services/mockData';

export default function AdminDashboard() {
  const [selectedTab, setSelectedTab] = useState('overview');

  const complianceScore = mockComplianceItems.reduce((acc, item) => {
    return acc + (item.status === 'compliant' ? 1 : 0);
  }, 0) / mockComplianceItems.length * 100;

  const tabs = [
    { id: 'overview', name: 'Overview', icon: Activity },
    { id: 'users', name: 'User Management', icon: Users },
    { id: 'compliance', name: 'Compliance', icon: Shield },
    { id: 'audit', name: 'Audit Logs', icon: Eye },
    { id: 'settings', name: 'System Settings', icon: Settings },
  ];

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'doctor': return 'bg-purple-100 text-purple-800';
      case 'reception': return 'bg-green-100 text-green-800';
      case 'ai-scientist': return 'bg-orange-100 text-orange-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };
  
  const getStatusPill = (status: string) => {
    switch (status) {
      case 'compliant': return <div className="flex items-center space-x-2"><CheckCircle className="w-5 h-5 text-green-500" /> <span className="font-medium text-green-700">Compliant</span></div>;
      case 'warning': return <div className="flex items-center space-x-2"><AlertTriangle className="w-5 h-5 text-yellow-500" /> <span className="font-medium text-yellow-700">Warning</span></div>;
      case 'violation': return <div className="flex items-center space-x-2"><AlertTriangle className="w-5 h-5 text-red-500" /> <span className="font-medium text-red-700">Violation</span></div>;
      default: return null;
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">System Administration</h1>
        <p className="text-lg text-gray-600">Comprehensive system oversight and compliance management.</p>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl shadow-md p-2">
        <nav className="flex space-x-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`flex-1 py-2 px-4 rounded-lg font-semibold text-sm flex items-center justify-center space-x-2 transition-colors ${
                selectedTab === tab.id
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-8">
        {selectedTab === 'overview' && (
          <div className="space-y-8">
            {/* System Health Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="System Health" value="Online" icon={Activity} color="green" />
              <StatCard title="Active Users" value={mockUsers.length} icon={Users} color="blue" />
              <StatCard title="Compliance" value={`${complianceScore.toFixed(0)}%`} icon={Shield} color={complianceScore > 90 ? 'green' : 'yellow'} />
              <StatCard title="Storage Used" value={`${mockSystemHealth.storage.percentage}%`} icon={Database} color="purple" />
            </div>

            {/* System Status */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">System Status</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-3"><CheckCircle className="w-6 h-6 text-green-500" /> <span className="font-semibold text-gray-800">Blockchain Nodes</span></div>
                    <span className="font-bold text-green-700">{mockSystemHealth.blockchainNodes.active}/{mockSystemHealth.blockchainNodes.total} Active</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-3"><CheckCircle className="w-6 h-6 text-green-500" /> <span className="font-semibold text-gray-800">Encryption Service</span></div>
                    <span className="font-bold text-green-700 capitalize">{mockSystemHealth.encryptionService}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                    <div className="flex items-center space-x-3"><AlertTriangle className="w-6 h-6 text-yellow-500" /> <span className="font-semibold text-gray-800">Storage Usage</span></div>
                    <span className="font-bold text-yellow-700">{mockSystemHealth.storage.used}GB / {mockSystemHealth.storage.total}GB</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Critical Activity</h2>
                <div className="space-y-3">
                  {mockAuditEvents.slice(0, 5).map((event) => (
                    <div key={event.id} className="flex items-start space-x-4 p-3">
                      <div className="w-3 h-3 bg-blue-500 rounded-full mt-1.5" />
                      <div>
                        <p className="font-medium text-gray-800">{event.action}</p>
                        <p className="text-sm text-gray-600">{event.details} by <span className="font-semibold">{event.user}</span></p>
                        <p className="text-xs text-gray-400 mt-1">{new Date(event.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'users' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">User Management</h2>
              <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                <Plus className="w-5 h-5" /> <span>Add New User</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3">User</th>
                    <th scope="col" className="px-6 py-3">Role</th>
                    <th scope="col" className="px-6 py-3">Status</th>
                    <th scope="col" className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockUsers.map((user) => (
                    <tr key={user.id} className="bg-white border-b hover:bg-gray-50">
                      <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                        <div className="font-bold">{user.name}</div>
                        <div className="font-normal text-gray-500">{user.email}</div>
                      </th>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full font-semibold text-xs ${getRoleColor(user.role)}`}>
                          {user.role.replace('-', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 rounded-full font-semibold text-xs bg-green-100 text-green-800">Active</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <a href="#" className="font-medium text-blue-600 hover:underline mr-4">Edit</a>
                        <a href="#" className="font-medium text-red-600 hover:underline">Suspend</a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedTab === 'compliance' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Compliance Dashboard</h2>
            <div className="space-y-4">
              {mockComplianceItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <div className="flex items-center space-x-3">
                      <span className={`px-3 py-1 rounded-full font-semibold text-xs ${getRoleColor(item.category)}`}>{item.category}</span>
                      <h3 className="font-semibold text-gray-800">{item.item}</h3>
                    </div>
                    <p className="text-sm text-gray-500 mt-1 ml-1">Last check: {item.lastCheck}</p>
                  </div>
                  {getStatusPill(item.status)}
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTab === 'audit' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Blockchain Audit Logs</h2>
            <div className="space-y-3">
              {mockAuditEvents.map((event) => (
                <div key={event.id} className="p-4 border-l-4 border-blue-500 bg-blue-50 rounded-r-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-800">{event.action}</span>
                    <span className="text-sm text-gray-500">{new Date(event.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{event.details}</p>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>USER: <span className="font-medium text-gray-700">{event.user} ({event.userRole})</span></span>
                    <span>EVENT ID: <span className="font-mono text-gray-700">{event.id}</span></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {selectedTab === 'settings' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">System Settings</h2>
            <p className="text-center text-gray-500">System settings placeholder.</p>
          </div>
        )}
      </div>
    </div>
  );
}
