import { Router } from 'express';
import * as ctrl from '../controllers/board.controller';
import { authenticate, requireAdmin, optionalAuth } from '../middlewares/auth.middleware';
import { uploadPhoto } from '../middlewares/upload.middleware';

const router = Router();

router.get('/members', optionalAuth, ctrl.listMembers);
router.get('/members/:id', optionalAuth, ctrl.getMember);

router.post('/members',
  authenticate,
  requireAdmin,
  uploadPhoto.single('photo'),
  ctrl.createMember
);

router.put('/members/:id',
  authenticate,
  requireAdmin,
  uploadPhoto.single('photo'),
  ctrl.updateMember
);

router.post('/members/:id/endorse/:veteranId',
  authenticate,
  ctrl.endorseVeteran
);

router.post('/interest',
  ctrl.expressInterest
);

export default router;
