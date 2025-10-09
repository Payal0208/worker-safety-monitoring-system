const mongoose = require('mongoose');

// Training Module Schema
const trainingModuleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  duration: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    required: true
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  enrolled: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    required: true
  },
  videoUrl: {
    type: String,
    required: true
  },
  thumbnail: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// User Progress Schema
const userProgressSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TrainingModule',
    required: true
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  status: {
    type: String,
    enum: ['not-started', 'in-progress', 'completed'],
    default: 'not-started'
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  lastWatchedAt: {
    type: Date,
    default: Date.now
  }
});

// Training Schedule Schema
const trainingScheduleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['demo', 'training', 'meeting', 'certification'],
    required: true
  },
  participants: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Achievement Schema
const achievementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    required: true
  },
  requirement: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// User Achievement Schema
const userAchievementSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  achievementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Achievement',
    required: true
  },
  earnedAt: {
    type: Date,
    default: Date.now
  }
});

// Video Analysis Schema (for uploaded training videos)
const videoAnalysisSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  uploadedBy: {
    type: String,
    required: true
  },
  analysisType: {
    type: String,
    enum: ['frames', 'absent', 'images', 'PPE Analysis Results'],
    required: true
  },
  results: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  summary: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create models
const TrainingModule = mongoose.model('TrainingModule', trainingModuleSchema);
const UserProgress = mongoose.model('UserProgress', userProgressSchema);
const TrainingSchedule = mongoose.model('TrainingSchedule', trainingScheduleSchema);
const Achievement = mongoose.model('Achievement', achievementSchema);
const UserAchievement = mongoose.model('UserAchievement', userAchievementSchema);
const VideoAnalysis = mongoose.model('VideoAnalysis', videoAnalysisSchema);

module.exports = {
  TrainingModule,
  UserProgress,
  TrainingSchedule,
  Achievement,
  UserAchievement,
  VideoAnalysis
};
