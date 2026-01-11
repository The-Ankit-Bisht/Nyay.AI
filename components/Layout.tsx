
import React from 'react';
import { Scale, MessageSquare, FileText, ShieldAlert, PlusCircle } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'chat' | 'docs';
  setActiveTab: (tab: 'chat' | 'docs') => void;
  onNewChat: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onNewChat }) => {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-20 md:w-64 bg-white border-r border-slate-200 flex flex-col transition-all duration-300">
        <div className="p-6 flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <Scale className="text-white w-6 h-6" />
          </div>
          <h1 className="hidden md:block text-xl font-bold text-slate-800 tracking-tight">Nyay.AI</h1>
        </div>

        <nav className="flex-1 px-3 space-y-2 mt-4">
          <button
            onClick={onNewChat}
            className="w-full flex items-center space-x-3 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-colors mb-6 group"
          >
            <PlusCircle className="w-5 h-5" />
            <span className="hidden md:block font-medium">New Consultation</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === 'chat' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="hidden md:block font-medium">Consultations</span>
          </button>

          <button
            onClick={() => setActiveTab('docs')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === 'docs' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="hidden md:block font-medium">Documents</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100 mt-auto">
          <div className="hidden md:block bg-amber-50 rounded-lg p-3">
            <div className="flex items-start space-x-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 mt-0.5" />
              <p className="text-xs text-amber-700 font-medium leading-relaxed">
                Nyay.AI provides general information only. Consult a professional attorney for legal matters.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col h-full overflow-hidden">
        {children}
      </main>
    </div>
  );
};

export default Layout;
