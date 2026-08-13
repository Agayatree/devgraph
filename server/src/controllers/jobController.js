import * as jobService from '../services/jobService.js';
import * as developerService from '../services/developerService.js';

/**
 * GET /api/jobs
 * Returns all job listings.
 */
export const getJobs = async (req, res) => {
  try {
    const jobs = await jobService.getAllJobs();
    return res.status(200).json({
      success: true,
      data: jobs
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch jobs. Please check database connection.'
    });
  }
};

/**
 * GET /api/jobs/:id
 * Returns a single job by ID, including its required skills and matching developers (with match percentage).
 */
export const getJobById = async (req, res) => {
  const { id } = req.params;
  try {
    const job = await jobService.getJobById(id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: `Job with ID ${id} not found.`
      });
    }

    const requiredSkills = await jobService.getJobRequiredSkills(id);
    const matchingDevelopers = await jobService.getMatchingDevelopersForJob(id);

    return res.status(200).json({
      success: true,
      data: {
        ...job,
        requiredSkills,
        matchingDevelopers
      }
    });
  } catch (error) {
    console.error(`Error fetching job ${id}:`, error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch job details.'
    });
  }
};

/**
 * GET /api/jobs/matches/:developerId
 * Also supports GET /api/jobs/matches?developerId=...
 * Performs Skill Gap Analysis for the developer against all jobs.
 */
export const getJobMatches = async (req, res) => {
  // Try parameter first, then query string
  const developerId = req.params.developerId || req.query.developerId;
  
  if (!developerId) {
    return res.status(400).json({
      success: false,
      message: 'Missing required parameter: developerId'
    });
  }

  try {
    const developer = await developerService.getDeveloperById(developerId);
    if (!developer) {
      return res.status(404).json({
        success: false,
        message: `Developer with ID ${developerId} not found.`
      });
    }

    // Call detailed skill gap match calculations service
    const matches = await jobService.getDeveloperJobMatchesDetailed(developerId);
    
    return res.status(200).json({
      success: true,
      data: matches
    });
  } catch (error) {
    console.error(`Error fetching job matches for developer ${developerId}:`, error);
    return res.status(500).json({
      success: false,
      message: 'Failed to compute job matches.'
    });
  }
};
