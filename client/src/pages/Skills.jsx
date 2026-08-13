import React, { useEffect, useState } from 'react';
import { Search, Cpu, Users } from 'lucide-react';
import Layout from '../components/Layout';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { getSkills } from '../services/api';

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchSkills = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getSkills();
      if (response.success) {
        setSkills(response.data);
      } else {
        setError(response.message || 'Failed to retrieve skills list.');
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to the Express server. Please verify the API is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const filteredSkills = skills.filter((skill) =>
    skill.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout 
      title="Skills" 
      description="Explore skill node density and corresponding developer mappings."
    >
      <div className="space-y-6">
        {/* Search Panel */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white border border-gray-100 p-4 rounded-xl shadow-sm">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search skill title (e.g., React, TypeScript)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg text-sm bg-gray-50 focus:bg-white outline-none transition-all"
            />
          </div>
          <div className="text-xs font-semibold text-gray-400">
            Showing {filteredSkills.length} of {skills.length} Skills
          </div>
        </div>

        {/* Dynamic States */}
        {loading ? (
          <Loading message="Querying skill graph indices..." />
        ) : error ? (
          <ErrorState onRetry={fetchSkills} message={error} />
        ) : filteredSkills.length === 0 ? (
          <EmptyState 
            title="No skills found" 
            description="Try typing a different skill keyword."
            icon={Cpu}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredSkills.map((skill, idx) => (
              <div 
                key={idx}
                className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-100 transition-all flex items-center gap-4"
              >
                <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                  <Cpu className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 tracking-tight">{skill.name}</h4>
                  <div className="flex items-center gap-1 mt-1.5 text-xs text-gray-500 font-semibold">
                    <Users className="h-3.5 w-3.5 text-gray-400" />
                    <span>
                      {skill.developerCount} {skill.developerCount === 1 ? 'developer' : 'developers'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Skills;
