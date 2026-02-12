import { User, Role, BookingState } from './types';

export const USERS: User[] = [
  {
    id: 'u1',
    name: 'Sarah Connor',
    role: Role.MANAGER,
    phoneNumber: '555-0101',
    password: '1111',
  },
  {
    id: 'u2',
    name: 'John Doe',
    role: Role.EMPLOYEE,
    phoneNumber: '555-0102',
    password: '1111',
  },
  {
    id: 'u3',
    name: 'Jane Smith',
    role: Role.EMPLOYEE,
    phoneNumber: '555-0103',
    password: '1111',
  },
  {
    id: 'u4',
    name: 'Mike Johnson',
    role: Role.EMPLOYEE,
    phoneNumber: '555-0104',
    password: '1111',
  },
  {
    id: 'u5',
    name: 'Emily Davis',
    role: Role.EMPLOYEE,
    phoneNumber: '555-0105',
    password: '1111',
  },
];

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

// Start from the most recent Monday or today if today is Monday
export const getStartDate = (): Date => {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
  return new Date(d.setDate(diff));
};

export const getDatesFromStartDate = (startDate: Date, numWeeks: number): Date[] => {
  const dates: Date[] = [];
  const numDays = numWeeks * 7;
  for (let i = 0; i < numDays; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    dates.push(d);
  }
  return dates;
};

// Generate some initial dummy data
const generateInitialBookings = (): BookingState => {
  const bookings: BookingState = {};
  const startDate = getStartDate();
  // Generate roughly 4 weeks of data
  
  USERS.forEach(user => {
    bookings[user.id] = {};
    for (let i = 0; i < 28; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const dateStr = formatDate(d);
      
      const dayOfWeek = d.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

      if (isWeekend) {
         bookings[user.id][dateStr] = {
             isAvailable: false,
             morning: Math.random() > 0.7,
             night: Math.random() > 0.7
         };
      } else {
         bookings[user.id][dateStr] = {
             isAvailable: Math.random() > 0.4,
             morning: false,
             night: false
         };
      }
    }
  });
  return bookings;
};

export const INITIAL_BOOKINGS = generateInitialBookings();