import React, { useState, useRef, useEffect } from "react";
import './TrainingModules.css';

// Custom Card Component
const Card = ({ children, className = "", ...props }) => (
  <div className={`card ${className}`} {...props}>
    {children}
  </div>
);

const CardHeader = ({ children }) => (
  <div className="card-header">{children}</div>
);

const CardTitle = ({ children }) => (
  <h3 className="card-title">{children}</h3>
);

const CardDescription = ({ children }) => (
  <p className="card-description">{children}</p>
);

const CardContent = ({ children }) => (
  <div className="card-content">{children}</div>
);

// Custom Button Component
const Button = ({ children, onClick, variant = "default", size = "default", className = "", ...props }) => {
  const buttonClass = `btn btn-${variant} btn-${size} ${className}`;
  
  return (
    <button className={buttonClass} onClick={onClick} {...props}>
      {children}
    </button>
  );
};

// Custom Badge Component
const Badge = ({ children, variant = "default", className = "" }) => {
  return (
    <span className={`badge badge-${variant} ${className}`}>
      {children}
    </span>
  );
};

// Custom Progress Component
const Progress = ({ value, className = "" }) => (
  <div className={`progress ${className}`}>
    <div
      className="progress-bar"
      style={{ width: `${value}%` }}
    ></div>
  </div>
);

// Custom Tabs Component
const Tabs = ({ defaultValue, children }) => {
  const [activeTab, setActiveTab] = useState(defaultValue);

  const childrenWithProps = React.Children.map(children, child => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, { activeTab, setActiveTab });
    }
    return child;
  });

  return <div className="tabs">{childrenWithProps}</div>;
};

const TabsList = ({ children, activeTab, setActiveTab }) => (
  <div className="tabs-list">
    {React.Children.map(children, child => 
      React.isValidElement(child) 
        ? React.cloneElement(child, { activeTab, setActiveTab }) 
        : child
    )}
  </div>
);

const TabsTrigger = ({ value, children, activeTab, setActiveTab }) => (
  <button
    className={`tab-trigger ${activeTab === value ? "active" : ""}`}
    onClick={() => setActiveTab(value)}
  >
    {children}
  </button>
);

const TabsContent = ({ value, children, activeTab }) => (
  activeTab === value ? <div className="tab-content">{children}</div> : null
);

// Local Video Player Component
const LocalVideoPlayer = ({ videoUrl, onProgress }) => {
  const videoRef = useRef(null);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (duration > 0) {
        const progress = (video.currentTime / duration) * 100;
        onProgress(progress);
      }
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [duration, onProgress]);

  return (
    <video 
      ref={videoRef}
      src={videoUrl}
      controls
      className="video-player"
      autoPlay
    />
  );
};

// Icon components (since we can't import lucide-react)
const GraduationCap = () => <span className="icon">🎓</span>;
const PlayIcon = () => <span className="icon">▶</span>;
const ClockIcon = () => <span className="icon">⏱</span>;
const CheckCircle = () => <span className="icon">✓</span>;
const StarIcon = () => <span className="icon">⭐</span>;
const UsersIcon = () => <span className="icon">👥</span>;
const BookOpen = () => <span className="icon">📖</span>;
const AwardIcon = () => <span className="icon">🏆</span>;
const TrendingUp = () => <span className="icon">📈</span>;
const CalendarIcon = () => <span className="icon">📅</span>;

