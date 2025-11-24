import React, { useEffect, useState } from 'react';
import { getEducationNews } from '../services/geminiService';
import { NewsItem } from '../types';
import { Card } from '../components/Card';
import { School, MapPin, Phone, Mail, ExternalLink, Globe } from 'lucide-react';

export const SchoolProfile: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      const result = await getEducationNews();
      setNews(result);
      setLoading(false);
    };
    fetchNews();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="relative bg-indigo-900 h-48 rounded-xl overflow-hidden flex items-center justify-center">
         <div className="absolute inset-0 opacity-20 bg-[url('https://picsum.photos/1200/400')] bg-cover bg-center"></div>
         <div className="relative z-10 text-center text-white px-4">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">SMK NEGERI 1 CIASEM</h1>
            <p className="text-indigo-200 text-lg">Membentuk Generasi Emas Kompeten & Berkarakter</p>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Info Cards */}
        <div className="md:col-span-2 space-y-6">
           <Card title="Tentang Sekolah" icon={<School size={20}/>}>
              <p className="text-gray-600 leading-relaxed mb-4">
                SMK NEGERI 1 CIASEM adalah sekolah menengah kejuruan unggulan yang berfokus pada pengembangan keterampilan teknis, karakter, dan kesiapan kerja siswa melalui pendekatan teknologi modern dan link & match dengan industri. Kami berkomitmen untuk menciptakan lulusan yang kompeten, kreatif, dan profesional.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                 <div className="flex items-center text-gray-700 gap-3">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-full"><MapPin size={18}/></div>
                    <span className="text-sm">Jl. Raya Ciasem, Subang, Jawa Barat</span>
                 </div>
                 <div className="flex items-center text-gray-700 gap-3">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-full"><Phone size={18}/></div>
                    <span className="text-sm">(0260) 555-0123</span>
                 </div>
                 <div className="flex items-center text-gray-700 gap-3">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-full"><Mail size={18}/></div>
                    <span className="text-sm">info@smkn1ciasem.sch.id</span>
                 </div>
                 <div className="flex items-center text-gray-700 gap-3">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-full"><Globe size={18}/></div>
                    <span className="text-sm">www.smkn1ciasem.sch.id</span>
                 </div>
              </div>
           </Card>

           <Card title="Visi & Misi">
              <div className="space-y-4">
                 <div>
                    <h4 className="font-bold text-gray-800 mb-1">Visi</h4>
                    <p className="text-gray-600 text-sm">Menjadi SMK Unggulan yang menghasilkan lulusan berkarakter, kompeten, dan berdaya saing global.</p>
                 </div>
                 <div>
                    <h4 className="font-bold text-gray-800 mb-1">Misi</h4>
                    <ul className="list-disc list-inside text-gray-600 text-sm space-y-1">
                       <li>Menyelenggarakan pendidikan kejuruan berbasis kompetensi dan industri.</li>
                       <li>Menanamkan nilai-nilai profil pelajar Pancasila dan budaya kerja.</li>
                       <li>Mengembangkan kerjasama industri untuk penyaluran lulusan.</li>
                    </ul>
                 </div>
              </div>
           </Card>
        </div>

        {/* News Widget (Gemini Search Grounding) */}
        <div className="space-y-6">
           <Card title="Berita Pendidikan Terkini" icon={<Globe size={20}/>} className="h-full bg-gradient-to-b from-white to-blue-50">
              {loading ? (
                <div className="space-y-4 animate-pulse">
                   <div className="h-16 bg-gray-200 rounded"></div>
                   <div className="h-16 bg-gray-200 rounded"></div>
                   <div className="h-16 bg-gray-200 rounded"></div>
                </div>
              ) : (
                <div className="space-y-4">
                   <p className="text-xs text-gray-500 mb-2">Didukung oleh Google Search & Gemini</p>
                   {news.map((item, idx) => (
                     <a 
                       key={idx} 
                       href={item.url} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="block p-3 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all hover:border-indigo-300 group"
                     >
                        <h4 className="text-sm font-medium text-gray-800 group-hover:text-indigo-600 line-clamp-2 mb-1">{item.title}</h4>
                        <div className="flex items-center text-xs text-gray-400 gap-1">
                           <ExternalLink size={10} />
                           <span>Baca selengkapnya</span>
                        </div>
                     </a>
                   ))}
                </div>
              )}
           </Card>
        </div>
      </div>
    </div>
  );
};