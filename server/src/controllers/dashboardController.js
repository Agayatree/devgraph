import * as dashboardService from '../services/dashboardService.js';
import { getDriverStatus } from '../config/database.js';

/**
 * GET /api/dashboard/stats
 * Returns total count statistics for Developers, Skills, Jobs, and Companies.
 */
export const getDashboardStats = async (req, res) => {
  try {
    const stats = await dashboardService.getDashboardStats();
    
    return res.status(200).json({
      success: true,
      data: {
        stats,
        database: {
          connected: true
        }
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return res.status(503).json({
      success: false,
      message: 'Failed to fetch dashboard statistics: ' + error.message,
      database: {
        connected: false
      }
    });
  }
};
