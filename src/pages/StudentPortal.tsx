import React, { useState, useRef, useEffect } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import {
  FileText, MessageSquare, Clock, UploadCloud, CheckCircle2, Circle, PenTool,
  Send, LogOut, User, Edit3, X, Save, ChevronRight, Bell,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Message, appendMessageToConversation, getChatConversations } from '../data/chatStore';

const ROADMAP_STAGES = [
  { id: 1, name: 'Inquiry', status: 'completed', date: 'Oct 01, 2025', message: 'We received your inquiry!' },
  { id: 2, name: 'Document Collection', status: 'completed', date: 'Oct 15, 2025', message: 'Upload your documents' },
  { id: 3, name: 'Application Filed', status: 'in-progress', date: 'Pending', message: 'Application in review' },
  { id: 4, name: 'Offer Received', status: 'pending', date: '--', message: 'Offer letter available!' },
  { id: 5, name: 'Visa Applied', status: 'pending', date: '--', message: 'Visa application filed' },
  { id: 6, name: 'Visa Approved', status: 'pending', date: '--', message: 'Congratulations! Visa Approved' },
  { id: 7, name: 'Enrolled', status: 'pending', date: '--', message: 'Enrollment Confirmed' },
];

interface StudentPrefs {
  name: string;
  phone: string;
  preferredCountry: string;
  preferredCollege: string;
}

