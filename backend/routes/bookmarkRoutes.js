const express = require('express');
const router = express.Router();
const { toggleBookmark, getBookmarks, getBookmarkedIds } = require('../controllers/bookmarkController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getBookmarks);
router.get('/ids', protect, getBookmarkedIds);
router.post('/:materialId', protect, toggleBookmark);

module.exports = router;
