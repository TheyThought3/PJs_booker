import React from 'react';
import { User, BookingState } from '../types';
import { getDatesFromStartDate, formatDate } from '../constants';
import { Calendar, Check, X, Moon, Sun, Coffee } from 'lucide-react';

interface EmployeeDashboardProps {
  currentUser: User;
  bookings: BookingState;
  onToggleBooking: (dateStr: string, type: 'available' | 'morning' | 'night') => void;
  onLogout: () => void;
  scheduleStartDate: Date;
  weeksToShow: number;
}

const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({
  currentUser,
  bookings,
  onToggleBooking,
  onLogout,
  scheduleStartDate,
  weeksToShow
}) => {
  const dates = getDatesFromStartDate(scheduleStartDate, weeksToShow);
  const userBookings = bookings[currentUser.id] || {};

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-brand-600 p-2 rounded-lg">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-800">PJs</h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-xs font-bold text-brand-700 border border-brand-200">
                {getInitials(currentUser.name)}
              </div>
              <span className="text-sm font-medium text-slate-700 hidden sm:block">
                {currentUser.name}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="text-sm text-slate-500 hover:text-slate-800 font-medium"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Your Schedule</h2>
          <p className="text-slate-500 mt-1">
            Mark your availability for the upcoming weeks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
          {dates.map((date) => {
            const dateStr = formatDate(date);
            const status = userBookings[dateStr] || {};
            const isWeekend = date.getDay() === 0 || date.getDay() === 6;
            
            // Default is Not Available
            const isAvailable = status.isAvailable || false;
            
            return (
              <div
                key={dateStr}
                className={`
                  relative overflow-hidden rounded-xl border-2 p-3 transition-all duration-200 hover:shadow-md flex flex-col justify-between min-h-[140px]
                  ${(isAvailable || (status.morning || status.night))
                    ? 'bg-brand-50 border-brand-500 shadow-sm' 
                    : 'bg-white border-slate-200 hover:border-brand-200'
                  }
                  ${isWeekend ? 'bg-slate-50/50' : ''}
                `}
              >
                <div>
                    <div className="flex justify-between items-start mb-2">
                    <span className={`text-sm font-semibold uppercase ${((isAvailable || status.morning || status.night)) ? 'text-brand-700' : 'text-slate-500'}`}>
                        {date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                    <span className="text-lg font-bold text-slate-900">
                        {date.toLocaleDateString('en-US', { month: 'short' })} {date.getDate()}
                    </span>
                    </div>
                </div>

                <div className="mt-2 space-y-2">
                    {!isWeekend ? (
                        <button
                            onClick={() => onToggleBooking(dateStr, 'available')}
                            className={`w-full flex items-center justify-center space-x-2 py-2 rounded-lg text-sm font-medium transition-colors ${
                                isAvailable 
                                ? 'bg-brand-600 text-white' 
                                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                            }`}
                        >
                            {isAvailable ? (
                                <>
                                    <Check className="w-4 h-4" />
                                    <span>Available</span>
                                </>
                            ) : (
                                <>
                                    <X className="w-4 h-4" />
                                    <span>Not Available</span>
                                </>
                            )}
                        </button>
                    ) : (
                        <div className="flex space-x-2">
                            <button
                                onClick={() => onToggleBooking(dateStr, 'morning')}
                                className={`flex-1 flex flex-col items-center justify-center py-2 rounded-lg text-xs font-medium transition-colors ${
                                    status.morning
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                }`}
                            >
                                <Sun className="w-4 h-4 mb-1" />
                                <span>Morn</span>
                            </button>
                            <button
                                onClick={() => onToggleBooking(dateStr, 'night')}
                                className={`flex-1 flex flex-col items-center justify-center py-2 rounded-lg text-xs font-medium transition-colors ${
                                    status.night
                                    ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                }`}
                            >
                                <Moon className="w-4 h-4 mb-1" />
                                <span>Night</span>
                            </button>
                        </div>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default EmployeeDashboard;