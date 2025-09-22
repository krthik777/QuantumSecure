import React, { useState } from 'react';
import { Stethoscope, Eye, Clock, Share, FileText, AlertTriangle, Brain, X, CheckCircle } from 'lucide-react';
import StatCard from '../Shared/StatCard';
import { mockScans } from '../../services/mockData';
import { Scan } from '../../types';

export default function DoctorDashboard() {
  const [selectedScan, setSelectedScan] = useState<Scan | null>(null);
  const [showReferralModal, setShowReferralModal] = useState(false);

  const myScans = mockScans.filter(scan => scan.doctorId === '3' || !scan.doctorId);
  const pendingReview = myScans.filter(scan => scan.status === 'pending');
  const highUrgency = myScans.filter(scan => scan.urgency === 'high' || scan.urgency === 'critical');

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  const handleReferral = () => {
    setShowReferralModal(false);
    // Handle referral logic
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Doctor's Dashboard</h1>
        <p className="text-lg text-gray-600">Clinical decision support and patient management.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Pending Review" value={pendingReview.length} icon={Clock} color="yellow" />
        <StatCard title="High Priority" value={highUrgency.length} icon={AlertTriangle} color="red" />
        <StatCard title="My Patients" value={myScans.length} icon={Stethoscope} color="blue" />
        <StatCard title="AI Accuracy" value="94%" icon={Brain} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Triage Inbox */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Triage Inbox</h2>
          <div className="space-y-3">
            {myScans.sort((a, b) => b.cvfScore - a.cvfScore).map((scan) => (
              <button
                key={scan.id}
                onClick={() => setSelectedScan(scan)}
                className={`w-full p-4 border rounded-lg text-left transition-all ${selectedScan?.id === scan.id ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50'}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-800">{scan.patientName}</h3>
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getUrgencyColor(scan.urgency)}`}>
                    {scan.urgency.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>{scan.type}</span>
                  <span className="font-bold text-blue-600">CVF: {scan.cvfScore}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Scan Viewer */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Scan Viewer</h2>
          {selectedScan ? (
            <div className="space-y-6">
              <div className="bg-gray-900 rounded-lg aspect-[16/10] flex items-center justify-center text-white relative">
                <p>DICOM Viewer Placeholder</p>
                <div className="absolute top-4 left-4">
                  <h3 className="text-lg font-bold">{selectedScan.patientName}</h3>
                  <p className="text-sm text-gray-300">{selectedScan.type} - {selectedScan.date}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2 flex items-center"><Brain className="w-5 h-5 mr-2"/> AI Analysis</h4>
                  <p className="text-sm text-blue-800">Potential abnormality detected in the upper-left quadrant.</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">Confidence Score</h4>
                  <p className="text-2xl font-bold text-green-800">94%</p>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">Case Notes</h4>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={4}
                  placeholder="Enter your diagnostic notes here..."
                />
              </div>
              <div className="flex items-center justify-end space-x-4">
                <button
                  onClick={() => setShowReferralModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Share className="w-5 h-5" />
                  <span>Refer Patient</span>
                </button>
                <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <CheckCircle className="w-5 h-5" />
                  <span>Mark as Reviewed</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg aspect-[16/10] flex items-center justify-center">
              <div className="text-center text-gray-500">
                <Eye className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-semibold">Select a scan from the inbox to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Referral Modal */}
      {showReferralModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Refer Patient</h2>
              <button onClick={() => setShowReferralModal(false)} className="p-2 rounded-full hover:bg-gray-100">
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Specialist or Hospital</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Dr. Emily Carter @ Mercy General"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Referral Notes</label>
                <textarea
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg resize-none"
                  rows={4}
                  placeholder="Include reason for referral and relevant details..."
                />
              </div>
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <AlertTriangle className="h-5 w-5 text-yellow-400" aria-hidden="true" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-yellow-700">
                      Patient consent is required for sharing data outside the QuantumSecure network.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end space-x-4 mt-8">
              <button
                onClick={() => setShowReferralModal(false)}
                className="px-5 py-2 text-gray-800 font-semibold border border-gray-300 rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleReferral}
                className="px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 shadow-sm"
              >
                Send Referral
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
