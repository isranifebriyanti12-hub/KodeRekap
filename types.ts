
export enum Role {
  TEACHER = 'TEACHER', // Admin
  STUDENT = 'STUDENT'  // User/Rep
}

export interface Student {
  id: string;
  name: string;
  nis: string;
  attendance: number; // percentage (legacy/cached)
}

export interface Teacher {
  id: string;
  name: string;
  username: string;
  subjects: string[];
}

export interface Subject {
  id: string;
  name: string;
  time: string;
  teacher: string;
}

export interface DailySchedule {
  day: string;
  subjects: Subject[];
}

export interface LearningRecap {
  id: string;
  date: string;
  subject: string;
  topic: string;
  summary: string;
  attendanceCount: number;
  avgScore: number;
}

export interface NewsItem {
  title: string;
  url: string;
}

export type AttendanceStatus = 'Hadir' | 'Sakit' | 'Izin' | 'Alpa';

export interface AttendanceRecord {
  studentId: string;
  status: AttendanceStatus;
}

export interface DailyAttendance {
  date: string; // YYYY-MM-DD
  records: AttendanceRecord[];
}
