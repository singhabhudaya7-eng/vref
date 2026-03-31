import { Router } from 'express';
import { body } from 'express-validator';
import * as ctrl from '../controllers/veteran.controller';
import { authenticate, requireVeteran, optionalAuth } from '../middlewares/auth.middleware';
import { uploadPhoto, uploadDocument } from '../middlewares/upload.middleware';

const router = Router();

router.get('/', optionalAuth, ctrl.listVeterans);
router.get('/dashboard', authenticate, requireVeteran, ctrl.dashboard);
router.get('/applications', authenticate, requireVeteran, ctrl.myApplications);
router.get('/stats', authenticate, requireVeteran, ctrl.myStats);
router.get('/:id', optionalAuth, ctrl.getVeteran);

router.put('/profile',
  authenticate,
  requireVeteran,
  [
    body('fullName').optional().trim().notEmpty(),
    body('bio').optional().trim(),
    body('openToWork').optional().isBoolean(),
  ],
  ctrl.updateProfile
);

router.post('/skills',
  authenticate,
  requireVeteran,
  [
    body('skillName').trim().notEmpty(),
    body('skillCategory').notEmpty(),
    body('proficiencyLevel').optional().isIn(['Basic', 'Intermediate', 'Advanced', 'Expert']),
  ],
  ctrl.addSkill
);

router.delete('/skills/:id', authenticate, requireVeteran, ctrl.removeSkill);

router.post('/service',
  authenticate,
  requireVeteran,
  [
    body('organisation').notEmpty(),
    body('roleTitle').trim().notEmpty(),
    body('fromDate').isISO8601(),
  ],
  ctrl.addServiceRecord
);

router.post('/documents',
  authenticate,
  requireVeteran,
  uploadDocument.single('file'),
  ctrl.uploadDocument
);

router.post('/awards',
  authenticate,
  requireVeteran,
  [body('awardName').trim().notEmpty()],
  ctrl.addAward
);

router.post('/education',
  authenticate,
  requireVeteran,
  [
    body('degree').trim().notEmpty(),
    body('institution').trim().notEmpty(),
  ],
  ctrl.addEducation
);

router.post('/courses',
  authenticate,
  requireVeteran,
  [body('courseName').trim().notEmpty()],
  ctrl.addCourse
);

router.put('/preferences',
  authenticate,
  requireVeteran,
  ctrl.updatePreferences
);

router.post('/photo',
  authenticate,
  requireVeteran,
  uploadPhoto.single('photo'),
  ctrl.uploadPhoto
);

router.put('/onboarding',
  authenticate,
  requireVeteran,
  ctrl.saveOnboardingStep
);

export default router;
