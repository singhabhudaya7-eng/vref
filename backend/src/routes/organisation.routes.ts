import { Router } from 'express';
import * as ctrl from '../controllers/organisation.controller';
import { authenticate, requireAdmin, optionalAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', optionalAuth, ctrl.listOrgs);
router.get('/:id', optionalAuth, ctrl.getOrg);
router.post('/', authenticate, requireAdmin, ctrl.createOrg);
router.put('/:id', authenticate, requireAdmin, ctrl.updateOrg);

export default router;
