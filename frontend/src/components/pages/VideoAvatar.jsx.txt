import { useEffect, useRef } from 'react';

export default function VideoAvatar({ isSpeaking, currentLanguage = "en" }) {
  const videoRef = useRef(null);
  
  // Define language groups
  const languageGroups = {
    group1: ["en", "hi", "te", "kn"],  // Hindi, English, Telugu, Kannada
    group2: ["ta", "bn", "mr"]         // Tamil, Bengali, Marathi
  };

  // Video file paths for different language groups
  const videoStates = {
    group1: {
      idle: "/avatars/idle.mp4",           // Default avatar for group 1
      speaking: "/avatars/speaking.mp4",   // Default speaking avatar for group 1
    },
    group2: {
      idle: "/avatars/idle1.mp4",          // Different avatar for group 2
      speaking: "/avatars/speaking1.mp4",  // Different speaking avatar for group 2
    }
  };

  // Determine which group the current language belongs to
  const getLanguageGroup = (language) => {
    if (languageGroups.group1.includes(language)) {
      return "group1";
    } else if (languageGroups.group2.includes(language)) {
      return "group2";
    } else {
      return "group1"; // Default fallback
    }
  };

  // Get the appropriate video sources for current language
  const getVideoSources = () => {
    const group = getLanguageGroup(currentLanguage);
    return videoStates[group];
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const videoSources = getVideoSources();
    const newVideoSource = isSpeaking ? videoSources.speaking : videoSources.idle;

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
        // Fallback to group1 videos if group2 videos are not found
        if (getLanguageGroup(currentLanguage) === "group2") {
          console.log('Trying fallback to group1 videos...');
          video.src = isSpeaking ? videoStates.group1.speaking : videoStates.group1.idle;
          video.load();
        }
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
  }, [isSpeaking, currentLanguage]);

  return (
    <div className="video-avatar-container">
      <div className="avatar-video-wrapper">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          className="human-avatar-video"
          preload="auto"
        >
          Your browser does not support the video tag.
        </video>
      </div>
    </div>
  );
}