// Video Upload Modal Component
const VideoUploadModal = ({ onClose, onUploadSuccess }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Custom Training');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.type.startsWith('video/')) {
        setSelectedFile(file);
        setError(null);
        setSuccess(false); // Reset success state when selecting new file
      } else {
        setError('Please select a valid video file');
        setSelectedFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a video file first');
      return;
    }

    if (!title.trim()) {
      setError('Please enter a title for the training video');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('video', selectedFile);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);

      const response = await fetch('http://localhost:3000/api/training/upload-video', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        // Call success callback to refresh the modules list
        setTimeout(() => {
          onUploadSuccess(data.module);
        }, 1500);
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Error uploading video:', error);
      setError('Failed to upload video. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="video-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Upload New Training Video</h3>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="modal-body">
          <div style={{ padding: '20px' }}>
            {/* File Upload */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                Select Training Video:
              </label>
              <input
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                style={{ marginBottom: '10px', width: '100%', padding: '8px' }}
              />
              {selectedFile && (
                <p style={{ color: '#28a745', fontSize: '14px' }}>
                  ✓ Selected: {selectedFile.name}
                </p>
              )}
            </div>

            {/* Title */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                Training Title: *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter training module title"
                style={{ 
                  width: '100%', 
                  padding: '8px', 
                  border: '1px solid #ddd', 
                  borderRadius: '4px' 
                }}
              />
            </div>

            {/* Description */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                Description:
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter training description"
                rows={3}
                style={{ 
                  width: '100%', 
                  padding: '8px', 
                  border: '1px solid #ddd', 
                  borderRadius: '4px',
                  resize: 'vertical'
                }}
              />
            </div>

            {/* Category */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                Category:
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '8px', 
                  border: '1px solid #ddd', 
                  borderRadius: '4px' 
                }}
              >
                <option value="Custom Training">Custom Training</option>
                <option value="Equipment Safety">Equipment Safety</option>
                <option value="Workshop Safety">Workshop Safety</option>
                <option value="PPE Training">PPE Training</option>
                <option value="Emergency Procedures">Emergency Procedures</option>
                <option value="General Safety">General Safety</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <Button
                onClick={handleUpload}
                disabled={!selectedFile || !title.trim() || isUploading}
                style={{ opacity: !selectedFile || !title.trim() || isUploading ? 0.6 : 1 }}
              >
                {isUploading ? '⏳ Uploading...' : '� Upload Video'}
              </Button>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>

            {/* Error Display */}
            {error && (
              <div style={{
                padding: '15px',
                background: '#f8d7da',
                border: '1px solid #f5c6cb',
                borderRadius: '6px',
                color: '#721c24',
                marginBottom: '20px'
              }}>
                <strong>Error:</strong> {error}
              </div>
            )}

            {/* Success Display */}
            {success && (
              <div style={{
                padding: '20px',
                background: '#d4edda',
                border: '1px solid #c3e6cb',
                borderRadius: '6px',
                color: '#155724'
              }}>
                <h4 style={{ margin: '0 0 10px 0' }}>✅ Upload Complete</h4>
                <p><strong>Video uploaded successfully!</strong></p>
                <p>The training module has been added to your course list.</p>
                <p style={{ fontSize: '14px', marginTop: '15px' }}>
                  Click "Start" on the module to begin analysis and training.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Training Page Component
export default function TrainingModules() {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [watchedVideos, setWatchedVideos] = useState([]);
  const [videoProgress, setVideoProgress] = useState({});
  const [showVideoUpload, setShowVideoUpload] = useState(false);
  const [dbModules, setDbModules] = useState([]); // Database modules
  const [dbProgress, setDbProgress] = useState([]); // Database progress
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [trainingModules, setTrainingModules] = useState([
    {
      id: 1,
      title: "Welding Machine Safety",
      description: "Comprehensive safety procedures for operating welding machines",
      duration: "15 min",
      difficulty: "Intermediate",
      progress: 7.2,
      status: "not-started",
      rating: 4.7,
      enrolled: 215,
      category: "Equipment Safety",
      videoUrl: "/videos/welding.mp4",
      thumbnail: "/images/welding-thumbnail.jpg" // Updated path
    },
    {
      id: 2,
      title: "VM and CNC Machine Safety",
      description: "Safe operation practices for vertical milling and CNC machines",
      duration: "20 min",
      difficulty: "Intermediate",
      progress: 71.3,
      status: "in-progress",
      rating: 4.8,
      enrolled: 189,
      category: "Equipment Safety",
      videoUrl: "/videos/cnc.mp4",
      thumbnail: "/images/cnc-thumbnail.jpg" // Updated path
    },
    {
      id: 3,
      title: "Lathe and Radial Cutting Machine Safety",
      description: "Proper safety protocols for lathe and radial cutting operations",
      duration: "18 min",
      difficulty: "Advanced",
      progress: 13.9,
      status: "not-started",
      rating: 4.6,
      enrolled: 176,
      category: "Equipment Safety",
      videoUrl: "/videos/lathe.mp4",
      thumbnail: "/images/lathe-thumbnail.jpg" // Updated path
    },
    {
      id: 4,
      title: "Carpentry Workshop Safety",
      description: "Safety measures for carpentry tools and woodworking equipment",
      duration: "12 min",
      difficulty: "Beginner",
      progress: 0,
      status: "not-started",
      rating: 4.5,
      enrolled: 198,
      category: "Workshop Safety",
      videoUrl: "/videos/carpentry.mp4",
      thumbnail: "/images/carpentry-thumbnail.jpg" // Updated path
    },
    {
      id: 5,
      title: "General Workshop Safety",
      description: "Fundamental safety rules for all workshop environments",
      duration: "10 min",
      difficulty: "Beginner",
      progress: 0,
      status: "not-started",
      rating: 4.7,
      enrolled: 245,
      category: "Workshop Safety",
      videoUrl: "/videos/wsafety.mp4",
      thumbnail: "/images/general-thumbnail.jpg" // Updated path
    }
  ]);

  const upcomingSchedule = [
    { title: "Welding Safety Demo", date: "Today, 2:00 PM", type: "demo", participants: 45 },
    { title: "New Equipment Training", date: "Tomorrow, 9:00 AM", type: "training", participants: 12 },
    { title: "Monthly Safety Review", date: "Dec 15, 10:00 AM", type: "meeting", participants: 78 },
    { title: "First Aid Certification", date: "Dec 18, 1:00 PM", type: "certification", participants: 25 },
  ];

  const achievements = [
    { title: "PPE Detection Expert", description: "Successfully analyzed 50+ videos for PPE compliance", icon: AwardIcon, earned: true },
    { title: "Safety Analyst", description: "Identified critical safety violations in workplace footage", icon: TrendingUp, earned: false },
    { title: "Risk Prevention Specialist", description: "Prevented 10+ potential accidents through early detection", icon: UsersIcon, earned: false },
    { title: "Compliance Monitor", description: "Maintained 95%+ safety compliance rate across all analyses", icon: StarIcon, earned: false },
  ];

  // Database integration - fetch training data
  useEffect(() => {
    const fetchTrainingData = async () => {
      try {
        setIsLoading(true);
        const userId = 'user123'; // In real app, get from auth context
        
        // Fetch modules and progress from database
        const [modulesRes, progressRes] = await Promise.all([
          fetch('http://localhost:3000/api/training/modules'),
          fetch(`http://localhost:3000/api/training/progress/${userId}`)
        ]);

        const [modulesData, progressData] = await Promise.all([
          modulesRes.json(),
          progressRes.json()
        ]);

        if (modulesData.success) {
          setDbModules(modulesData.modules);
          
          // Convert database modules to training module format and merge
          const dbTrainingModules = modulesData.modules.map(module => ({
            id: module._id,
            title: module.title,
            description: module.description,
            duration: module.duration,
            difficulty: module.difficulty || 'Intermediate',
            progress: 0,
            status: "not-started",
            rating: 4.5,
            enrolled: 1,
            category: module.category,
            videoUrl: module.videoUrl,
            thumbnail: module.thumbnail,
            isCustom: module.isCustom || false
          }));
          
          // Merge with existing training modules
          setTrainingModules(prev => {
            const merged = [...prev];
            dbTrainingModules.forEach(dbModule => {
              const exists = merged.find(m => m.id === dbModule.id);
              if (!exists) {
                merged.push(dbModule);
              }
            });
            return merged;
          });
        }
        
        if (progressData.success) {
          setDbProgress(progressData.progress);
        }

        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching training data:', error);
        setIsLoading(false);
      }
    };

    fetchTrainingData();
  }, []);

  useEffect(() => {
    // Load watched videos from localStorage
    const savedWatched = localStorage.getItem('watchedVideos');
    if (savedWatched) {
      setWatchedVideos(JSON.parse(savedWatched));
    }
    
    // Load progress from localStorage
    const savedProgress = localStorage.getItem('videoProgress');
    if (savedProgress) {
      setVideoProgress(JSON.parse(savedProgress));
    }
  }, []);

  useEffect(() => {
    // Update training modules progress based on watched videos
    setTrainingModules(currentModules => 
      currentModules.map(module => {
        if (watchedVideos.includes(module.id)) {
          return { ...module, progress: 100, status: "completed" };
        } else if (videoProgress[module.id] > 0) {
          return { ...module, progress: videoProgress[module.id], status: "in-progress" };
        }
        return module;
      })
    );
  }, [watchedVideos, videoProgress]);

  const handleVideoProgress = async (id, progress) => {
    setVideoProgress(prev => {
      const newProgress = { ...prev, [id]: progress };
      localStorage.setItem('videoProgress', JSON.stringify(newProgress));
      return newProgress;
    });

    // Update database progress
    try {
      const userId = 'user123';
      const status = progress >= 95 ? 'completed' : progress > 0 ? 'in-progress' : 'not-started';
      
      // Find the corresponding database module
      const dbModule = dbModules.find(m => m.id === id || m._id === id);
      if (dbModule) {
        await fetch('http://localhost:3000/api/training/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            moduleId: dbModule._id,
            progress: Math.round(progress),
            status
          })
        });
      }
    } catch (error) {
      console.error('Error updating database progress:', error);
    }

    // If video is 95% complete, consider it watched
    if (progress >= 95 && !watchedVideos.includes(id)) {
      setWatchedVideos(prev => {
        const newWatched = [...prev, id];
        localStorage.setItem('watchedVideos', JSON.stringify(newWatched));
        return newWatched;
      });
    }
  };

  const startCourse = async (id) => {
    const course = mergedModules.find(m => m.id === id);
    
    if (course) {
      setSelectedCourse(id);
      await analyzeVideo(course);
    }
  };

  const analyzeVideo = async (course) => {
    try {
      setIsAnalyzing(true);
      setAnalysisResults(null);
      
      // Fetch the video file 
      const response = await fetch(`http://localhost:5000${course.videoUrl}`);
      if (!response.ok) {
        throw new Error('Failed to fetch video file');
      }
      
      const blob = await response.blob();
      
      // Create FormData for ML analysis
      const formData = new FormData();
      formData.append('video', blob, course.title + '.mp4');

      // Send to ML backend for analysis
      const analysisResponse = await fetch('http://localhost:3000/api/analyze-frames', {
        method: 'POST',
        body: formData
      });

      const data = await analysisResponse.json();

      if (data.success) {
        setAnalysisResults(data);
        
        // Save analysis results to MongoDB
        const analysisData = {
          videoName: course.title,
          analysisType: 'PPE Analysis Results',
          framesProcessed: data.total_frames_processed || 0,
          missingPPE: data.all_missing_ppe ? data.all_missing_ppe.join(', ') : 'None',
          detectedItems: data.all_detected_items ? data.all_detected_items.join(', ') : 'None',
          frameAnalysis: data.frames ? data.frames.map(frame => ({
            timestamp: `${frame.timestamp}s`,
            riskScore: `${frame.accident_risk_score || 0}%`,
            detectedPPE: frame.detected_classes ? frame.detected_classes.join(', ') : 'None',
            missingPPE: frame.missing_ppe ? frame.missing_ppe.join(', ') : 'None',
            riskFactors: frame.risk_factors ? frame.risk_factors.join(', ') : 'None'
          })) : [],
          analyzedAt: new Date()
        };
        
        // Save to MongoDB
        const saveResponse = await fetch('http://localhost:3000/api/training/save-analysis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(analysisData)
        });
        
        const saveResult = await saveResponse.json();
        if (!saveResult.success) {
          console.error('Failed to save analysis results:', saveResult.error);
        }
        
      } else {
        console.error('Analysis failed:', data.error);
        setAnalysisResults({ error: data.error || 'Analysis failed' });
      }
    } catch (error) {
      console.error('Error analyzing video:', error);
      setAnalysisResults({ error: error.message });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const closeVideo = () => {
    setSelectedCourse(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "status-completed";
      case "in-progress":
        return "status-in-progress";
      case "not-started":
        return "status-not-started";
      default:
        return "status-not-started";
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "Beginner":
        return "difficulty-beginner";
      case "Intermediate":
        return "difficulty-intermediate";
      case "Advanced":
        return "difficulty-advanced";
      default:
        return "difficulty-beginner";
    }
  };

  // Merge local training modules with database progress
  const mergedModules = trainingModules.map(module => {
    const moduleProgress = dbProgress.find(p => p.moduleId && (p.moduleId._id === module.id || p.moduleId === module.id));
    const localProgress = videoProgress[module.id] || 0;
    const isWatched = watchedVideos.includes(module.id);
    
    // Use database progress if available, otherwise use local
    const finalProgress = moduleProgress ? moduleProgress.progress : localProgress;
    const finalStatus = moduleProgress ? moduleProgress.status : (isWatched ? 'completed' : (localProgress > 0 ? 'in-progress' : 'not-started'));
    
    return {
      ...module,
      progress: finalProgress,
      status: finalStatus
    };
  });

  const completedCount = mergedModules.filter(m => m.status === "completed").length;
  const inProgressCount = mergedModules.filter(m => m.status === "in-progress").length;
  const availableCount = mergedModules.filter(m => m.status === "not-started").length;
  const totalHours = mergedModules.reduce((sum, module) => {
    const mins = parseInt(module.duration);
    return sum + (mins / 60);
  }, 0).toFixed(1);

  // Show loading state while fetching database data
  if (isLoading) {
    return (
      <div className="training-page">
        <div className="app-container">
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '400px',
            flexDirection: 'column',
            gap: '20px'
          }}>
            <div style={{ fontSize: '48px' }}>⏳</div>
            <h2>Loading Training Data...</h2>
            <p>Connecting to database and syncing your progress...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="training-page">
      <div className="app-container">
        {/* Header */}
        <header className="app-header">
          <div className="header-content">
            <div className="brand">
              <div className="brand-icon">
                <GraduationCap />
              </div>
              <div className="brand-text">
                <h1>Machine Safety Training</h1>
                <p>Video-based safety training for workshop equipment</p>
              </div>
            </div>
            <div className="header-controls">
              <Badge className="course-badge">
                <BookOpen />{trainingModules.length} Safety Courses
              </Badge>
              <Button onClick={() => setShowVideoUpload(true)}>
                <CalendarIcon />
                Upload Training Video
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="main-content">
          {/* Video Player Modal */}
          {selectedCourse !== null && (
            <div className="video-modal">
              <div className="modal-content video-modal-expanded">
                <div className="modal-header">
                  <h3>
                    {mergedModules.find(m => m.id === selectedCourse)?.title}
                  </h3>
                  <Button variant="ghost" onClick={closeVideo}>
                    Close
                  </Button>
                </div>
                
                <div className="video-content-wrapper">
                  <div className="video-player-section">
                    <LocalVideoPlayer 
                      videoUrl={mergedModules.find(m => m.id === selectedCourse)?.videoUrl || ''}
                      onProgress={(progress) => handleVideoProgress(selectedCourse, progress)}
                    />
                    <div className="video-description">
                      <p>{mergedModules.find(m => m.id === selectedCourse)?.description}</p>
                    </div>
                  </div>
                  
                  <div className="analysis-panel">
                  
                  {/* Analysis Results Section */}
                  {isAnalyzing && (
                    <div className="analysis-loading">
                      <div className="loading-spinner"></div>
                      <p>Analyzing video for PPE compliance and safety violations...</p>
                    </div>
                  )}
                  
                  {analysisResults && !analysisResults.error && (
                    <div className="analysis-results">
                      <h4>PPE Analysis Results</h4>
                      <div className="results-summary">
                        <div className="result-stat">
                          <strong>Frames Processed:</strong> {analysisResults.total_frames_processed}
                        </div>
                        <div className="result-stat">
                          <strong>Missing PPE:</strong> {analysisResults.all_missing_ppe?.join(', ') || 'None'}
                        </div>
                        <div className="result-stat">
                          <strong>Detected Items:</strong> {analysisResults.all_detected_items?.join(', ') || 'None'}
                        </div>
                      </div>
                      
                      {analysisResults.frames && analysisResults.frames.length > 0 && (
                        <div className="frame-analysis">
                          <h5>Frame-by-Frame Analysis:</h5>
                          {analysisResults.frames.map((frame, index) => (
                            <div key={index} className="frame-result">
                              <div className="frame-header">
                                <strong>Timestamp: {frame.timestamp}s</strong>
                                <span className={`risk-score ${frame.accident_risk_score > 30 ? 'high' : 'low'}`}>
                                  Risk: {frame.accident_risk_score}%
                                </span>
                              </div>
                              {frame.detected_classes && frame.detected_classes.length > 0 && (
                                <p><strong>Detected PPE:</strong> {frame.detected_classes.join(', ')}</p>
                              )}
                              {frame.missing_ppe && frame.missing_ppe.length > 0 && (
                                <p className="missing-ppe"><strong>Missing PPE:</strong> {frame.missing_ppe.join(', ')}</p>
                              )}
                              {frame.risk_factors && frame.risk_factors.length > 0 && (
                                <p><strong>Risk Factors:</strong> {frame.risk_factors.join(', ')}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {analysisResults && analysisResults.error && (
                    <div className="analysis-error">
                      <p>❌ Analysis Error: {analysisResults.error}</p>
                    </div>
                  )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Video Upload Modal */}
          {showVideoUpload && (
            <VideoUploadModal 
              onClose={() => setShowVideoUpload(false)}
              onUploadSuccess={(newModule) => {
                setShowVideoUpload(false);
                // Add the new module to the existing list
                if (newModule) {
                  setTrainingModules(prev => [...prev, {
                    id: newModule._id,
                    title: newModule.title,
                    description: newModule.description,
                    duration: newModule.duration,
                    difficulty: newModule.difficulty || 'Intermediate',
                    progress: 0,
                    status: "not-started",
                    rating: 4.5,
                    enrolled: 1,
                    category: newModule.category,
                    videoUrl: newModule.videoUrl,
                    thumbnail: newModule.thumbnail,
                    isCustom: true
                  }]);
                  // Refresh database modules as well
                  setDbModules(prev => [...prev, newModule]);
                }
              }}
            />
          )}

          <Tabs defaultValue="courses">
            <TabsList>
              <TabsTrigger value="courses">My Courses</TabsTrigger>
              <TabsTrigger value="schedule">Schedule</TabsTrigger>
              <TabsTrigger value="progress">Progress</TabsTrigger>
              <TabsTrigger value="achievements">Achievements</TabsTrigger>
            </TabsList>

            <TabsContent value="courses">
              {/* Training Overview */}
              <div className="stats-grid">
                <Card>
                  <CardContent>
                    <div className="stat">
                      <div>
                        <p className="stat-label">Completed</p>
                        <p className="stat-value">{completedCount}</p>
                      </div>
                      <CheckCircle />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent>
                    <div className="stat">
                      <div>
                        <p className="stat-label">In Progress</p>
                        <p className="stat-value">{inProgressCount}</p>
                      </div>
                      <PlayIcon />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent>
                    <div className="stat">
                      <div>
                        <p className="stat-label">Available</p>
                        <p className="stat-value">{availableCount}</p>
                      </div>
                      <BookOpen />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent>
                    <div className="stat">
                      <div>
                        <p className="stat-label">Total Hours</p>
                        <p className="stat-value">{totalHours}</p>
                      </div>
                      <ClockIcon />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Course Grid */}
              <div className="courses-grid">
                {mergedModules.map((course) => (
                  <Card key={course.id} className="course-card">
                    <CardHeader>
                      <div className="course-header">
                        <div className="course-info">
                          <CardTitle>{course.title}</CardTitle>
                          <CardDescription>{course.description}</CardDescription>
                        </div>
                        <Badge className={getDifficultyColor(course.difficulty)}>
                          {course.difficulty}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="course-content">
                        <div className="thumbnail-container">
                          {/* Updated: Using actual image tag instead of placeholder */}
                          <img 
                            src={course.thumbnail} 
                            alt={course.title}
                            className="thumbnail-image"
                            onError={(e) => {
                              // Fallback if image doesn't exist
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                          <div className="thumbnail-placeholder">
                            {course.title}
                          </div>
                          <div className="play-button-overlay">
                            <Button 
                              size="icon" 
                              className="play-button"
                              onClick={() => startCourse(course.id)}
                            >
                              <PlayIcon />
                            </Button>
                          </div>
                        </div>

                        <div className="course-meta">
                          <div className="meta-item">
                            <ClockIcon />
                            <span>{course.duration}</span>
                          </div>
                          <div className="meta-item">
                            <StarIcon />
                            <span>{course.rating}</span>
                          </div>
                          <div className="meta-item">
                            <UsersIcon />
                            <span>{course.enrolled}</span>
                          </div>
                        </div>

                        <div className="progress-container">
                          <div className="progress-info">
                            <span>Progress</span>
                            <span>{course.progress.toFixed(1)}%</span>
                          </div>
                          <Progress value={course.progress} />
                        </div>

                        <div className="course-actions">
                          <Badge className={getStatusColor(course.status)}>
                            {course.status.replace("-", " ")}
                          </Badge>
                          <Button 
                            size="sm" 
                            variant={course.status === "completed" ? "outline" : "default"}
                            onClick={() => startCourse(course.id)}
                          >
                            {course.status === "completed"
                              ? "Review"
                              : course.status === "in-progress"
                                ? "Continue"
                                : "Start"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="schedule">
              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Training Schedule</CardTitle>
                  <CardDescription>Scheduled training sessions and events</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="schedule-list">
                    {upcomingSchedule.map((event, index) => (
                      <div key={index} className="schedule-item">
                        <div className="event-info">
                          <div className="event-icon">
                            <CalendarIcon />
                          </div>
                          <div>
                            <p className="event-title">{event.title}</p>
                            <p className="event-date">{event.date}</p>
                          </div>
                        </div>
                        <div className="event-actions">
                          <div className="event-meta">
                            <p className="event-participants">{event.participants} participants</p>
                            <Badge variant="outline">
                              {event.type}
                            </Badge>
                          </div>
                          <Button variant="outline" size="sm">
                            Join
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="progress">
              <div className="progress-grid">
                <Card>
                  <CardHeader>
                    <CardTitle>Learning Progress</CardTitle>
                    <CardDescription>Your training completion statistics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="progress-content">
                      <div className="overall-progress">
                        <div className="progress-percentage">
                          {Math.round((completedCount / trainingModules.length) * 100)}%
                        </div>
                        <p className="progress-label">Overall Completion</p>
                      </div>

                      <div className="module-progress">
                        {mergedModules.map((module) => (
                          <div key={module.id} className="module-progress-item">
                            <div className="progress-info">
                              <span>{module.title}</span>
                              <span>{module.progress.toFixed(1)}%</span>
                            </div>
                            <Progress value={module.progress} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>Your latest training activities</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="activity-list">
                      {watchedVideos.slice(0, 3).map((id, index) => {
                        const module = trainingModules.find(m => m.id === id);
                        if (!module) return null;
                        
                        return (
                          <div key={index} className="activity-item">
                            <div className="activity-icon">
                              <CheckCircle />
                            </div>
                            <div>
                              <p className="activity-title">Completed {module.title}</p>
                              <p className="activity-time">Recently</p>
                            </div>
                          </div>
                        );
                      })}
                      {watchedVideos.length === 0 && (
                        <div className="empty-activity">
                          No recent activity. Start a course to track your progress!
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="achievements">
              <Card>
                <CardHeader>
                  <CardTitle>Safety Achievements & Recognition</CardTitle>
                  <CardDescription>Your PPE detection expertise and safety monitoring accomplishments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="achievements-grid">
                    {achievements.map((achievement, index) => {
                      const Icon = achievement.icon;
                      // Update achievements based on safety monitoring activities
                      const updatedAchievement = {...achievement};
                      if (achievement.title === "PPE Detection Expert" && completedCount >= 1) {
                        updatedAchievement.earned = true; // Already earned as shown in the data
                      }
                      if (achievement.title === "Safety Analyst" && completedCount >= 5) {
                        updatedAchievement.earned = true; // Earned after analyzing 5+ videos
                      }
                      if (achievement.title === "Risk Prevention Specialist" && completedCount >= 10) {
                        updatedAchievement.earned = true; // Earned after preventing multiple risks
                      }
                      if (achievement.title === "Compliance Monitor" && completedCount >= 15) {
                        updatedAchievement.earned = true; // Earned after maintaining high compliance
                      }

                      return (
                        <div
                          key={index}
                          className={`achievement-item ${updatedAchievement.earned ? "earned" : "locked"}`}
                        >
                          <div className="achievement-content">
                            <div className="achievement-icon">
                              <Icon />
                            </div>
                            <div className="achievement-info">
                              <h3 className="achievement-title">
                                {updatedAchievement.title}
                              </h3>
                              <p className="achievement-description">
                                {updatedAchievement.description}
                              </p>
                              {updatedAchievement.earned ? (
                                <Badge className="achievement-badge earned">
                                  <CheckCircle />
                                  Earned
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="achievement-badge">
                                  Locked
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>

      <style jsx>{`
        /* Global Styles */
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: #f9fafb;
          color: #374151;
          line-height: 1.5;
        }

        .training-page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .app-container {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        /* Header Styles */
        .app-header {
          background: white;
          border-bottom: 1px solid #e5e7eb;
          padding: 1rem 1.5rem;
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 100%;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .brand-icon {
          padding: 0.5rem;
          background: #f3e8ff;
          border-radius: 0.75rem;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
        }

        .brand-icon .icon {
          font-size: 1.5rem;
        }

        .brand-text h1 {
          font-size: 1.25rem;
          font-weight: 700;
          color: #111827;
          margin: 0;
        }

        .brand-text p {
          font-size: 0.875rem;
          color: #6b7280;
          margin: 0;
        }

        .header-controls {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        /* Main Content */
        .main-content {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem;
        }

        /* Video Modal */
        .video-modal {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.75);
          z-index: 50;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }

        .modal-content {
          background: white;
          border-radius: 0.5rem;
          width: 100%;
          max-width: 56rem;
          overflow: hidden;
        }

        .modal-header {
          padding: 1rem;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .modal-header h3 {
          font-size: 1.125rem;
          font-weight: 600;
          color: #111827;
        }

        .modal-body {
          padding: 1rem;
        }

        .video-player {
          width: 100%;
          aspect-ratio: 16/9;
          background: black;
          border-radius: 0.375rem;
        }

        .modal-footer {
          padding: 1rem;
          border-top: 1px solid #e5e7eb;
          font-size: 0.875rem;
          color: #6b7280;
        }

        /* Tabs */
        .tabs {
          width: 100%;
        }

        .tabs-list {
          display: flex;
          background: #f3f4f6;
          padding: 0.25rem;
          border-radius: 0.5rem;
          margin-bottom: 1.5rem;
        }

        .tab-trigger {
          flex: 1;
          padding: 0.5rem 1rem;
          font-size: 0.875rem;
          font-weight: 500;
          border-radius: 0.375rem;
          border: none;
          background: transparent;
          color: #6b7280;
          cursor: pointer;
          transition: all 0.2s;
        }

        .tab-trigger:hover {
          color: #111827;
        }

        .tab-trigger.active {
          background: white;
          color: #111827;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .tab-content {
          margin-top: 1.5rem;
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(1, 1fr);
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        @media (min-width: 768px) {
          .stats-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }

        .stat {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .stat-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: #6b7280;
          margin: 0;
        }

        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0;
        }

        .stat .icon {
          font-size: 2rem;
          width: 2rem;
          height: 2rem;
        }

        /* Cards */
        .card {
          background: white;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          overflow: hidden;
          transition: box-shadow 0.2s;
        }

        .card:hover {
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        .card-header {
          padding: 1.5rem 1.5rem 0;
          margin-bottom: 1rem;
        }

        .card-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: #111827;
          margin: 0;
        }

        .card-description {
          font-size: 0.875rem;
          color: #6b7280;
          margin: 0.5rem 0 0;
        }

        .card-content {
          padding: 0 1.5rem 1.5rem;
        }

        /* Course Cards */
        .courses-grid {
          display: grid;
          grid-template-columns: repeat(1, 1fr);
          gap: 1.5rem;
        }

        @media (min-width: 768px) {
          .courses-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (min-width: 1024px) {
          .courses-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .course-card {
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .course-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
        }

        .course-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 0.5rem;
        }

        .course-info {
          flex: 1;
        }

        .course-content {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .thumbnail-container {
          position: relative;
          aspect-ratio: 16/9;
          background: #f3f4f6;
          border-radius: 0.375rem;
          overflow: hidden;
        }

        .thumbnail-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .thumbnail-placeholder {
          width: 100%;
          height: 100%;
          display: none; /* Hidden by default, shown only if image fails to load */
          align-items: center;
          justify-content: center;
          color: #9ca3af;
          background: #e5e7eb;
          position: absolute;
          top: 0;
          left: 0;
        }

        .play-button-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.2);
          opacity: 0;
          transition: opacity 0.2s;
        }

        .thumbnail-container:hover .play-button-overlay {
          opacity: 1;
        }

        .play-button {
          width: 3rem;
          height: 3rem;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.9);
          color: #7c3aed;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
        }

        .play-button:hover {
          background: white;
          transform: scale(1.05);
        }

        .play-button .icon {
          font-size: 1.25rem;
        }

        .course-meta {
          display: flex;
          justify-content: space-between;
          font-size: 0.875rem;
          color: #6b7280;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .progress-container {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .progress-info {
          display: flex;
          justify-content: space-between;
          font-size: 0.875rem;
          color: #6b7280;
        }

        .progress {
          width: 100%;
          height: 0.5rem;
          background: #e5e7eb;
          border-radius: 0.25rem;
          overflow: hidden;
        }

        .progress-bar {
          height: 100%;
          background: #3b82f6;
          border-radius: 0.25rem;
          transition: width 0.3s;
        }

        .course-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        /* Buttons */
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-weight: 500;
          border-radius: 0.375rem;
          border: 1px solid transparent;
          cursor: pointer;
          transition: all 0.2s;
          gap: 0.5rem;
        }

        .btn:focus {
          outline: none;
          ring: 2px solid #3b82f6;
          ring-offset: 2px;
        }

        .btn-default {
          background: #3b82f6;
          color: white;
        }

        .btn-default:hover {
          background: #2563eb;
        }

        .btn-outline {
          background: transparent;
          border-color: #d1d5db;
          color: #374151;
        }

        .btn-outline:hover {
          background: #f9fafb;
        }

        .btn-ghost {
          background: transparent;
          color: #374151;
        }

        .btn-ghost:hover {
          background: #f3f4f6;
        }

        .btn-sm {
          padding: 0.5rem 1rem;
          font-size: 0.875rem;
        }

        .btn-default {
          padding: 0.625rem 1.25rem;
          font-size: 0.875rem;
        }

        .btn-icon {
          padding: 0.5rem;
        }

        /* Badges */
        .badge {
          display: inline-flex;
          align-items: center;
          padding: 0.25rem 0.75rem;
          font-size: 0.75rem;
          font-weight: 500;
          border-radius: 9999px;
          gap: 0.25rem;
        }

        .badge-default {
          background: #f3f4f6;
          color: #374151;
        }

        .badge-outline {
          background: transparent;
          border: 1px solid #d1d5db;
          color: #374151;
        }

        /* Status badges */
        .status-completed {
          background: #dcfce7;
          color: #166534;
        }

        .status-in-progress {
          background: #dbeafe;
          color: #1e40af;
        }

        .status-not-started {
          background: #f3f4f6;
          color: #374151;
        }

        /* Difficulty badges */
        .difficulty-beginner {
          background: #dcfce7;
          color: #166534;
        }

        .difficulty-intermediate {
          background: #fef3c7;
          color: #92400e;
        }

        .difficulty-advanced {
          background: #fee2e2;
          color: #991b1b;
        }

        .course-badge {
          background: #f3e8ff;
          color: #7c3aed;
        }

        /* Schedule */
        .schedule-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .schedule-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          border: 1px solid #e5e7eb;
          border-radius: 0.5rem;
        }

        .event-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .event-icon {
          padding: 0.5rem;
          background: #dbeafe;
          border-radius: 0.5rem;
          color: #1e40af;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 2.5rem;
          height: 2.5rem;
        }

        .event-title {
          font-weight: 500;
          color: #111827;
          margin: 0;
        }

        .event-date {
          font-size: 0.875rem;
          color: #6b7280;
          margin: 0.25rem 0 0;
        }

        .event-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .event-meta {
          text-align: right;
        }

        .event-participants {
          font-size: 0.875rem;
          font-weight: 500;
          color: #374151;
          margin: 0 0 0.25rem;
        }

        /* Progress Grid */
        .progress-grid {
          display: grid;
          grid-template-columns: repeat(1, 1fr);
          gap: 1.5rem;
        }

        @media (min-width: 768px) {
          .progress-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .progress-content {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .overall-progress {
          text-align: center;
        }

        .progress-percentage {
          font-size: 2.25rem;
          font-weight: 700;
          color: #3b82f6;
          margin-bottom: 0.5rem;
        }

        .progress-label {
          color: #6b7280;
          margin: 0;
        }

        .module-progress {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .module-progress-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .module-progress-item .progress-info {
          font-size: 0.875rem;
          color: #6b7280;
        }

        /* Activity List */
        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .activity-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
        }

        .activity-icon {
          padding: 0.25rem;
          background: #dcfce7;
          border-radius: 50%;
          color: #166534;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 1.5rem;
          height: 1.5rem;
          flex-shrink: 0;
        }

        .activity-title {
          font-size: 0.875rem;
          font-weight: 500;
          color: #111827;
          margin: 0;
        }

        .activity-time {
          font-size: 0.75rem;
          color: #6b7280;
          margin: 0.25rem 0 0;
        }

        .empty-activity {
          text-align: center;
          padding: 2rem 1rem;
          color: #6b7280;
        }

        /* Achievements Grid */
        .achievements-grid {
          display: grid;
          grid-template-columns: repeat(1, 1fr);
          gap: 1rem;
        }

        @media (min-width: 768px) {
          .achievements-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .achievement-item {
          padding: 1.5rem;
          border: 1px solid #e5e7eb;
          border-radius: 0.5rem;
        }

        .achievement-item.earned {
          background: #fffbeb;
          border-color: #fcd34d;
        }

        .achievement-item.locked {
          background: #f9fafb;
        }

        .achievement-content {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
        }

        .achievement-icon {
          padding: 0.75rem;
          border-radius: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 3rem;
          height: 3rem;
          flex-shrink: 0;
        }

        .achievement-item.earned .achievement-icon {
          background: #fef3c7;
          color: #d97706;
        }

        .achievement-item.locked .achievement-icon {
          background: #f3f4f6;
          color: #9ca3af;
        }

        .achievement-info {
          flex: 1;
        }

        .achievement-title {
          font-size: 1rem;
          font-weight: 600;
          margin: 0 0 0.5rem;
        }

        .achievement-item.earned .achievement-title {
          color: #92400e;
        }

        .achievement-item.locked .achievement-title {
          color: #6b7280;
        }

        .achievement-description {
          font-size: 0.875rem;
          margin: 0 0 0.75rem;
        }

        .achievement-item.earned .achievement-description {
          color: #92400e;
        }

        .achievement-item.locked .achievement-description {
          color: #9ca3af;
        }

        .achievement-badge {
          margin-top: 0.5rem;
        }

        .achievement-badge.earned {
          background: #fef3c7;
          color: #92400e;
        }
      `}</style>
    </div>
  );
}