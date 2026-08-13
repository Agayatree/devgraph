import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Cpu, 
  Database,
  Wifi,
  WifiOff
} from 'lucide-react';
import { getHealth } from '../services/api';

const Sidebar = () => {
  const [dbConnected, setDbConnected] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkDbHealth = async () => {
      try {
        const response = await getHealth();
        setDbConnected(response.success && response.database === 'connected');
      } catch (error) {
        setDbConnected(false);
      } finally {
        setChecking(false);
      }
    };
    checkDbHealth();
    // Poll connection status every 10 seconds
    const interval = setInterval(checkDbHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Developers', path: '/developers', icon: Users },
    { name: 'Jobs', path: '/jobs', icon: Briefcase },
    { name: 'Skills', path: '/skills', icon: Cpu },
  ];

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col h-full shadow-xl">
      {/* Brand Logo */}
      <div className="p-6 border-b border-gray-800 flex items-center gap-3">
        <div className="p-2.5 bg-blue-600 rounded-xl">
          <Database className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="font-extrabold text-lg tracking-tight">DevGraph</h1>
          <span className="text-[10px] text-gray-500 font-semibold tracking-widest uppercase">CognoDB Portal</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <item.icon className="h-4.5 w-4.5 flex-shrink-0" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Database Connectivity Badge */}
      <div className="p-4 border-t border-gray-800 bg-gray-950/40">
        <div className="flex items-center justify-between p-3 bg-gray-900 border border-gray-800 rounded-lg">
          <div className="flex items-center gap-2">
            {checking ? (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gray-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-gray-500"></span>
              </span>
            ) : dbConnected ? (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
            ) : (
              <span className="flex h-2 w-2 relative">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            )}
            <span className="text-[11px] font-semibold text-gray-400">CognoDB Graph</span>
          </div>
          <span className="text-[10px] font-bold">
            {checking ? (
              <span className="text-gray-500">Checking...</span>
            ) : dbConnected ? (
              <span className="text-green-500 flex items-center gap-1">
                <Wifi className="h-3 w-3" /> ONLINE
              </span>
            ) : (
              <span className="text-red-500 flex items-center gap-1">
                <WifiOff className="h-3 w-3" /> OFFLINE
              </span>
            )}
          </span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
