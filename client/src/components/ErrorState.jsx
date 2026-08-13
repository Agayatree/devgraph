import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

const ErrorState = ({ 
  title = 'Something went wrong', 
  message = 'Failed to load data. The backend server or CognoDB database might be offline.', 
  onRetry 
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[350px] w-full p-8 bg-red-50 border border-red-100 rounded-xl text-center shadow-sm">
      <div className="p-3 bg-red-100 text-red-600 rounded-full mb-4">
        <AlertCircle className="h-8 w-8" />
      </div>
      <h3 className="text-lg font-semibold text-red-800 mb-1">{title}</h3>
      <p className="text-red-600 font-medium max-w-lg mb-6">{message}</p>
      
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium shadow-sm transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorState;
