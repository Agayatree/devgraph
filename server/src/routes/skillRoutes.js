import express from 'express';
import * as skillController from '../controllers/skillController.js';

const router = express.Router();

router.get('/', skillController.getSkills);

export default router;
