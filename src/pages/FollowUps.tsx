import React, { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { leads } from '../data/mockData';
import { students } from '../data/mockData';
import {
  MessageCircle,
  Mail,
  Send,
  Search,
  Clock,
  Users,
  CheckCircle2,
  CalendarDays,
  Target,
  FileText
} from 'lucide-react';

type TargetType = 'Lead' | 'Student';

interface FollowUpTarget {
  id: string;
  name: string;
  type: TargetType;
  email: string;
  phone: string;
  status: string;
  country: string;
  lastContacted: string | null;
  replyStatus: 'Replied' | 'No Reply' | 'Not Contacted';
  followUpCount: number;
  latestReplyMessage: string | null;
}

// Generate Mock Data
const generateMockTargets = (): FollowUpTarget[] => {
  const leadTargets: FollowUpTarget[] = leads.map((l, index) => {
    const isReplied = index % 3 === 0;
    return {
      id: `l-${l.id}`,
      name: l.name,
      type: 'Lead',
      email: l.email,
      phone: l.phone,
      status: l.status,
      country: l.interestedCountry,
      lastContacted: isReplied ? '2026-04-12' : index % 2 === 0 ? '2026-04-10' : null,
      replyStatus: isReplied ? 'Replied' : index % 2 === 0 ? 'No Reply' : 'Not Contacted',
      followUpCount: isReplied ? 2 : index % 2 === 0 ? 1 : 0,
      latestReplyMessage: isReplied ? `Yes, I am very interested in applying for ${l.interestedCountry}. Could we schedule a call to discuss the exact intake deadlines?` : null,
    };
  });

  const studentTargets: FollowUpTarget[] = students.map((s: any, index) => {
    const isReplied = index % 4 === 0;
    return {
      id: `s-${s.id}`,
      name: s.name,
      type: 'Student',
      email: s.email || `${s.name.split(' ')[0].toLowerCase()}@example.com`,
      phone: s.phone,
      status: s.status,
      country: s.country || 'Unknown',
      lastContacted: isReplied ? '2026-04-13' : '2026-04-01',
      replyStatus: isReplied ? 'Replied' : 'No Reply',
      followUpCount: isReplied ? 3 : 1,
      latestReplyMessage: isReplied ? `I received the documents for ${s.country || 'my university'} but I need help regarding the visa funds processing.` : null,
    };
  });

  return [...leadTargets, ...studentTargets];
};

const draftTemplates: Record<string, string> = {
  General: `Hi [Name],\n\nHope you're doing well!\n\nWe wanted to check in on your plans for [Country]. Our team is always open to helping you get into your dream program. Let us know if you need anything!\n\nBest,\nThe Team`,
  Slow: `Hello [Name],\n\nWe understand that choosing the right university is a big decision.\n\nTake your time, but remember our consultancy is always here to help you get into your dream university whenever you are ready.\n\nWarm regards,\nThe Team`,
  Aggressive: `Hi [Name],\n\nDeadlines for top universities in [Country] are fast approaching!\n\nPlease reply back so we can finalize your documents and secure your spot.\n\nBest,\nThe Team`,
  ReplyAcknowledgment: `Hi [Name],\n\nThank you so much for your reply regarding your plans for [Country]!\n\nWe have noted your questions and our senior counselor will be calling you shortly to guide you on the next steps to ensure everything goes smoothly.\n\nBest regards,\nThe Team`,
};

const FollowUps: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'Directory' | 'Batches' | 'Replies'>('Directory');
  
  const [targets, setTargets] = useState<FollowUpTarget[]>(generateMockTargets());
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | TargetType>('All');
  const [replyFilter, setReplyFilter] = useState<'All' | 'Replied' | 'No Reply' | 'Not Contacted'>('All');
  const [sortOption, setSortOption] = useState<'Default' | 'Needs First Contact' | 'Most Follow-ups'>('Default');
  
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [messageTemplate, setMessageTemplate] = useState('General');
  const [isSending, setIsSending] = useState(false);

  const [followUpType, setFollowUpType] = useState<'Slow' | 'Aggressive' | 'General'>('General');
  const [activeBatchSegment, setActiveBatchSegment] = useState('Uncontacted');

  // Filtering Logic
  let filteredTargets = targets.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'All' || t.type === typeFilter;
    const matchesReply = replyFilter === 'All' || t.replyStatus === replyFilter;
    return matchesSearch && matchesType && matchesReply;
  });

  // Sorting Logic
  if (sortOption === 'Needs First Contact') {
    filteredTargets = filteredTargets.sort((a, b) => (a.followUpCount === 0 ? -1 : 1));
  } else if (sortOption === 'Most Follow-ups') {
    filteredTargets = filteredTargets.sort((a, b) => b.followUpCount - a.followUpCount);
  }

  // Specialized filters for tabs
  const repliedTargets = targets.filter(t => t.replyStatus === 'Replied');

  const getBatchTargets = () => {
    switch (activeBatchSegment) {
      case 'Uncontacted': return targets.filter(t => t.replyStatus === 'Not Contacted');
      case 'Pending Reply': return targets.filter(t => t.replyStatus === 'No Reply');
      case 'UK Prospects': return targets.filter(t => t.country === 'UK' && t.type === 'Lead');
      case 'USA Prospects': return targets.filter(t => t.country === 'USA' && t.type === 'Lead');
      case 'Enrolled Students': return targets.filter(t => t.type === 'Student');
      case 'All Leads': return targets.filter(t => t.type === 'Lead');
      default: return targets.filter(t => t.replyStatus === 'Not Contacted');
    }
  };

  const currentBatchTargets = getBatchTargets();
  const batchSize = currentBatchTargets.length;
  const batchReplied = currentBatchTargets.filter(t => t.replyStatus === 'Replied').length;
  const batchPending = currentBatchTargets.filter(t => t.replyStatus === 'No Reply').length;
  const batchUncontacted = currentBatchTargets.filter(t => t.replyStatus === 'Not Contacted').length;

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredTargets.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTargets.map(t => t.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const openCompose = (templateKey: string, predefinedIds?: string[]) => {
    setMessageTemplate(templateKey);
    if (predefinedIds) {
      setSelectedIds(new Set(predefinedIds));
    }
    setIsComposeOpen(true);
  };

  const handleSend = async () => {
    if (selectedIds.size === 0) return alert('Select at least one recipient.');
    setIsSending(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const today = new Date().toISOString().split('T')[0];
    const isReplyBatch = messageTemplate === 'ReplyAcknowledgment';

    setTargets(targets.map(t => 
      selectedIds.has(t.id) ? { 
        ...t, 
        lastContacted: today, 
        replyStatus: isReplyBatch ? 'Replied' : 'No Reply',
        followUpCount: t.followUpCount + 1
      } : t
    ));
    
    setIsSending(false);
    setIsComposeOpen(false);
    setSelectedIds(new Set());
    alert(`Successfully launched communications to ${selectedIds.size} recipients!`);
  };

  const renderTabs = () => (
    <div className="flex space-x-1 bg-gray-100/50 dark:bg-gray-800/50 p-1 rounded-xl mb-6 border border-gray-200 dark:border-gray-700 w-fit">
      {(['Directory', 'Batches', 'Replies'] as const).map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
            activeTab === tab
              ? 'bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200/50 dark:hover:bg-gray-700/50'
          }`}
        >
          {tab === 'Directory' && <Users className="w-4 h-4 mr-2" />}
          {tab === 'Batches' && <CalendarDays className="w-4 h-4 mr-2" />}
          {tab === 'Replies' && <MessageCircle className="w-4 h-4 mr-2" />}
          {tab}
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <PageHeader 
          title="Follow-ups" 
          subtitle="Comprehensive ecosystem for managing lead and student conversations, batching, and custom responses." 
        />
      </div>

      {renderTabs()}

      {/* -- TAB 1: DIRECTORY -- */}
      {activeTab === 'Directory' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm transition-colors duration-200">
            <div className="flex flex-1 items-center gap-4 flex-wrap">
              <div className="relative flex-1 min-w-[200px] max-w-md">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Search directory..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200 dark:text-white"
                />
              </div>
              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="All">All Audiences</option>
                <option value="Lead">Leads</option>
                <option value="Student">Enrolled Students</option>
              </select>
              <select 
                value={replyFilter}
                onChange={(e) => setReplyFilter(e.target.value as any)}
                className="px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="All">All Reply Statuses</option>
                <option value="Not Contacted">Uncontacted</option>
                <option value="No Reply">Pending Reply</option>
                <option value="Replied">Replied Contacts</option>
              </select>
              <select 
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as any)}
                className="px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-indigo-700 dark:text-indigo-400"
              >
                <option value="Default">Sort: Default</option>
                <option value="Needs First Contact">Sort: 1st Follow-up Priority</option>
                <option value="Most Follow-ups">Sort: Highly Contacted</option>
              </select>
            </div>
            <button 
              onClick={() => openCompose('General')}
              disabled={selectedIds.size === 0}
              className="flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg transition-colors duration-200 shadow-sm font-medium text-sm whitespace-nowrap"
            >
              <Mail className="w-4 h-4 mr-2" />
              Message ({selectedIds.size})
            </button>
          </div>

          <Card className="p-0 overflow-hidden border-indigo-100 dark:border-indigo-900/40">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-indigo-50/50 dark:bg-indigo-900/10 border-bottom border-indigo-100 dark:border-indigo-800">
                    <th className="px-6 py-4">
                      <input 
                        type="checkbox" 
                        checked={selectedIds.size === filteredTargets.length && filteredTargets.length > 0}
                        onChange={toggleSelectAll}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider whitespace-nowrap">Target</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider whitespace-nowrap">Audience</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider whitespace-nowrap">1st Follow-up?</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider whitespace-nowrap">Tracking Status</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider whitespace-nowrap">Reachouts</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-right whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                  {filteredTargets.map((target) => (
                    <tr key={target.id} className="hover:bg-indigo-50/30 dark:hover:bg-indigo-900/20 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input 
                          type="checkbox" 
                          checked={selectedIds.has(target.id)}
                          onChange={() => toggleSelect(target.id)}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{target.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{target.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={target.type === 'Lead' ? 'warning' : 'success'}>{target.type}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {target.followUpCount === 0 ? (
                          <span className="text-amber-600 dark:text-amber-400 font-medium flex items-center">
                            <Target className="w-3.5 h-3.5 mr-1" /> Yes
                          </span>
                        ) : (
                          <span className="text-gray-400">No</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                         {target.replyStatus === 'Replied' && <Badge variant="success">Replied</Badge>}
                         {target.replyStatus === 'No Reply' && <Badge variant="warning">Pending</Badge>}
                         {target.replyStatus === 'Not Contacted' && <Badge variant="default">Uncontacted</Badge>}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">
                        <span className="font-medium">{target.followUpCount}</span> touches
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <button 
                          onClick={() => openCompose(target.replyStatus === 'Replied' ? 'ReplyAcknowledgment' : 'General', [target.id])}
                          className="px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-all"
                        >
                          Message
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* -- TAB 2: BATCHES & CAMPAIGNS -- */}
      {activeTab === 'Batches' && (
        <div className="space-y-6 animate-in fade-in duration-300">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="md:col-span-2 space-y-6">
                <Card className="p-6">
                  <div className="mb-6 flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Batch Campaign Setup</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Select a target segment and deploy your automated broadcast.</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 block">1. Target Audience Segment</label>
                      <select
                        value={activeBatchSegment}
                        onChange={(e) => setActiveBatchSegment(e.target.value)}
                        className="w-full pl-3 pr-10 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
                      >
                        <option value="Uncontacted">Uncontacted Leads</option>
                        <option value="Pending Reply">Pending Reply</option>
                        <option value="UK Prospects">UK Prospects (Leads)</option>
                        <option value="USA Prospects">USA Prospects (Leads)</option>
                        <option value="Enrolled Students">Enrolled Students</option>
                        <option value="All Leads">All Open Leads</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 block">2. Campaign Cadence Strategy</label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {(['Slow', 'General', 'Aggressive'] as const).map((type) => (
                          <button
                            key={type}
                            onClick={() => setFollowUpType(type)}
                            className={`flex flex-col items-start p-4 border rounded-xl transition-all duration-200 ${
                              followUpType === type 
                                ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 ring-1 ring-indigo-500'
                                : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300 bg-white dark:bg-gray-800'
                            }`}
                          >
                            <span className={`text-sm font-semibold mb-1 ${followUpType === type ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-700 dark:text-gray-300'}`}>{type}</span>
                            <span className="text-xs text-left text-gray-500">
                              {type === 'Slow' && 'Every 14 days • 3 total steps'}
                              {type === 'General' && 'Every 7 days • 4 total steps'}
                              {type === 'Aggressive' && 'Every 2 days • 5 total steps'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                       <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex justify-between">
                         Draft Preview
                         <span className="text-xs text-indigo-500">Auto-filled dynamically</span>
                       </label>
                       <textarea
                        readOnly
                        value={draftTemplates[followUpType]}
                        className="w-full h-36 px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none dark:text-white resize-none"
                      />
                    </div>

                    <button 
                      onClick={() => openCompose(followUpType, currentBatchTargets.map(t => t.id))}
                      disabled={batchSize === 0}
                      className="w-full flex justify-center items-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl transition-all font-medium text-sm shadow-sm"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Stage Batch for {batchSize} {activeBatchSegment} Contacts
                    </button>
                  </div>
                </Card>
                
                {/* Visualizing who is in the batch segment */}
                <Card className="p-0 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-900/50">
                    <h3 className="font-semibold text-gray-900 dark:text-white">Batch Members ({batchSize})</h3>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {currentBatchTargets.length > 0 ? (
                      <table className="w-full text-left text-sm border-collapse">
                        <thead className="sticky top-0 bg-white dark:bg-gray-900/90 shadow-sm z-10">
                          <tr>
                            <th className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Name</th>
                            <th className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Type</th>
                            <th className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                          {currentBatchTargets.map(target => (
                             <tr key={target.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                               <td className="px-4 py-3">
                                 <div className="font-medium text-gray-900 dark:text-white">{target.name}</div>
                                 <div className="text-xs text-gray-500">{target.email}</div>
                               </td>
                               <td className="px-4 py-3">
                                  <Badge variant={target.type === 'Lead' ? 'warning' : 'success'}>{target.type}</Badge>
                               </td>
                               <td className="px-4 py-3 text-right">
                                  {target.replyStatus === 'Replied' && <Badge variant="success">Replied</Badge>}
                                  {target.replyStatus === 'No Reply' && <Badge variant="warning">Pending</Badge>}
                                  {target.replyStatus === 'Not Contacted' && <Badge variant="default">Uncontacted</Badge>}
                               </td>
                             </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                         No users found for this segment.
                      </div>
                    )}
                  </div>
                </Card>
             </div>
             
             <div className="space-y-6">
                <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
                   <h3 className="font-semibold text-white/90 mb-1 flex items-center"><Target className="w-4 h-4 mr-2"/> Target Audience</h3>
                   <div className="text-3xl font-bold mb-4">{batchSize}</div>
                   <p className="text-sm text-white/80">Users currently match the <strong>{activeBatchSegment}</strong> criteria. They will receive this batch broadcast.</p>
                   
                   <div className="mt-4 pt-4 border-t border-white/20 grid grid-cols-2 gap-4">
                     <div>
                       <div className="text-white/80 text-xs">Uncontacted</div>
                       <div className="font-semibold text-lg">{batchUncontacted}</div>
                     </div>
                     <div>
                       <div className="text-white/80 text-xs">Pending Reply</div>
                       <div className="font-semibold text-lg">{batchPending}</div>
                     </div>
                   </div>
                </Card>

                <Card className="p-5">
                   <h3 className="font-medium text-gray-900 dark:text-white mb-4 border-b border-gray-100 dark:border-gray-800 pb-2">Recent Campaigns</h3>
                   <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">Batch #102 - Aggressive</div>
                          <div className="text-xs text-gray-500">Sent Apr 10 • 45 Recipients</div>
                        </div>
                        <Badge variant="success">Completed</Badge>
                      </div>
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">Batch #101 - General</div>
                          <div className="text-xs text-gray-500">Sent Apr 01 • 12 Recipients</div>
                        </div>
                        <Badge variant="success">Completed</Badge>
                      </div>
                   </div>
                </Card>
             </div>
           </div>
        </div>
      )}

      {/* -- TAB 3: REPLIES & NEXT STEPS -- */}
      {activeTab === 'Replies' && (
        <div className="space-y-6 animate-in fade-in duration-300">
           <Card className="p-0 overflow-hidden border-emerald-100 dark:border-emerald-900/40">
             <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border-b border-emerald-100 dark:border-emerald-800/50 flex justify-between items-center">
               <div>
                  <h3 className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center">
                    <MessageCircle className="w-5 h-5 mr-2" /> 
                    Engaged Audiences
                  </h3>
                  <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">
                    These users have actively replied. They require a personalized, different approach using the 'ReplyAcknowledgment' draft.
                  </p>
               </div>
               <button 
                  onClick={() => openCompose('ReplyAcknowledgment', repliedTargets.map(t => t.id))}
                  disabled={repliedTargets.length === 0}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg shadow-sm"
               >
                 Acknowledge All ({repliedTargets.length})
               </button>
             </div>
             <div className="overflow-x-auto p-4">
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {repliedTargets.map(target => (
                      <tr key={target.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="px-4 py-4 align-top whitespace-nowrap w-[200px]">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">{target.name}</div>
                          <Badge variant="success" className="mt-1">Replied to Campaign</Badge>
                          <div className="text-xs text-gray-500 mt-2">
                            Total Follow-ups: {target.followUpCount}
                          </div>
                        </td>
                        <td className="px-4 py-4 align-top w-full">
                          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Latest Message from User:</div>
                          <div className="text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/60 shadow-sm inline-block">
                            "{target.latestReplyMessage || 'Interested in further details.'}"
                          </div>
                        </td>
                        <td className="px-4 py-4 align-middle whitespace-nowrap text-right">
                          <button 
                            onClick={() => openCompose('ReplyAcknowledgment', [target.id])}
                            className="px-4 py-2 text-xs font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200 shadow-sm"
                          >
                            Send Custom Reply
                          </button>
                        </td>
                      </tr>
                    ))}
                    {repliedTargets.length === 0 && (
                      <tr>
                        <td colSpan={3} className="text-center py-8 text-gray-500">No engaged users currently awaiting reply.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
             </div>
           </Card>
        </div>
      )}

      {/* Shared Compose Modal */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsComposeOpen(false)}></div>
          <Card className="relative w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Compose Follow-up</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Recipients ({selectedIds.size})</label>
                <div className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-sm text-gray-600 dark:text-gray-400 max-h-24 overflow-y-auto">
                  {Array.from(selectedIds).map(id => targets.find(t => t.id === id)?.name).join(', ')}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Select Template</label>
                <select 
                  value={messageTemplate}
                  onChange={(e) => setMessageTemplate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200 dark:text-white"
                >
                  {Object.keys(draftTemplates).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                {messageTemplate === 'ReplyAcknowledgment' && (
                  <p className="text-xs text-emerald-600 mt-1 bg-emerald-50 inline-block px-2 py-0.5 rounded">
                    Using special template for engaged users.
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 flex justify-between">
                  Message Content
                  <span className="text-xs text-indigo-500">Auto-filled dynamically on send</span>
                </label>
                <textarea 
                  value={draftTemplates[messageTemplate]}
                  readOnly
                  className="w-full h-40 px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200 dark:text-white resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
              <button 
                onClick={() => setIsComposeOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                Cancel
              </button>
              <button 
                onClick={handleSend}
                disabled={isSending}
                className="flex items-center px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium shadow-sm transition-all"
              >
                {isSending ? 'Executing...' : <><Send className="w-4 h-4 mr-2" /> Launch Sequence</>}
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default FollowUps;