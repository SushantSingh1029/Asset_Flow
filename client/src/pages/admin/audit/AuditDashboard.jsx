import React, { useState, useEffect } from 'react';
import PageHeader from '../../../components/ui/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { ShieldCheck, Target, AlertTriangle, FileText } from 'lucide-react';

const AuditDashboard = () => {
  return (
    <div className="space-y-6">
      <PageHeader title="Audit & Verification" description="Enterprise-wide physical asset auditing and compliance" />
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-blue-500 rounded-lg text-white"><ShieldCheck size={20} /></div>
            <div>
              <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Compliance Score</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">98%</h3>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-900/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-emerald-500 rounded-lg text-white"><Target size={20} /></div>
            <div>
              <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">Active Campaigns</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">3</h3>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-amber-500 rounded-lg text-white"><AlertTriangle size={20} /></div>
            <div>
              <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">Discrepancies</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">14</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-900/30">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-indigo-500 rounded-lg text-white"><FileText size={20} /></div>
            <div>
              <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">Completed</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">24</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Department Compliance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: 'Engineering', score: 99 },
                { name: 'HR', score: 100 },
                { name: 'Marketing', score: 92 },
                { name: 'Operations', score: 88 }
              ].map(dept => (
                <div key={dept.name} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{dept.name}</span>
                    <span className="font-medium">{dept.score}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${dept.score > 95 ? 'bg-green-500' : dept.score > 90 ? 'bg-amber-500' : 'bg-red-500'}`} 
                      style={{ width: `${dept.score}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-500 dark:text-gray-400 space-y-4">
              <div className="flex justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                <span>Campaign <strong>AC-001</strong> completed by John Doe</span>
                <span>2 hrs ago</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                <span>Asset <strong>LAP-042</strong> marked as MISPLACED</span>
                <span>5 hrs ago</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                <span>Campaign <strong>AC-002</strong> started in HR</span>
                <span>1 day ago</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AuditDashboard;
