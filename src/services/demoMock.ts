import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { DEMO_USER } from '@/context/AuthContext';

const todayDate = new Date().toISOString().split('T')[0];

let demoGoals = [
  { id: 1, title: 'React va TypeScript bo\'yicha loyihani yakunlash', is_done: true, created_at: todayDate },
  { id: 2, title: 'Ma\'lumotlar bazasi fanidan 5 baho olish', is_done: false, created_at: todayDate },
  { id: 3, title: 'Ingliz tili IELTS imtihoniga tayyorlanish', is_done: false, created_at: todayDate },
];

let demoChatMessages = [
  { id: 1, sender_name: 'Azizbek Karimov', sender_avatar: '', text: 'Salom hammaga! Bugungi dars jadvalida o\'zgarish bormi?', created_at: new Date(Date.now() - 3600000).toISOString(), is_me: false },
  { id: 2, sender_name: 'Humoyun Mirzo', sender_avatar: '', text: 'Salom! Yo\'q, barcha darslar o\'z vaqtida 304-xonada bo\'ladi.', created_at: new Date(Date.now() - 1800000).toISOString(), is_me: true },
  { id: 3, sender_name: 'Madina Rasulova', sender_avatar: '', text: 'Rahmat! Amaliyot topshirig\'ini yuklab qo\'ydingizlarmi?', created_at: new Date(Date.now() - 600000).toISOString(), is_me: false },
];

let demoNotifications = [
  { id: 1, title: 'Yangi topshiriq yuklandi', text: 'Web dasturlash fanidan 4-amaliy ish muddati belgilandi.', category: 'assignment', category_display: 'Topshiriq', is_read: false, created_at: todayDate },
  { id: 2, title: 'Baho qo\'yildi', text: 'Algoritmlar va ma\'lumotlar tuzilmasi fanidan 94 ball oldingiz.', category: 'grade', category_display: 'Baho', is_read: false, created_at: todayDate },
];

const demoGrades = [
  { id: 1, subject: 'Web dasturlash', score: 95, max_score: 100, grade_type: 'Oraliq nazorat', date: todayDate, teacher: 'S. Alimov' },
  { id: 2, subject: 'Ma\'lumotlar bazasi', score: 88, max_score: 100, grade_type: 'Joriy nazorat', date: todayDate, teacher: 'D. Karimova' },
  { id: 3, subject: 'Algoritmlar', score: 92, max_score: 100, grade_type: 'Oraliq nazorat', date: todayDate, teacher: 'B. Toshmatov' },
  { id: 4, subject: 'Kompyuter tarmoqlari', score: 86, max_score: 100, grade_type: 'Amaliy ish', date: todayDate, teacher: 'N. Rustamov' },
  { id: 5, subject: 'Ingliz tili', score: 90, max_score: 100, grade_type: 'Joriy nazorat', date: todayDate, teacher: 'M. Azizova' },
];

const demoLessons = [
  { id: 1, subject: 'Web dasturlash', teacher: 'S. Alimov', room: '304-xona', start_time: '08:30', end_time: '09:50', weekday: new Date().getDay() || 1, lesson_type: 'Ma\'ruza' },
  { id: 2, subject: 'Ma\'lumotlar bazasi', teacher: 'D. Karimova', room: '210-xona', start_time: '10:00', end_time: '11:20', weekday: new Date().getDay() || 1, lesson_type: 'Amaliyot' },
  { id: 3, subject: 'Algoritmlar', teacher: 'B. Toshmatov', room: '108-xona', start_time: '11:30', end_time: '12:50', weekday: new Date().getDay() || 1, lesson_type: 'Laboratoriya' },
];

const demoAssignments = [
  { id: 1, title: 'React Dashboard komponentlari', subject: 'Web dasturlash', description: 'Tailwind CSS yordamida responsive dashboard sahifasini yaratish.', deadline: new Date(Date.now() + 86400000 * 3).toISOString(), submitted: false, score: null },
  { id: 2, title: 'SQL so\'rovlar optimizatsiyasi', subject: 'Ma\'lumotlar bazasi', description: 'JOIN va indekslar bilan ishlash bo\'yicha amaliy topshiriq.', deadline: new Date(Date.now() + 86400000 * 5).toISOString(), submitted: false, score: null },
  { id: 3, title: 'Graf algoritmlari (BFS/DFS)', subject: 'Algoritmlar', description: 'Python tilida eng qisqa yo\'l topish algoritmini yozish.', deadline: todayDate, submitted: true, score: 94 },
];

const demoAttendance = [
  { id: 1, subject: 'Web dasturlash', date: todayDate, status: 'present', status_display: 'Keldi', teacher: 'S. Alimov' },
  { id: 2, subject: 'Ma\'lumotlar bazasi', date: todayDate, status: 'present', status_display: 'Keldi', teacher: 'D. Karimova' },
  { id: 3, subject: 'Algoritmlar', date: todayDate, status: 'present', status_display: 'Keldi', teacher: 'B. Toshmatov' },
  { id: 4, subject: 'Ingliz tili', date: todayDate, status: 'late', status_display: 'Kechikdi', teacher: 'M. Azizova' },
];

const demoRating = [
  { id: 1, rank: 1, first_name: 'Sardor', last_name: 'Olimov', group: '301-AT', gpa: 4.95, attendance: 99, points: 985 },
  { id: 2, rank: 2, first_name: 'Madina', last_name: 'Rasulova', group: '301-AT', gpa: 4.90, attendance: 98, points: 960 },
  { id: 3, rank: 3, first_name: 'Humoyun', last_name: 'Mirzo', group: '301-AT', gpa: 4.85, attendance: 96, points: 945 },
  { id: 4, rank: 4, first_name: 'Jasur', last_name: 'Tursunov', group: '301-AT', gpa: 4.72, attendance: 94, points: 910 },
];

