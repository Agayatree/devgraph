import * as skillService from '../services/skillService.js';

/**
 * GET /api/skills
 * Returns all skills along with count of developers who have each skill.
 */
export const getSkills = async (req, res) => {
  try {
    const skills = await skillService.getAllSkills();
    return res.status(200).json({
      success: true,
      data: skills
    });
  } catch (error) {
    console.error('Error fetching skills:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch skills. Please check database connection.'
    });
  }
};
