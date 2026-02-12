import React, { useState } from 'react';
import { User, Role } from '../types';
import { Coffee, ArrowLeft, Lock, LogIn } from 'lucide-react';

interface LoginProps {
  users: User[];
  onSelectUser: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ users, onSelectUser }) => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    if (password === selectedUser.password) {
      onSelectUser(selectedUser);
    } else {
      setError('Incorrect password. Please try again.');
    }
  };

  const handleUserClick = (user: User) => {
    setSelectedUser(user);
    setPassword('');
    setError('');
  };

  const handleBack = () => {
    setSelectedUser(null);
    setPassword('');
    setError('');
  };

  // Helper for initials
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        
        {/* Left Side: Branding */}
        <div className="md:w-1/2 bg-brand-600 p-12 flex flex-col justify-center text-white relative overflow-hidden">
            <div className="relative z-10">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm mb-6">
                    <Coffee className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-5xl font-bold mb-4">PJs</h1>
            </div>

            {/* Decor Circles */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-brand-500 rounded-full opacity-50 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-64 h-64 bg-brand-700 rounded-full opacity-50 blur-3xl"></div>
        </div>

        {/* Right Side: Logic */}
        <div className="md:w-1/2 p-12 bg-white relative">
            {!selectedUser ? (
              /* View 1: User List */
              <>
                <h2 className="text-2xl font-bold text-slate-800 mb-8">Select Account</h2>
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                    {users.map(user => (
                        <button
                            key={user.id}
                            onClick={() => handleUserClick(user)}
                            className="w-full flex items-center p-4 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50 transition-all duration-200 group text-left"
                        >
                            <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold border-2 border-slate-100 group-hover:border-brand-200 transition-colors">
                                {getInitials(user.name)}
                            </div>
                            <div className="ml-4">
                                <div className="font-bold text-slate-800 group-hover:text-brand-700">{user.name}</div>
                                <div className="text-sm text-slate-500 capitalize">{user.role.toLowerCase()}</div>
                            </div>
                            <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-brand-600">
                               <span className="text-sm font-medium">Login &rarr;</span>
                            </div>
                        </button>
                    ))}
                </div>
              </>
            ) : (
              /* View 2: Password Input */
              <div className="h-full flex flex-col">
                <button 
                  onClick={handleBack}
                  className="absolute top-8 left-8 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                <div className="flex-grow flex flex-col justify-center items-center text-center mt-8">
                   <div className="w-24 h-24 rounded-full bg-brand-100 flex items-center justify-center text-3xl font-bold text-brand-800 mb-4 shadow-inner">
                        {getInitials(selectedUser.name)}
                   </div>
                  <h2 className="text-2xl font-bold text-slate-800">{selectedUser.name}</h2>
                  <p className="text-slate-500 mb-8">{selectedUser.phoneNumber}</p>

                  <form onSubmit={handleLogin} className="w-full max-w-xs">
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                      <input 
                        type="password"
                        autoFocus
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError('');
                        }}
                        placeholder="Enter Password"
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    
                    {error && (
                      <p className="text-red-500 text-sm mt-2 text-left animate-pulse">{error}</p>
                    )}

                    <button 
                      type="submit"
                      className="w-full mt-6 bg-brand-600 text-white py-3 rounded-lg font-bold hover:bg-brand-700 transition-colors flex items-center justify-center space-x-2"
                    >
                      <LogIn className="w-5 h-5" />
                      <span>Sign In</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
            
            {!selectedUser && (
              <p className="mt-8 text-center text-xs text-slate-400">
                  Default password: <b>1111</b>
              </p>
            )}
        </div>
      </div>
    </div>
  );
};

export default Login;