import React, { useEffect, useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import Layout from '../components/Layout';
import DeveloperCard from '../components/DeveloperCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { getDevelopers, getDeveloperSkills } from '../services/api';

const Developers = () => {
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchDevelopers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDevelopers();
      if (response.success) {
        const devs = response.data;
        // Fetch skills for each developer to show them on cards
        const devsWithSkills = await Promise.all(
          devs.map(async (dev) => {
            try {
              const skillRes = await getDeveloperSkills(dev.id);
              return { ...dev, skills: skillRes.data };
            } catch (err) {
              return { ...dev, skills: [] };
            }
          })
        );
        setDevelopers(devsWithSkills);
      } else {
        setError(response.message || 'Failed to load developers.');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to reach backend server. Please verify the API is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevelopers();
  }, []);

  const filteredDevelopers = developers.filter((dev) => {
    const query = searchQuery.toLowerCase();
    return (
      dev.name.toLowerCase().includes(query) ||
      dev.role.toLowerCase().includes(query) ||
      dev.location.toLowerCase().includes(query) ||
      (dev.skills && dev.skills.some((skill) => skill.toLowerCase().includes(query)))
    );
  });

  return (
    <Layout 
      title="Developers" 
      description="Search and browse developer nodes, skills, and current project mappings."
    >
      <div className="space-y-6">
        {/* Search Panel */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white border border-gray-100 p-4 rounded-xl shadow-sm">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, role, skill, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg text-sm bg-gray-50 focus:bg-white outline-none transition-all"
            />
          </div>
          <div className="text-xs font-semibold text-gray-400">
            Showing {filteredDevelopers.length} of {developers.length} Developers
          </div>
        </div>

        {/* Dynamic States */}
        {loading ? (
          <Loading message="Fetching active developer nodes..." />
        ) : error ? (
          <ErrorState onRetry={fetchDevelopers} message={error} />
        ) : filteredDevelopers.length === 0 ? (
          <EmptyState 
            title="No developers match your criteria" 
            description="Try typing a different name, role, or technical skill."
            icon={UserPlus}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDevelopers.map((dev) => (
              <DeveloperCard key={dev.id} developer={dev} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Developers;
