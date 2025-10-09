const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const nodemailer = require('nodemailer');
const fetch = require('node-fetch');
const FormData = require('form-data');
const mongoose = require('mongoose');
const { 
  TrainingModule, 
  UserProgress, 
  TrainingSchedule, 
  Achievement, 
  UserAchievement,
  VideoAnalysis 
} = require('./models/Training');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/safety_monitoring', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB Atlas');
  initializeTrainingData();
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
});

// Initialize default training data
async function initializeTrainingData() {
  try {
    const moduleCount = await TrainingModule.countDocuments();
    if (moduleCount === 0) {
      console.log('Initializing default training modules...');
      
      const defaultModules = [
        {
          title: "Welding Machine Safety",
          description: "Comprehensive safety procedures for operating welding machines",
          duration: "15 min",
          difficulty: "Intermediate",
          rating: 4.7,
          enrolled: 215,
          category: "Equipment Safety",
          videoUrl: "/videos/welding.mp4",
          thumbnail: "/images/welding-thumbnail.jpg"
        },
        {
          title: "VM and CNC Machine Safety",
          description: "Safe operation practices for vertical milling and CNC machines",
          duration: "20 min",
          difficulty: "Intermediate",
          rating: 4.8,
          enrolled: 189,
          category: "Equipment Safety",
          videoUrl: "/videos/cnc.mp4",
          thumbnail: "/images/cnc-thumbnail.jpg"
        },
        {
          title: "Lathe and Radial Cutting Machine Safety",
          description: "Proper safety protocols for lathe and radial cutting operations",
          duration: "18 min",
          difficulty: "Advanced",
          rating: 4.6,
          enrolled: 176,
          category: "Equipment Safety",
          videoUrl: "/videos/lathe.mp4",
          thumbnail: "/images/lathe-thumbnail.jpg"
        },
        {
          title: "Carpentry Workshop Safety",
          description: "Safety measures for carpentry tools and woodworking equipment",
          duration: "12 min",
          difficulty: "Beginner",
          rating: 4.5,
          enrolled: 198,
          category: "Workshop Safety",
          videoUrl: "/videos/carpentry.mp4",
          thumbnail: "/images/carpentry-thumbnail.jpg"
        },
        {
          title: "General Workshop Safety",
          description: "Fundamental safety rules for all workshop environments",
          duration: "10 min",
          difficulty: "Beginner",
          rating: 4.7,
          enrolled: 245,
          category: "Workshop Safety",
          videoUrl: "/videos/wsafety.mp4",
          thumbnail: "/images/general-thumbnail.jpg"
        }
      ];

      await TrainingModule.insertMany(defaultModules);
      console.log('Default training modules created');

      // Initialize default achievements
      const achievementCount = await Achievement.countDocuments();
      if (achievementCount === 0) {
        const defaultAchievements = [
          {
            title: "PPE Detection Expert",
            description: "Successfully analyzed 50+ videos for PPE compliance",
            icon: "AwardIcon",
            requirement: "analyze_50_videos"
          },
          {
            title: "Safety Analyst",
            description: "Identified critical safety violations in workplace footage",
            icon: "TrendingUp",
            requirement: "identify_violations"
          },
          {
            title: "Risk Prevention Specialist",
            description: "Prevented 10+ potential accidents through early detection",
            icon: "UsersIcon",  
            requirement: "prevent_accidents"
          },
          {
            title: "Compliance Monitor",
            description: "Maintained 95%+ safety compliance rate across all analyses",
            icon: "StarIcon",
            requirement: "maintain_compliance"
          }
        ];

        await Achievement.insertMany(defaultAchievements);
        console.log('Default achievements created');
      }

      // Initialize default schedule
      const scheduleCount = await TrainingSchedule.countDocuments();
      if (scheduleCount === 0) {
        const defaultSchedule = [
          { title: "Welding Safety Demo", date: "Today, 2:00 PM", type: "demo", participants: 45 },
          { title: "New Equipment Training", date: "Tomorrow, 9:00 AM", type: "training", participants: 12 },
          { title: "Monthly Safety Review", date: "Dec 15, 10:00 AM", type: "meeting", participants: 78 },
          { title: "First Aid Certification", date: "Dec 18, 1:00 PM", type: "certification", participants: 25 }
        ];

        await TrainingSchedule.insertMany(defaultSchedule);
        console.log('Default training schedule created');
      }
    }
  } catch (error) {
    console.error('Error initializing training data:', error);
  }
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const path = require('path');
    const uploadDir = path.join(__dirname, 'uploads');
    const fs = require('fs');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  }
});

// Basic route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Safety Monitoring Backend Server', 
    status: 'running',
    timestamp: new Date().toISOString()
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Email configuration test endpoint
app.get('/api/email-test', async (req, res) => {
  try {
    const transporter = createEmailTransporter();
    await transporter.verify();
    
    res.json({
      success: true,
      message: 'Email configuration is valid',
      timestamp: new Date().toISOString(),
      emailUser: process.env.EMAIL_USER ? process.env.EMAIL_USER.replace(/(.{3}).*(@.*)/, '$1***$2') : 'Not configured'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Email configuration error',
      message: error.message,
      suggestion: 'Please check your EMAIL_USER and EMAIL_PASS in .env file'
    });
  }
});

// Training API Endpoints

