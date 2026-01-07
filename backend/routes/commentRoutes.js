const express = require('express');
const router = express.Router();
const { addComment, getComments, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

router.route('/:materialId')
  .get(protect, getComments)
  .post(protect, addComment);

router.route('/item/:id') // Using /item/ prefix to avoid conflict with :materialId param if unstructured
  .delete(protect, deleteComment);

module.exports = router;
