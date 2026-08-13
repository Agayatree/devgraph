import React from 'react';

const StatCard = ({ title, value, icon: Icon, description, color = 'blue' }) => {
  const colorMap = {
    blue: 'text-blue-600 bg-blue-50',
    green: 'text-green-600 bg-green-50',
    purple: 'text-purple-600 bg-purple-50',
    orange: 'text-orange-600 bg-orange-50',
  };

  const selectedColor = colorMap[color] || colorMap.blue;

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
      <div>
        <span className="text-sm font-medium text-gray-400 block mb-1 uppercase tracking-wider">{title}</span>
        <h4 className="text-3xl font-bold text-gray-800 tracking-tight">{value}</h4>
        {description && <p className="text-xs text-gray-500 mt-2 font-medium">{description}</p>}
      </div>
      <div className={`p-4 rounded-xl ${selectedColor} flex-shrink-0`}>
        {Icon && <Icon className="h-6 w-6" />}
      </div>
    </div>
  );
};

export default StatCard;
