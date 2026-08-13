import React from 'react';
import { Inbox } from 'lucide-react';

const EmptyState = ({ 
  title = 'No results found', 
  description = 'Try adjusting your search terms or filters.', 
  icon: Icon = Inbox 
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] w-full p-8 bg-white border border-gray-100 rounded-xl text-center shadow-sm">
      <div className="p-3 bg-gray-50 text-gray-400 rounded-full mb-4">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-1">{title}</h3>
      <p className="text-gray-500 max-w-sm">{description}</p>
    </div>
  );
};

export default EmptyState;
