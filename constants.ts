
import { DailySchedule, Student, Teacher } from "./types";

export const MOCK_STUDENTS: Student[] = [
  { id: '1', name: 'Ahmad Santoso', nis: '2023001', attendance: 95 },
  { id: '2', name: 'Budi Pratama', nis: '2023002', attendance: 88 },
  { id: '3', name: 'Citra Lestari', nis: '2023003', attendance: 100 },
  { id: '4', name: 'Dewi Anggraini', nis: '2023004', attendance: 92 },
  { id: '5', name: 'Eko Kurniawan', nis: '2023005', attendance: 85 },
];

export const MOCK_TEACHERS: Teacher[] = [
  { id: 't1', name: 'Pak Budi', username: 'budi', subjects: ['Matematika'] },
  { id: 't2', name: 'Bu Siti', username: 'siti', subjects: ['Bahasa Indonesia'] },
  { id: 't3', name: 'Bu Ratna', username: 'ratna', subjects: ['IPA'] },
  { id: 't4', name: 'Ms. Sarah', username: 'sarah', subjects: ['Bahasa Inggris'] },
  { id: 't5', name: 'Pak Agus', username: 'agus', subjects: ['PJOK'] },
  { id: 't6', name: 'Pak Dedi', username: 'dedi', subjects: ['Seni Budaya'] },
  { id: 't7', name: 'Bu Yuli', username: 'yuli', subjects: ['IPS'] },
  { id: 't8', name: 'Pak Joko', username: 'joko', subjects: ['PKN'] },
  { id: 't9', name: 'Ust. Hidayat', username: 'hidayat', subjects: ['Agama'] },
  { id: 't10', name: 'Kakak Pembina', username: 'pembina', subjects: ['Pramuka'] },
  { id: 'admin', name: 'Administrator', username: 'admin', subjects: ['ALL'] }, 
  { id: 'demo', name: 'Guru Demo', username: '12345', subjects: ['Matematika', 'IPA', 'Bahasa Inggris'] },
];

export const INITIAL_SCHEDULE: DailySchedule[] = [
  {
    day: 'Senin',
    subjects: [
      { id: 's1', name: 'Upacara Bendera', time: '07:00 - 08:00', teacher: 'Semua Guru' },
      { id: 's2', name: 'Matematika', time: '08:00 - 10:00', teacher: 'Pak Budi' },
      { id: 's3', name: 'Bahasa Indonesia', time: '10:30 - 12:00', teacher: 'Bu Siti' },
    ]
  },
  {
    day: 'Selasa',
    subjects: [
      { id: 's4', name: 'IPA', time: '07:30 - 09:30', teacher: 'Bu Ratna' },
      { id: 's5', name: 'PJOK', time: '10:00 - 11:30', teacher: 'Pak Agus' },
    ]
  },
  {
    day: 'Rabu',
    subjects: [
      { id: 's6', name: 'Bahasa Inggris', time: '07:30 - 09:30', teacher: 'Ms. Sarah' },
      { id: 's7', name: 'Seni Budaya', time: '10:00 - 11:30', teacher: 'Pak Dedi' },
    ]
  },
  {
    day: 'Kamis',
    subjects: [
      { id: 's8', name: 'IPS', time: '07:30 - 09:30', teacher: 'Bu Yuli' },
      { id: 's9', name: 'PKN', time: '10:00 - 11:30', teacher: 'Pak Joko' },
    ]
  },
  {
    day: 'Jumat',
    subjects: [
      { id: 's10', name: 'Agama', time: '07:30 - 09:30', teacher: 'Ust. Hidayat' },
      { id: 's11', name: 'Pramuka', time: '13:00 - 15:00', teacher: 'Kakak Pembina' },
    ]
  },
];
