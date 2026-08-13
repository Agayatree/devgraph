import React from 'react';
import { Loader2 } from 'lucide-react';

const Loading = ({ message = 'Loading data...' }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] w-full py-12">
      <Loader2 className="h-10 w-10 animate-spin text-blue-600 mb-4" />
      <p className="text-gray-500 font-medium">{message}</p>
    </div>
  );
};

export default Loading;
