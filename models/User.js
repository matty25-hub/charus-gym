const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    lowercase: true,
    validate: [validator.isEmail, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  role: {
    type: String,
    enum: ['member', 'trainer', 'admin'],
    default: 'member'
  },
  membershipType: {
    type: String,
    enum: ['basic', 'premium', 'elite', null],
    default: null
  },
  membershipExpiry: {
    type: Date,
    default: null
  },
  profile: {
    age: Number,
    weight: Number,
    height: Number,
    gender: {
      type: String,
      enum: ['male', 'female', 'other']
    },
    fitnessGoals: [String],
    bmi: Number,
    dailyCalories: Number
  },
  bookings: [{
    classId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Class'
    },
    date: Date,
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'completed'],
      default: 'confirmed'
    }
  }]
}, {
  timestamps: true
});

// Encrypt password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Calculate BMI
userSchema.methods.calculateBMI = function() {
  if (this.profile.height && this.profile.weight) {
    const heightInMeters = this.profile.height / 100;
    return (this.profile.weight / (heightInMeters * heightInMeters)).toFixed(1);
  }
  return null;
};

// Calculate Daily Calories
userSchema.methods.calculateDailyCalories = function() {
  if (this.profile.age && this.profile.weight && this.profile.height && this.profile.gender) {
    let bmr;
    if (this.profile.gender === 'male') {
      bmr = 88.362 + (13.397 * this.profile.weight) + (4.799 * this.profile.height) - (5.677 * this.profile.age);
    } else {
      bmr = 447.593 + (9.247 * this.profile.weight) + (3.098 * this.profile.height) - (4.330 * this.profile.age);
    }
    return Math.round(bmr * 1.55); // Moderate activity level
  }
  return null;
};

module.exports = mongoose.model('User', userSchema);