import React from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

function AnalyticsPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto bg-gray-50 p-8">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">Productivity Analytics</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4">Daily Metrics</h3>
                <p className="text-gray-600">Analytics dashboard coming soon</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4">Time Tracking</h3>
                <p className="text-gray-600">Track your productive hours</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AnalyticsPage;
