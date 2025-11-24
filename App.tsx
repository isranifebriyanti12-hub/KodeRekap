import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { AdminDashboard } from './views/AdminDashboard';
import { SchoolProfile } from './views/SchoolProfile';
import { Home } from './views/Home';
import { Role } from './types';

function App() {
  const [currentRole, setCurrentRole] = useState<Role>(Role.TEACHER);
  const [currentPage, setCurrentPage] = useState('home');

  const handleRoleChange = (role: Role) => {
    setCurrentRole(role);
    // If switching role, maybe reset to dashboard or stay on current page if applicable
    // For now, stay on page, but the page content might adapt
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home />;
      case 'school':
        return <SchoolProfile />;
      case 'dashboard':
        return <AdminDashboard role={currentRole} />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <Navbar 
        currentRole={currentRole} 
        onRoleChange={handleRoleChange}
        currentPage={currentPage}
        onNavigate={setCurrentPage}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderPage()}
      </main>
      
      <footer className="bg-white border-t border-gray-200 mt-12">
         <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} KelasPintar Indonesia. Dibuat dengan ❤️ untuk pendidikan yang lebih baik.
         </div>
      </footer>
    </div>
  );
}

export default App;
