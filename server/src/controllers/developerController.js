import * as developerService from '../services/developerService.js';
import * as jobService from '../services/jobService.js';

/**
 * GET /api/developers
 * Returns all developers.
 */
export const getDevelopers = async (req, res) => {
  try {
    const developers = await developerService.getAllDevelopers();
    return res.status(200).json({
      success: true,
      data: developers
    });
  } catch (error) {
    console.error('Error fetching developers:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch developers. Please check database connection.'
    });
  }
};

/**
 * GET /api/developers/:id
 * Returns a single developer by ID, including their skills and projects.
 */
export const getDeveloperById = async (req, res) => {
  const { id } = req.params;
  try {
    const developer = await developerService.getDeveloperById(id);
    if (!developer) {
      return res.status(404).json({
        success: false,
        message: `Developer with ID ${id} not found.`
      });
    }

    const skills = await developerService.getDeveloperSkills(id);
    const projects = await developerService.getDeveloperProjects(id);

    return res.status(200).json({
      success: true,
      data: {
        ...developer,
        skills,
        projects
      }
    });
  } catch (error) {
    console.error(`Error fetching developer ${id}:`, error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch developer details.'
    });
  }
};

/**
 * GET /api/developers/:id/skills
 * Returns just the skills for a specific developer.
 */
export const getDeveloperSkills = async (req, res) => {
  const { id } = req.params;
  try {
    const developer = await developerService.getDeveloperById(id);
    if (!developer) {
      return res.status(404).json({
        success: false,
        message: `Developer with ID ${id} not found.`
      });
    }

    const skills = await developerService.getDeveloperSkills(id);
    return res.status(200).json({
      success: true,
      data: skills
    });
  } catch (error) {
    console.error(`Error fetching skills for developer ${id}:`, error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch developer skills.'
    });
  }
};
