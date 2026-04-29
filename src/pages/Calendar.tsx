import React, { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Globe, Bell } from 'lucide-react';

interface Deadline {
  id: string;
  university: string;
  program: string;
  country: string;
  type: 'Application' | 'Scholarship' | 'Visa';
  date: Date;
}

const MOCK_DEADLINES: Deadline[] = [
  { id: '1', university: 'University of Toronto', program: 'MSc Computer Science', country: 'Canada', type: 'Application', date: new Date(new Date().getFullYear(), new Date().getMonth(), 15) },
  { id: '2', university: 'Imperial College London', program: 'MBA (Fall Intake)', country: 'UK', type: 'Scholarship', date: new Date(new Date().getFullYear(), new Date().getMonth(), Math.min(28, new Date().getDate() + 5)) },
  { id: '3', university: 'University of Melbourne', program: 'BSc Data Science', country: 'Australia', type: 'Visa', date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 10) },
  { id: '4', university: 'Stanford University', program: 'MS Engineering', country: 'USA', type: 'Application', date: new Date(new Date().getFullYear(), new Date().getMonth(), 5) }, // Past date usually
];

const Calendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  const getDeadlinesForDay = (day: number) => {
    return MOCK_DEADLINES.filter(d => 
      d.date.getDate() === day && 
      d.date.getMonth() === month && 
      d.date.getFullYear() === year
    );
  };

  const getDeadlineColor = (type: string) => {
    switch (type) {
      case 'Application': return 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400';
      case 'Scholarship': return 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400';
      case 'Visa': return 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <PageHeader title="Global Deadlines" subtitle="Track university application, scholarship, and visa deadlines globally." />
        <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
          <CalendarIcon size={18} /> Add Deadline
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sidebar Alerts */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-900 border-indigo-100 dark:border-indigo-800">
            <h3 className="text-sm font-bold text-indigo-900 dark:text-indigo-300 mb-4 flex items-center">
              <Bell className="w-4 h-4 mr-2 text-indigo-500" /> Upcoming Deadlines (30 Days)
            </h3>
            <div className="space-y-3">
              {MOCK_DEADLINES.filter(d => d.date >= new Date() && d.date <= new Date(new Date().setDate(new Date().getDate() + 30))).map(deadline => (
                <div key={deadline.id} className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-bold text-gray-900 dark:text-white truncate pr-2">{deadline.university}</span>
                    <span className="text-[10px] text-gray-500 bg-gray-50 dark:bg-gray-700 px-1.5 py-0.5 rounded whitespace-nowrap">
                      {deadline.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 mb-2 truncate">{deadline.program}</p>
                  <div className="flex gap-1.5">
                    <Badge variant={deadline.type === 'Application' ? 'error' : deadline.type === 'Scholarship' ? 'warning' : 'info'}>{deadline.type}</Badge>
                    <div className="text-[9px] flex items-center text-gray-400"><Globe size={10} className="mr-0.5"/> {deadline.country}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Main Calendar View */}
        <div className="lg:col-span-3">
          <Card className="p-0 overflow-hidden">
            {/* Header Controls */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                {monthName} {year}
              </h2>
              <div className="flex bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-1">
                <button onClick={prevMonth} className="px-3 py-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-300">
                  <ChevronLeft size={18} />
                </button>
                <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-gray-700 dark:text-gray-200 border-x border-gray-200 dark:border-gray-700">
                  Today
                </button>
                <button onClick={nextMonth} className="px-3 py-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-300">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-7 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="py-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {day}
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-7 auto-rows-fr">
              {Array.from({ length: 42 }).map((_, index) => {
                const dayNumber = index - firstDay + 1;
                const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth;
                const isToday = isCurrentMonth && dayNumber === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();
                
                const deadlines = isCurrentMonth ? getDeadlinesForDay(dayNumber) : [];

                return (
                  <div 
                    key={index} 
                    className={`min-h-[100px] p-2 border-b border-r border-gray-100 dark:border-gray-700 transition-colors ${!isCurrentMonth ? 'bg-gray-50 dark:bg-gray-900/50 text-gray-400' : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50'} ${index % 7 === 6 ? 'border-r-0' : ''}`}
                  >
                    {isCurrentMonth && (
                      <>
                        <div className="flex justify-between items-start mb-1">
                          <span className={`text-sm font-semibold w-7 h-7 flex flex-col items-center justify-center rounded-full ${isToday ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-700 dark:text-gray-300'}`}>
                            {dayNumber}
                          </span>
                        </div>
                        <div className="space-y-1.5 mt-1 overflow-y-auto max-h-[80px] pr-1 styled-scrollbars">
                          {deadlines.map(d => (
                            <div key={d.id} className={`text-[10px] px-1.5 py-1 rounded border ${getDeadlineColor(d.type)} cursor-pointer truncate`} title={`${d.university} - ${d.program}`}>
                              <strong>{d.type}:</strong> {d.university}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default Calendar;
