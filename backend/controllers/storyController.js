const Story = require('../models/Story');
const User = require('../models/User');

exports.getStories = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [stories, total] = await Promise.all([
      Story.find({}).sort({ points: -1 }).skip(skip).limit(limit),
      Story.countDocuments({}),
    ]);

    res.json({
      stories,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }
    res.json(story);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.toggleBookmark = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    const user = await User.findById(req.user._id);
    const isBookmarked = user.bookmarks.some(
      (b) => b.toString() === story._id.toString()
    );

    if (isBookmarked) {
      user.bookmarks = user.bookmarks.filter(
        (b) => b.toString() !== story._id.toString()
      );
    } else {
      user.bookmarks.push(story._id);
    }

    await user.save();

    const populatedUser = await User.findById(user._id).populate('bookmarks');

    res.json({
      bookmarked: !isBookmarked,
      bookmarks: populatedUser.bookmarks,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('bookmarks');
    res.json({ bookmarks: user.bookmarks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteStory = async (req, res) => {
  try {
    const story = await Story.findByIdAndDelete(req.params.id);
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }
    await User.updateMany(
      { bookmarks: story._id },
      { $pull: { bookmarks: story._id } }
    );
    res.json({ message: 'Story deleted', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteAllStories = async (req, res) => {
  try {
    const result = await Story.deleteMany({});
    await User.updateMany({}, { $set: { bookmarks: [] } });
    res.json({ message: 'All stories deleted', count: result.deletedCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
