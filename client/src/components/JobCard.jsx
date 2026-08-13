import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Building2, MapPin, Clock, ArrowRight, Award } from 'lucide-react';

const JobCard = ({ job, matchPercentage }) => {
  const { id, jobId, title, type, location, companyName, company } = job;
  
  // Normalize fields between regular jobs endpoint and matching jobs endpoint
  const finalId = id || jobId;
  const finalCompany = companyName || company;
  const hasMatch = matchPercentage !== undefined && matchPercentage !== null;

  return (
    <div className="bg-white border border-gray-100 hover:border-blue-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        <div className="flex justify-between items-start gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gray-50 text-gray-500 rounded-full group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors duration-300">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors leading-tight">{title}</h3>
              <span className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-1">
                <Building2 className="h-3.5 w-3.5 text-gray-400" />
                {finalCompany}
              </span>
            </div>
          </div>

          {hasMatch && (
            <div className="flex flex-col items-end">
              <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                matchPercentage >= 80 
                  ? 'bg-green-50 text-green-700 border border-green-200' 
                  : matchPercentage >= 50 
                    ? 'bg-orange-50 text-orange-700 border border-orange-200' 
                    : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                <Award className="h-3 w-3" />
                {matchPercentage}% Match
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-gray-500 font-medium mb-6 mt-2">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-gray-400" />
            {location}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-gray-400" />
            {type}
          </span>
        </div>
      </div>

      <Link
        to={`/jobs/${finalId}`}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-gray-50 hover:bg-blue-600 text-gray-700 hover:text-white text-xs font-semibold rounded-lg border border-gray-100 hover:border-blue-600 transition-all cursor-pointer group-hover:shadow-sm"
      >
        View Details
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
};

export default JobCard;
