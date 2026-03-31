import { Router } from 'express';
import { body } from 'express-validator';
import * as ctrl from '../controllers/job.controller';
import { authenticate, requireVeteran, requireEmployer, optionalAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', optionalAuth, ctrl.listJobs);
router.get('/saved', authenticate, requireVeteran, ctrl.savedJobs);
router.get('/employer/listings', authenticate, requireEmployer, ctrl.employerListings);
router.get('/:id', optionalAuth, ctrl.getJob);

router.post('/',
  authenticate,
  requireEmployer,
  [
    body('title').trim().notEmpty(),
    body('description').trim().notEmpty(),
    body('location').trim().notEmpty(),
    body('jobType').isIn(['FullTime', 'PartTime', 'Contract', 'Freelance']),
    body('salaryType').isIn(['Monthly', 'Annual', 'Contract']),
  ],
  ctrl.createJob
);

router.put('/:id', authenticate, requireEmployer, ctrl.updateJob);
router.delete('/:id', authenticate, requireEmployer, ctrl.deleteJob);

router.post('/:id/apply',
  authenticate,
  requireVeteran,
  [body('coverLetter').optional().trim()],
  ctrl.applyToJob
);

router.get('/:id/applicants', authenticate, requireEmployer, ctrl.getApplicants);

router.put('/applications/:appId/status',
  authenticate,
  requireEmployer,
  [body('status').isIn(['Applied', 'Reviewed', 'Shortlisted', 'Interview', 'Offered', 'Rejected'])],
  ctrl.updateApplicationStatus
);

router.post('/save/:id', authenticate, requireVeteran, ctrl.toggleSaveJob);

export default router;
