import express from 'express';
import * as developerController from '../controllers/developerController.js';

const router = express.Router();

router.get('/', developerController.getDevelopers);
router.get('/:id', developerController.getDeveloperById);
router.get('/:id/skills', developerController.getDeveloperSkills);

export default router;
