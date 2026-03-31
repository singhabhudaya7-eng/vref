import { Router } from 'express';
import { body } from 'express-validator';
import * as ctrl from '../controllers/feed.controller';
import { authenticate, optionalAuth } from '../middlewares/auth.middleware';
import { uploadAny } from '../middlewares/upload.middleware';

const router = Router();

router.get('/', optionalAuth, ctrl.getFeed);
router.post('/posts',
  authenticate,
  uploadAny.array('media', 4),
  [
    body('content').trim().notEmpty(),
    body('postType').optional().isIn(['Update', 'Achievement', 'Opportunity', 'Story', 'Announcement']),
    body('visibility').optional().isIn(['Public', 'VeteransOnly', 'Connections']),
  ],
  ctrl.createPost
);
router.delete('/posts/:id', authenticate, ctrl.deletePost);
router.post('/posts/:id/like', authenticate, ctrl.toggleLike);
router.post('/posts/:id/comment',
  authenticate,
  [body('content').trim().notEmpty()],
  ctrl.addComment
);
router.get('/stories', optionalAuth, ctrl.listStories);
router.post('/stories',
  authenticate,
  [
    body('headline').trim().notEmpty(),
    body('story').trim().notEmpty(),
  ],
  ctrl.submitStory
);

export default router;
