import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const getDashboardStats = async () => {
  const response = await api.get('/dashboard/stats');
  return response.data;
};

export const getDevelopers = async () => {
  const response = await api.get('/developers');
  return response.data;
};

export const getDeveloperById = async (id) => {
  const response = await api.get(`/developers/${id}`);
  return response.data;
};

export const getDeveloperSkills = async (id) => {
  const response = await api.get(`/developers/${id}/skills`);
  return response.data;
};

export const getJobs = async () => {
  const response = await api.get('/jobs');
  return response.data;
};

export const getJobById = async (id) => {
  const response = await api.get(`/jobs/${id}`);
  return response.data;
};

export const getJobMatches = async (developerId) => {
  const response = await api.get(`/jobs/matches/${developerId}`);
  return response.data;
};

export const getSkills = async () => {
  const response = await api.get('/skills');
  return response.data;
};

export default api;
