import { useEffect, useRef } from 'react';

export default function VideoAvatar({ isSpeaking }) {
  const videoRef = useRef(null);
  
  // Video file paths
  const videoStates = {
    idle: "/avatars/idle.mp4",           // No lip-sync
    speaking: "/avatars/speaking.mp4",   // With lip-sync
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Determine which video to play
    const newVideoSource = isSpeaking ? videoStates.speaking : videoStates.idle;

    // Only change video if source is different
    if (!video.src || !video.src.includes(newVideoSource)) {
      // Set new source
      video.src = newVideoSource;
      
      const handleLoadedData = () => {
        // Auto-play the video when loaded
        video.play().catch(error => {
          console.log('Auto-play prevented, waiting for interaction');
        });
      };

      const handleError = (e) => {
        console.error('Video loading error:', newVideoSource, e);
      };

      // Add event listeners
      video.addEventListener('loadeddata', handleLoadedData);
      video.addEventListener('error', handleError);

      // Load the video
      video.load();

      // Cleanup function
      return () => {
        video.removeEventListener('loadeddata', handleLoadedData);
        video.removeEventListener('error', handleError);
      };
    } else {
      // Same video source, just ensure it's playing
      video.play().catch(console.log);
    }
  }, [isSpeaking]);

  return (
    <div className="video-avatar-container">
      <div className="avatar-video-wrapper">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          className={`human-avatar-video ${isSpeaking ? 'speaking' : 'idle'}`}
          preload="auto"
        >
          Your browser does not support the video tag.
        </video>
        
        <div className="avatar-state-overlay">
          <div className={`state-indicator ${isSpeaking ? 'speaking' : 'idle'}`}>
            {isSpeaking ? "🗣️ Speaking..." : "✅ Ready"}
          </div>
        </div>
      </div>
      
      <div className="avatar-status">
        <h3>Safety Assistant</h3>
        <div className="video-info">
          {isSpeaking ? "🎭 Explaining safety procedures" : "😊 Ready to help"}
        </div>
      </div>
    </div>
  );
}