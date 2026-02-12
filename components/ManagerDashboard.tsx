import React, { useState, useRef, useEffect } from 'react';
import { User, BookingState, ChatMessage, Role } from '../types';
import { getDatesFromStartDate, formatDate } from '../constants';
import { analyzeSchedule } from '../services/geminiService';
import { 
  Users, 
  LogOut, 
  Sparkles, 
  Send, 
  ChevronRight,
  ChevronLeft,
  Settings,
  Plus,
  Edit2,
  Trash2,
  CalendarDays,
  Minus,
  Check,
  Sun,
  Moon
} from 'lucide-react';

interface ManagerDashboardProps {
  currentUser: User;
  allUsers: User[];
  bookings: BookingState;
  onLogout: () => void;
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
  scheduleStartDate: Date;
  weeksToShow: number;
  onResizeStart: (direction: 'add' | 'remove') => void;
  onResizeSchedule: (direction: 'add' | 'remove') => void;
}

const ManagerDashboard: React.FC<ManagerDashboardProps> = ({
  currentUser,
  allUsers,
  bookings,
  onLogout,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  scheduleStartDate,
  weeksToShow,
  onResizeStart,
  onResizeSchedule
}) => {
  const [activeTab, setActiveTab] = useState<'schedule' | 'users'>('schedule');
  const dates = getDatesFromStartDate(scheduleStartDate, weeksToShow);
  
  // AI Chat State
  const [chatOpen, setChatOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hello! I can help you analyze attendance. What would you like to know?',
      timestamp: Date.now()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // User Management State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);

  const usersToList = allUsers; 

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, chatOpen]);

  const handleSendMessage = async () => {
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: query,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setIsTyping(true);

    const responseText = await analyzeSchedule(userMsg.text, bookings, allUsers);

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, botMsg]);
    setIsTyping(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getDailyStats = (dateStr: string) => {
    let count = 0;
    usersToList.forEach(user => {
      const status = bookings[user.id]?.[dateStr];
      if (status) {
          if (status.isAvailable) count++;
          else if (status.morning || status.night) count++;
      }
    });
    return count;
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  // User Modal Logic
  const openAddUserModal = () => {
    setEditingUser({
      role: Role.EMPLOYEE,
      password: '1111'
    });
    setIsModalOpen(true);
  };

  const openEditUserModal = (user: User) => {
    setEditingUser({ ...user });
    setIsModalOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser?.name || !editingUser?.phoneNumber) return;

    if (editingUser.id) {
      onUpdateUser(editingUser as User);
    } else {
      const newUser = {
        ...editingUser,
        id: `u${Date.now()}`,
      } as User;
      onAddUser(newUser);
    }
    setIsModalOpen(false);
    setEditingUser(null);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Navbar */}
      <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-brand-500 p-1.5 rounded-lg">
              <Users className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">PJs Manager</span>
          </div>

          <div className="hidden md:flex space-x-1 bg-slate-800 p-1 rounded-lg">
             <button 
               onClick={() => setActiveTab('schedule')}
               className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'schedule' ? 'bg-slate-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
             >
               <div className="flex items-center space-x-2">
                 <CalendarDays className="w-4 h-4" />
                 <span>Schedule</span>
               </div>
             </button>
             <button 
               onClick={() => setActiveTab('users')}
               className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'users' ? 'bg-slate-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
             >
               <div className="flex items-center space-x-2">
                 <Settings className="w-4 h-4" />
                 <span>Users</span>
               </div>
             </button>
          </div>

          <div className="flex items-center space-x-6">
            <button 
              onClick={() => setChatOpen(!chatOpen)}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-full transition-colors ${chatOpen ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">AI Insights</span>
            </button>
            <div className="h-6 w-px bg-slate-700"></div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-600 flex items-center justify-center text-xs text-white font-bold">
                  {getInitials(currentUser.name)}
              </div>
              <button onClick={onLogout} className="text-slate-400 hover:text-white transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow max-w-[1600px] w-full mx-auto p-4 sm:p-6 lg:p-8 flex gap-6 relative">
        
        {/* VIEW: SCHEDULE */}
        {activeTab === 'schedule' && (
          <div className={`flex-grow transition-all duration-300 ${chatOpen ? 'mr-96' : ''}`}>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">Team Availability</h2>
                </div>
                
                {/* Calendar Controls */}
                <div className="flex items-center space-x-4">
                    {/* History / Start Date Controls */}
                    <div className="flex items-center bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
                        <span className="px-3 text-xs font-bold text-slate-500 uppercase tracking-wider border-r border-slate-200 mr-1">History</span>
                        <button 
                            onClick={() => onResizeStart('add')} 
                            className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors" 
                            title="Add Past Week (Extend Start)"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                         <button 
                            onClick={() => onResizeStart('remove')} 
                            className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors" 
                            title="Remove Past Week (Shrink Start)"
                        >
                            <Minus className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Future / Duration Controls */}
                    <div className="flex items-center bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
                        <span className="px-3 text-xs font-bold text-slate-500 uppercase tracking-wider border-r border-slate-200 mr-1">Future</span>
                        <button 
                            onClick={() => onResizeSchedule('remove')} 
                            className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors" 
                            title="Remove Future Week"
                        >
                            <Minus className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={() => onResizeSchedule('add')} 
                            className="p-1.5 hover:bg-slate-100 rounded text-slate-600 transition-colors" 
                            title="Add Future Week"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="py-4 px-6 text-left text-sm font-semibold text-slate-600 w-48 sticky left-0 bg-slate-50 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                        Employee
                      </th>
                      {dates.map(date => {
                        const isToday = formatDate(date) === formatDate(new Date());
                        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                        return (
                          <th key={formatDate(date)} className={`py-4 px-2 min-w-[60px] text-center ${isToday ? 'bg-brand-50/50' : ''} ${isWeekend ? 'bg-slate-100/50' : ''}`}>
                            <div className="flex flex-col items-center">
                              <span className="text-xs font-medium text-slate-400 uppercase">
                                {date.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0)}
                              </span>
                              <span className={`text-sm font-bold mt-1 w-8 h-8 flex items-center justify-center rounded-full ${isToday ? 'bg-brand-600 text-white' : 'text-slate-700'}`}>
                                {date.getDate()}
                              </span>
                              <span className="text-[10px] text-slate-500 mt-1 font-medium">
                                {date.toLocaleDateString('en-US', { month: 'short' })}
                              </span>
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersToList.map(user => (
                      <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-6 sticky left-0 bg-white z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                                {getInitials(user.name)}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-slate-900">{user.name}</p>
                              <p className="text-xs text-slate-500 truncate max-w-[100px]">{user.role === 'MANAGER' ? 'Manager' : 'Employee'}</p>
                            </div>
                          </div>
                        </td>
                        {dates.map(date => {
                          const dateStr = formatDate(date);
                          const status = bookings[user.id]?.[dateStr] || {};
                          const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                          
                          return (
                            <td key={dateStr} className={`py-3 px-2 text-center ${isWeekend ? 'bg-slate-50/30' : ''}`}>
                              <div className="flex justify-center items-center h-full">
                                {!isWeekend ? (
                                    // Weekday View
                                    status.isAvailable ? (
                                        <div className="w-6 h-6 bg-brand-100 rounded flex items-center justify-center">
                                            <Check className="w-4 h-4 text-brand-700" />
                                        </div>
                                    ) : (
                                        <div className="w-1 h-1 rounded-full bg-slate-200"></div>
                                    )
                                ) : (
                                    // Weekend View (Split)
                                    <div className="flex flex-col space-y-1">
                                        <div className={`w-6 h-3 rounded flex items-center justify-center ${status.morning ? 'bg-amber-200' : 'bg-slate-100'}`}>
                                            {status.morning && <Sun className="w-2 h-2 text-amber-800" />}
                                        </div>
                                        <div className={`w-6 h-3 rounded flex items-center justify-center ${status.night ? 'bg-indigo-200' : 'bg-slate-100'}`}>
                                            {status.night && <Moon className="w-2 h-2 text-indigo-800" />}
                                        </div>
                                    </div>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-medium">
                        <td className="py-4 px-6 text-sm text-slate-700 sticky left-0 bg-slate-50 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                          Total Available
                        </td>
                        {dates.map(date => {
                          const count = getDailyStats(formatDate(date));
                          return (
                            <td key={formatDate(date)} className="py-4 px-2 text-center">
                              <span className={`text-sm ${count > 0 ? 'text-brand-700 font-bold' : 'text-slate-400'}`}>
                                {count}
                              </span>
                            </td>
                          );
                        })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className={`flex-grow transition-all duration-300 ${chatOpen ? 'mr-96' : ''}`}>
             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">User Management</h2>
                    <p className="text-sm text-slate-500">Manage accounts, passwords, and permissions.</p>
                  </div>
                  <button 
                    onClick={openAddUserModal}
                    className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add User</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                   <table className="w-full">
                     <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                           <th className="py-4 px-6 text-left text-sm font-semibold text-slate-600">User</th>
                           <th className="py-4 px-6 text-left text-sm font-semibold text-slate-600">Phone</th>
                           <th className="py-4 px-6 text-left text-sm font-semibold text-slate-600">Role</th>
                           <th className="py-4 px-6 text-right text-sm font-semibold text-slate-600">Actions</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100">
                        {allUsers.map(user => (
                           <tr key={user.id} className="hover:bg-slate-50/50">
                              <td className="py-4 px-6">
                                 <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
                                        {getInitials(user.name)}
                                    </div>
                                    <div className="font-medium text-slate-900">{user.name}</div>
                                 </div>
                              </td>
                              <td className="py-4 px-6 text-slate-600 text-sm">{user.phoneNumber}</td>
                              <td className="py-4 px-6">
                                 <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === Role.MANAGER ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'}`}>
                                    {user.role}
                                 </span>
                              </td>
                              <td className="py-4 px-6 text-right">
                                 <div className="flex items-center justify-end space-x-2">
                                    <button 
                                      onClick={() => openEditUserModal(user)}
                                      className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                                      title="Edit"
                                    >
                                       <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button 
                                      onClick={() => onDeleteUser(user.id)}
                                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                      title="Delete"
                                      disabled={user.id === currentUser.id} // Prevent deleting self
                                    >
                                       <Trash2 className="w-4 h-4" />
                                    </button>
                                 </div>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                   </table>
                </div>
             </div>
          </div>
        )}

        {/* AI Chat Panel (Fixed/Sticky) */}
        <div className={`fixed top-16 right-0 bottom-0 w-96 bg-white shadow-2xl border-l border-slate-200 transform transition-transform duration-300 z-30 flex flex-col ${chatOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="p-4 bg-brand-600 text-white flex justify-between items-center shadow-md">
                <div className="flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-yellow-300" />
                    <h3 className="font-semibold">Schedule Assistant</h3>
                </div>
                <button onClick={() => setChatOpen(false)} className="text-white/80 hover:text-white">
                    <ChevronRight className="w-6 h-6" />
                </button>
            </div>
            
            <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed shadow-sm ${
                            msg.role === 'user' 
                            ? 'bg-brand-600 text-white rounded-br-none' 
                            : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
                        }`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-white border border-slate-200 rounded-2xl p-3 rounded-bl-none shadow-sm flex space-x-1">
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-slate-200">
                <div className="flex space-x-2">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="Ask about schedule..."
                        className="flex-grow border border-slate-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                    />
                    <button 
                        onClick={handleSendMessage}
                        disabled={!query.trim() || isTyping}
                        className="bg-brand-600 text-white p-2 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>

        {/* User Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
             <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                   <h3 className="text-xl font-bold text-slate-800">
                      {editingUser?.id ? 'Edit User' : 'Add New User'}
                   </h3>
                </div>
                <form onSubmit={handleSaveUser} className="p-6 space-y-4">
                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                      <input 
                         type="text" 
                         required
                         value={editingUser?.name || ''} 
                         onChange={e => setEditingUser(prev => ({...prev, name: e.target.value}))}
                         className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                      />
                   </div>
                   
                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                      <input 
                         type="tel" 
                         required
                         value={editingUser?.phoneNumber || ''} 
                         onChange={e => setEditingUser(prev => ({...prev, phoneNumber: e.target.value}))}
                         className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                      />
                   </div>

                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                      <select 
                         value={editingUser?.role || Role.EMPLOYEE} 
                         onChange={e => setEditingUser(prev => ({...prev, role: e.target.value as Role}))}
                         className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                      >
                         <option value={Role.EMPLOYEE}>Employee</option>
                         <option value={Role.MANAGER}>Manager</option>
                      </select>
                   </div>

                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                      <input 
                         type="text" 
                         value={editingUser?.password || ''} 
                         onChange={e => setEditingUser(prev => ({...prev, password: e.target.value}))}
                         className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none font-mono"
                      />
                   </div>

                   <div className="flex justify-end space-x-3 mt-6">
                      <button 
                         type="button"
                         onClick={() => setIsModalOpen(false)}
                         className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
                      >
                         Cancel
                      </button>
                      <button 
                         type="submit"
                         className="px-4 py-2 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors shadow-sm"
                      >
                         Save Changes
                      </button>
                   </div>
                </form>
             </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default ManagerDashboard;