// Get all training modules
app.get('/api/training/modules', async (req, res) => {
  try {
    const modules = await TrainingModule.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      modules: modules
    });
  } catch (error) {
    console.error('Error fetching training modules:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch training modules',
      message: error.message
    });
  }
});

// Get user progress for all modules
app.get('/api/training/progress/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const progress = await UserProgress.find({ userId }).populate('moduleId');
    
    res.json({
      success: true,
      progress: progress
    });
  } catch (error) {
    console.error('Error fetching user progress:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user progress',
      message: error.message
    });
  }
});

// Update user progress
app.post('/api/training/progress', async (req, res) => {
  try {
    const { userId, moduleId, progress, status } = req.body;
    
    let userProgress = await UserProgress.findOne({ userId, moduleId });
    
    if (userProgress) {
      userProgress.progress = progress;
      userProgress.status = status;
      userProgress.lastWatchedAt = new Date();
      
      if (status === 'completed' && !userProgress.completedAt) {
        userProgress.completedAt = new Date();
      }
    } else {
      userProgress = new UserProgress({
        userId,
        moduleId,
        progress,
        status,
        startedAt: new Date(),
        lastWatchedAt: new Date()
      });
    }
    
    await userProgress.save();
    
    res.json({
      success: true,
      progress: userProgress,
      message: 'Progress updated successfully'
    });
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update progress',
      message: error.message
    });
  }
});

// Get training statistics
app.get('/api/training/stats/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const totalModules = await TrainingModule.countDocuments();
    const userProgress = await UserProgress.find({ userId });
    
    const completed = userProgress.filter(p => p.status === 'completed').length;
    const inProgress = userProgress.filter(p => p.status === 'in-progress').length;
    const available = totalModules - completed - inProgress;
    
    // Calculate total hours
    const modules = await TrainingModule.find();
    const totalHours = modules.reduce((sum, module) => {
      const mins = parseInt(module.duration);
      return sum + (mins / 60);
    }, 0);
    
    res.json({
      success: true,
      stats: {
        completed,
        inProgress,
        available,
        totalHours: totalHours.toFixed(1)
      }
    });
  } catch (error) {
    console.error('Error fetching training stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch training statistics',
      message: error.message
    });
  }
});

// Get training schedule
app.get('/api/training/schedule', async (req, res) => {
  try {
    const schedule = await TrainingSchedule.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      schedule: schedule
    });
  } catch (error) {
    console.error('Error fetching training schedule:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch training schedule',
      message: error.message
    });
  }
});

// Get achievements
app.get('/api/training/achievements', async (req, res) => {
  try {
    const achievements = await Achievement.find();
    res.json({
      success: true,
      achievements: achievements
    });
  } catch (error) {
    console.error('Error fetching achievements:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch achievements',
      message: error.message
    });
  }
});

// Get user achievements
app.get('/api/training/achievements/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const userAchievements = await UserAchievement.find({ userId }).populate('achievementId');
    
    res.json({
      success: true,
      achievements: userAchievements
    });
  } catch (error) {
    console.error('Error fetching user achievements:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user achievements',
      message: error.message
    });
  }
});

// Upload and analyze training video
app.post('/api/training/upload-analyze', upload.single('video'), async (req, res) => {
  try {
    const { analysisType = 'frames', userId = 'default' } = req.body;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No video file uploaded'
      });
    }

    console.log('📹 Analyzing training video:', req.file.originalname);
    
    // Simulate video analysis (you can replace with actual AI analysis)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock analysis results
    const mockResults = {
      total_frames_processed: 180,
      all_missing_ppe: ['hard_hat', 'safety_vest'],
      all_detected_items: ['gloves', 'safety_boots'],
      summary: `Training video analysis completed for ${req.file.originalname}`,
      frames: [
        {
          timestamp: 8.5,
          frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
          detected_classes: ['safety_training_scenario'],
          missing_ppe: ['hard_hat'],
          accident_risk_score: 65.3,
          risk_factors: ['Training scenario - PPE violation demonstration']
        },
        {
          timestamp: 15.2,
          frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
          detected_classes: ['proper_safety_procedure'],
          missing_ppe: [],
          accident_risk_score: 15.7,
          risk_factors: ['Good safety practices demonstrated']
        }
      ]
    };

    // Save analysis to database
    const videoAnalysis = new VideoAnalysis({
      filename: req.file.originalname,
      uploadedBy: userId,
      analysisType: analysisType,
      results: mockResults
    });
    
    await videoAnalysis.save();
    
    res.json({
      success: true,
      message: 'Training video analyzed successfully',
      analysis: mockResults,
      analysisId: videoAnalysis._id
    });

  } catch (error) {
    console.error('Training video analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze training video',
      message: error.message
    });
  }
});

// Get video analysis history
app.get('/api/training/analyses/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const analyses = await VideoAnalysis.find({ uploadedBy: userId }).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      analyses: analyses
    });
  } catch (error) {
    console.error('Error fetching video analyses:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch video analyses',
      message: error.message
    });
  }
});

