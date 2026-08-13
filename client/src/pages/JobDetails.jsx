import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ChevronLeft, 
  Briefcase, 
  Building2, 
  MapPin, 
  Clock, 
  Cpu, 
  Users,
  Award,
  CircleDot
} from 'lucide-react';
import Layout from '../components/Layout';
import SkillBadge from '../components/SkillBadge';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { getJobById } from '../services/api';

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchJobDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getJobById(id);
      if (response.success) {
        setJob(response.data);
      } else {
        setError(response.message || 'Job details not found.');
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve job specifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  if (loading) {
    return (
      <Layout title="Job Details" description="Loading job specifications...">
        <Loading message="Fetching job description and matching candidates..." />
      </Layout>
    );
  }

  if (error || !job) {
    return (
      <Layout title="Job Details" description="Job specifications lookup">
        <ErrorState onRetry={fetchJobDetails} message={error || 'Job not found.'} />
      </Layout>
    );
  }

  const { title, companyName, location, type, requiredSkills = [], matchingDevelopers = [] } = job;

  return (
    <Layout title="Job Details" description={`Recruitment specifications for ${title} at ${companyName}.`}>
      <div className="space-y-6">
        {/* Back Link */}
        <Link 
          to="/jobs" 
          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-blue-600 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Jobs List
        </Link>

        {/* Job Header Card */}
        <div className="bg-white border border-gray-100 rounded-xl p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-blue-600 text-white rounded-full">
              <Briefcase className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-800">{title}</h3>
              <p className="text-sm font-semibold text-blue-600 flex items-center gap-1 mt-0.5">
                <Building2 className="h-4 w-4" />
                {companyName}
              </p>
              <div className="flex gap-4 text-xs text-gray-400 font-medium mt-2">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {location}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {type}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Two column breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel: Requirements */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
                <Cpu className="h-5 w-5 text-blue-500" />
                Required Skills
              </h4>
              {requiredSkills.length === 0 ? (
                <p className="text-xs text-gray-400">No specific skills listed for this job.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {requiredSkills.map((skill, idx) => (
                    <SkillBadge key={idx} name={skill} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right panel: Candidates Matching */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-2">
                <Users className="h-5 w-5 text-blue-500" />
                Qualified Candidates in Network
              </h4>
              <p className="text-xs text-gray-400 font-medium mb-6">
                Developers matching at least 1 required skill, sorted by matching percentage.
              </p>

              {matchingDevelopers.length === 0 ? (
                <EmptyState 
                  title="No matching candidates" 
                  description="There are no developers with overlapping skills currently registered in the database."
                  icon={Users}
                />
              ) : (
                <div className="space-y-6">
                  {matchingDevelopers.map((dev) => (
                    <div 
                      key={dev.developerId}
                      className="border border-gray-100 rounded-xl p-6 hover:border-blue-100 hover:shadow-sm transition-all"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                        <div>
                          <h5 className="font-bold text-gray-800">{dev.name}</h5>
                          <span className="text-xs font-semibold text-blue-600 block mt-0.5">
                            {dev.role}
                          </span>
                          <span className="text-[11px] font-medium text-gray-400 mt-1 block">
                            {dev.location}
                          </span>
                        </div>

                        {/* Match Percent Bar */}
                        <div className="w-full sm:w-40 flex flex-col items-start sm:items-end">
                          <div className="flex items-center gap-1 mb-1.5">
                            <Award className={`h-4.5 w-4.5 ${
                              dev.matchPercentage >= 80 
                                ? 'text-green-500' 
                                : dev.matchPercentage >= 50 
                                  ? 'text-orange-500' 
                                  : 'text-red-500'
                            }`} />
                            <span className="text-sm font-extrabold text-gray-700">
                              {dev.matchPercentage}% Match
                            </span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                dev.matchPercentage >= 80 
                                  ? 'bg-green-500' 
                                  : dev.matchPercentage >= 50 
                                    ? 'bg-orange-500' 
                                    : 'bg-red-500'
                              }`} 
                              style={{ width: `${dev.matchPercentage}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>

                      {/* Candidate Skill details */}
                      <div className="bg-gray-50 border border-gray-100 rounded-lg p-4 space-y-4">
                        {/* Matched skills */}
                        {dev.matchedSkills && dev.matchedSkills.length > 0 && (
                          <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">Has Required Skills</span>
                            <div className="flex flex-wrap gap-1.5">
                              {dev.matchedSkills.map((skill, sIdx) => (
                                <SkillBadge key={sIdx} name={skill} type="matched" />
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Missing skills */}
                        {dev.missingSkills && dev.missingSkills.length > 0 && (
                          <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">Lacks Required Skills</span>
                            <div className="flex flex-wrap gap-1.5">
                              {dev.missingSkills.map((skill, sIdx) => (
                                <SkillBadge key={sIdx} name={skill} type="missing" />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* View Profile Link */}
                      <div className="mt-4 flex justify-end">
                        <Link
                          to={`/developers/${dev.developerId}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                        >
                          View Candidate Profile
                          <CircleDot className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default JobDetails;
