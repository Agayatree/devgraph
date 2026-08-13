import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Cpu, 
  Briefcase, 
  Building2, 
  ArrowRight,
  TrendingUp,
  GitBranch,
  Network
} from 'lucide-react';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import { getDashboardStats } from '../services/api';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDashboardStats();
      if (response.success) {
        setData(response.data);
      } else {
        setData({
          stats: { totalDevelopers: 0, totalSkills: 0, totalJobs: 0, totalCompanies: 0 },
          database: response.database || { connected: false }
        });
      }
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        setData({
          stats: { totalDevelopers: 0, totalSkills: 0, totalJobs: 0, totalCompanies: 0 },
          database: err.response.data.database || { connected: false }
        });
      } else {
        setError('Could not connect to the Express server. Please verify the backend is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <Layout title="Dashboard" description="Overview of the developer connection ecosystem">
        <Loading message="Loading database statistics..." />
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout title="Dashboard" description="Overview of the developer connection ecosystem">
        <ErrorState onRetry={fetchStats} message={error} />
      </Layout>
    );
  }

  const { stats = {}, database = {} } = data || {};

  return (
    <Layout 
      title="Dashboard" 
      description="Explore developers, skills, projects and jobs through connected graph data."
    >
      <div className="space-y-8">
        {/* Graph Intro Section */}
        <div className="bg-white border border-gray-100 rounded-xl p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
              <Network className="h-3.5 w-3.5" />
              SaaS Relationship Portal
            </div>
            <h3 className="text-2xl font-bold text-gray-800">DevGraph Analytics Engine</h3>
            <p className="text-gray-500 font-medium leading-relaxed">
              Analyze multi-hop traversals across developers, their corresponding projects, technologies, and recruiters posting jobs with specific skill sets.
            </p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <Link 
              to="/developers" 
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-sm transition-colors cursor-pointer"
            >
              Explore Developers
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link 
              to="/jobs" 
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-5 py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-lg font-semibold shadow-sm transition-colors cursor-pointer"
            >
              Explore Jobs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Database Status Alert */}
        {database.connected ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-800 flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-semibold">CognoDB Connected</span>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-amber-800 flex items-start gap-4">
            <div className="p-2 bg-amber-100 rounded-lg text-amber-700">
              <GitBranch className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-bold mb-1">CognoDB Unavailable</h4>
              <p className="text-sm text-amber-700 font-medium leading-relaxed">
                We couldn't connect to the graph database. Please check the server configuration.
              </p>
            </div>
          </div>
        )}

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Developers"
            value={stats.totalDevelopers || 0}
            icon={Users}
            description="Active engineers in graph"
            color="blue"
          />
          <StatCard
            title="Total Skills"
            value={stats.totalSkills || 0}
            icon={Cpu}
            description="Expertise categories"
            color="purple"
          />
          <StatCard
            title="Total Jobs"
            value={stats.totalJobs || 0}
            icon={Briefcase}
            description="Recruitment listings"
            color="green"
          />
          <StatCard
            title="Total Companies"
            value={stats.totalCompanies || 0}
            icon={Building2}
            description="Organizations posting roles"
            color="orange"
          />
        </div>

        {/* Fictional Value Pitch section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                <TrendingUp className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-gray-800">Why Graph Traversal?</h4>
            </div>
            <p className="text-gray-500 font-medium text-sm leading-relaxed">
              Relational databases require joining five separate tables (Developers, Skills, DeveloperSkills, JobSkills, Jobs) to find job matches.
              In CognoDB, this is a single, intuitive multi-hop hop:
              <br />
              <code className="block bg-gray-50 p-3 rounded-lg text-xs text-blue-600 font-mono mt-3 overflow-x-auto whitespace-pre border border-gray-100">
                {"(Developer)-[:HAS_SKILL]->(Skill)<-[:REQUIRES]-(Job)"}
              </code>
            </p>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                <Cpu className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-gray-800">Skill Gap Computations</h4>
            </div>
            <p className="text-gray-500 font-medium text-sm leading-relaxed">
              DevGraph matches developer skills against job requirements dynamically. It identifies exact match percentages, highlighting which required skills are possessed and which ones represent learning gaps.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
