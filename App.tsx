import React, { useState } from 'react';
import { User, BookingState, Role } from './types';
import { USERS, INITIAL_BOOKINGS, getStartDate } from './constants';
import Login from './components/Login';
import EmployeeDashboard from './components/EmployeeDashboard';
import ManagerDashboard from './components/ManagerDashboard';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(USERS);
  const [bookings, setBookings] = useState<BookingState>(INITIAL_BOOKINGS);
  
  // Schedule Window State
  const [scheduleStartDate, setScheduleStartDate] = useState<Date>(getStartDate());
  const [weeksToShow, setWeeksToShow] = useState<number>(3);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleToggleBooking = (dateStr: string, type: 'available' | 'morning' | 'night') => {
    if (!currentUser) return;

    setBookings(prev => {
      const userBookings = { ...(prev[currentUser.id] || {}) };
      const currentStatus = userBookings[dateStr] || { isAvailable: false, morning: false, night: false };
      
      let newStatus = { ...currentStatus };

      if (type === 'available') {
        newStatus.isAvailable = !newStatus.isAvailable;
        // Reset weekend flags if switching strictly
        newStatus.morning = false;
        newStatus.night = false;
      } else if (type === 'morning') {
        newStatus.morning = !newStatus.morning;
        newStatus.isAvailable = false;
      } else if (type === 'night') {
        newStatus.night = !newStatus.night;
        newStatus.isAvailable = false;
      }

      // Cleanup empty
      if (!newStatus.isAvailable && !newStatus.morning && !newStatus.night) {
         delete userBookings[dateStr];
      } else {
         userBookings[dateStr] = newStatus;
      }

      return {
        ...prev,
        [currentUser.id]: userBookings
      };
    });
  };

  const handleAddUser = (newUser: User) => {
    setUsers(prev => [...prev, newUser]);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (currentUser && currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }
  };

  const handleDeleteUser = (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  };

  // Manager Scheduling Controls
  // Resizes the start of the calendar (History)
  const handleResizeStart = (direction: 'add' | 'remove') => {
    if (direction === 'add') {
        // Add a week to the front (go back in time)
        setScheduleStartDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(prev.getDate() - 7);
            return newDate;
        });
        setWeeksToShow(prev => prev + 1);
    } else {
        // Remove a week from the front (go forward in time)
        if (weeksToShow <= 1) return; // Prevent empty view
        setScheduleStartDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(prev.getDate() + 7);
            return newDate;
        });
        setWeeksToShow(prev => prev - 1);
    }
  };

  // Resizes the end of the calendar (Future)
  const handleExtendSchedule = (direction: 'add' | 'remove') => {
     setWeeksToShow(prev => direction === 'add' ? prev + 1 : Math.max(1, prev - 1));
  };

  if (!currentUser) {
    return <Login users={users} onSelectUser={handleLogin} />;
  }

  if (currentUser.role === Role.MANAGER) {
    return (
      <ManagerDashboard 
        currentUser={currentUser}
        allUsers={users}
        bookings={bookings}
        onLogout={handleLogout}
        onAddUser={handleAddUser}
        onUpdateUser={handleUpdateUser}
        onDeleteUser={handleDeleteUser}
        scheduleStartDate={scheduleStartDate}
        weeksToShow={weeksToShow}
        onResizeStart={handleResizeStart}
        onResizeSchedule={handleExtendSchedule}
      />
    );
  }

  return (
    <EmployeeDashboard 
      currentUser={currentUser}
      bookings={bookings}
      onToggleBooking={handleToggleBooking}
      onLogout={handleLogout}
      scheduleStartDate={scheduleStartDate}
      weeksToShow={weeksToShow}
    />
  );
};

export default App;