const demoBooks = [
  { id: 1, title: 'Clean Code: A Handbook of Agile Software Craftsmanship', author: 'Robert C. Martin', category: 'Dasturlash', pages: 464, file_url: '#', cover_url: '' },
  { id: 2, title: 'Algoritmlar va ma\'lumotlar tuzilmasi', author: 'T. Cormen', category: 'Algoritmlar', pages: 620, file_url: '#', cover_url: '' },
  { id: 3, title: 'PostgreSQL: Ma\'lumotlar bazasini boshqarish', author: 'B. Momjian', category: 'Ma\'lumotlar bazasi', pages: 380, file_url: '#', cover_url: '' },
];

const demoAnnouncements = [
  { id: 1, title: 'Yakuniy nazorat imtihonlari jadvali e\'lon qilindi', content: 'Barcha 3-kurs talabalari diqqatiga: yakuniy nazorat imtihonlari keyingi haftadan boshlanadi.', category: 'Dekanat', created_at: todayDate, is_important: true },
  { id: 2, title: 'IT Hackathon 2026 tanlovi', content: 'Politexnikum talabalari o\'rtasida dasturlash bo\'yicha tanlov o\'tkaziladi. G\'oliblarga sertifikat va sovg\'alar topshiriladi.', category: 'Tadbir', created_at: todayDate, is_important: false },
];

export function getDemoMockResponse(config: AxiosRequestConfig): AxiosResponse {
  const url = (config.url || '').split('?')[0];
  const method = (config.method || 'get').toLowerCase();
  const savedDemo = localStorage.getItem('demo_user_profile');
  const currentUser = savedDemo ? JSON.parse(savedDemo) : DEMO_USER;

  let data: any = {};

  if (url.includes('/api/dashboard/')) {
    data = {
      profile: currentUser,
      gpa: currentUser.gpa,
      attendance_percentage: currentUser.attendance_percentage,
      pending_assignments: demoAssignments.filter((a) => !a.submitted).length,
      rating_position: currentUser.rating_position,
    };
  } else if (url.includes('/api/profile/')) {
    if (method === 'patch' || method === 'put') {
      const payload = typeof config.data === 'string' ? JSON.parse(config.data) : {};
      const updated = { ...currentUser, ...payload };
      localStorage.setItem('demo_user_profile', JSON.stringify(updated));
      data = updated;
    } else if (method === 'delete') {
      const updated = { ...currentUser, avatar: '' };
      localStorage.setItem('demo_user_profile', JSON.stringify(updated));
      data = updated;
    } else {
      data = currentUser;
    }
  } else if (url.includes('/api/settings/')) {
    data = {
      theme: localStorage.getItem('theme') || 'dark',
      language: 'uz',
      email_notifications: true,
      sms_notifications: false,
      chat_notifications: true,
      show_rating_publicly: true,
      detail: "Sozlamalar muvaffaqiyatli saqlandi",
    };
  } else if (url.includes('/api/schedule/next/')) {
    data = demoLessons[0];
  } else if (url.includes('/api/schedule/')) {
    data = demoLessons;
  } else if (url.includes('/api/grades/')) {
    data = demoGrades;
  } else if (url.includes('/api/attendance/summary/')) {
    data = { total_classes: 48, present: 45, absent: 1, late: 2, percentage: 96 };
  } else if (url.includes('/api/attendance/')) {
    data = demoAttendance;
  } else if (url.includes('/api/assignments/')) {
    if (url.includes('/submit/')) {
      data = { ...demoAssignments[0], submitted: true };
    } else {
      data = demoAssignments;
    }
  } else if (url.includes('/api/rating/')) {
    data = demoRating;
  } else if (url.includes('/api/chat/')) {
    if (method === 'post') {
      const payload = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
      const msg = {
        id: Date.now(),
        sender_name: `${currentUser.first_name} ${currentUser.last_name}`,
        sender_avatar: currentUser.avatar || '',
        text: payload.text || '',
        created_at: new Date().toISOString(),
        is_me: true,
      };
      demoChatMessages = [...demoChatMessages, msg];
      data = msg;
    } else {
      data = demoChatMessages;
    }
  } else if (url.includes('/api/library/')) {
    data = demoBooks;
  } else if (url.includes('/api/announcements/')) {
    data = demoAnnouncements;
  } else if (url.includes('/api/goals/')) {
    if (method === 'post') {
      const payload = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
      const newGoal = { id: Date.now(), title: payload.title || 'Yangi maqsad', is_done: false, created_at: todayDate };
      demoGoals = [newGoal, ...demoGoals];
      data = newGoal;
    } else if (method === 'patch' || method === 'put') {
      const id = Number(url.split('/').filter(Boolean).pop());
      const payload = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
      demoGoals = demoGoals.map((g) => (g.id === id ? { ...g, ...payload } : g));
      data = demoGoals.find((g) => g.id === id) || {};
    } else if (method === 'delete') {
      const id = Number(url.split('/').filter(Boolean).pop());
      demoGoals = demoGoals.filter((g) => g.id !== id);
      data = {};
    } else {
      data = demoGoals;
    }
  } else if (url.includes('/api/notifications/unread-count/')) {
    data = { count: demoNotifications.filter((n) => !n.is_read).length };
  } else if (url.includes('/api/notifications/read-all/')) {
    demoNotifications = demoNotifications.map((n) => ({ ...n, is_read: true }));
    data = {};
  } else if (url.includes('/api/notifications/')) {
    data = demoNotifications;
  }

  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: config as any,
  };
}
