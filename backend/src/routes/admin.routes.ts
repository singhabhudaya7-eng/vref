import { Router } from 'express';
import * as ctrl from '../controllers/admin.controller';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', ctrl.dashboardStats);
router.get('/veterans', ctrl.listAllVeterans);
router.put('/veterans/:id/verify', ctrl.verifyVeteran);
router.put('/veterans/:id/suspend', ctrl.suspendUser);
router.get('/employers', ctrl.listAllEmployers);
router.put('/employers/:id/verify', ctrl.verifyEmployer);
router.get('/jobs', ctrl.listAllJobs);
router.put('/jobs/:id/approve', ctrl.approveJob);
router.put('/jobs/:id/feature', ctrl.featureJob);
router.get('/board-members', ctrl.listBoardMembers);
router.get('/stats/snapshots', ctrl.statsSnapshots);
router.get('/logs', ctrl.activityLogs);
router.get('/stories', ctrl.listStories);
router.put('/stories/:id/approve', ctrl.approveStory);
router.get('/export/:entity', ctrl.exportCsv);

export default router;
