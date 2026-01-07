const express = require('express');
const router = express.Router();
const { uploadMaterial, getMaterials, deleteMaterial } = require('../controllers/materialsController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../config/storage');

router.route('/')
  .get(protect, getMaterials) // All authenticated users can view
  .post(protect, authorize('LECTURER', 'ADMIN'), uploadMaterial); // Only Lecturers/Admins can upload

router.route('/:id')
  .delete(protect, authorize('LECTURER', 'ADMIN'), deleteMaterial);

module.exports = router;
