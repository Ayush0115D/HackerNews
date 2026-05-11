const express = require('express');
const {
  getStories,
  getStory,
  toggleBookmark,
  getBookmarks,
  deleteStory,
  deleteAllStories,
} = require('../controllers/storyController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', getStories);
router.get('/bookmarks', auth, getBookmarks);
router.get('/:id', getStory);
router.post('/:id/bookmark', auth, toggleBookmark);
router.delete('/all', auth, deleteAllStories);
router.delete('/:id', auth, deleteStory);

module.exports = router;
