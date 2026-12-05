import React from 'react';
import { Home, Share2, BarChart2, Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const location = useLocation();
  const currentPath = location.pathname;

  const getLinkClass = (path) => {
    return currentPath === path 
      ? "flex items-center gap-3 px-4 py-3 bg-blue-600/10 text-blue-400 rounded-lg transition-colors"
      : "flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors";
  };

  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
      <div className="p-6">
        <h1 className="text-xl font-bold text-blue-400">MusicAnalytics</h1>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        <Link to="/" className={getLinkClass('/')}>
          <Home className="w-5 h-5" />
          <span className="font-medium">Overview</span>
        </Link>
        <Link to="/network" className={getLinkClass('/network')}>
          <Share2 className="w-5 h-5" />
          <span className="font-medium">Network Graph</span>
        </Link>
        <Link to="/statistics" className={getLinkClass('/statistics')}>
          <BarChart2 className="w-5 h-5" />
          <span className="font-medium">Statistics</span>
        </Link>
      </nav>
      <div className="p-4 border-t border-slate-800">
        <a href="#" className="flex items-center gap-3 px-4 py-2 text-slate-400 hover:text-slate-200 transition-colors">
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </a>
      </div>
    </div>
  );
}