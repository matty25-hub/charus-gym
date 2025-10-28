const express = require('express');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Get membership plans
// @route   GET /api/memberships
// @access  Public
router.get('/', async (req, res) => {
    try {
        const memberships = [
            {
                type: 'basic',
                name: 'Basic Membership',
                price: 29,
                features: [
                    'Access to gym equipment',
                    'Locker room access',
                    'Basic fitness assessment'
                ]
            },
            {
                type: 'premium',
                name: 'Premium Membership',
                price: 59,
                features: [
                    'All Basic features',
                    'Group classes access',
                    'Personal trainer consultation',
                    'Nutrition guide'
                ]
            },
            {
                type: 'elite',
                name: 'Elite Membership',
                price: 99,
                features: [
                    'All Premium features',
                    'Unlimited personal training',
                    'Custom meal plans',
                    'Priority booking',
                    'Recovery services'
                ]
            }
        ];
        res.json(memberships);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;