const StudentPortal: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'progress' | 'chat' | 'profile'>('progress');
  const [hasAgreed, setHasAgreed] = useState(false);
  const [isSignLoading, setIsSignLoading] = useState(false);

  // Chat state
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Profile edit state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [prefs, setPrefs] = useState<StudentPrefs>({
    name: user?.name ?? 'Aarav Sharma',
    phone: '+91 98765 43210',
    preferredCountry: 'UK',
    preferredCollege: 'University of Toronto',
  });
  const [prefsDraft, setPrefsDraft] = useState<StudentPrefs>(prefs);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTab]);

  useEffect(() => {
    const convo = getChatConversations().find((c) => c.studentId === 'STU001');
    setMessages(convo?.messages ?? []);
  }, []);

  const handleSignAgreement = () => {
    setIsSignLoading(true);
    setTimeout(() => { setHasAgreed(true); setIsSignLoading(false); }, 1500);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg: Message = {
      id: Date.now().toString(),
      text: chatInput.trim(),
      sender: 'student',
      timestamp: now,
      status: 'sent',
      channel: 'whatsapp',
    };
    appendMessageToConversation('c1', newMsg, 1);
    setMessages((prev) => [...prev, newMsg]);
    setChatInput('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setPrefs(prefsDraft);
    setIsEditingProfile(false);
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const TABS = [
    { id: 'progress', label: 'My Progress', icon: ChevronRight },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'profile', label: 'My Profile', icon: User },
  ] as const;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Topbar */}
      <header className="sticky top-0 z-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-white font-bold text-sm">K</div>
            <span className="font-bold text-gray-900 dark:text-white">KALNET</span>
            <span className="text-xs text-gray-400 dark:text-gray-500">Student Portal</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg transition-colors">
              <Bell size={18} />
            </button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
              {user?.avatar ?? 'S'}
            </div>
            <button onClick={handleLogout} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors px-2 py-1 rounded-lg">
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Hero */}
        <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-8 text-white shadow-lg shadow-blue-500/20 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div className="relative">
            <h1 className="text-3xl font-bold mb-1">Welcome back, {prefs.name.split(' ')[0]}!</h1>
            <p className="text-blue-100 text-sm mb-6">
              Applying to <strong>{prefs.preferredCollege}</strong> · {prefs.preferredCountry}
            </p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setActiveTab('chat')} className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-xl text-sm font-bold shadow hover:bg-blue-50 transition-colors">
                <MessageSquare size={15} /> Chat with Counsellor
              </button>
              <button onClick={() => setActiveTab('progress')} className="flex items-center gap-2 bg-blue-800/40 text-white border border-blue-400/40 px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-800/60 transition-colors">
                <ChevronRight size={15} /> View Progress
              </button>
            </div>
          </div>
        </div>

        {/* Tab Nav */}
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800/60 p-1 rounded-xl w-fit">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <tab.icon size={15} />
              {tab.label}
              {tab.id === 'chat' && messages.filter(m => m.sender === 'counsellor').length > 0 && (
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              )}
            </button>
          ))}
        </div>

        {/* ─── PROGRESS TAB ─── */}
        {activeTab === 'progress' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <Card className="p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 border-b border-gray-100 dark:border-gray-700 pb-4">
                  Application Roadmap
                </h2>
                <div className="relative border-l-2 border-gray-200 dark:border-gray-700 ml-4 space-y-8 pb-4">
                  {ROADMAP_STAGES.map((stage) => (
                    <div key={stage.id} className="relative pl-8">
                      <div className={`absolute -left-[13px] top-0.5 w-6 h-6 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-gray-900 ${
                        stage.status === 'completed' ? 'bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400'
                        : stage.status === 'in-progress' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400'
                        : 'bg-gray-100 text-gray-400 dark:bg-gray-800'
                      }`}>
                        {stage.status === 'completed' ? <CheckCircle2 size={16} /> : stage.status === 'in-progress' ? <Circle size={12} fill="currentColor" /> : <div className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600" />}
                      </div>
                      <div className="flex justify-between items-start mb-1 pt-0.5">
                        <div>
                          <span className={`text-sm font-bold ${stage.status !== 'pending' ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>{stage.name}</span>
                          {stage.status !== 'pending' && <p className={`text-xs mt-0.5 ${stage.status === 'completed' ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'}`}>{stage.message}</p>}
                        </div>
                        <span className="text-xs text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded">{stage.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
            <div className="space-y-4">
              <Card className="p-5 bg-amber-50/60 dark:bg-amber-900/10 border-amber-100 dark:border-amber-800/30">
                <h3 className="text-sm font-bold text-amber-900 dark:text-amber-400 mb-2 flex items-center gap-2"><Clock size={15} /> Action Required</h3>
                <p className="text-xs text-amber-800 dark:text-amber-300/80 mb-3 leading-relaxed">Please upload your updated <strong>Bank Statement</strong> showing proof of funds.</p>
                <button className="w-full bg-amber-500 hover:bg-amber-600 text-white py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-colors">
                  <UploadCloud size={14} /> Upload Document
                </button>
              </Card>
              <Card className="p-5">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><FileText size={14} className="text-gray-400" /> Recent Documents</h3>
                <div className="space-y-2">
                  {[{ name: 'Passport.pdf', status: 'success' as const }, { name: 'Transcripts.pdf', status: 'warning' as const }].map(d => (
                    <div key={d.name} className="flex items-center justify-between text-sm p-2 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer transition-colors">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-gray-50 dark:bg-gray-800 rounded"><FileText size={12} className="text-gray-500" /></div>
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{d.name}</span>
                      </div>
                      <Badge variant={d.status}>{d.status === 'success' ? 'Verified' : 'In Review'}</Badge>
                    </div>
                  ))}
                </div>
              </Card>
              {!hasAgreed ? (
                <Card className="p-5 border-indigo-100 dark:border-indigo-800/40 bg-gradient-to-br from-white to-indigo-50/40 dark:from-gray-800 dark:to-indigo-900/10">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2"><PenTool size={14} className="text-indigo-500" /> Pending Agreement</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 leading-relaxed">Sign the <strong>Consulting Services Agreement</strong> to proceed.</p>
                  <button onClick={handleSignAgreement} disabled={isSignLoading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-70">
                    {isSignLoading ? <Circle size={14} className="animate-spin" /> : <PenTool size={14} />}
                    {isSignLoading ? 'Securing...' : 'I Agree and Sign'}
                  </button>
                </Card>
              ) : (
                <Card className="p-4 bg-green-50 dark:bg-green-900/10 border-green-100 dark:border-green-800/30">
                  <div className="flex items-center gap-2 text-green-700 dark:text-green-400 text-sm font-medium">
                    <CheckCircle2 size={16} /> Services Agreement Signed
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* ─── CHAT TAB ─── */}
        {activeTab === 'chat' && (
          <Card className="flex flex-col h-[560px] p-0 overflow-hidden">
            <div className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow">PS</div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">Priya Sharma</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Your Counsellor · <span className="text-green-500 font-medium">● Online</span></p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50 dark:bg-gray-900/50">
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.sender === 'student'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-sm'
                  }`}>
                    <p>{msg.text}</p>
                    <p className={`text-[10px] mt-1 ${msg.sender === 'student' ? 'text-blue-200' : 'text-gray-400'}`}>{msg.timestamp}</p>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex gap-3 items-center">
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Type a message to your counsellor..."
                className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-gray-900 dark:text-white placeholder-gray-400"
              />
              <button type="submit" disabled={!chatInput.trim()} className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl disabled:opacity-40 transition-all shadow">
                <Send size={18} />
              </button>
            </form>
          </Card>
        )}

        {/* ─── PROFILE TAB ─── */}
        {activeTab === 'profile' && (
          <Card className="max-w-xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Profile</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Edit your personal details and study preferences</p>
              </div>
              {!isEditingProfile && (
                <button onClick={() => { setPrefsDraft(prefs); setIsEditingProfile(true); }} className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                  <Edit3 size={14} /> Edit
                </button>
              )}
            </div>
            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                {[
                  { label: 'Full Name', key: 'name' as const, type: 'text' },
                  { label: 'Phone Number', key: 'phone' as const, type: 'text' },
                  { label: 'Preferred Country', key: 'preferredCountry' as const, type: 'text' },
                  { label: 'Preferred College / University', key: 'preferredCollege' as const, type: 'text' },
                ].map(field => (
                  <div key={field.key} className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{field.label}</label>
                    <input
                      type={field.type}
                      value={prefsDraft[field.key]}
                      onChange={e => setPrefsDraft({ ...prefsDraft, [field.key]: e.target.value })}
                      className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                ))}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setIsEditingProfile(false)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <X size={14} /> Cancel
                  </button>
                  <button type="submit" className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm">
                    <Save size={14} /> Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                {[
                  { label: 'Full Name', value: prefs.name },
                  { label: 'Email', value: user?.email ?? 'student@gmail.com' },
                  { label: 'Phone Number', value: prefs.phone },
                  { label: 'Preferred Country', value: prefs.preferredCountry },
                  { label: 'Preferred College / University', value: prefs.preferredCollege },
                ].map(row => (
                  <div key={row.label} className="flex justify-between items-center py-3 border-b border-gray-50 dark:border-gray-800 last:border-0">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{row.label}</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{row.value}</span>
                  </div>
                ))}
                <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30 rounded-lg">
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    ⚠️ To update your email, date of birth, or academic details, please contact your counsellor.
                  </p>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};

export default StudentPortal;
