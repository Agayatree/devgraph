import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = ({ title, description, children }) => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50">
      {/* Dark Sidebar */}
      <Sidebar />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header bar */}
        <Header title={title} description={description} />
        
        {/* Scrollable page body */}
        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
