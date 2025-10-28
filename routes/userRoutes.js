const express = require('express');
const { updateProfile, calculateCalories } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.put('/profile', protect, updateProfile);
router.post('/calculate-calories', calculateCalories);

module.exports = router;