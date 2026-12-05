// File: src/components/Header.jsx
import React from 'react';
import { Search, Bell, Users } from 'lucide-react';
import { useSearch } from '../context/SearchContext';

export default function Header() {
  const { searchQuery, setSearchQuery } = useSearch();

  return (
    <header className="h-20 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-8">
      <div className="relative w-96">
        <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari Node (Label, Song, Person)..." 
          className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>
      <div className="flex items-center gap-4 text-slate-400">
        <button className="hover:text-slate-200 transition-colors">
          <Bell className="w-6 h-6" />
        </button>
        <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
          <Users className="w-5 h-5 text-slate-300" />
        </div>
      </div>
    </header>
  );
}