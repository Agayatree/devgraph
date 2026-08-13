import React from 'react';

const Header = ({ title, description }) => {
  return (
    <header className="bg-white border-b border-gray-100 py-6 px-8 flex items-center justify-between flex-shrink-0">
      <div>
        <h2 className="text-xl font-bold text-gray-800 tracking-tight">{title}</h2>
        {description && <p className="text-sm text-gray-500 mt-1 font-medium">{description}</p>}
      </div>
    </header>
  );
};

export default Header;
