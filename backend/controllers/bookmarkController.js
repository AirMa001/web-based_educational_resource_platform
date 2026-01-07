const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// @desc    Toggle bookmark (Add if not exists, remove if exists)
// @route   POST /api/bookmarks/:materialId
// @access  Private
const toggleBookmark = async (req, res) => {
  try {
    const { materialId } = req.params;
    const userId = req.user.id;

    // Check if exists
    const existingBookmark = await prisma.bookmark.findUnique({
      where: {
        userId_materialId: {
          userId,
          materialId
        }
      }
    });

    if (existingBookmark) {
      // Remove
      await prisma.bookmark.delete({
        where: { id: existingBookmark.id }
      });
      return res.status(200).json({ message: 'Bookmark removed', isBookmarked: false });
    } else {
      // Add
      await prisma.bookmark.create({
        data: {
          userId,
          materialId
        }
      });
      return res.status(201).json({ message: 'Bookmark added', isBookmarked: true });
    }

  } catch (error) {
    console.error('[ToggleBookmark Error]:', error);
    res.status(500).json({ message: 'Server error toggling bookmark', error: error.message });
  }
};

// @desc    Get user's bookmarked materials
// @route   GET /api/bookmarks
// @access  Private
const getBookmarks = async (req, res) => {
  try {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: req.user.id },
      include: {
        material: {
          include: {
            lecturer: {
              select: { email: true, name: true, id: true },
            },
            files: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Flatten structure to return list of materials
    const materials = bookmarks.map(b => b.material);
    res.status(200).json(materials);
  } catch (error) {
    console.error('[GetBookmarks Error]:', error);
    res.status(500).json({ message: 'Server error fetching bookmarks', error: error.message });
  }
};

// @desc    Get list of bookmarked material IDs (helper for frontend state)
// @route   GET /api/bookmarks/ids
// @access  Private
const getBookmarkedIds = async (req, res) => {
    try {
        const bookmarks = await prisma.bookmark.findMany({
            where: { userId: req.user.id },
            select: { materialId: true }
        });
        const ids = bookmarks.map(b => b.materialId);
        res.status(200).json(ids);
    } catch (error) {
        console.error('[GetBookmarkIDs Error]:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}

module.exports = {
  toggleBookmark,
  getBookmarks,
  getBookmarkedIds
};
