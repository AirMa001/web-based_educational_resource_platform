const { PrismaClient } = require('@prisma/client');
const { cloudinary } = require('../config/storage');
const prisma = new PrismaClient();

/**
 * Determines FileType enum based on mimetype
 */
const getFileType = (file) => {
    const mime = file.mimetype;
    if (mime.startsWith('image/')) return 'IMAGE';
    if (mime.startsWith('video/')) return 'VIDEO';
    return 'PDF';
};

// @desc    Upload a new material (Metadata only)
// @route   POST /api/materials
const uploadMaterial = async (req, res) => {
  try {
    // Files are uploaded directly to Cloudinary from the client.
    // The server only receives URLs and metadata to store in the DB.
    const { title, description, content, files = [] } = req.body;

    if (!content && (!files || files.length === 0)) {
        return res.status(400).json({ message: 'Material must have text content or attached files' });
    }

    // Create the main material post first
    const material = await prisma.material.create({
      data: {
        title,
        description,
        content,
        lecturerId: req.user.id,
      },
    });

    // Create multiple file records associated with this material
    if (files.length > 0) {
        const filePromises = files.map(file => {
            return prisma.materialFile.create({
                data: {
                    url: file.url,
                    publicId: file.publicId, 
                    type: file.type || 'PDF',
                    materialId: material.id
                }
            });
        });
        await Promise.all(filePromises);
    }

    const fullMaterial = await prisma.material.findUnique({
        where: { id: material.id },
        include: { files: true }
    });

    res.status(201).json(fullMaterial);

  } catch (error) {
    console.error('[UploadMaterial Error]:', error);
    res.status(500).json({ message: 'Server error during upload', error: error.message });
  }
};

// @desc    Get materials with pagination
// @route   GET /api/materials?page=1&limit=10
const getMaterials = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit; // Calculate offset for database query

    // Fetch batch of materials including lecturer and files relations
    const materials = await prisma.material.findMany({
      skip,
      take: limit,
      include: {
        lecturer: {
          select: { email: true, name: true, id: true },
        },
        files: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const total = await prisma.material.count();

    res.status(200).json({
      data: materials,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('[GetMaterials Error]:', error);
    res.status(500).json({ message: 'Server error fetching materials', error: error.message });
  }
};

// @desc    Delete material
const deleteMaterial = async (req, res) => {
  try {
    const material = await prisma.material.findUnique({
      where: { id: req.params.id },
      include: { files: true } 
    });

    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    if (material.lecturerId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(401).json({ message: 'User not authorized' });
    }

    // Loop through all associated files and remove them from Cloudinary storage
    if (material.files && material.files.length > 0) {
        const deletePromises = material.files.map(file => {
            if (!file.publicId) return Promise.resolve();

            let resourceType = 'image';
            if (file.type === 'VIDEO') resourceType = 'video';
            if (file.type === 'PDF') resourceType = 'image'; 

            return cloudinary.uploader.destroy(file.publicId, { resource_type: resourceType });
        });
        await Promise.all(deletePromises);
    }

    // Cascade delete in DB handles MaterialFile records automatically
    await prisma.material.delete({
      where: { id: req.params.id },
    });

    res.status(200).json({ id: req.params.id, message: 'Material deleted successfully' });
  } catch (error) {
    console.error('[DeleteMaterial Error]:', error);
    res.status(500).json({ message: 'Server error deleting material', error: error.message });
  }
};

module.exports = {
  uploadMaterial,
  getMaterials,
  deleteMaterial,
};
