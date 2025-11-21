import React, { useState, useEffect } from 'react';
import { StorageService } from './services/storageService';
import { Official, InductionRecord } from './types';
import Dashboard from './components/Dashboard';
import Personnel from './components/Personnel';
import InductionForm from './components/InductionForm';
import Reports from './components/Reports';
import UserGuide from './components/UserGuide';
import LandingPage from './components/LandingPage';
import { Logo } from './components/Logo';
import { LayoutDashboard, Users, ClipboardList, FileText, Menu, LogOut, BookOpen } from 'lucide-react';

// Simple navigation state enum
enum View {
  DASHBOARD = 'dashboard',
  PERSONNEL = 'personnel',
  REPORTS = 'reports',
  GUIDE = 'guide'
}

function App() {
  // State to control Welcome Screen vs Main App
  const [hasStarted, setHasStarted] = useState(false);

  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showInductionForm, setShowInductionForm] = useState(false);
  
  // App Data State
  const [officials, setOfficials] = useState<Official[]>([]);
  const [inductions, setInductions] = useState<InductionRecord[]>([]);

  // Load data on mount
  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setOfficials(StorageService.getOfficials());
    setInductions(StorageService.getInductions());
  };

  const handleLogout = () => {
    setHasStarted(false);
    setCurrentView(View.DASHBOARD);
  };

  const NavItem = ({ view, label, icon: Icon }: { view: View, label: string, icon: any }) => (
    <button
      onClick={() => {
        setCurrentView(view);
        setIsMobileMenuOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
        currentView === view 
        ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/50' 
        : 'text-gray-400 hover:bg-dark-800 hover:text-white'
      }`}
    >
      <Icon className="w-5 h-5" />
      <span className="font-medium">{label}</span>
    </button>
  );

  // Render Landing Page if not started
  if (!hasStarted) {
    return <LandingPage onStart={() => setHasStarted(true)} />;
  }

  return (
    <div className="min-h-screen bg-dark-900 text-gray-100 flex font-sans animate-fade-in">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-dark-950 border-r border-dark-800 transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="h-full flex flex-col">
          {/* Logo Area */}
          <div className="p-6 border-b border-dark-800 flex justify-center">
            <div className="bg-white p-3 rounded-xl shadow-md w-full flex justify-center">
               <Logo className="h-12 w-full" />
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            <div className="mb-6">
              <button 
                onClick={() => setShowInductionForm(true)}
                className="w-full bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white p-3 rounded-lg shadow-lg shadow-brand-900/20 flex items-center justify-center gap-2 font-semibold transition-all transform hover:scale-[1.02]"
              >
                <ClipboardList className="w-5 h-5" />
                Nueva Inducción
              </button>
            </div>

            <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Menú Principal</p>
            <NavItem view={View.DASHBOARD} label="Tablero de Control" icon={LayoutDashboard} />
            <NavItem view={View.PERSONNEL} label="Personal Oficial" icon={Users} />
            <NavItem view={View.REPORTS} label="Reportes y Auditoría" icon={FileText} />
            
            <div className="my-4 border-t border-dark-800"></div>
            <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Soporte</p>
            <NavItem view={View.GUIDE} label="Manual de Usuario" icon={BookOpen} />
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-dark-800">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-dark-800 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Cerrar Sesión</span>
            </button>
            <div className="mt-4 text-center">
              <p className="text-xs text-gray-600">v1.1.0 - Granja Pronavícola</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Topbar Mobile */}
        <header className="md:hidden bg-dark-950 border-b border-dark-800 p-4 flex justify-between items-center sticky top-0 z-30">
          <div className="bg-white p-1.5 rounded-md">
              <Logo className="h-8 w-24" />
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-white">
            <Menu className="w-6 h-6" />
          </button>
        </header>

        {/* Main View Area */}
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
          {currentView === View.DASHBOARD && (
            <Dashboard inductions={inductions} officialsCount={officials.length} />
          )}
          {currentView === View.PERSONNEL && (
            <Personnel officials={officials} onUpdate={refreshData} />
          )}
          {currentView === View.REPORTS && (
            <Reports inductions={inductions} />
          )}
          {currentView === View.GUIDE && (
            <UserGuide />
          )}
        </main>
      </div>

      {/* Global Induction Form Modal */}
      {showInductionForm && (
        <InductionForm 
          onClose={() => setShowInductionForm(false)} 
          onSave={refreshData} 
        />
      )}
      
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}

export default App;