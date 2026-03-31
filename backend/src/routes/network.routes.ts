import { Router } from 'express';
import { body } from 'express-validator';
import * as ctrl from '../controllers/network.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.get('/connections', authenticate, ctrl.listConnections);
router.get('/suggestions', authenticate, ctrl.suggestions);
router.post('/connect/:userId', authenticate, ctrl.sendConnectionRequest);
router.put('/connect/:userId', authenticate,
  [body('action').isIn(['accept', 'reject', 'block'])],
  ctrl.respondToConnection
);

router.get('/inbox', authenticate, ctrl.inbox);
router.get('/messages/:userId', authenticate, ctrl.getThread);
router.post('/messages',
  authenticate,
  [
    body('receiverId').notEmpty(),
    body('content').trim().notEmpty(),
  ],
  ctrl.sendMessage
);
router.put('/messages/read/:threadId', authenticate, ctrl.markThreadRead);

export default router;
