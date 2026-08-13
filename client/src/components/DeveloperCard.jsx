import React from 'react';
import { Link } from 'react-router-dom';
import { User, MapPin, Briefcase, ArrowRight } from 'lucide-react';
import SkillBadge from './SkillBadge';

const DeveloperCard = ({ developer }) => {
  const { id, name, role, location, skills = [] } = developer;

  return (
    <div className="bg-white border border-gray-100 hover:border-blue-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors">{name}</h3>
            <span className="text-xs text-gray-500 font-medium flex items-center gap-1 mt-0.5">
              <Briefcase className="h-3 w-3" />
              {role}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs text-gray-400 font-medium mb-4">
          <MapPin className="h-3.5 w-3.5" />
          {location}
        </div>

        {skills.length > 0 && (
          <div className="mb-6">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">Skills</span>
            <div className="flex flex-wrap gap-1.5 max-h-[80px] overflow-hidden">
              {skills.slice(0, 4).map((skill, idx) => (
                <SkillBadge key={idx} name={skill} />
              ))}
              {skills.length > 4 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-50 text-gray-500 border border-gray-100">
                  +{skills.length - 4} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      <Link
        to={`/developers/${id}`}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-gray-50 hover:bg-blue-600 text-gray-700 hover:text-white text-xs font-semibold rounded-lg border border-gray-100 hover:border-blue-600 transition-all cursor-pointer group-hover:shadow-sm"
      >
        View Profile
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
};

export default DeveloperCard;