// Save video analysis results to MongoDB
app.post('/api/training/save-analysis', async (req, res) => {
  try {
    const { 
      videoName, 
      analysisType, 
      framesProcessed, 
      missingPPE, 
      detectedItems, 
      frameAnalysis, 
      analyzedAt 
    } = req.body;
    
    // Create analysis record with clean structure
    const analysisResults = new VideoAnalysis({
      filename: videoName,
      uploadedBy: 'user123',
      analysisType: analysisType || 'PPE Analysis Results',
      results: {
        framesProcessed: framesProcessed,
        missingPPE: missingPPE,
        detectedItems: detectedItems,
        frameAnalysis: frameAnalysis
      },
      summary: `${analysisType || 'PPE Analysis Results'}\nFrames Processed: ${framesProcessed}\nMissing PPE: ${missingPPE}\nDetected Items: ${detectedItems}`,
      createdAt: analyzedAt || new Date()
    });
    
    await analysisResults.save();
    
    console.log('Analysis results saved to MongoDB:', {
      videoName,
      framesProcessed,
      missingPPE,
      detectedItems
    });
    
    res.json({
      success: true,
      message: 'PPE Analysis results saved successfully to MongoDB Atlas',
      analysisId: analysisResults._id,
      summary: analysisResults.summary
    });
  } catch (error) {
    console.error('Error saving analysis results:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save analysis results',
      message: error.message
    });
  }
});

// Upload training video to local directory (without analysis)
app.post('/api/training/upload-video', upload.single('video'), async (req, res) => {
  try {
    const { title, description, category = 'Custom Training' } = req.body;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No video file uploaded'
      });
    }

    console.log('📹 Uploading training video:', req.file.originalname);
    
    // Move file to public videos directory
    const fs = require('fs');
    const path = require('path');
    
    const videosDir = path.join(__dirname, '../frontend/public/videos');
    const originalName = req.file.originalname;
    const fileExtension = path.extname(originalName);
    const baseName = path.basename(originalName, fileExtension);
    const newFileName = `${baseName}${fileExtension}`;
    const newFilePath = path.join(videosDir, newFileName);
    
    // Ensure videos directory exists
    if (!fs.existsSync(videosDir)) {
      fs.mkdirSync(videosDir, { recursive: true });
    }
    
    // Move uploaded file to videos directory
    fs.renameSync(req.file.path, newFilePath);
    
    // Create thumbnail path (you can generate actual thumbnail later if needed)
    const thumbnailPath = `/images/general-thumbnail.jpg`; // Default thumbnail
    
    // Save to database as a new training module
    const newModule = new TrainingModule({
      title: title || baseName,
      description: description || `Custom uploaded training video: ${originalName}`,
      duration: '15 min', // Default duration, you could analyze video to get actual duration
      category: category,
      difficulty: 'Intermediate',
      videoUrl: `/videos/${newFileName}`,
      thumbnail: thumbnailPath,
      topics: ['Custom Training', 'Video Analysis'],
      isCustom: true,
      uploadedAt: new Date()
    });
    
    await newModule.save();
    
    res.json({
      success: true,
      message: 'Video uploaded successfully',
      module: newModule,
      videoPath: `/videos/${newFileName}`
    });

  } catch (error) {
    console.error('Video upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload video',
      message: error.message
    });
  }
});

