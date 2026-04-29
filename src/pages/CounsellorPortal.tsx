import React from 'react';
import { Users, MessageSquare, GitBranch, FileText } from 'lucide-react';
import Inbox from './Inbox';
import { Card } from '../components/Card';

const CounsellorPortal: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f1115]">
      <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Counsellor Portal</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Assigned students, pipeline updates, application notes, and live inbox in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Assigned Students</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">24</p>
            <Users className="w-4 h-4 text-blue-500 mt-1" />
          </Card>
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Open Chats</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">8</p>
            <MessageSquare className="w-4 h-4 text-violet-500 mt-1" />
          </Card>
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Pipeline in Progress</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">12</p>
            <GitBranch className="w-4 h-4 text-emerald-500 mt-1" />
          </Card>
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Applications to Review</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">5</p>
            <FileText className="w-4 h-4 text-amber-500 mt-1" />
          </Card>
        </div>

        <Inbox />
      </div>
    </div>
  );
};

export default CounsellorPortal;
