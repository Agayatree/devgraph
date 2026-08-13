import express from 'express';
import * as jobController from '../controllers/jobController.js';

const router = express.Router();

router.get('/', jobController.getJobs);
router.get('/matches', jobController.getJobMatches);
router.get('/matches/:developerId', jobController.getJobMatches);
router.get('/:id', jobController.getJobById);

export default router;
