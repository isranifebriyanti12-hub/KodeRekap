import React from 'react';
import { Role } from '../types';
import { GraduationCap, UserCircle, ShieldCheck, Home, LayoutDashboard, School } from 'lucide-react';

interface NavbarProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRole, onRoleChange, currentPage, onNavigate }) => {
  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center cursor-pointer" onClick={() => onNavigate('home')}>
            <div className="bg-indigo-600 p-2 rounded-lg text-white mr-3">
              <GraduationCap size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">KelasPintar</h1>
              <p className="text-xs text-gray-500">Dashboard Kelas Digital</p>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8 items-center">
             <button 
              onClick={() => onNavigate('home')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentPage === 'home' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600 hover:text-gray-900'}`}
            >
              <Home size={18} />
              <span>Beranda</span>
            </button>
            
            <button 
              onClick={() => onNavigate('school')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentPage === 'school' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600 hover:text-gray-900'}`}
            >
              <School size={18} />
              <span>Profil Sekolah</span>
            </button>

             <button 
              onClick={() => onNavigate('dashboard')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentPage === 'dashboard' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600 hover:text-gray-900'}`}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </button>
          </div>

          {/* Role Switcher (For Demo) */}
          <div className="flex items-center">
            <div className="bg-gray-100 p-1 rounded-full flex items-center">
              <button
                onClick={() => onRoleChange(Role.STUDENT)}
                className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 transition-all ${currentRole === Role.STUDENT ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <UserCircle size={14} />
                <span>Siswa</span>
              </button>
              <button
                onClick={() => onRoleChange(Role.TEACHER)}
                className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 transition-all ${currentRole === Role.TEACHER ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <ShieldCheck size={14} />
                <span>Guru</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu (Simple) */}
      <div className="md:hidden border-t border-gray-200 flex justify-around p-2 bg-gray-50">
         <button onClick={() => onNavigate('home')} className={`p-2 ${currentPage === 'home' ? 'text-indigo-600' : 'text-gray-500'}`}><Home size={20}/></button>
         <button onClick={() => onNavigate('school')} className={`p-2 ${currentPage === 'school' ? 'text-indigo-600' : 'text-gray-500'}`}><School size={20}/></button>
         <button onClick={() => onNavigate('dashboard')} className={`p-2 ${currentPage === 'dashboard' ? 'text-indigo-600' : 'text-gray-500'}`}><LayoutDashboard size={20}/></button>
      </div>
    </nav>
  );
};
