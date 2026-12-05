import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
// IMPORT HARUS MENGARAH KE FOLDER 'pages' BUKAN 'components'
import Overview from './pages/Overview';
import NetworkGraph from './pages/NetworkGraph';
import Statistics from './pages/Statistics';
import { SearchProvider } from './context/SearchContext'; 

export default function App() {
  return (
    <SearchProvider>
      <Router>
        <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
          <Sidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <main className="flex-1 overflow-y-auto">
              <Routes>
                <Route path="/" element={<Overview />} />
                <Route path="/network" element={<NetworkGraph />} />
                <Route path="/statistics" element={<Statistics />} />
              </Routes>
            </main>
          </div>
        </div>
      </Router>
    </SearchProvider>
  );
}