import express from 'express';
import {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
  savePost,
  commentOnPost,
  getUserPosts,
  getSavedPosts,
  getLikedPosts,
} from '../controllers/postController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getPosts)
  .post(protect, createPost);

router.get('/saved', protect, getSavedPosts);
router.get('/user/:userId', getUserPosts);
router.get('/liked/:userId', getLikedPosts);

router.route('/:id')
  .get(getPostById)
  .put(protect, updatePost)
  .delete(protect, deletePost);

router.put('/:id/like', protect, likePost);
router.put('/:id/save', protect, savePost);
router.post('/:id/comments', protect, commentOnPost);

export default router;