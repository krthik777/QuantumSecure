import React, { useState } from 'react';
import { Brain, Database, TrendingUp, RefreshCw, BarChart3, Target, CheckCircle } from 'lucide-react';
import StatCard from '../Shared/StatCard';
import { mockAIMetrics } from '../../services/mockData';

export default function AIScientistDashboard() {
  const [retraining, setRetraining] = useState(false);

  const handleRetrain = () => {
    setRetraining(true);
    setTimeout(() => setRetraining(false), 3000); // Simulate training
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Scientist Dashboard</h1>
          <p className="text-lg text-gray-600">Model performance and training data management.</p>
        </div>
        <button
          onClick={handleRetrain}
          disabled={retraining}
          className="flex items-center space-x-2 px-5 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-orange-400 transition-colors shadow-sm"
        >
          <RefreshCw className={`w-5 h-5 ${retraining ? 'animate-spin' : ''}`} />
          <span className="font-semibold">{retraining ? 'Training in Progress...' : 'Start New Training Job'}</span>
        </button>
      </div>

      {/* Model Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Model Accuracy"
          value={`${(mockAIMetrics.accuracy * 100).toFixed(1)}%`}
          icon={Target}
          color="green"
          trend={{ value: 2.1, isPositive: true }}
        />
        <StatCard
          title="Precision"
          value={`${(mockAIMetrics.precision * 100).toFixed(1)}%`}
          icon={TrendingUp}
          color="blue"
          trend={{ value: 1.5, isPositive: true }}
        />
        <StatCard
          title="Training Datasets"
          value={mockAIMetrics.totalDatasets.toLocaleString()}
          icon={Database}
          color="purple"
          trend={{ value: 5.2, isPositive: true }}
        />
        <StatCard
          title="F1 Score"
          value={mockAIMetrics.f1Score.toFixed(3)}
          icon={BarChart3}
          color="orange"
          trend={{ value: 3.1, isPositive: true }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Training Data Access */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Training Data</h2>
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-3">Available Datasets</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="font-medium text-gray-500">MRI:</span> 8,420</div>
                <div><span className="font-medium text-gray-500">CT:</span> 5,230</div>
                <div><span className="font-medium text-gray-500">X-Ray:</span> 1,770</div>
                <div><span className="font-medium text-gray-500">Ultrasound:</span> 890</div>
              </div>
            </div>
            
            <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg">
              <div className="flex">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-semibold text-green-800">Data Privacy Compliant</h3>
                  <p className="text-sm text-green-700">All datasets are fully anonymized.</p>
                </div>
              </div>
            </div>

            <button className="w-full px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
              Request New Dataset Batch
            </button>
          </div>
        </div>

        {/* Model Performance Metrics */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Performance Metrics</h2>
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-4">CVF Classification Accuracy</h3>
              <div className="space-y-3">
                {[
                  { level: 'CVF Level 0-1', accuracy: 96.2 },
                  { level: 'CVF Level 2-3', accuracy: 94.8 },
                  { level: 'CVF Level 4-5', accuracy: 92.1 }
                ].map((item) => (
                  <div key={item.level} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">{item.level}</span>
                    <div className="flex items-center space-x-3 w-1/2">
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${item.accuracy}%` }} />
                      </div>
                      <span className="text-sm font-bold text-gray-700">{item.accuracy}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
              <h3 className="text-sm font-semibold text-blue-800">Last Training Session</h3>
              <p className="text-sm text-blue-700">Completed on {mockAIMetrics.lastTrainingDate} (Duration: 4.2 hours)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Model Analysis */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Model Analysis Visualizations</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h3 className="font-semibold text-gray-800 mb-3">ROC Curve</h3>
            <div className="bg-gray-100 rounded-lg h-80 flex items-center justify-center p-4">
              <img src="https://placehold.co/600x400/E2E8F0/4A5568?text=ROC+Curve" alt="ROC Curve Placeholder" className="w-full h-full object-cover rounded-md" />
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-3">Confusion Matrix</h3>
            <div className="bg-gray-100 rounded-lg h-80 flex items-center justify-center p-4">
              <img src="https://placehold.co/600x400/E2E8F0/4A5568?text=Confusion+Matrix" alt="Confusion Matrix Placeholder" className="w-full h-full object-cover rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
