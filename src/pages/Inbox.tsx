import React, { useState } from 'react';
import { Search, MoreVertical, Send, Paperclip, CheckCheck, Check, Phone, Mail, MessageSquare, Calendar, FileText, Globe, BellRing, ArrowRight, ExternalLink, Clock } from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { useAuth } from '../context/AuthContext';
import { Channel, Conversation, Message, getChatConversations, saveChatConversations } from '../data/chatStore';

const ChannelIcon = ({ channel, size = 16 }: { channel: Channel; size?: number }) => {
  switch (channel) {
    case 'whatsapp': return <MessageSquare size={size} className="text-green-500" />;
    case 'email': return <Mail size={size} className="text-blue-500" />;
    case 'sms': return <Phone size={size} className="text-amber-500" />;
    case 'system': return <BellRing size={size} className="text-purple-500" />;
  }
};

const UpdateIcon = ({ type, size = 18 }: { type: 'visa' | 'document' | 'application'; size?: number }) => {
  switch (type) {
    case 'visa': return <Globe size={size} className="text-sky-500" />;
    case 'document': return <FileText size={size} className="text-orange-500" />;
    case 'application': return <Mail size={size} className="text-indigo-500" />;
  }
};

const Inbox: React.FC = () => {
  const { role } = useAuth();
  const allConversations = getChatConversations();
  // Students see only their own conversation
  const baseConversations = role === 'student'
    ? allConversations.filter(c => c.studentId === 'STU001')
    : allConversations;

  const [conversations, setConversations] = useState<Conversation[]>(baseConversations);
  const [activeConv, setActiveConv] = useState<Conversation | null>(baseConversations[0]);
  const [replyText, setReplyText] = useState('');
  const [replyChannel, setReplyChannel] = useState<Channel>('whatsapp');
  const [filter, setFilter] = useState<'all' | 'unread' | Channel | 'system' | 'assigned'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const persistConversation = (updatedConv: Conversation) => {
    const merged = getChatConversations().map((c) => (c.id === updatedConv.id ? updatedConv : c));
    saveChatConversations(merged);
  };

  const filteredConversations = conversations.filter(c => {
    if (filter === 'unread' && c.unreadCount === 0) return false;
    if (['whatsapp', 'email', 'sms'].includes(filter) && c.channel !== filter) return false;
    if (filter === 'system' && !c.messages.some(m => m.sender === 'system')) return false;
    if (searchQuery && !c.studentName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeConv) return;

    const newMessage: Message = {
      id: `m${Date.now()}`,
      text: replyText,
      sender: role === 'student' ? 'student' : 'counselor',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent',
      channel: replyChannel
    };

    updateConversation(newMessage);
  };

  const handleForwardUpdate = (msgId: string) => {
    if (!activeConv) return;

    const msgToForward = activeConv.messages.find(m => m.id === msgId);
    if (!msgToForward || !msgToForward.updateDetails) return;

    const formalMessageText = `Dear ${activeConv.studentName.split(' ')[0]},\nWe have an important update regarding your application process. \nInstitution: ${msgToForward.updateDetails.institution}\nUpdate: ${msgToForward.updateDetails.title}\nPlease get back to us as soon as possible to proceed further.\n\nBest Regards,\nYour Counselor`;

    const newMessage: Message = {
      id: `m${Date.now()}`,
      text: formalMessageText,
      sender: 'counselor',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent'
    };

    // Mark the system update as ActionDone
    const updatedMessages = activeConv.messages.map(m => {
      if (m.id === msgId && m.updateDetails) {
        return { ...m, updateDetails: { ...m.updateDetails, actionDone: true } };
      }
      return m;
    });

    const updatedConv = {
      ...activeConv,
      lastMessage: 'Update Forwarded',
      lastMessageTime: newMessage.timestamp,
      messages: [...updatedMessages, newMessage]
    };

    const updatedConversations = conversations.map(c => c.id === activeConv.id ? updatedConv : c);
    setConversations(updatedConversations);
    persistConversation(updatedConv);
    setActiveConv(updatedConv);
  };

  const handleScheduleFollowUp = () => {
    // Integrate scheduling modal or pop-up
    alert("One-Click Scheduling Initiated. Follow-up meeting scheduled for tomorrow at 10:00 AM.");
  };

  const updateConversation = (newMessage: Message) => {
    if(!activeConv) return;
    const updatedConv = {
      ...activeConv,
      lastMessage: newMessage.text.substring(0,40) + '...',
      lastMessageTime: newMessage.timestamp,
      messages: [...activeConv.messages, newMessage]
    };

    const updatedConversations = conversations.map(c => c.id === activeConv.id ? updatedConv : c);
    setConversations(updatedConversations);
    persistConversation(updatedConv);
    setActiveConv(updatedConv);
    setReplyText('');
  };

  const handleConversationClick = (conv: Conversation) => {
    setReplyChannel(conv.channel);
    if (conv.unreadCount > 0) {
      const updatedConv = { ...conv, unreadCount: 0 };
      const updatedConversations = conversations.map(c => c.id === conv.id ? updatedConv : c);
      setConversations(updatedConversations);
      persistConversation(updatedConv);
      setActiveConv(updatedConv);
    } else {
      setActiveConv(conv);
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex gap-6 p-2 bg-gray-50 dark:bg-[#0f1115]">
      {/* Left Pane - List */}
      <Card className="w-1/3 flex flex-col p-0 overflow-hidden shadow-md border-0 bg-white dark:bg-[#1a1c23]">
        <div className="p-5 border-b border-gray-100 dark:border-gray-800">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Inbox & Follow-up</h2>
          </div>
          
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search students, updates..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 transition-all text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            <Badge variant={filter === 'all' ? 'primary' : 'secondary'} className="cursor-pointer whitespace-nowrap px-3 py-1.5 rounded-lg" onClick={() => setFilter('all')}>All</Badge>
            <Badge variant={filter === 'whatsapp' ? 'primary' : 'secondary'} className="cursor-pointer whitespace-nowrap px-3 py-1.5 rounded-lg flex items-center gap-1" onClick={() => setFilter('whatsapp')}><MessageSquare size={12}/> WP</Badge>
            <Badge variant={filter === 'email' ? 'primary' : 'secondary'} className="cursor-pointer whitespace-nowrap px-3 py-1.5 rounded-lg flex items-center gap-1" onClick={() => setFilter('email')}><Mail size={12}/> Email</Badge>
            <Badge variant={filter === 'sms' ? 'primary' : 'secondary'} className="cursor-pointer whitespace-nowrap px-3 py-1.5 rounded-lg flex items-center gap-1" onClick={() => setFilter('sms')}><Phone size={12}/> SMS</Badge>
            <Badge variant={filter === 'unread' ? 'primary' : 'secondary'} className="cursor-pointer whitespace-nowrap px-3 py-1.5 rounded-lg" onClick={() => setFilter('unread')}>Unread</Badge>
            <Badge variant={filter === 'assigned' ? 'primary' : 'secondary'} className="cursor-pointer whitespace-nowrap px-3 py-1.5 rounded-lg" onClick={() => setFilter('assigned')}>Assigned to Me</Badge>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700">
          {filteredConversations.map(conv => (
            <div 
              key={conv.id}
              onClick={() => handleConversationClick(conv)}
              className={`p-4 border-b border-gray-50 dark:border-gray-800/50 cursor-pointer transition-all duration-200 ${
                activeConv?.id === conv.id 
                ? 'bg-blue-50/50 dark:bg-blue-500/10 border-l-4 border-l-blue-600' 
                : 'hover:bg-gray-50 dark:hover:bg-gray-800/50 border-l-4 border-l-transparent'
              }`}
            >
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
                      {conv.avatar}
                    </div>
                    {conv.messages.some(m => !m.updateDetails?.actionDone && m.sender === 'system') && (
                       <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white dark:border-[#1a1c23]"></div>
                    )}
                  </div>
                  <div>
                    <h3 className={`text-sm font-semibold ${conv.unreadCount > 0 ? 'text-gray-900 dark:text-white' : 'text-gray-800 dark:text-gray-200'}`}>
                      {conv.studentName}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <ChannelIcon channel={conv.channel} size={12} />
                      <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wide px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-md">
                        {conv.status}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xs text-gray-500 font-medium">{conv.lastMessageTime}</span>
                  {conv.unreadCount > 0 && (
                    <span className="bg-blue-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold shadow-sm">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              </div>
              <p className={`text-xs pl-[52px] truncate ${conv.unreadCount > 0 ? 'text-gray-800 dark:text-gray-200 font-medium' : 'text-gray-500 dark:text-gray-400'}`}>
                {conv.lastMessage}
              </p>
            </div>
          ))}
          {filteredConversations.length === 0 && (
            <div className="p-10 text-center flex flex-col items-center justify-center opacity-60">
              <MessageSquare size={40} className="text-gray-300 mb-3" />
              <p className="text-sm font-medium text-gray-500">No conversations found.</p>
            </div>
          )}
        </div>
      </Card>

      {/* Right Pane - Chat */}
      <Card className="flex-1 flex flex-col p-0 overflow-hidden shadow-md border-0 bg-white dark:bg-[#1a1c23]">
        {activeConv ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-[#1a1c23] shadow-sm z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                  {activeConv.avatar}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{activeConv.studentName}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex items-center gap-1.5">
                      <ChannelIcon channel={activeConv.channel} size={14} />
                      <span className="text-xs text-gray-500 capitalize">{activeConv.channel} </span>
                    </div>
                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                    <button className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                      <ExternalLink size={12}/> View Full Profile
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => {
                  const updatedConv = { ...activeConv, unreadCount: activeConv.unreadCount + 1 };
                  const updatedConversations = conversations.map(c => c.id === activeConv.id ? updatedConv : c);
                  setConversations(updatedConversations);
                  persistConversation(updatedConv);
                  setActiveConv(updatedConv);
                }} className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl font-medium text-sm transition-colors flex items-center gap-2 border border-gray-200 dark:border-gray-700 shadow-sm">
                  Mark Unread
                </button>
                <button onClick={handleScheduleFollowUp} className="px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 rounded-xl font-medium text-sm transition-colors flex items-center gap-2 border border-indigo-100 dark:border-indigo-500/20 shadow-sm">
                  <Calendar size={16} /> Schedule Meet
                </button>
                <button className="p-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors border border-transparent">
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8fafc] dark:bg-[#0f1115]">
              <div className="flex justify-center">
                <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-1.5 rounded-full shadow-sm border border-gray-100 dark:border-gray-700">
                  Today
                </span>
              </div>
              
              {activeConv.messages.map(msg => {
                if (msg.sender === 'system' && msg.isActionableUpdate && msg.updateDetails) {
                  return (
                    <div key={msg.id} className="flex justify-center my-6">
                      <div className="w-full max-w-[85%] bg-white dark:bg-[#1a1c23] border border-blue-100 dark:border-gray-800 rounded-2xl p-5 shadow-sm transform transition-all hover:shadow-md">
                        <div className="flex items-start justify-between">
                          <div className="flex gap-4 items-start">
                            <div className="p-3 bg-blue-50 dark:bg-blue-500/10 rounded-xl">
                              <UpdateIcon type={msg.updateDetails.type} size={24} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="warning" className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5">Automated Update</Badge>
                                <span className="text-xs text-gray-400 flex items-center gap-1"><Clock size={10}/> {msg.timestamp}</span>
                              </div>
                              <h4 className="text-base font-bold text-gray-900 dark:text-white mb-1">{msg.updateDetails.title}</h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{msg.updateDetails.institution} • {msg.text}</p>
                            </div>
                          </div>
                        </div>
                        
                        {!msg.updateDetails.actionDone ? (
                           <div className="flex gap-3 mt-2 pl-[60px]">
                            <button onClick={() => handleForwardUpdate(msg.id)} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2">
                              Forward to Student <ArrowRight size={16}/>
                            </button>
                            <button onClick={handleScheduleFollowUp} className="py-2.5 px-5 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2">
                               <Calendar size={16}/> Follow-up
                            </button>
                          </div>
                        ) : (
                          <div className="mt-2 pl-[60px] flex items-center gap-2 text-green-600 dark:text-green-500 text-sm font-medium bg-green-50 dark:bg-green-500/10 p-2.5 rounded-lg border border-green-100 dark:border-green-500/20">
                            <CheckCheck size={18} /> Action completed and forwarded to student.
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className={`flex ${msg.sender === 'counselor' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] px-5 py-3 ${
                      msg.sender === 'counselor' 
                        ? 'bg-blue-600 text-white rounded-2xl rounded-br-sm shadow-md' 
                        : msg.sender === 'auto-nudge'
                        ? 'bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border border-orange-100 dark:border-orange-800/30 text-gray-800 dark:text-gray-200 rounded-2xl rounded-bl-sm shadow-sm'
                        : 'bg-white dark:bg-[#1a1c23] border border-gray-100 dark:border-gray-800 text-gray-800 dark:text-gray-200 rounded-2xl rounded-bl-sm shadow-sm'
                    }`}>
                      {msg.sender === 'auto-nudge' && (
                        <div className="flex items-center gap-1.5 mb-1 text-orange-600 dark:text-orange-400">
                          <Clock size={12} />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Auto-Nudge Engine</span>
                        </div>
                      )}
                      
                      <p className="text-[15px] whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                      <div className={`flex items-center justify-between mt-2`}>
                        <div className="flex items-center gap-1 opacity-70">
                          {msg.channel && <ChannelIcon channel={msg.channel} size={12} />}
                          <span className="text-[10px] uppercase font-bold tracking-wider">{msg.channel}</span>
                        </div>
                        <div className={`flex items-center gap-1.5 ${msg.sender === 'counselor' ? 'text-blue-200' : 'text-gray-400'}`}>
                          <span className="text-[10px] font-bold tracking-wider">{msg.timestamp}</span>
                          {msg.sender === 'counselor' && (
                            <>
                              {msg.status === 'sent' && <Check size={14} className="opacity-80"/>}
                              {msg.status === 'delivered' && <CheckCheck size={14} className="opacity-80"/>}
                              {msg.status === 'read' && <CheckCheck size={14} className="text-blue-300"/>}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Chat Input */}
            <div className="p-4 bg-white dark:bg-[#1a1c23] shadow-[0_-4px_20px_-15px_rgba(0,0,0,0.1)] z-10 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2 mb-3">
                 <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest pl-2">Reply Via:</span>
                 {(['whatsapp', 'email', 'sms'] as Channel[]).map(ch => (
                   <button
                     key={ch}
                     onClick={() => setReplyChannel(ch)}
                     className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                       replyChannel === ch 
                         ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm border border-gray-200 dark:border-gray-700' 
                         : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                     }`}
                   >
                     <ChannelIcon channel={ch} size={14}/> {ch}
                   </button>
                 ))}
              </div>
              {replyChannel === 'sms' && (
                <div className="mb-3 px-4 py-2 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs rounded-lg border border-amber-200 dark:border-amber-500/20 flex items-center gap-2 font-medium">
                  <Phone size={14} /> Note: SMS replies are strictly limited to 160 characters.
                </div>
              )}
              <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                <button type="button" className="p-3 text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all">
                  <Paperclip size={20} />
                </button>
                <div className="flex-1 relative">
                  <input 
                    type="text" 
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Type your message to send via ${replyChannel}...`}
                    className="w-full bg-gray-50 dark:bg-[#0f1115] border border-gray-200 dark:border-gray-800 rounded-2xl pl-5 pr-12 py-3.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-gray-900 dark:text-gray-100"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                    <kbd className="px-2 py-1 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700 hidden md:inline-block">Enter</kbd>
                  </div>
                </div>
                <button 
                  type="submit"
                  disabled={!replyText.trim()}
                  className="p-3.5 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 disabled:opacity-50 disabled:bg-gray-400 transition-all shadow-md flex items-center justify-center transform active:scale-95"
                >
                  <Send size={20} className={replyText.trim() ? "translate-x-0.5 -translate-y-0.5 transition-transform" : ""} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="w-24 h-24 bg-blue-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
              <MessageSquare size={48} className="text-blue-500 dark:text-gray-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Engage with Students</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-sm text-center">Select a conversation from the left to view messages, schedule follow-ups, and forward updates seamlessly.</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Inbox;