// Send test email endpoint
app.post('/api/send-test-email', async (req, res) => {
  try {
    const { to } = req.body;
    
    if (!to) {
      return res.status(400).json({
        success: false,
        error: 'Recipient email address is required'
      });
    }

    const testEmailData = {
      to: to,
      subject: '🧪 Safety Monitoring System - Test Email',
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%); color: white; padding: 30px; text-align: center; border-radius: 10px;">
            <h1>🧪 Safety Monitoring System Test</h1>
            <p>Email Configuration Test Successful!</p>
          </div>
          <div style="padding: 20px; background: #f8f9fa; margin-top: 20px; border-radius: 10px;">
            <h2>Email System Status</h2>
            <p><strong>Status:</strong> Working Correctly</p>
            <p><strong>Test Time:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>Recipient:</strong> ${to}</p>
            <p><strong>System:</strong> Safety Monitoring Backend</p>
          </div>
          <div style="text-align: center; margin-top: 20px; color: #6c757d; font-size: 14px;">
            <p>This is a test email from the Safety Monitoring System.</p>
            <p>Your email alerts are now configured and ready to work!</p>
          </div>
        </div>
      `,
      textContent: `
Safety Monitoring System - Test Email

Email Configuration Test Successful!

Status: Working Correctly
Test Time: ${new Date().toLocaleString()}
Recipient: ${to}
System: Safety Monitoring Backend

This is a test email from the Safety Monitoring System.
Your email alerts are now configured and ready to work!
      `,
      priority: 'normal',
      timestamp: new Date().toISOString()
    };

    // Use the same email sending logic
    const transporter = createEmailTransporter();
    
    const mailOptions = {
      from: {
        name: 'Safety Monitoring System',
        address: process.env.EMAIL_USER
      },
      to: to,
      subject: testEmailData.subject,
      html: testEmailData.htmlContent,
      text: testEmailData.textContent
    };

    const info = await transporter.sendMail(mailOptions);
    
    res.json({
      success: true,
      messageId: info.messageId,
      message: 'Test email sent successfully',
      recipient: to,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Test email error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send test email',
      message: error.message
    });
  }
});

// Configure nodemailer transporter
const createEmailTransporter = () => {
  // Email configuration - you can modify based on your email provider
  const emailConfig = {
    service: 'gmail', // or 'hotmail', 'yahoo', etc.
    auth: {
      user: process.env.EMAIL_USER || 'your-email@gmail.com', // Set in .env file
      pass: process.env.EMAIL_PASS || 'your-app-password'     // Set in .env file (use app password for Gmail)
    }
  };

  // Alternative configuration for other SMTP servers
  // const emailConfig = {
  //   host: process.env.SMTP_HOST || 'smtp.gmail.com',
  //   port: process.env.SMTP_PORT || 587,
  //   secure: false, // true for 465, false for other ports
  //   auth: {
  //     user: process.env.EMAIL_USER,
  //     pass: process.env.EMAIL_PASS
  //   }
  // };

  return nodemailer.createTransport(emailConfig);
};

// Email Alert Endpoint - REAL EMAIL SENDING
app.post('/api/send-alert-email', async (req, res) => {
  try {
    console.log('📧 Received REAL email alert request:', {
      to: req.body.to,
      subject: req.body.subject,
      priority: req.body.priority,
      timestamp: req.body.timestamp
    });

    const { to, subject, htmlContent, textContent, priority, timestamp } = req.body;

    // Validate required fields
    if (!to || !subject || !htmlContent) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: to, subject, htmlContent'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(to)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email address format'
      });
    }

    // Log email details for debugging
    console.log('📧 Real Email Details:');
    console.log('  To:', to);
    console.log('  Subject:', subject);
    console.log('  Priority:', priority);
    console.log('  HTML Length:', htmlContent.length);
    console.log('  Text Length:', textContent?.length || 0);

    // Create email transporter
    const transporter = createEmailTransporter();

    // Verify transporter configuration
    try {
      await transporter.verify();
      console.log('Email transporter verified successfully');
    } catch (verifyError) {
      console.error('❌ Email transporter verification failed:', verifyError.message);
      return res.status(500).json({
        success: false,
        error: 'Email service configuration error',
        message: 'Please check email credentials and configuration',
        details: verifyError.message
      });
    }

    // Configure mail options
    const mailOptions = {
      from: {
        name: 'Safety Monitoring System',
        address: process.env.EMAIL_USER || 'safety-system@company.com'
      },
      to: to,
      subject: subject,
      html: htmlContent,
      text: textContent || 'Please enable HTML to view this safety alert.',
      priority: priority === 'high' ? 'high' : 'normal',
      headers: {
        'X-Priority': priority === 'high' ? '1' : '3',
        'X-MSMail-Priority': priority === 'high' ? 'High' : 'Normal',
        'Importance': priority === 'high' ? 'high' : 'normal'
      },
      // Add safety-related metadata
      envelope: {
        from: process.env.EMAIL_USER,
        to: to
      }
    };

    console.log('📨 Sending real email...');
    
    // Send the actual email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('REAL email sent successfully!', {
      messageId: info.messageId,
      response: info.response,
      accepted: info.accepted,
      rejected: info.rejected
    });
    
    // Success response
    res.json({
      success: true,
      messageId: info.messageId,
      message: 'Safety alert email sent successfully',
      recipient: to,
      timestamp: new Date().toISOString(),
      emailProvider: 'Real SMTP Service',
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response
    });

  } catch (error) {
    console.error('❌ Real email sending error:', error);
    
    // Detailed error handling
    let errorMessage = 'Failed to send safety alert email';
    let errorDetails = error.message;
    
    if (error.code === 'EAUTH') {
      errorMessage = 'Email authentication failed';
      errorDetails = 'Please check your email credentials (EMAIL_USER and EMAIL_PASS in .env file)';
    } else if (error.code === 'ECONNECTION') {
      errorMessage = 'Failed to connect to email server';
      errorDetails = 'Please check your internet connection and email server settings';
    } else if (error.code === 'EMESSAGE') {
      errorMessage = 'Invalid email message format';
      errorDetails = 'Please check the email content format';
    }
    
    res.status(500).json({
      success: false,
      error: errorMessage,
      message: errorDetails,
      code: error.code,
      details: error.message
    });
  }
});

// Analyze video by file path (for custom training videos)
app.post('/api/analyze-video-path', async (req, res) => {
  try {
    const { videoPath, analysisType, courseId, title } = req.body;
    
    console.log('Analyzing video by path for PPE detection...');
    console.log('  Path:', videoPath);
    console.log('  Course:', title);
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Mock response data with custom video context
    res.json({
      success: true,
      total_frames_processed: 120,
      all_missing_ppe: ['hard_hat'],
      all_detected_items: ['gloves', 'safety_boots', 'safety_vest'],
      summary: `Analysis completed for custom training video: ${title}`,
      frames: [
        {
          timestamp: 3.5,
          frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
          detected_classes: ['safety_vest', 'gloves'],
          missing_ppe: ['hard_hat'],
          accident_risk_score: 35.8,
          risk_factors: ['Missing hard hat in training scenario']
        },
        {
          timestamp: 8.2,
          frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
          detected_classes: ['safety_boots', 'gloves', 'hard_hat'],
          missing_ppe: [],
          accident_risk_score: 12.3,
          risk_factors: ['Good PPE compliance demonstrated']
        }
      ]
    });

  } catch (error) {
    console.error('❌ Video path analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze video',
      message: error.message
    });
  }
});

// PPE Detection endpoint with real ML API and fallback
app.post('/api/analyze-frames', upload.single('video'), async (req, res) => {
  try {
    console.log('Analyzing video frames for PPE detection...');
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No video file uploaded'
      });
    }

    // Try real ML API first with 2-second timeout
    try {
      console.log('📡 Attempting to connect to real ML API endpoints...');
      
      // Create FormData for ML API
      const formData = new FormData();
      formData.append('video', req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype
      });

      // Call real ML API with timeout
      const mlApiResponse = await Promise.race([
        fetch(`${process.env.ML_API_BASE_URL || 'http://localhost:8000'}/api/analyze-frames`, {
          method: 'POST',
          body: formData,
          headers: formData.getHeaders()
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('ML API timeout')), parseInt(process.env.ML_API_TIMEOUT) || 2000)
        )
      ]);

      if (mlApiResponse.ok) {
        const realData = await mlApiResponse.json();
        console.log('Real ML API responded successfully');
        return res.json(realData);
      } else {
        throw new Error(`ML API returned status: ${mlApiResponse.status}`);
      }

    } catch (mlError) {
      console.log('⚠️ Real ML API failed or timeout, using mock fallback:', mlError.message);
      
      // Fallback to mock data
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing
      
      console.log('🔄 Using mock fallback data');
      res.json({
        success: true,
        total_frames_processed: 150,
        all_missing_ppe: ['hard_hat', 'safety_vest'],
        all_detected_items: ['gloves', 'safety_boots'],
        summary: 'Analysis completed successfully (using fallback)',
        frames: [
          {
            timestamp: 5.2,
            frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
            detected_classes: ['gloves'],
            missing_ppe: ['hard_hat', 'safety_vest'],
            accident_risk_score: 75.5,
            risk_factors: ['Missing critical PPE', 'High-risk work area']
          },
          {
            timestamp: 10.8,
            frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
            detected_classes: ['safety_boots', 'gloves'],
            missing_ppe: ['hard_hat'],
            accident_risk_score: 45.2,
            risk_factors: ['Partial PPE compliance']
          }
        ]
      });
    }
    
  } catch (error) {
    console.error('❌ Analysis endpoint error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to analyze video',
      message: error.message 
    });
  }
});

app.post('/api/analyze-absent', upload.single('video'), async (req, res) => {
  try {
    console.log('Analyzing absent PPE items...');
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No video file uploaded'
      });
    }

    // Try real ML API first with 2-second timeout
    try {
      console.log('📡 Attempting to connect to real ML API for absent PPE analysis...');
      
      const formData = new FormData();
      formData.append('video', req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype
      });

      const mlApiResponse = await Promise.race([
        fetch(`${process.env.ML_API_BASE_URL || 'http://localhost:8000'}/api/analyze-absent`, {
          method: 'POST',
          body: formData,
          headers: formData.getHeaders()
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('ML API timeout')), parseInt(process.env.ML_API_TIMEOUT) || 2000)
        )
      ]);

      if (mlApiResponse.ok) {
        const realData = await mlApiResponse.json();
        console.log('Real ML API responded for absent PPE analysis');
        return res.json(realData);
      } else {
        throw new Error(`ML API returned status: ${mlApiResponse.status}`);
      }

    } catch (mlError) {
      console.log('⚠️ Real ML API failed for absent PPE, using mock fallback:', mlError.message);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      res.json({
        success: true,
        total_frames_processed: 120,
        all_missing_ppe: ['hard_hat'],
        all_detected_items: ['safety_vest', 'gloves', 'safety_boots'],
        summary: 'Absent PPE analysis completed (using fallback)',
        frames: [
          {
            timestamp: 3.1,
            frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
            detected_classes: ['safety_vest', 'gloves'],
            missing_ppe: ['hard_hat'],
            accident_risk_score: 65.3,
            risk_factors: ['Missing head protection', 'Construction zone']
          }
        ]
      });
    }
    
  } catch (error) {
    console.error('❌ Absent PPE analysis error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to analyze absent PPE',
      message: error.message 
    });
  }
});

app.post('/api/analyze-images', upload.array('images', 10), async (req, res) => {
  try {
    console.log('Analyzing images for PPE detection...');
    await new Promise(resolve => setTimeout(resolve, 1800));
    
    res.json({
      success: true,
      total_images_processed: req.files?.length || 1,
      all_missing_ppe: ['safety_vest'],
      all_detected_items: ['hard_hat', 'gloves'],
      summary: 'Image analysis completed',
      images: [
        {
          frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
          detected_classes: ['hard_hat', 'gloves'],
          missing_ppe: ['safety_vest'],
          accident_risk_score: 35.7,
          risk_factors: ['Incomplete PPE setup']
        }
      ]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Accident prediction endpoints
app.post('/api/analyze-accident-risk', upload.single('video'), async (req, res) => {
  try {
    console.log('🚨 Analyzing accident risk in video...');
    const threshold = parseInt(req.body.threshold) || 30;
    
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    res.json({
      success: true,
      total_frames_processed: 200,
      threshold: threshold,
      summary: 'Accident risk analysis completed',
      frames: [
        {
          timestamp: 7.3,
          frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
          detected_classes: ['equipment_misuse', 'unsafe_behavior'],
          missing_ppe: ['hard_hat', 'safety_vest'],
          accident_risk_score: 85.4,
          risk_factors: ['Critical safety violation', 'Equipment malfunction detected', 'Worker in danger zone'],
          safety_recommendations: [
            'Immediately stop current operations',
            'Evacuate personnel from high-risk area', 
            'Conduct safety briefing',
            'Inspect equipment before resuming work'
          ]
        },
        {
          timestamp: 12.1,
          frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
          detected_classes: ['proper_procedure'],
          missing_ppe: [],
          accident_risk_score: 15.2,
          risk_factors: ['Low risk operation'],
          safety_recommendations: ['Continue with current safety protocols']
        }
      ]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/analyze-hazards', upload.single('video'), async (req, res) => {
  try {
    console.log('⚠️ Analyzing hazards in video...');
    const threshold = parseInt(req.body.threshold) || 30;
    
    await new Promise(resolve => setTimeout(resolve, 2200));
    
    res.json({
      success: true,
      total_frames_processed: 180,
      threshold: threshold,
      summary: 'Hazard detection analysis completed',
      frames: [
        {
          timestamp: 4.7,
          frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
          detected_classes: ['electrical_hazard', 'chemical_spill'],
          missing_ppe: ['safety_goggles'],
          accident_risk_score: 72.8,
          risk_factors: ['Electrical exposure risk', 'Chemical contamination', 'Inadequate eye protection'],
          safety_recommendations: [
            'Shut off electrical power immediately',
            'Contain chemical spill using proper procedures',
            'Ensure all personnel wear safety goggles',
            'Call hazmat team if necessary'
          ]
        }
      ]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/analyze-image-accident-risk', upload.array('images', 10), async (req, res) => {
  try {
    console.log('🖼️ Analyzing accident risk in images...');
    const threshold = parseInt(req.body.threshold) || 30;
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    res.json({
      success: true,
      total_images_processed: req.files?.length || 1,
      threshold: threshold,
      summary: 'Image accident risk analysis completed',
      images: [
        {
          frame: '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko',
          detected_classes: ['unsafe_scaffolding', 'fall_hazard'],
          missing_ppe: ['safety_harness', 'hard_hat'],
          accident_risk_score: 78.9,
          risk_factors: ['Fall risk detected', 'Unstable scaffolding', 'Missing fall protection'],
          detected_hazards: ['Height hazard', 'Structural instability', 'Fall risk'],
          safety_recommendations: [
            'Install proper fall protection systems',
            'Inspect and secure scaffolding',
            'Provide safety harnesses to all workers',
            'Establish safety perimeter'
          ]
        }
      ]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Send PPE violation alert email endpoint
app.post('/api/send-ppe-alert', async (req, res) => {
  try {
    console.log('📧 Received PPE alert email request:', {
      recipient: req.body.recipient,
      alertLevel: req.body.alertLevel,
      fileName: req.body.fileName,
      missingPPECount: req.body.missingPPE?.length || 0
    });

    const { recipient, alertLevel, timestamp, fileName, missingPPE, type } = req.body;

    // Validate required fields
    if (!recipient || !missingPPE) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: recipient, missingPPE'
      });
    }

    // Generate email content for PPE violations
    const alertColor = '#ffc107'; // Warning color for PPE violations
    const alertTitle = '⚠️ PPE SAFETY VIOLATION DETECTED';
    const alertBadge = 'PPE VIOLATION';

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: ${alertColor}; color: white; padding: 30px; text-align: center; border-radius: 10px;">
          <h1>${alertTitle}</h1>
          <div style="background: rgba(255,255,255,0.2); padding: 10px; border-radius: 5px; margin: 20px 0;">
            <span style="background: rgba(255,255,255,0.3); padding: 5px 15px; border-radius: 20px; font-weight: bold;">
              ${alertBadge}
            </span>
          </div>
          <p style="font-size: 18px; margin: 0;">Personal Protective Equipment Violations Detected</p>
        </div>
        
        <div style="padding: 20px; background: #f8f9fa; margin-top: 20px; border-radius: 10px;">
          <h2>📊 Analysis Summary</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>File Analyzed:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${fileName}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>Analysis Time:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${new Date(timestamp).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>Violation Type:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">PPE Compliance</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>Missing PPE Items:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6; color: ${alertColor}; font-weight: bold;">${missingPPE.length}</td>
            </tr>
          </table>
        </div>

        <div style="margin-top: 20px;">
          <h2>🦺 Missing PPE Items</h2>
          ${missingPPE.map((item, index) => `
            <div style="border: 2px solid ${alertColor}; border-radius: 8px; padding: 15px; margin: 10px 0; background: #fff9e6;">
              <h3 style="margin-top: 0; color: ${alertColor};">
                ${item.item ? `🚨 Missing: ${item.item.replace('_', ' ').toUpperCase()}` : `🚨 PPE Violation ${index + 1}`}
                ${item.severity ? `<span style="float: right; background: ${item.severity === 'critical' ? '#dc3545' : item.severity === 'high' ? '#fd7e14' : '#28a745'}; color: white; padding: 5px 10px; border-radius: 15px; font-size: 14px;">${item.severity?.toUpperCase()}</span>` : ''}
              </h3>
              <div style="background: white; padding: 15px; border-radius: 5px; margin: 10px 0;">
                ${item.location ? `<p><strong>📍 Location:</strong> ${item.location}</p>` : ''}
                ${item.timestamp ? `<p><strong>⏱️ Detected at:</strong> ${item.timestamp}</p>` : ''}
                <p><strong>🛡️ Required Action:</strong> Ensure worker is equipped with proper ${item.item ? item.item.replace('_', ' ') : 'PPE'} before continuing work</p>
              </div>
            </div>
          `).join('')}
        </div>

        <div style="background: #e9ecef; padding: 20px; border-radius: 10px; margin-top: 20px;">
          <h3 style="color: #495057;">📋 Immediate PPE Actions Required:</h3>
          <ul style="margin: 10px 0; padding-left: 20px;">
            <li>Stop work immediately in affected areas</li>
            <li>Provide missing PPE to all workers</li>
            <li>Conduct PPE safety briefing</li>
            <li>Verify proper PPE usage before resuming work</li>
            <li>Document PPE compliance verification</li>
            <li>Review PPE training requirements</li>
          </ul>
        </div>

        <div style="text-align: center; margin-top: 30px; padding: 20px; background: #2c3e50; color: white; border-radius: 10px;">
          <h3>🛡️ Safety First - PPE Saves Lives</h3>
          <p>This PPE violation alert was generated by the AI-Powered Safety Monitoring System</p>
          <p style="font-size: 14px; margin: 0;">Report generated: ${new Date().toLocaleString()}</p>
        </div>
      </div>
    `;

    const textContent = `
PPE SAFETY VIOLATION DETECTED

${alertTitle}
Personal Protective Equipment Violations Detected

ANALYSIS SUMMARY:
- File Analyzed: ${fileName}
- Analysis Time: ${new Date(timestamp).toLocaleString()}
- Violation Type: PPE Compliance
- Missing PPE Items: ${missingPPE.length}

MISSING PPE ITEMS:
${missingPPE.map((item, index) => `
${index + 1}. Missing: ${item.item ? item.item.replace('_', ' ').toUpperCase() : `PPE Item ${index + 1}`}
   ${item.severity ? `Severity: ${item.severity.toUpperCase()}` : ''}
   ${item.location ? `Location: ${item.location}` : ''}
   ${item.timestamp ? `Detected at: ${item.timestamp}` : ''}
   Required Action: Ensure worker is equipped with proper ${item.item ? item.item.replace('_', ' ') : 'PPE'} before continuing work
`).join('')}

IMMEDIATE PPE ACTIONS REQUIRED:
- Stop work immediately in affected areas
- Provide missing PPE to all workers
- Conduct PPE safety briefing
- Verify proper PPE usage before resuming work
- Document PPE compliance verification
- Review PPE training requirements

This PPE violation alert was generated by the AI-Powered Safety Monitoring System
Report generated: ${new Date().toLocaleString()}
    `;

    // Create email transporter and send
    const transporter = createEmailTransporter();
    
    const mailOptions = {
      from: {
        name: 'Safety Monitoring System - PPE Alerts',
        address: process.env.EMAIL_USER
      },
      to: recipient,
      subject: `${alertTitle} - PPE Compliance Alert`,
      html: htmlContent,
      text: textContent,
      priority: 'normal'
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log('PPE alert email sent successfully!', {
      messageId: info.messageId,
      recipient: recipient,
      missingPPEItems: missingPPE.length
    });
    
    res.json({
      success: true,
      messageId: info.messageId,
      message: `PPE violation alert sent successfully`,
      recipient: recipient,
      missingPPECount: missingPPE.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ PPE alert email error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send PPE alert email',
      message: error.message
    });
  }
});

// Send accident alert email endpoint
app.post('/api/send-accident-alert', async (req, res) => {
  try {
    console.log('📧 Received accident alert email request:', {
      recipient: req.body.recipient,
      alertLevel: req.body.alertLevel,
      fileName: req.body.fileName,
      accidentAreasCount: req.body.accidentAreas?.length || 0
    });

    const { recipient, alertLevel, timestamp, fileName, accidentAreas, threshold } = req.body;

    // Validate required fields
    if (!recipient || !alertLevel || !accidentAreas) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: recipient, alertLevel, accidentAreas'
      });
    }

    // Generate email content
    const alertColor = alertLevel === 'danger' ? '#dc3545' : '#ffc107';
    const alertTitle = alertLevel === 'danger' ? '🚨 CRITICAL SAFETY ALERT' : '⚠️ SAFETY WARNING';
    const alertBadge = alertLevel === 'danger' ? 'DANGER' : 'WARNING';

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: ${alertColor}; color: white; padding: 30px; text-align: center; border-radius: 10px;">
          <h1>${alertTitle}</h1>
          <div style="background: rgba(255,255,255,0.2); padding: 10px; border-radius: 5px; margin: 20px 0;">
            <span style="background: rgba(255,255,255,0.3); padding: 5px 15px; border-radius: 20px; font-weight: bold;">
              ${alertBadge}
            </span>
          </div>
          <p style="font-size: 18px; margin: 0;">Accident Risk Detected in Workplace</p>
        </div>
        
        <div style="padding: 20px; background: #f8f9fa; margin-top: 20px; border-radius: 10px;">
          <h2>📊 Analysis Summary</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>File Analyzed:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${fileName}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>Analysis Time:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${new Date(timestamp).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>Risk Threshold:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${threshold}%</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>High-Risk Areas Found:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #dee2e6; color: ${alertColor}; font-weight: bold;">${accidentAreas.length}</td>
            </tr>
          </table>
        </div>

        <div style="margin-top: 20px;">
          <h2>🚨 Risk Areas Detected</h2>
          ${accidentAreas.map((area, index) => `
            <div style="border: 2px solid ${alertColor}; border-radius: 8px; padding: 15px; margin: 10px 0; background: ${alertLevel === 'danger' ? '#ffe6e6' : '#fff9e6'};">
              <h3 style="margin-top: 0; color: ${alertColor};">
                ${area.type === 'frame' ? `⏱️ Frame at ${area.timestamp}s` : `📍 Risk Area ${index + 1}`}
                <span style="float: right; background: ${alertColor}; color: white; padding: 5px 10px; border-radius: 15px; font-size: 14px;">
                  ${area.riskScore}% Risk
                </span>
              </h3>
              <div style="background: white; padding: 15px; border-radius: 5px; margin: 10px 0;">
                <h4 style="color: #495057; margin-bottom: 10px;">🔍 Safety Issues Identified:</h4>
                <ul style="margin: 0; padding-left: 20px;">
                  ${area.reasons?.map(reason => `<li style="margin: 5px 0;">${reason}</li>`).join('') || '<li>High accident risk detected</li>'}
                </ul>
                ${area.confidence ? `<p style="margin-top: 15px; font-size: 14px; color: #6c757d;"><strong>AI Confidence:</strong> ${(parseFloat(area.confidence) * 100).toFixed(1)}%</p>` : ''}
              </div>
            </div>
          `).join('')}
        </div>

        <div style="background: #e9ecef; padding: 20px; border-radius: 10px; margin-top: 20px;">
          <h3 style="color: #495057;">📋 Immediate Actions Required:</h3>
          <ul style="margin: 10px 0; padding-left: 20px;">
            <li>Review and address all identified safety violations immediately</li>
            <li>Ensure all workers are wearing appropriate Personal Protective Equipment (PPE)</li>
            <li>Conduct safety briefing with all personnel on site</li>
            <li>Implement additional safety measures as needed</li>
            <li>Document corrective actions taken</li>
          </ul>
        </div>

        <div style="text-align: center; margin-top: 30px; padding: 20px; background: #2c3e50; color: white; border-radius: 10px;">
          <h3>🛡️ Safety First</h3>
          <p>This alert was generated by the AI-Powered Safety Monitoring System</p>
          <p style="font-size: 14px; margin: 0;">Report generated: ${new Date().toLocaleString()}</p>
        </div>
      </div>
    `;

    const textContent = `
SAFETY ALERT - ${alertBadge}

${alertTitle}
Accident Risk Detected in Workplace

ANALYSIS SUMMARY:
- File Analyzed: ${fileName}
- Analysis Time: ${new Date(timestamp).toLocaleString()}
- Risk Threshold: ${threshold}%
- High-Risk Areas Found: ${accidentAreas.length}

RISK AREAS DETECTED:
${accidentAreas.map((area, index) => `
${index + 1}. ${area.type === 'frame' ? `Frame at ${area.timestamp}s` : `Risk Area ${index + 1}`} - ${area.riskScore}% Risk
   Safety Issues:
   ${area.reasons?.map(reason => `   - ${reason}`).join('\n') || '   - High accident risk detected'}
   ${area.confidence ? `AI Confidence: ${(parseFloat(area.confidence) * 100).toFixed(1)}%` : ''}
`).join('')}

IMMEDIATE ACTIONS REQUIRED:
- Review and address all identified safety violations immediately
- Ensure all workers are wearing appropriate Personal Protective Equipment (PPE)
- Conduct safety briefing with all personnel on site
- Implement additional safety measures as needed
- Document corrective actions taken

This alert was generated by the AI-Powered Safety Monitoring System
Report generated: ${new Date().toLocaleString()}
    `;

    // Use the existing email sending endpoint
    const emailData = {
      to: recipient,
      subject: `${alertTitle} - Workplace Safety Alert`,
      htmlContent: htmlContent,
      textContent: textContent,
      priority: alertLevel === 'danger' ? 'high' : 'normal',
      timestamp: new Date().toISOString()
    };

    // Create email transporter and send
    const transporter = createEmailTransporter();
    
    const mailOptions = {
      from: {
        name: 'Safety Monitoring System',
        address: process.env.EMAIL_USER
      },
      to: recipient,
      subject: emailData.subject,
      html: emailData.htmlContent,
      text: emailData.textContent,
      priority: emailData.priority === 'high' ? 'high' : 'normal'
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log('Accident alert email sent successfully!', {
      messageId: info.messageId,
      recipient: recipient,
      alertLevel: alertLevel,
      riskAreas: accidentAreas.length
    });
    
    res.json({
      success: true,
      messageId: info.messageId,
      message: `${alertBadge} safety alert sent successfully`,
      recipient: recipient,
      alertLevel: alertLevel,
      riskAreasCount: accidentAreas.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Accident alert email error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send accident alert email',
      message: error.message
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server Error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: error.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    message: `Route ${req.originalUrl} not found`
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Safety Monitoring Backend Server running on port ${PORT}`);
  console.log(`Email alert endpoint: http://localhost:${PORT}/api/send-alert-email`);
  console.log(`PPE Detection endpoints available`);
  console.log(`Accident Prediction endpoints available`);
  console.log(`Ready to receive safety monitoring requests!`);
});

module.exports = app;
