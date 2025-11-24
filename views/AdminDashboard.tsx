
import React, { useState, useMemo } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Role, Student, LearningRecap, DailySchedule, Subject, DailyAttendance, AttendanceStatus, Teacher } from '../types';
import { INITIAL_SCHEDULE, MOCK_STUDENTS, MOCK_TEACHERS } from '../constants';
import { generateLessonSummary, generateQuizQuestion } from '../services/geminiService';
import { Plus, Trash2, BookOpen, Sparkles, Save, Users, Calendar, X, Edit2, CheckCircle, ClipboardList, PieChart, Lock, LogOut } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

interface AdminDashboardProps {
  role: Role;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ role }) => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<Teacher | null>(null);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<'schedule' | 'recap' | 'attendance' | 'attendance-recap' | 'students'>('schedule');
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS);
  const [schedule, setSchedule] = useState<DailySchedule[]>(INITIAL_SCHEDULE);
  
  // Schedule Edit State
  const [editingSubject, setEditingSubject] = useState<{
    dayIndex: number;
    subIndex: number;
    data: Subject;
  } | null>(null);

  // Student Add State
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentNIS, setNewStudentNIS] = useState('');

  // Recap Form State
  const [recaps, setRecaps] = useState<LearningRecap[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [customSubject, setCustomSubject] = useState('');
  const [rawNotes, setRawNotes] = useState('');
  const [summary, setSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [quiz, setQuiz] = useState('');

  // Attendance State
  const [attendanceHistory, setAttendanceHistory] = useState<DailyAttendance[]>([]);
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [currentAttendance, setCurrentAttendance] = useState<Record<string, AttendanceStatus>>({});

  // Initialize current attendance when date changes or students change
  React.useEffect(() => {
    const existingRecord = attendanceHistory.find(r => r.date === attendanceDate);
    if (existingRecord) {
      const recordMap: Record<string, AttendanceStatus> = {};
      existingRecord.records.forEach(r => recordMap[r.studentId] = r.status);
      setCurrentAttendance(recordMap);
    } else {
      // Default to 'Hadir' for all students if no record exists
      const defaultAttendance: Record<string, AttendanceStatus> = {};
      students.forEach(s => defaultAttendance[s.id] = 'Hadir');
      setCurrentAttendance(defaultAttendance);
    }
  }, [attendanceDate, attendanceHistory, students]);

  // --- Auth Handlers ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    
    // Simple mock auth - password is '12345' for demo purposes
    // In real app, check password from DB
    const teacher = MOCK_TEACHERS.find(t => t.username === loginUsername);
    
    if (teacher && loginPassword === '12345') {
      setCurrentUser(teacher);
      setLoginUsername('');
      setLoginPassword('');
    } else {
      setLoginError('Username atau password salah. (Coba password: 12345)');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('schedule');
  };

  // --- Student Handlers ---
  const handleOpenAddStudentModal = () => {
    setNewStudentName('');
    setNewStudentNIS('');
    setIsAddStudentModalOpen(true);
  };

  const handleSaveNewStudent = () => {
    if (!newStudentName.trim()) {
      alert("Nama siswa wajib diisi.");
      return;
    }

    const newStudent: Student = {
      id: Date.now().toString(),
      name: newStudentName,
      nis: newStudentNIS || ('2023' + Math.floor(Math.random() * 1000)),
      attendance: 100
    };
    setStudents([...students, newStudent]);
    setIsAddStudentModalOpen(false);
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
  };

  // --- Schedule Handlers ---
  const handleEditSubject = (dayIndex: number, subIndex: number) => {
    setEditingSubject({
      dayIndex,
      subIndex,
      data: { ...schedule[dayIndex].subjects[subIndex] }
    });
  };

  const handleUpdateSubject = () => {
    if (!editingSubject) return;
    
    const newSchedule = [...schedule];
    newSchedule[editingSubject.dayIndex].subjects[editingSubject.subIndex] = editingSubject.data;
    setSchedule(newSchedule);
    setEditingSubject(null);
  };

  // --- Gemini Handlers ---
  const handleGenerateSummary = async () => {
    const subjectToUse = selectedSubject === 'Lainnya' ? customSubject : selectedSubject;
    if (!rawNotes || !subjectToUse) return;

    setIsGenerating(true);
    try {
      const [summaryResult, quizResult] = await Promise.all([
        generateLessonSummary(subjectToUse, rawNotes),
        generateQuizQuestion(rawNotes)
      ]);
      
      setSummary(summaryResult);
      setQuiz(quizResult);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveRecap = () => {
    const subjectToUse = selectedSubject === 'Lainnya' ? customSubject : selectedSubject;
    if (!subjectToUse || !summary) return;

    const newRecap: LearningRecap = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('id-ID'),
      subject: subjectToUse,
      topic: rawNotes.split('\n')[0] || 'Topik Umum',
      summary: summary,
      attendanceCount: students.length,
      avgScore: Math.floor(Math.random() * 20) + 80 // Mock score
    };
    setRecaps([newRecap, ...recaps]);
    setRawNotes('');
    setSummary('');
    setQuiz('');
    setSelectedSubject('');
    setCustomSubject('');
    
    alert("Rekap pembelajaran berhasil disimpan!");
  };

  // --- Attendance Handlers ---
  const handleAttendanceChange = (studentId: string, status: AttendanceStatus) => {
    setCurrentAttendance(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSaveAttendance = () => {
    const records = Object.entries(currentAttendance).map(([studentId, status]) => ({
      studentId,
      status
    }));

    const newEntry: DailyAttendance = {
      date: attendanceDate,
      records
    };

    // Remove existing entry for this date if exists, then add new one
    const updatedHistory = attendanceHistory.filter(h => h.date !== attendanceDate);
    setAttendanceHistory([...updatedHistory, newEntry]);
    alert(`Absensi tanggal ${attendanceDate} berhasil disimpan.`);
  };

  // Calculated Attendance Stats
  const attendanceStats = useMemo(() => {
    const stats: Record<string, { H: number, S: number, I: number, A: number }> = {};
    
    students.forEach(s => {
      stats[s.id] = { H: 0, S: 0, I: 0, A: 0 };
    });

    attendanceHistory.forEach(day => {
      day.records.forEach(record => {
        if (stats[record.studentId]) {
          if (record.status === 'Hadir') stats[record.studentId].H++;
          else if (record.status === 'Sakit') stats[record.studentId].S++;
          else if (record.status === 'Izin') stats[record.studentId].I++;
          else if (record.status === 'Alpa') stats[record.studentId].A++;
        }
      });
    });

    return stats;
  }, [attendanceHistory, students]);


  // --- Render Content ---

  // STUDENT VIEW (No Login Required)
  if (role === Role.STUDENT) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card title="Statistik Kehadiran Saya" className="col-span-1 md:col-span-2" icon={<Users size={20}/>}>
               <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[{name: 'Senin', val: 100}, {name: 'Selasa', val: 90}, {name: 'Rabu', val: 100}, {name: 'Kamis', val: 80}, {name: 'Jumat', val: 100}]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="val" fill="#4F46E5" radius={[4, 4, 0, 0]} name="Keaktifan (%)"/>
                    </BarChart>
                  </ResponsiveContainer>
               </div>
            </Card>
            <Card title="Jadwal Hari Ini" icon={<Calendar size={20}/>}>
               <ul className="space-y-4">
                  {schedule[0].subjects.map(s => (
                      <li key={s.id} className="border-l-4 border-indigo-500 pl-3 py-1">
                          <div className="font-semibold text-gray-800">{s.name}</div>
                          <div className="text-sm text-gray-500">{s.time}</div>
                          <div className="text-xs text-indigo-600 bg-indigo-50 inline-block px-2 py-0.5 rounded mt-1">{s.teacher}</div>
                      </li>
                  ))}
               </ul>
            </Card>
        </div>

        <h2 className="text-xl font-bold text-gray-800 mt-8 mb-4">Riwayat Pembelajaran</h2>
        <div className="grid grid-cols-1 gap-4">
           {recaps.length > 0 ? recaps.map(recap => (
               <Card key={recap.id} className="border-l-4 border-l-green-500">
                   <div className="flex justify-between items-start">
                       <div>
                           <h4 className="text-lg font-bold text-gray-800">{recap.subject}</h4>
                           <p className="text-sm text-gray-500 mb-2">{recap.date} • {recap.topic}</p>
                           <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{recap.summary}</p>
                       </div>
                       <div className="text-center bg-blue-50 p-2 rounded text-blue-800">
                           <div className="text-xs font-bold uppercase">Rata-rata</div>
                           <div className="text-xl font-bold">{recap.avgScore}</div>
                       </div>
                   </div>
               </Card>
           )) : (
               <div className="text-center py-10 text-gray-500 bg-white rounded-lg shadow-sm">Belum ada rekap pembelajaran terbaru.</div>
           )}
        </div>
      </div>
    );
  }

  // TEACHER VIEW - CHECK LOGIN
  if (!currentUser) {
    return (
       <div className="flex items-center justify-center min-h-[60vh] animate-fade-in">
          <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-100">
             <div className="text-center mb-6">
                <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600">
                   <Lock size={32} />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">Login Guru</h2>
                <p className="text-gray-500 text-sm mt-1">Silakan masuk untuk mengelola kelas Anda</p>
             </div>
             
             <form onSubmit={handleLogin} className="space-y-4">
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                   <input 
                      type="text" 
                      className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      placeholder="Contoh: 12345"
                      value={loginUsername}
                      onChange={e => setLoginUsername(e.target.value)}
                   />
                   <p className="text-xs text-gray-400 mt-1">Coba gunakan: '12345', 'admin', 'budi'</p>
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                   <input 
                      type="password" 
                      className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      placeholder="••••••"
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                   />
                </div>
                
                {loginError && (
                   <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 flex items-center gap-2">
                      <span>⚠️</span> {loginError}
                   </div>
                )}
                
                <Button type="submit" className="w-full justify-center">Masuk Dashboard</Button>
             </form>
          </div>
       </div>
    );
  }

  // TEACHER VIEW - DASHBOARD
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
         <div>
            <h2 className="text-xl font-bold text-gray-800">Halo, {currentUser.name} 👋</h2>
            <p className="text-sm text-gray-500">
               Guru Mata Pelajaran: <span className="font-medium text-indigo-600">{currentUser.subjects.join(', ')}</span>
            </p>
         </div>
         <Button variant="outline" size="sm" onClick={handleLogout} className="text-red-600 border-red-200 hover:bg-red-50">
            <LogOut size={16} className="mr-2" /> Logout
         </Button>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-1 rounded-lg shadow-sm w-full md:w-fit mb-6 overflow-x-auto">
        <button 
          onClick={() => setActiveTab('schedule')}
          className={`whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'schedule' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Jadwal Pelajaran
        </button>
        <button 
          onClick={() => setActiveTab('recap')}
          className={`whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'recap' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Input Rekap & Nilai
        </button>
         <button 
          onClick={() => setActiveTab('attendance')}
          className={`whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'attendance' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Absensi Harian
        </button>
        <button 
          onClick={() => setActiveTab('attendance-recap')}
          className={`whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'attendance-recap' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Rekap Kehadiran
        </button>
        <button 
          onClick={() => setActiveTab('students')}
          className={`whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'students' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Data Siswa
        </button>
      </div>

      {/* CONTENT: SCHEDULE */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto">
          {schedule.map((day, dayIndex) => (
            <div key={day.day} className="min-w-[200px] flex-1">
               <div className="bg-indigo-600 text-white px-4 py-2 rounded-t-lg font-bold text-center">
                 {day.day}
               </div>
               <div className="bg-white border border-gray-200 rounded-b-lg p-3 space-y-3 min-h-[300px]">
                 {day.subjects.map((sub, subIndex) => (
                   <div key={sub.id} className="bg-gray-50 p-3 rounded border border-gray-100 shadow-sm hover:shadow-md transition-shadow group relative">
                      <div className="font-semibold text-gray-800">{sub.name}</div>
                      <div className="text-xs text-gray-500 mt-1">{sub.time}</div>
                      <div className="text-xs text-indigo-600 font-medium mt-1">{sub.teacher}</div>
                      
                      <button 
                        onClick={() => handleEditSubject(dayIndex, subIndex)}
                        className="absolute top-2 right-2 p-1.5 bg-white text-gray-400 hover:text-indigo-600 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Edit Jadwal"
                      >
                         <Edit2 size={12} />
                      </button>
                   </div>
                 ))}
                 <button className="w-full py-2 text-xs text-gray-400 border border-dashed border-gray-300 rounded hover:bg-gray-50 hover:text-indigo-600 transition-colors flex items-center justify-center gap-1">
                    <Plus size={12}/> Tambah
                 </button>
               </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Schedule Modal */}
      {editingSubject && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-scale-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">Edit Jadwal Pelajaran</h3>
              <button onClick={() => setEditingSubject(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mata Pelajaran</label>
                <input 
                  type="text" 
                  value={editingSubject.data.name}
                  onChange={(e) => setEditingSubject(prev => prev ? ({
                    ...prev, 
                    data: { ...prev.data, name: e.target.value }
                  }) : null)}
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                  placeholder="Nama Mata Pelajaran"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Waktu</label>
                <input 
                  type="text" 
                  value={editingSubject.data.time}
                  onChange={(e) => setEditingSubject(prev => prev ? ({
                    ...prev, 
                    data: { ...prev.data, time: e.target.value }
                  }) : null)}
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                  placeholder="Contoh: 07:00 - 08:30"
                />
              </div>

               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Guru Pengajar</label>
                <input 
                  type="text" 
                  value={editingSubject.data.teacher}
                  onChange={(e) => setEditingSubject(prev => prev ? ({
                    ...prev, 
                    data: { ...prev.data, teacher: e.target.value }
                  }) : null)}
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                  placeholder="Nama Guru"
                />
              </div>

              <div className="flex justify-end pt-4 gap-2">
                <Button variant="outline" onClick={() => setEditingSubject(null)}>Batal</Button>
                <Button onClick={handleUpdateSubject}>Simpan</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTENT: DAILY ATTENDANCE */}
      {activeTab === 'attendance' && (
        <Card title="Input Absensi Harian" icon={<CheckCircle size={20} />} action={
            <div className="flex items-center gap-2">
               <input 
                 type="date" 
                 value={attendanceDate}
                 onChange={(e) => setAttendanceDate(e.target.value)}
                 className="border border-gray-300 rounded-md text-sm p-1.5 focus:ring-indigo-500 focus:border-indigo-500"
               />
               <Button size="sm" onClick={handleSaveAttendance}>Simpan Absensi</Button>
            </div>
        }>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-600 text-sm">
                  <th className="py-3 px-4">Nama Siswa</th>
                  <th className="py-3 px-4 text-center w-24">Hadir</th>
                  <th className="py-3 px-4 text-center w-24">Sakit</th>
                  <th className="py-3 px-4 text-center w-24">Izin</th>
                  <th className="py-3 px-4 text-center w-24">Alpa</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-800">{student.name} <span className="text-xs text-gray-400 font-normal">({student.nis})</span></td>
                    <td className="py-3 px-4 text-center">
                       <input 
                         type="radio" 
                         name={`status-${student.id}`} 
                         checked={currentAttendance[student.id] === 'Hadir'}
                         onChange={() => handleAttendanceChange(student.id, 'Hadir')}
                         className="w-5 h-5 text-green-600 focus:ring-green-500 cursor-pointer"
                       />
                    </td>
                    <td className="py-3 px-4 text-center">
                       <input 
                         type="radio" 
                         name={`status-${student.id}`} 
                         checked={currentAttendance[student.id] === 'Sakit'}
                         onChange={() => handleAttendanceChange(student.id, 'Sakit')}
                         className="w-5 h-5 text-yellow-500 focus:ring-yellow-500 cursor-pointer"
                       />
                    </td>
                    <td className="py-3 px-4 text-center">
                       <input 
                         type="radio" 
                         name={`status-${student.id}`} 
                         checked={currentAttendance[student.id] === 'Izin'}
                         onChange={() => handleAttendanceChange(student.id, 'Izin')}
                         className="w-5 h-5 text-blue-500 focus:ring-blue-500 cursor-pointer"
                       />
                    </td>
                    <td className="py-3 px-4 text-center">
                       <input 
                         type="radio" 
                         name={`status-${student.id}`} 
                         checked={currentAttendance[student.id] === 'Alpa'}
                         onChange={() => handleAttendanceChange(student.id, 'Alpa')}
                         className="w-5 h-5 text-red-600 focus:ring-red-500 cursor-pointer"
                       />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* CONTENT: ATTENDANCE RECAP */}
      {activeTab === 'attendance-recap' && (
        <Card title="Rekapan Kehadiran Siswa" icon={<PieChart size={20} />}>
           <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="border-b border-gray-200 bg-gray-50 text-gray-600 text-sm">
                   <th className="py-3 px-4">Nama Siswa</th>
                   <th className="py-3 px-4 text-center text-green-600 font-bold">Hadir</th>
                   <th className="py-3 px-4 text-center text-yellow-600 font-bold">Sakit</th>
                   <th className="py-3 px-4 text-center text-blue-600 font-bold">Izin</th>
                   <th className="py-3 px-4 text-center text-red-600 font-bold">Alpa</th>
                   <th className="py-3 px-4 text-center">Persentase</th>
                 </tr>
               </thead>
               <tbody>
                  {students.map((student) => {
                     const stats = attendanceStats[student.id];
                     const totalDays = attendanceHistory.length;
                     const percentage = totalDays > 0 ? Math.round((stats.H / totalDays) * 100) : 0;
                     
                     return (
                       <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50 text-sm">
                         <td className="py-3 px-4 font-medium text-gray-800">{student.name}</td>
                         <td className="py-3 px-4 text-center font-mono">{stats.H}</td>
                         <td className="py-3 px-4 text-center font-mono">{stats.S}</td>
                         <td className="py-3 px-4 text-center font-mono">{stats.I}</td>
                         <td className="py-3 px-4 text-center font-mono">{stats.A}</td>
                         <td className="py-3 px-4 text-center">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${percentage >= 90 ? 'bg-green-100 text-green-800' : percentage >= 75 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                              {percentage}%
                            </span>
                         </td>
                       </tr>
                     );
                  })}
                  {attendanceHistory.length === 0 && (
                     <tr>
                        <td colSpan={6} className="py-8 text-center text-gray-400 italic">
                           Belum ada data absensi yang tersimpan.
                        </td>
                     </tr>
                  )}
               </tbody>
             </table>
           </div>
        </Card>
      )}

      {/* CONTENT: DATA SISWA (CRUD) */}
      {activeTab === 'students' && (
        <Card title="Manajemen Data Siswa" icon={<Users size={20} />} action={<Button size="sm" onClick={handleOpenAddStudentModal}><Plus size={16} className="mr-1"/> Tambah Siswa</Button>}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 text-sm">
                  <th className="py-3 px-2">NIS</th>
                  <th className="py-3 px-2">Nama Lengkap</th>
                  <th className="py-3 px-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50 text-sm">
                    <td className="py-3 px-2 font-mono text-gray-600">{student.nis}</td>
                    <td className="py-3 px-2 font-medium text-gray-800">{student.name}</td>
                    <td className="py-3 px-2 text-right">
                      <button onClick={() => handleDeleteStudent(student.id)} className="text-red-500 hover:text-red-700 p-1">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add Student Modal */}
      {isAddStudentModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-scale-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">Tambah Siswa Baru</h3>
              <button onClick={() => setIsAddStudentModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <input 
                  type="text" 
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                  placeholder="Masukkan Nama Siswa"
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">NIS (Opsional)</label>
                <input 
                  type="text" 
                  value={newStudentNIS}
                  onChange={(e) => setNewStudentNIS(e.target.value)}
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                  placeholder="Biarkan kosong untuk auto-generate"
                />
              </div>

              <div className="flex justify-end pt-4 gap-2">
                <Button variant="outline" onClick={() => setIsAddStudentModalOpen(false)}>Batal</Button>
                <Button onClick={handleSaveNewStudent}>Simpan</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTENT: RECAP (GEMINI INTEGRATION) */}
      {activeTab === 'recap' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Input Pembelajaran Harian" icon={<BookOpen size={20} />}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mata Pelajaran</label>
                <select 
                  value={selectedSubject} 
                  onChange={(e) => {
                    setSelectedSubject(e.target.value);
                    if(e.target.value !== 'Lainnya') setCustomSubject('');
                  }}
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                >
                  <option value="">Pilih Mata Pelajaran</option>
                  
                  {/* Logic: If Admin/All, show generic list. If Teacher, show their subjects + 'Lainnya' */}
                  {(currentUser?.subjects.includes('ALL')) ? (
                    <>
                      <option value="Matematika">Matematika</option>
                      <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                      <option value="IPA">IPA</option>
                      <option value="IPS">IPS</option>
                      <option value="Bahasa Inggris">Bahasa Inggris</option>
                    </>
                  ) : (
                    // Show subjects assigned to this teacher
                    currentUser?.subjects.map(subj => (
                      <option key={subj} value={subj}>{subj}</option>
                    ))
                  )}
                  
                  <option value="Lainnya">Lainnya (Input Manual)</option>
                </select>
                
                {selectedSubject === 'Lainnya' && (
                  <input
                    type="text"
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    className="mt-2 w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                    placeholder="Tulis nama mata pelajaran..."
                  />
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catatan / Poin Materi</label>
                <textarea 
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                  rows={5}
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                  placeholder="Contoh: Hari ini belajar pecahan desimal, siswa kesulitan di bagian perkalian koma. Latihan hal 45."
                />
              </div>

              <div className="pt-2 flex gap-3">
                <Button 
                  onClick={handleGenerateSummary} 
                  disabled={!rawNotes || !selectedSubject || (selectedSubject === 'Lainnya' && !customSubject)}
                  isLoading={isGenerating}
                  variant="secondary"
                  className="w-full"
                >
                  <Sparkles size={16} className="mr-2" />
                  Generate Ringkasan AI
                </Button>
              </div>
            </div>
          </Card>

          <div className="space-y-6">
             {/* Result Preview */}
             {summary && (
               <Card title="Preview Hasil AI" className="border-indigo-200 ring-2 ring-indigo-50">
                 <div className="space-y-4">
                   <div>
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Ringkasan untuk Orang Tua</h4>
                      <p className="text-gray-800 bg-white p-3 rounded border border-indigo-100 leading-relaxed">
                        {summary}
                      </p>
                   </div>
                   {quiz && (
                     <div>
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Saran Kuis Cepat</h4>
                        <div className="text-gray-700 bg-yellow-50 p-3 rounded border border-yellow-100 text-sm whitespace-pre-wrap">
                          {quiz}
                        </div>
                     </div>
                   )}
                   <div className="flex justify-end pt-2">
                      <Button onClick={handleSaveRecap}>
                        <Save size={16} className="mr-2" />
                        Simpan ke Rekap
                      </Button>
                   </div>
                 </div>
               </Card>
             )}

             {/* Recent Recaps List */}
             <Card title="Riwayat Input Hari Ini" className="bg-gray-50">
                <div className="space-y-3">
                  {recaps.map(r => (
                    <div key={r.id} className="bg-white p-3 rounded border border-gray-200 shadow-sm">
                       <div className="flex justify-between">
                          <span className="font-semibold text-gray-800">{r.subject}</span>
                          <span className="text-xs text-gray-500">{r.attendanceCount} Siswa Hadir</span>
                       </div>
                       <p className="text-xs text-gray-600 mt-1 line-clamp-2">{r.summary}</p>
                    </div>
                  ))}
                  {recaps.length === 0 && <p className="text-sm text-gray-400 text-center italic py-4">Belum ada data hari ini.</p>}
                </div>
             </Card>
          </div>
        </div>
      )}
    </div>
  );
};
