import React, { useEffect, useState } from 'react';
import { Search, Briefcase } from 'lucide-react';
import Layout from '../components/Layout';
import JobCard from '../components/JobCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { getJobs } from '../services/api';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getJobs();
      if (response.success) {
        setJobs(response.data);
      } else {
        setError(response.message || 'Failed to retrieve jobs.');
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to the Express server. Please verify the API is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs = jobs.filter((job) => {
    const query = searchQuery.toLowerCase();
    const company = job.companyName || '';
    return (
      job.title.toLowerCase().includes(query) ||
      company.toLowerCase().includes(query) ||
      job.location.toLowerCase().includes(query) ||
      job.type.toLowerCase().includes(query)
    );
  });

  return (
    <Layout 
      title="Jobs" 
      description="Browse available job roles, locations, and hiring organizations."
    >
      <div className="space-y-6">
        {/* Search Panel */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white border border-gray-100 p-4 rounded-xl shadow-sm">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by job title, company, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg text-sm bg-gray-50 focus:bg-white outline-none transition-all"
            />
          </div>
          <div className="text-xs font-semibold text-gray-400">
            Showing {filteredJobs.length} of {jobs.length} Jobs
          </div>
        </div>

        {/* Dynamic States */}
        {loading ? (
          <Loading message="Fetching job openings..." />
        ) : error ? (
          <ErrorState onRetry={fetchJobs} message={error} />
        ) : filteredJobs.length === 0 ? (
          <EmptyState 
            title="No jobs found matching search" 
            description="Try typing a different keyword, company title, or employment arrangement."
            icon={Briefcase}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Jobs;
