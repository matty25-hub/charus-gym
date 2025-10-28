const express = require('express');
const Class = require('../models/class');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all classes
// @route   GET /api/classes
// @access  Public
router.get('/', async (req, res) => {
    try {
        const classes = await Class.find();
        res.json(classes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get single class
// @route   GET /api/classes/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const classItem = await Class.findById(req.params.id);
        if (!classItem) {
            return res.status(404).json({ message: 'Class not found' });
        }
        res.json(classItem);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;