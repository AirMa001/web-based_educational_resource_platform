const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// @desc    Add a comment to a material
// @route   POST /api/comments/:materialId
// @access  Private
const addComment = async (req, res) => {
  try {
    const { content } = req.body;
    const { materialId } = req.params;

    if (!content) {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        materialId,
        studentId: req.user.id,
      },
      include: {
        student: {
          select: { id: true, name: true, email: true, role: true }
        }
      }
    });

    res.status(201).json(comment);
  } catch (error) {
    console.error('[AddComment Error]:', error);
    res.status(500).json({ message: 'Server error adding comment', error: error.message });
  }
};

// @desc    Get comments for a material
// @route   GET /api/comments/:materialId
// @access  Private
const getComments = async (req, res) => {
  try {
    const { materialId } = req.params;

    const comments = await prisma.comment.findMany({
      where: { materialId },
      include: {
        student: {
          select: { id: true, name: true, email: true, role: true }
        }
      },
      orderBy: {
        createdAt: 'desc', // Newest first
      }
    });

    res.status(200).json(comments);
  } catch (error) {
    console.error('[GetComments Error]:', error);
    res.status(500).json({ message: 'Server error fetching comments', error: error.message });
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private (Owner or Admin)
const deleteComment = async (req, res) => {
  try {
    const comment = await prisma.comment.findUnique({
      where: { id: req.params.id },
    });

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check authorization: Admin or the comment author
    if (comment.studentId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    await prisma.comment.delete({
      where: { id: req.params.id },
    });

    res.status(200).json({ message: 'Comment deleted' });
  } catch (error) {
    console.error('[DeleteComment Error]:', error);
    res.status(500).json({ message: 'Server error deleting comment', error: error.message });
  }
};

module.exports = {
  addComment,
  getComments,
  deleteComment
};
