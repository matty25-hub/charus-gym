const User = require('../models/User');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { name, age, weight, height, gender, fitnessGoals } = req.body;
    
    const user = await User.findById(req.user.id);
    
    if (user) {
      user.name = name || user.name;
      user.profile = {
        age: age || user.profile.age,
        weight: weight || user.profile.weight,
        height: height || user.profile.height,
        gender: gender || user.profile.gender,
        fitnessGoals: fitnessGoals || user.profile.fitnessGoals
      };
      
      // Recalculate BMI and calories
      user.profile.bmi = user.calculateBMI();
      user.profile.dailyCalories = user.calculateDailyCalories();
      
      const updatedUser = await user.save();
      
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        profile: updatedUser.profile
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Calculate calories
// @route   POST /api/users/calculate-calories
// @access  Public
exports.calculateCalories = async (req, res) => {
  try {
    const { age, weight, height, gender, activityLevel = 'moderate' } = req.body;

    if (!age || !weight || !height || !gender) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    let bmr;
    if (gender === 'male') {
      bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }

    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      veryActive: 1.9
    };

    const dailyCalories = Math.round(bmr * (activityMultipliers[activityLevel] || 1.55));
    
    // Calculate BMI
    const heightInMeters = height / 100;
    const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);

    res.json({
      bmi,
      dailyCalories,
      bmr: Math.round(bmr)
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};