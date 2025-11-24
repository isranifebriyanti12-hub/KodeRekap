import React from 'react';
import { Card } from '../components/Card';
import { Users, BookOpen, Trophy, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export const Home: React.FC = () => {
  const classPerformanceData = [
    { subject: 'Matematika', avg: 85 },
    { subject: 'B. Indo', avg: 92 },
    { subject: 'PJOK', avg: 78 },
    { subject: 'B. Daerah', avg: 88 },
    { subject: 'Pendidikan Agama Islam', avg: 80 },
    { subject: 'B. Inggris', avg: 80 },
    { subject: 'PKWU', avg: 80 },
  ];

  const attendanceData = [
    { day: 'Sen', present: 30 },
    { day: 'Sel', present: 28 },
    { day: 'Rab', present: 30 },
    { day: 'Kam', present: 29 },
    { day: 'Jum', present: 25 }, // Friday usually lower in mock data
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="text-center py-10">
         <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Selamat Datang di <span className="text-indigo-600">KelasPintar</span></h1>
         <p className="text-lg text-gray-600 max-w-2xl mx-auto">
           Platform rekap pembelajaran digital untuk memantau perkembangan siswa secara real-time, transparan, dan didukung kecerdasan buatan.
         </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-full"><Users size={24}/></div>
            <div>
               <p className="text-sm text-gray-500">Total Siswa</p>
               <h3 className="text-2xl font-bold text-gray-800">30</h3>
            </div>
         </div>
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-full"><BookOpen size={24}/></div>
            <div>
               <p className="text-sm text-gray-500">Mata Pelajaran</p>
               <h3 className="text-2xl font-bold text-gray-800">12</h3>
            </div>
         </div>
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-full"><Trophy size={24}/></div>
            <div>
               <p className="text-sm text-gray-500">Rata-rata Kelas</p>
               <h3 className="text-2xl font-bold text-gray-800">84.5</h3>
            </div>
         </div>
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-full"><Activity size={24}/></div>
            <div>
               <p className="text-sm text-gray-500">Keaktifan</p>
               <h3 className="text-2xl font-bold text-gray-800">92%</h3>
            </div>
         </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <Card title="Rata-rata Nilai per Mata Pelajaran">
            <div className="h-72 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={classPerformanceData} layout="vertical" margin={{ left: 20 }}>
                   <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                   <XAxis type="number" domain={[0, 100]} />
                   <YAxis dataKey="subject" type="category" width={80}/>
                   <Tooltip cursor={{fill: '#f3f4f6'}} />
                   <Bar dataKey="avg" fill="#6366f1" radius={[0, 4, 4, 0]} name="Nilai Rata-rata" barSize={20} />
                 </BarChart>
               </ResponsiveContainer>
            </div>
         </Card>

         <Card title="Tren Kehadiran Minggu Ini">
            <div className="h-72 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={attendanceData}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} />
                   <XAxis dataKey="day" />
                   <YAxis domain={[0, 30]} />
                   <Tooltip />
                   <Line type="monotone" dataKey="present" stroke="#10b981" strokeWidth={3} dot={{r: 4}} name="Siswa Hadir" />
                 </LineChart>
               </ResponsiveContainer>
            </div>
         </Card>
      </div>
    </div>
  );
};
