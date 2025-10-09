import { useState, useRef, useEffect } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
 import VideoAvatar from '../VideoAvatar';
import { Avatar, AvatarFallback } from "../ui/avatar";
import { 
  Bot, Send, Mic, MicOff, Volume2, Shield, AlertTriangle, 
  CheckCircle, User, Zap, VolumeX, Video, VideoOff, Settings,
  MessageSquare, Headphones, Languages, Plus
} from "lucide-react";
import "./Safety.css";

export default function SafetyBot() {
  const [messages, setMessages] = useState([
    {
      id: "1",
      type: "bot",
      content: "Hello! I'm SafetyAI, your intelligent safety assistant. I can help with safety protocols in multiple languages.",
      timestamp: new Date(),
      category: "general",
      language: "en"
    },
  ]);

  const [inputMessage, setInputMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState("en");
  const [speechError, setSpeechError] = useState("");
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const avatarVideoRef = useRef(null);

  const [avatarState, setAvatarState] = useState("idle");
  const [avatarExpression, setAvatarExpression] = useState("neutral");
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);

  const quickQuestions = [
    { text: "What PPE is required for welding?", category: "safety", language: "en" },
    { text: "Emergency evacuation procedure", category: "emergency", language: "en" },
    { text: "वेल्डिंग के लिए कौन सा पीपीई आवश्यक है?", category: "safety", language: "hi" },
    { text: "आपतकालीन निकासी प्रक्रिया", category: "emergency", language: "hi" },
    { text: "వెల్డింగ్ కోసం ఏ PPE అవసరం?", category: "safety", language: "te" },
    { text: "வெல்டிங்கிற்கு என்ன PPE தேவை?", category: "safety", language: "ta" },
  ];

  const languageOptions = [
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "hi", name: "Hindi", flag: "🇮🇳" },
    { code: "te", name: "Telugu", flag: "🇮🇳" },
    { code: "ta", name: "Tamil", flag: "🇮🇳" },
    { code: "kn", name: "Kannada", flag: "🇮🇳" },
    { code: "mr", name: "Marathi", flag: "🇮🇳" },
    { code: "bn", name: "Bengali", flag: "🇮🇳" },
  ];

  // Mock responses for safety questions
  const mockResponses = {
    "en": {
      "What PPE is required for welding?": "For welding, required PPE includes: welding helmet with proper shade lens, fire-resistant clothing, welding gloves, safety glasses, steel-toed boots, and respiratory protection if ventilation is inadequate. Always inspect equipment before use.",
      "Emergency evacuation procedure": "Emergency evacuation: 1) Activate nearest alarm, 2) Stop all work immediately, 3) Use nearest safe exit, 4) Do not use elevators, 5) Proceed to assembly point, 6) Account for all personnel. Never re-enter until declared safe.",
      "general": "I'm here to help with workplace safety procedures. Please ask about specific safety protocols, PPE requirements, emergency procedures, or training guidelines."
    },
    "hi": {
      "वेल्डिंग के लिए कौन सा पीपीई आवश्यक है?": "वेल्डिंग के लिए आवश्यक पीपीई में शामिल हैं: उचित शेड लेंस वाला वेल्डिंग हेलमेट, अग्निरोधक कपड़े, वेल्डिंग दस्ताने, सुरक्षा चश्मा, स्टील-टोयड जूते, और श्वसन सुरक्षा यदि वेंटिलेशन अपर्याप्त है। उपयोग से पहले उपकरणों की जांच करें।",
      "आपतकालीन निकासी प्रक्रिया": "आपातकालीन निकासी: 1) निकटतम अलार्म सक्रिय करें, 2) सभी कार्य तुरंत बंद करें, 3) निकटतम सुरक्षित निकास का उपयोग करें, 4) लिफ्ट का उपयोग न करें, 5) असेंबली पॉइंट पर जाएं, 6) सभी कर्मियों का हिसाब लगाएं। सुरक्षित घोषित होने तक दोबारा प्रवेश न करें।",
      "general": "मैं कार्यस्थल सुरक्षा प्रक्रियाओं में मदद के लिए यहां हूं। कृपया विशिष्ट सुरक्षा प्रोटोकॉल, पीपीई आवश्यकताओं, आपातकालीन प्रक्रियाओं या प्रशिक्षण दिशानिर्देशों के बारे में पूछें।"
    },
    "te": {
      "వెల్డింగ్ కోసం ఏ PPE అవసరం?": "వెల్డింగ్ కోసం అవసరమైన PPEలో ఇవి ఉంటాయి: సరైన షేడ్ లెన్స్ ఉన్న వెల్డింగ్ హెల్మెట్, అగ్ని-నిరోధక బట్టలు, వెల్డింగ్ గ్లవ్స్, సేఫ్టీ గ్లాసెస్, స్టీల్-టోయడ్ బూట్లు, మరియు శ్వాస రక్షణ వెంటిలేషన్ సరిపోకపోతే. ఉపయోగించే ముందు ఉపకరణాలను తనిఖీ చేయండి.",
      "general": "నేను వర్క్ప్లేస్ సేఫ్టీ విధానాలతో సహాయం చేయడానికి ఇక్కడ ఉన్నాను. దయచేసి నిర్దిష్ట సేఫ్టీ ప్రోటోకాల్స్, PPE అవసరాలు, అత్యవసర విధానాలు లేదా శిక్షణ మార్గదర్శకాల గురించి అడగండి."
    }
  };

  // Simple avatar speaking animation
  const speakWithAvatar = (text, language) => {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    console.warn("Speech synthesis not supported");
    return;
  }

  // Stop any current speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const languageMap = {
    en: "en-US",
    hi: "hi-IN",
    te: "te-IN",
    ta: "ta-IN",
    kn: "kn-IN",
    mr: "mr-IN",
    bn: "bn-IN"
  };

  utterance.lang = languageMap[language] || "en-US";
  utterance.rate = 0.9;
  utterance.pitch = 1.1; // Slightly higher pitch for female voice

  // Get available voices and try to find a female voice
  const voices = window.speechSynthesis.getVoices();
  
  // Female voice preferences by language
  const femaleVoicePreferences = {
    'en-US': ['Google UK English Female', 'Microsoft Zira Desktop', 'Samantha', 'Karen', 'Veena', 'Tessa'],
    'en-GB': ['Google UK English Female', 'Microsoft Hazel Desktop', 'Moira', 'Kate'],
    'hi-IN': ['Lekha', 'Google हिन्दी'], // Hindi female voices
    'te-IN': ['Google తెలుగు'], // Telugu
    'ta-IN': ['Google தமிழ்'], // Tamil
    'kn-IN': ['Google ಕನ್ನಡ'], // Kannada
    'mr-IN': ['Google मराठी'], // Marathi
    'bn-IN': ['Google বাংলা'] // Bengali
  };

  // Try to find a suitable female voice
  const targetLang = languageMap[language] || "en-US";
  const preferredVoices = femaleVoicePreferences[targetLang] || [];
  
  let femaleVoice = voices.find(voice => 
    preferredVoices.some(pref => voice.name.includes(pref))
  );

  // Fallback: look for any female voice for the language
  if (!femaleVoice) {
    femaleVoice = voices.find(voice => 
      voice.lang.startsWith(targetLang.split('-')[0]) && 
      (voice.name.toLowerCase().includes('female') || 
       voice.name.toLowerCase().includes('woman') ||
       voice.name.toLowerCase().includes('samantha') ||
       voice.name.toLowerCase().includes('zira') ||
       voice.name.toLowerCase().includes('hazel') ||
       voice.name.toLowerCase().includes('karen'))
    );
  }

  // If still no female voice found, use any available voice for the language
  if (!femaleVoice) {
    femaleVoice = voices.find(voice => voice.lang.startsWith(targetLang.split('-')[0]));
  }

  if (femaleVoice) {
    utterance.voice = femaleVoice;
    console.log(`Using voice: ${femaleVoice.name}`);
  }

  // Avatar state management
  utterance.onstart = () => {
    setIsSpeaking(true);
    setIsAvatarSpeaking(true);
    setAvatarState("speaking");
  };

  utterance.onend = () => {
    setIsSpeaking(false);
    setIsAvatarSpeaking(false);
    setAvatarState("idle");
  };

  utterance.onerror = () => {
    setIsSpeaking(false);
    setIsAvatarSpeaking(false);
    setAvatarState("idle");
  };

  window.speechSynthesis.speak(utterance);
};
  const stopSpeaking = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsAvatarSpeaking(false);
      setAvatarState("idle");
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const detectLanguage = (text) => {
    if (/[\u0900-\u097F]/.test(text)) return "hi";
    if (/[\u0C00-\u0C7F]/.test(text)) return "te";
    if (/[\u0B80-\u0BFF]/.test(text)) return "ta";
    if (/[\u0C80-\u0CFF]/.test(text)) return "kn";
    if (/[\u0980-\u09FF]/.test(text)) return "bn";
    if (/[\u0915-\u0945]/.test(text)) return "mr";
    return "en";
  };

  const getLanguageName = (code) => {
    return languageOptions.find(lang => lang.code === code)?.name || "English";
  };

  const toggleSpeechRecognition = () => {
    if (!recognitionRef.current) {
      setSpeechError("Speech recognition not available");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      setAvatarState("idle");
      setSpeechError("");
    } else {
      setSpeechError("");
      const recognitionLangMap = {
        en: "en-US",
        hi: "hi-IN",
        te: "te-IN",
        ta: "ta-IN",
        kn: "kn-IN",
        mr: "mr-IN",
        bn: "bn-IN"
      };
      
      recognitionRef.current.lang = recognitionLangMap[currentLanguage] || "en-US";
      try {
        recognitionRef.current.start();
        setIsListening(true);
        setAvatarState("listening");
      } catch (error) {
        console.error("Recognition start error:", error);
        setSpeechError("Could not start microphone. Check permissions.");
      }
    }
  };

  const getMockResponse = (message, language) => {
    const langResponses = mockResponses[language] || mockResponses.en;
    
    // Check for exact matches first
    if (langResponses[message]) {
      return langResponses[message];
    }
    
    // Check for keyword matches
    const lowerMessage = message.toLowerCase();
    if (lowerMessage.includes('ppe') || lowerMessage.includes('equipment') || lowerMessage.includes('protection')) {
      return langResponses[Object.keys(langResponses).find(key => key.toLowerCase().includes('ppe'))] || langResponses.general;
    }
    if (lowerMessage.includes('emergency') || lowerMessage.includes('evacuation')) {
      return langResponses[Object.keys(langResponses).find(key => key.toLowerCase().includes('emergency'))] || langResponses.general;
    }
    
    return langResponses.general;
  };

  const handleSendMessage = async (message = inputMessage) => {
    if (!message.trim()) return;

    const detectedLanguage = detectLanguage(message);
    setCurrentLanguage(detectedLanguage);

    const userMessage = {
      id: Date.now().toString(),
      type: "user",
      content: message,
      timestamp: new Date(),
      language: detectedLanguage
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsTyping(true);
    setAvatarState("thinking");

    // Simulate API delay
    setTimeout(() => {
      const botResponse = getMockResponse(message, detectedLanguage);
      
      let category = "general";
      const content = botResponse.toLowerCase();
      if (content.includes("emergency") || content.includes("evacuation") || content.includes("spill") || content.includes("fire") || content.includes("alarm")) {
        category = "emergency";
        setAvatarExpression("alert");
      } else if (content.includes("ppe") || content.includes("equipment") || content.includes("protection") || content.includes("helmet") || content.includes("gloves")) {
        category = "safety";
        setAvatarExpression("concerned");
      } else {
        category = "general";
        setAvatarExpression("happy");
      }

      const botMessage = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: botResponse,
        timestamp: new Date(),
        category,
        language: detectedLanguage
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
      
      // Make avatar speak the response
      speakWithAvatar(botResponse, detectedLanguage);
    }, 1500);
  };

  // Human Avatar Component with Speaking Animation
 

// Inside your SafetyBot component, replace the HumanAvatar with:
const HumanAvatar = () => {
  return (
    <div className="avatar-section">
      <VideoAvatar isSpeaking={isAvatarSpeaking} />
    </div>
  );
};

  const getCategoryIcon = (category) => {
    switch (category) {
      case "safety": return <Shield className="w-3 h-3" />;
      case "emergency": return <AlertTriangle className="w-3 h-3" />;
      case "training": return <CheckCircle className="w-3 h-3" />;
      default: return <Bot className="w-3 h-3" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case "safety": return "category-safety";
      case "emergency": return "category-emergency";
      case "training": return "category-training";
      default: return "category-general";
    }
  };

  const startNewChat = () => {
    setMessages([{
      id: "1",
      type: "bot",
      content: "Hello! I'm SafetyAI, your intelligent safety assistant. How can I help you with safety procedures today?",
      timestamp: new Date(),
      category: "general",
      language: "en"
    }]);
    setAvatarState("idle");
    setAvatarExpression("neutral");
    stopSpeaking();
  };

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        handleSendMessage(transcript);
        setSpeechError("");
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
        setAvatarState("idle");
        
        if (event.error === "no-speech") {
          setSpeechError("No speech detected. Please try again.");
        } else if (event.error === "audio-capture") {
          setSpeechError("Audio capture error. Check your microphone.");
        } else {
          setSpeechError("Voice input error. Please try again.");
        }
      };

      recognitionRef.current.onend = () => {
        if (!speechError) {
          setIsListening(false);
          setAvatarState("idle");
        }
      };
    } else {
      setSpeechError("Speech recognition not supported in your browser");
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="chatgpt-like-app">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <Button onClick={startNewChat} className="new-chat-btn">
            <Plus className="w-4 h-4" />
            New chat
          </Button>
        </div>
        
        <div className="sidebar-content">
          {/* Human Avatar Display */}
          <HumanAvatar />

          {/* Language Selection */}
          <div className="language-section">
            <label className="section-label">
              <Languages className="w-4 h-4" />
              Response Language
            </label>
            <select 
              value={currentLanguage} 
              onChange={(e) => setCurrentLanguage(e.target.value)}
              className="language-select"
            >
              {languageOptions.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Voice Controls */}
          <div className="voice-section">
            <label className="section-label">
              <Mic className="w-4 h-4" />
              Voice Controls
            </label>
            <div className="voice-buttons">
              <Button
                onClick={toggleSpeechRecognition}
                className={`voice-btn ${isListening ? 'listening' : ''}`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {isListening ? 'Stop Listening' : 'Start Voice Input'}
              </Button>
              <Button
                onClick={stopSpeaking}
                variant="outline"
                className="stop-btn"
                disabled={!isSpeaking}
              >
                <VolumeX className="w-4 h-4" />
                Stop Speaking
              </Button>
            </div>
            {speechError && (
              <div className="error-message">
                {speechError}
              </div>
            )}
          </div>

          {/* Avatar Mood Settings */}
          <div className="mood-section">
            <label className="section-label">
              <Settings className="w-4 h-4" />
              Assistant Mood
            </label>
            <div className="mood-buttons">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAvatarExpression("happy")}
                className={avatarExpression === "happy" ? "active" : ""}
              >
                😊 Friendly
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAvatarExpression("concerned")}
                className={avatarExpression === "concerned" ? "active" : ""}
              >
                🤔 Professional
              </Button>
             
            </div>
          </div>

          {/* Quick Questions */}
          <div className="quick-questions-section">
            <label className="section-label">
              <MessageSquare className="w-4 h-4" />
              Quick Questions ({getLanguageName(currentLanguage)})
            </label>
            <div className="questions-list">
              {quickQuestions
                .filter(q => q.language === currentLanguage)
                .map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleSendMessage(question.text)}
                    className="question-btn"
                  >
                    <span className="question-icon">
                      {getCategoryIcon(question.category)}
                    </span>
                    {question.text}
                  </button>
                ))}
            </div>
          </div>

          {/* Safety Tip */}
          <div className="safety-tip">
            <Headphones className="w-4 h-4" />
            <p>Always report near-misses and unsafe conditions immediately. Prevention is better than cure!</p>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="main-content">
        {/* Header */}
        <header className="chat-header">
          <div className="header-left">
            <div className="avatar-container">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-green-100">
                  <User className="w-4 h-4 text-green-600" />
                </AvatarFallback>
              </Avatar>
            </div>
            <div>
              <h1>SafetyAI Assistant</h1>
              <p>Multilingual safety guidance • {getLanguageName(currentLanguage)}</p>
            </div>
          </div>
          <div className="header-right">
            <Badge variant="secondary" className="online-badge">
              <div className={`online-dot ${avatarState === 'idle' ? 'online' : 'busy'}`}></div>
              {avatarState === 'idle' ? 'Online' : 'Busy'}
            </Badge>
          </div>
        </header>

        {/* Messages Container */}
        <div className="messages-container">
          <div className="messages-wrapper">
            {messages.map((message) => (
              <div key={message.id} className={`message ${message.type}`}>
                <div className="message-avatar">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className={message.type === "user" ? "bg-blue-100" : "bg-green-100"}>
                      {message.type === "user" ? 
                        <User className="w-4 h-4 text-blue-600" /> : 
                        <User className="w-4 h-4 text-green-600" />
                      }
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="message-content">
                  <div className="message-bubble">
                    <p>{message.content}</p>
                    <div className="message-footer">
                      <span className="timestamp">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {message.type === "bot" && message.category && (
                        <span className={`category-badge ${getCategoryColor(message.category)}`}>
                          {getCategoryIcon(message.category)}
                          {message.category}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="message bot typing">
                <div className="message-avatar">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-green-100">
                      <User className="w-4 h-4 text-green-600" />
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="message-content">
                  <div className="typing-indicator">
                    <div className="typing-dots">
                      <div className="dot"></div>
                      <div className="dot"></div>
                      <div className="dot"></div>
                    </div>
                    <span>Safety Assistant is thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="input-container">
          <div className="input-wrapper">
            <div className="input-box">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={`Ask about safety procedures in ${getLanguageName(currentLanguage)}...`}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="message-input"
              />
              <div className="input-actions">
                <Button
                  onClick={toggleSpeechRecognition}
                  variant="ghost"
                  size="icon"
                  className={`voice-btn ${isListening ? 'listening' : ''}`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </Button>
                <Button 
                  onClick={() => handleSendMessage()} 
                  disabled={!inputMessage.trim()}
                  className="send-btn"
                  size="icon"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="input-footer">
              <p className="disclaimer">
                SafetyAI can make mistakes. Always verify critical safety information with certified professionals.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}