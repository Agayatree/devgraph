import React from 'react';
import { Check, X } from 'lucide-react';

const SkillBadge = ({ name, type = 'standard' }) => {
  let badgeClasses = 'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold shadow-sm ';
  
  if (type === 'matched') {
    badgeClasses += 'bg-green-50 text-green-700 border border-green-200';
    return (
      <span className={badgeClasses}>
        <Check className="h-3 w-3 stroke-[3]" />
        {name}
      </span>
    );
  }
  
  if (type === 'missing') {
    badgeClasses += 'bg-red-50 text-red-700 border border-red-200';
    return (
      <span className={badgeClasses}>
        <X className="h-3 w-3 stroke-[3]" />
        {name}
      </span>
    );
  }

  // default / standard
  badgeClasses += 'bg-blue-50 text-blue-700 border border-blue-100';
  return (
    <span className={badgeClasses}>
      {name}
    </span>
  );
};

export default SkillBadge;
