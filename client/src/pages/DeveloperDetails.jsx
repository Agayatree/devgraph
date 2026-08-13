import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  User, 
  MapPin, 
  Briefcase, 
  Cpu, 
  FolderGit2, 
  BriefcaseBusiness, 
  ChevronLeft,
  Award,
  CircleDot
} from 'lucide-react';
import Layout from '../components/Layout';
import SkillBadge from '../components/SkillBadge';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { getDeveloperById, getJobMatches } from '../services/api';

const DeveloperDetails = () => {
  const { id } = useParams();
  const [developer, setDeveloper] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDeveloperDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch developer profile, projects, and skills
      const devRes = await getDeveloperById(id);
      if (devRes.success) {
        setDeveloper(devRes.data);
        
        // 2. Fetch matched jobs (Skill Gap Analysis)
        const matchRes = await getJobMatches(id);
        if (matchRes.success) {
          setMatches(matchRes.data);
        }
      } else {
        setError(devRes.message || 'Developer details not found.');
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve developer profile details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeveloperDetails();
  }, [id]);

  if (loading) {
    return (
      <Layout title="Developer Profile" description="Loading developer record...">
        <Loading message="Traversing graph for developer skills and matches..." />
      </Layout>
    );
  }

  if (error || !developer) {
    return (
      <Layout title="Developer Profile" description="Developer record lookup">
        <ErrorState onRetry={fetchDeveloperDetails} message={error || 'Developer not found.'} />
      </Layout>
    );
  }

  const { name, role, location, skills = [], projects = [] } = developer;

  return (
    <Layout title="Developer Profile" description={`Detailed view of ${name}'s expertise and matching jobs.`}>
      <div className="space-y-6">
        {/* Back Link */}
        <Link 
          to="/developers" 
          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-blue-600 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Developers List
        </Link>

        {/* Profile Card Header */}
        <div className="bg-white border border-gray-100 rounded-xl p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-blue-600 text-white rounded-full">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-800">{name}</h3>
              <p className="text-sm font-semibold text-blue-600 flex items-center gap-1 mt-0.5">
                <Briefcase className="h-4 w-4" />
                {role}
              </p>
              <span className="text-xs text-gray-400 font-medium flex items-center gap-1 mt-1">
                <MapPin className="h-3.5 w-3.5" />
                {location}
              </span>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel: Skills and Projects */}
          <div className="lg:col-span-1 space-y-6">
            {/* Skills */}
            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
                <Cpu className="h-5 w-5 text-blue-500" />
                Current Skills
              </h4>
              {skills.length === 0 ? (
                <p className="text-xs text-gray-400">No skills mapped to this developer node.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((skill, idx) => (
                    <SkillBadge key={idx} name={skill} />
                  ))}
                </div>
              )}
            </div>

            {/* Projects */}
            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
                <FolderGit2 className="h-5 w-5 text-blue-500" />
                Projects
              </h4>
              {projects.length === 0 ? (
                <p className="text-xs text-gray-400">No projects recorded for this developer.</p>
              ) : (
                <div className="space-y-4">
                  {projects.map((proj) => (
                    <div key={proj.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100/50">
                      <h5 className="text-xs font-bold text-gray-700">{proj.name}</h5>
                      {proj.description && (
                        <p className="text-[11px] text-gray-500 mt-1 leading-relaxed font-medium">{proj.description}</p>
                      )}
                      {proj.technologies && proj.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2.5">
                          {proj.technologies.map((t, tIdx) => (
                            <span key={tIdx} className="px-2 py-0.5 text-[9px] font-bold bg-white text-gray-500 border border-gray-200 rounded">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right panel: Matching Jobs / Skill Gap Analysis */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-2">
                <BriefcaseBusiness className="h-5 w-5 text-blue-500" />
                Job Matching & Skill Gap Analysis
              </h4>
              <p className="text-xs text-gray-400 font-medium mb-6">
                Calculated dynamically via 2-hop traversals: <code className="bg-gray-50 px-1 py-0.5 text-blue-600 rounded font-mono font-bold">{"(Developer)-[:HAS_SKILL]->(Skill)<-[:REQUIRES]-(Job)"}</code>
              </p>

              {matches.length === 0 ? (
                <EmptyState 
                  title="No job matches" 
                  description="There are no jobs requiring any of this developer's current skills." 
                  icon={BriefcaseBusiness}
                />
              ) : (
                <div className="space-y-6">
                  {matches.map((match) => (
                    <div 
                      key={match.jobId} 
                      className="border border-gray-100 rounded-xl p-6 hover:border-blue-100 hover:shadow-sm transition-all"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                        <div>
                          <h5 className="font-bold text-gray-800">{match.title}</h5>
                          <span className="text-xs font-semibold text-blue-600 block mt-0.5">
                            {match.company}
                          </span>
                          <span className="text-[11px] font-medium text-gray-400 mt-1 block">
                            {match.location} • {match.type}
                          </span>
                        </div>

                        {/* Match Percent Bar */}
                        <div className="w-full sm:w-40 flex flex-col items-start sm:items-end">
                          <div className="flex items-center gap-1 mb-1.5">
                            <Award className={`h-4.5 w-4.5 ${
                              match.matchPercentage >= 80 
                                ? 'text-green-500' 
                                : match.matchPercentage >= 50 
                                  ? 'text-orange-500' 
                                  : 'text-red-500'
                            }`} />
                            <span className="text-sm font-extrabold text-gray-700">
                              {match.matchPercentage}% Match
                            </span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                match.matchPercentage >= 80 
                                  ? 'bg-green-500' 
                                  : match.matchPercentage >= 50 
                                    ? 'bg-orange-500' 
                                    : 'bg-red-500'
                              }`} 
                              style={{ width: `${match.matchPercentage}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>

                      {/* Skill Gap Analysis Box */}
                      <div className="bg-gray-50 border border-gray-100 rounded-lg p-4 space-y-4">
                        {/* Matched Skills */}
                        {match.matchedSkills && match.matchedSkills.length > 0 && (
                          <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">Matched Skills</span>
                            <div className="flex flex-wrap gap-1.5">
                              {match.matchedSkills.map((skill, sIdx) => (
                                <SkillBadge key={sIdx} name={skill} type="matched" />
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Missing Skills */}
                        {match.missingSkills && match.missingSkills.length > 0 && (
                          <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">Missing Skills (Skill Gap)</span>
                            <div className="flex flex-wrap gap-1.5">
                              {match.missingSkills.map((skill, sIdx) => (
                                <SkillBadge key={sIdx} name={skill} type="missing" />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* View Job Link */}
                      <div className="mt-4 flex justify-end">
                        <Link
                          to={`/jobs/${match.jobId}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                        >
                          View Job Details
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

export default DeveloperDetails;
