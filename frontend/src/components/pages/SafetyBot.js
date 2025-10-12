import { useState, useRef, useEffect } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import VideoAvatar from '../VideoAvatar';
import { Avatar, AvatarFallback } from "../ui/avatar";
import { 
  Bot, Send, Mic, MicOff, Volume2, Shield, AlertTriangle, 
  CheckCircle, User, Zap, VolumeX, Video, VideoOff, Settings,
  MessageSquare, Headphones, Languages, Plus, RefreshCw
} from "lucide-react";
import "./Safety.css";

// Complete translations for all 7 languages
const translations = {
  en: {
    title: "SafetyAI Assistant",
    subtitle: "Workplace Safety Expert",
    newChat: "New chat",
    responseLanguage: "Response Language",
    voiceControls: "Voice Controls",
    listening: "Listening...",
    stopListening: "Stop Listening",
    startVoiceInput: "Start Voice Input",
    stopSpeaking: "Stop Speaking",
    askAbout: "Ask about workplace safety",
    placeholder: "Ask any workplace safety question...",
    analyzing: "Analyzing your safety question...",
    online: "Online",
    busy: "Busy",
    speaking: "Speaking",
    ready: "Ready",
    workplaceSafety: "PPE, emergency procedures, risk assessments, safety protocols.",
    safetyTip: "Ask about workplace safety:",
    disclaimer: "Ask me anything about workplace safety for expert guidance.",
    microphoneAccess: "Microphone access is blocked. Please allow microphone permissions.",
    noSpeech: "No speech detected. Please speak clearly after clicking the microphone.",
    permissionDenied: "Microphone permission denied. Please allow microphone access.",
    voiceError: "Voice input error. Please try again.",
    notSupported: "Speech recognition not supported. Use Chrome or Edge for best experience.",
    initialMessage: "Hello! I'm SafetyAI, your workplace safety assistant. I can help with safety protocols, PPE, emergency procedures, and risk assessments in multiple languages.",
    greetingResponse: "Hello! I'm SafetyAI. Ask me about workplace safety - PPE, emergency procedures, risk assessments, or safety protocols.",
    nonSafetyResponse: "I specialize in workplace safety topics like PPE, emergency procedures, and risk assessments. Please ask about worker safety, equipment, or safety protocols."
  },
  hi: {
    title: "सुरक्षाAI सहायक",
    subtitle: "कार्यस्थल सुरक्षा विशेषज्ञ",
    newChat: "नई चैट",
    responseLanguage: "प्रतिक्रिया भाषा",
    voiceControls: "आवाज़ नियंत्रण",
    listening: "सुन रहा हूं...",
    stopListening: "सुनना बंद करें",
    startVoiceInput: "वॉइस इनपुट शुरू करें",
    stopSpeaking: "बोलना बंद करें",
    askAbout: "कार्यस्थल सुरक्षा के बारे में पूछें",
    placeholder: "कोई कार्यस्थल सुरक्षा प्रश्न पूछें...",
    analyzing: "आपका सुरक्षा प्रश्न विश्लेषण किया जा रहा है...",
    online: "ऑनलाइन",
    busy: "व्यस्त",
    speaking: "बोल रहा है",
    ready: "तैयार",
    workplaceSafety: "PPE, आपातकालीन प्रक्रियाएं, जोखिम आकलन, सुरक्षा प्रोटोकॉल।",
    safetyTip: "कार्यस्थल सुरक्षा के बारे में पूछें:",
    disclaimer: "विशेषज्ञ मार्गदर्शन के लिए कार्यस्थल सुरक्षा के बारे में कुछ भी पूछें।",
    microphoneAccess: "माइक्रोफोन एक्सेस अवरुद्ध है। कृपया माइक्रोफोन अनुमतियाँ दें।",
    noSpeech: "कोई भाषण का पता नहीं चला। कृपया माइक्रोफोन पर क्लिक करने के बाद स्पष्ट बोलें।",
    permissionDenied: "माइक्रोफोन अनुमति अस्वीकृत। कृपया माइक्रोफोन एक्सेस की अनुमति दें।",
    voiceError: "वॉइस इनपुट त्रुटि। कृपया पुनः प्रयास करें।",
    notSupported: "स्पीच रिकग्निशन समर्थित नहीं है। बेहतर अनुभव के लिए क्रोम या एज का उपयोग करें।",
    initialMessage: "नमस्ते! मैं SafetyAI हूं, आपका कार्यस्थल सुरक्षा सहायक। मैं कई भाषाओं में सुरक्षा प्रोटोकॉल, PPE, आपातकालीन प्रक्रियाओं और जोखिम आकलन में मदद कर सकता हूं।",
    greetingResponse: "नमस्ते! मैं SafetyAI हूं। मुझसे कार्यस्थल सुरक्षा - PPE, आपातकालीन प्रक्रियाएं, जोखिम आकलन, या सुरक्षा प्रोटोकॉल के बारे में पूछें।",
    nonSafetyResponse: "मैं कार्यस्थल सुरक्षा विषयों जैसे PPE, आपातकालीन प्रक्रियाओं और जोखिम आकलन में विशेषज्ञ हूं। कृपया श्रमिक सुरक्षा, उपकरण, या सुरक्षा प्रोटोकॉल के बारे में पूछें।"
  },
  te: {
    title: "సేఫ్టీAI అసిస్టెంట్",
    subtitle: "వర్క్ప్లేస్ సేఫ్టీ నిపుణుడు",
    newChat: "కొత్త చాట్",
    responseLanguage: "ప్రతిస్పందన భాష",
    voiceControls: "వాయిస్ నియంత్రణలు",
    listening: "వినడం...",
    stopListening: "వినడం ఆపండి",
    startVoiceInput: "వాయిస్ ఇన్పుట్ ప్రారంభించండి",
    stopSpeaking: "మాట్లాడడం ఆపండి",
    askAbout: "వర్క్ప్లేస్ సేఫ్టీ గురించి అడగండి",
    placeholder: "ఏదైనా వర్క్ప్లేస్ సేఫ్టీ ప్రశ్నను అడగండి...",
    analyzing: "మీ సేఫ్టీ ప్రశ్నను విశ్లేషిస్తున్నాము...",
    online: "ఆన్లైన్",
    busy: "బిజీగా",
    speaking: "మాట్లాడుతోంది",
    ready: "సిద్ధంగా",
    workplaceSafety: "PPE, ఎమర్జెన్సీ విధానాలు, రిస్క్ అసెస్మెంట్స్, సేఫ్టీ ప్రోటోకాల్స్.",
    safetyTip: "వర్క్ప్లేస్ సేఫ్టీ గురించి అడగండి:",
    disclaimer: "నిపుణుని మార్గదర్శకత్వం కోసం వర్క్ప్లేస్ సేఫ్టీ గురించి ఏదైనా అడగండి.",
    microphoneAccess: "మైక్రోఫోన్ యాక్సెస్ బ్లాక్ చేయబడింది. దయచేసి మైక్రోఫోన్ అనుమతులను అనుమతించండి.",
    noSpeech: "స్పీచ్ గుర్తించబడలేదు. దయచేసి మైక్రోఫోన్పై క్లిక్ చేసిన తర్వాత స్పష్టంగా మాట్లాడండి.",
    permissionDenied: "మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. దయచేసి మైక్రోఫోన్ యాక్సెస్ను అనుమతించండి.",
    voiceError: "వాయిస్ ఇన్పుట్ ఎర్రర్. దయచేసి మళ్లీ ప్రయత్నించండి.",
    notSupported: "స్పీచ్ రికగ్నిషన్ సపోర్ట్ చేయబడదు. మెరుగైన అనుభవం కోసం Chrome లేదా Edge ఉపయోగించండి.",
    initialMessage: "హలో! నేను సేఫ్టీAI, మీ వర్క్ప్లేస్ సేఫ్టీ అసిస్టెంట్. నేను బహుళ భాషల్లో సేఫ్టీ ప్రోటోకాల్స్, PPE, ఎమర్జెన్సీ విధానాలు మరియు రిస్క్ అసెస్మెంట్లలో సహాయపడగలను.",
    greetingResponse: "హలో! నేను సేఫ్టీAI. నాతో వర్క్ప్లేస్ సేఫ్టీ - PPE, ఎమర్జెన్సీ విధానాలు, రిస్క్ అసెస్మెంట్లు, లేదా సేఫ్టీ ప్రోటోకాల్స్ గురించి అడగండి.",
    nonSafetyResponse: "నేను PPE, ఎమర్జెన్సీ విధానాలు మరియు రిస్క్ అసెస్మెంట్లు వంటి వర్క్ప్లేస్ సేఫ్టీ విషయాలపై నిపుణుడిని. దయచేసి వర్కర్ సేఫ్టీ, ఉపకరణాలు లేదా సేఫ్టీ ప్రోటోకాల్స్ గురించి అడగండి."
  },
  ta: {
    title: "பாதுகாப்புAI உதவியாளர்",
    subtitle: "பணியிட பாதுகாப்பு நிபுணர்",
    newChat: "புதிய அரட்டை",
    responseLanguage: "பதில் மொழி",
    voiceControls: "குரல் கட்டுப்பாடுகள்",
    listening: "கேட்கிறது...",
    stopListening: "கேட்பதை நிறுத்து",
    startVoiceInput: "குரல் உள்ளீட்டை தொடங்கவும்",
    stopSpeaking: "பேசுவதை நிறுத்து",
    askAbout: "பணியிட பாதுகாப்பைப் பற்றிக் கேளுங்கள்",
    placeholder: "எந்தவொரு பணியிட பாதுகாப்பு கேள்வியையும் கேளுங்கள்...",
    analyzing: "உங்கள் பாதுகாப்பு கேள்வியை பகுப்பாய்வு செய்கிறோம்...",
    online: "ஆன்லைன்",
    busy: "பிஸியாக",
    speaking: "பேசுகிறது",
    ready: "தயார்",
    workplaceSafety: "PPE, அவசர நடைமுறைகள், ஆபத்து மதிப்பீடுகள், பாதுகாப்பு நெறிமுறைகள்.",
    safetyTip: "பணியிட பாதுகாப்பைப் பற்றிக் கேளுங்கள்:",
    disclaimer: "நிபுணர் வழிகாட்டுதலுக்கு பணியிட பாதுகாப்பைப் பற்றி எதையும் என்னிடம் கேளுங்கள்.",
    microphoneAccess: "மைக்ரோஃபோன் அணுகல் தடுக்கப்பட்டது. தயவுசெய்து மைக்ரோஃபோன் அனுமதிகளை அனுமதிக்கவும்.",
    noSpeech: "பேச்சு கண்டறியப்படவில்லை. மைக்ரோஃபோனைக் கிளிக் செய்த பிறகு தெளிவாகப் பேசவும்.",
    permissionDenied: "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. தயவுசெய்து மைக்ரோஃபோன் அணுகலை அனுமதிக்கவும்.",
    voiceError: "குரல் உள்ளீடு பிழை. தயவு செய்து மீண்டும் முயற்சிக்கவும்.",
    notSupported: "பேச்சு அங்கீகாரம் ஆதரிக்கப்படவில்லை. சிறந்த அனுபவத்திற்கு Chrome அல்லது Edge பயன்படுத்தவும்.",
    initialMessage: "வணக்கம்! நான் SafetyAI, உங்கள் பணியிட பாதுகாப்பு உதவியாளர். பல மொழிகளில் பாதுகாப்பு நெறிமுறைகள், PPE, அவசர நடைமுறைகள் மற்றும் ஆபத்து மதிப்பீடுகளில் நான் உதவ முடியும்.",
    greetingResponse: "வணக்கம்! நான் SafetyAI. பணியிட பாதுகாப்பு - PPE, அவசர நடைமுறைகள், ஆபத்து மதிப்பீடுகள் அல்லது பாதுகாப்பு நெறிமுறைகள் பற்றி என்னிடம் கேளுங்கள்.",
    nonSafetyResponse: "PPE, அவசர நடைமுறைகள் மற்றும் ஆபத்து மதிப்பீடுகள் போன்ற பணியிட பாதுகாப்பு தலைப்புகளில் நான் நிபுணத்துவம் பெற்றவன். தயவுசெய்து தொழிலாளர் பாதுகாப்பு, உபகரணங்கள் அல்லது பாதுகாப்பு நெறிமுறைகள் பற்றி கேளுங்கள்."
  },
  kn: {
    title: "ಸುರಕ್ಷತೆAI ಸಹಾಯಕ",
    subtitle: "ಕಾರ್ಯಸ್ಥಳ ಸುರಕ್ಷತಾ ತಜ್ಞ",
    newChat: "ಹೊಸ ಚಾಟ್",
    responseLanguage: "ಪ್ರತಿಕ್ರಿಯೆ ಭಾಷೆ",
    voiceControls: "ಧ್ವನಿ ನಿಯಂತ್ರಣಗಳು",
    listening: "ಕೇಳುತ್ತಿದೆ...",
    stopListening: "ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಿ",
    startVoiceInput: "ಧ್ವನಿ ಇನ್ಪುಟ್ ಪ್ರಾರಂಭಿಸಿ",
    stopSpeaking: "ಮಾತನಾಡುವುದನ್ನು ನಿಲ್ಲಿಸಿ",
    askAbout: "ಕಾರ್ಯಸ್ಥಳ ಸುರಕ್ಷತೆಯ ಬಗ್ಗೆ ಕೇಳಿ",
    placeholder: "ಯಾವುದೇ ಕಾರ್ಯಸ್ಥಳ ಸುರಕ್ಷತಾ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ...",
    analyzing: "ನಿಮ್ಮ ಸುರಕ್ಷತಾ ಪ್ರಶ್ನೆಯನ್ನು ವಿಶ್ಲೇಷಿಸುತ್ತಿದೆ...",
    online: "ಆನ್‌ಲೈನ್",
    busy: "ಬಿಜಿ",
    speaking: "ಮಾತನಾಡುತ್ತಿದೆ",
    ready: "ಸಿದ್ಧ",
    workplaceSafety: "PPE, ತುರ್ತು ವಿಧಾನಗಳು, ಅಪಾಯ ಮೌಲ್ಯಮಾಪನಗಳು, ಸುರಕ್ಷತಾ ಪ್ರೋಟೋಕಾಲ್ಗಳು.",
    safetyTip: "ಕಾರ್ಯಸ್ಥಳ ಸುರಕ್ಷತೆಯ ಬಗ್ಗೆ ಕೇಳಿ:",
    disclaimer: "ತಜ್ಞ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ಕಾರ್ಯಸ್ಥಳ ಸುರಕ್ಷತೆಯ ಬಗ್ಗೆ ಏನಾದರೂ ಕೇಳಿ.",
    microphoneAccess: "ಮೈಕ್ರೋಫೋನ್ ಪ್ರವೇಶ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿಗಳನ್ನು ಅನುಮತಿಸಿ.",
    noSpeech: "ಭಾಷಣ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೈಕ್ರೋಫೋನ್ ಕ್ಲಿಕ್ ಮಾಡಿದ ನಂತರ ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ.",
    permissionDenied: "ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಮೈಕ್ರೋಫೋನ್ ಪ್ರವೇಶವನ್ನು ಅನುಮತಿಸಿ.",
    voiceError: "ಧ್ವನಿ ಇನ್ಪುಟ್ ದೋಷ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    notSupported: "ಭಾಷಣ ಗುರುತಿಸುವಿಕೆ ಬೆಂಬಲಿಸಲಾಗುವುದಿಲ್ಲ. ಉತ್ತಮ ಅನುಭವಕ್ಕಾಗಿ Chrome ಅಥವಾ Edge ಬಳಸಿ.",
    initialMessage: "ನಮಸ್ಕಾರ! ನಾನು SafetyAI, ನಿಮ್ಮ ಕಾರ್ಯಸ್ಥಳ ಸುರಕ್ಷತಾ ಸಹಾಯಕ. ನಾನು ಬಹುಭಾಷೆಗಳಲ್ಲಿ ಸುರಕ್ಷತಾ ಪ್ರೋಟೋಕಾಲ್ಗಳು, PPE, ತುರ್ತು ವಿಧಾನಗಳು ಮತ್ತು ಅಪಾಯ ಮೌಲ್ಯಮಾಪನಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ.",
    greetingResponse: "ನಮಸ್ಕಾರ! ನಾನು SafetyAI. ಕಾರ್ಯಸ್ಥಳ ಸುರಕ್ಷತೆ - PPE, ತುರ್ತು ವಿಧಾನಗಳು, ಅಪಾಯ ಮೌಲ್ಯಮಾಪನಗಳು, ಅಥವಾ ಸುರಕ್ಷತಾ ಪ್ರೋಟೋಕಾಲ್ಗಳ ಬಗ್ಗೆ ನನ್ನನ್ನು ಕೇಳಿ.",
    nonSafetyResponse: "ನಾನು PPE, ತುರ್ತು ವಿಧಾನಗಳು ಮತ್ತು ಅಪಾಯ ಮೌಲ್ಯಮಾಪನಗಳಂತಹ ಕಾರ್ಯಸ್ಥಳ ಸುರಕ್ಷತಾ ವಿಷಯಗಳಲ್ಲಿ ನಿಪುಣನಾಗಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ಕಾರ್ಮಿಕ ಸುರಕ್ಷತೆ, ಉಪಕರಣಗಳು ಅಥವಾ ಸುರಕ್ಷತಾ ಪ್ರೋಟೋಕಾಲ್ಗಳ ಬಗ್ಗೆ ಕೇಳಿ."
  },
  mr: {
    title: "सुरक्षाAI सहाय्यक",
    subtitle: "कार्यस्थळ सुरक्षा तज्ज्ञ",
    newChat: "नवीन संभाषण",
    responseLanguage: "प्रतिसाद भाषा",
    voiceControls: "व्हॉइस नियंत्रणे",
    listening: "ऐकत आहे...",
    stopListening: "ऐकणे थांबवा",
    startVoiceInput: "व्हॉइस इनपुट सुरू करा",
    stopSpeaking: "बोलणे थांबवा",
    askAbout: "कार्यस्थळ सुरक्षेबद्दल विचारा",
    placeholder: "कोणताही कार्यस्थळ सुरक्षा प्रश्न विचारा...",
    analyzing: "तुमचा सुरक्षा प्रश्न विश्लेषित केला जात आहे...",
    online: "ऑनलाइन",
    busy: "व्यस्त",
    speaking: "बोलत आहे",
    ready: "तयार",
    workplaceSafety: "PPE, आणीबाणी प्रक्रिया, धोका मूल्यांकन, सुरक्षा प्रोटोकॉल.",
    safetyTip: "कार्यस्थळ सुरक्षेबद्दल विचारा:",
    disclaimer: "तज्ज्ञ मार्गदर्शनासाठी कार्यस्थळ सुरक्षेबद्दल काहीही विचारा.",
    microphoneAccess: "मायक्रोफोन प्रवेश अवरोधित केला आहे. कृपया मायक्रोफोन परवानग्या द्या.",
    noSpeech: "कोणतेही भाषण आढळले नाही. कृपया मायक्रोफोन वर क्लिक केल्यानंतर स्पष्ट बोला.",
    permissionDenied: "मायक्रोफोन परवानगी नाकारली. कृपया मायक्रोफोन प्रवेश परवानगी द्या.",
    voiceError: "व्हॉइस इनपुट त्रुटी. कृपया पुन्हा प्रयत्न करा.",
    notSupported: "स्पीच ओळख समर्थित नाही. चांगल्या अनुभवासाठी Chrome किंवा Edge वापरा.",
    initialMessage: "नमस्कार! मी SafetyAI, तुमचा कार्यस्थळ सुरक्षा सहाय्यक. मी अनेक भाषांमध्ये सुरक्षा प्रोटोकॉल, PPE, आणीबाणी प्रक्रिया आणि धोका मूल्यांकनांमध्ये मदत करू शकतो.",
    greetingResponse: "नमस्कार! मी SafetyAI. कार्यस्थळ सुरक्षा - PPE, आणीबाणी प्रक्रिया, धोका मूल्यांकने, किंवा सुरक्षा प्रोटोकॉल बद्दल मला विचारा.",
    nonSafetyResponse: "मी PPE, आणीबाणी प्रक्रिया आणि धोका मूल्यांकन यांसारख्या कार्यस्थळ सुरक्षा विषयांमध्ये तज्ज्ञ आहे. कृपया कामगार सुरक्षा, उपकरणे किंवा सुरक्षा प्रोटोकॉल बद्दल विचारा."
  },
  bn: {
    title: "সেফটিAI অ্যাসিস্ট্যান্ট",
    subtitle: "কর্মক্ষেত্র নিরাপত্তা বিশেষজ্ঞ",
    newChat: "নতুন চ্যাট",
    responseLanguage: "প্রতিক্রিয়া ভাষা",
    voiceControls: "ভয়েস কন্ট্রোল",
    listening: "শুনছি...",
    stopListening: "শোনা বন্ধ করুন",
    startVoiceInput: "ভয়েস ইনপুট শুরু করুন",
    stopSpeaking: "বক্তৃতা বন্ধ করুন",
    askAbout: "কর্মক্ষেত্রের নিরাপত্তা সম্পর্কে জিজ্ঞাসা করুন",
    placeholder: "কোনো কর্মক্ষেত্র নিরাপত্তা প্রশ্ন জিজ্ঞাসা করুন...",
    analyzing: "আপনার নিরাপত্তা প্রশ্ন বিশ্লেষণ করা হচ্ছে...",
    online: "অনলাইন",
    busy: "ব্যস্ত",
    speaking: "বক্তৃতা দিচ্ছে",
    ready: "প্রস্তুত",
    workplaceSafety: "PPE, জরুরী পদ্ধতি, ঝুঁকি মূল্যায়ন, নিরাপত্তা প্রোটোকল।",
    safetyTip: "কর্মক্ষেত্রের নিরাপত্তা সম্পর্কে জিজ্ঞাসা করুন:",
    disclaimer: "বিশেষজ্ঞ নির্দেশনার জন্য কর্মক্ষেত্রের নিরাপত্তা সম্পর্কে আমাকে কিছু জিজ্ঞাসা করুন।",
    microphoneAccess: "মাইক্রোফোন অ্যাক্সেস ব্লক করা আছে। দয়া করে মাইক্রোফোন অনুমতি দিন।",
    noSpeech: "কোনো বক্তৃতা শনাক্ত করা যায়নি। দয়া করে মাইক্রোফোন ক্লিক করার পর স্পষ্টভাবে কথা বলুন।",
    permissionDenied: "মাইক্রোফোন অনুমতি অস্বীকৃত। দয়া করে মাইক্রোফোন অ্যাক্সেস অনুমতি দিন।",
    voiceError: "ভয়েস ইনপুট ত্রুটি। দয়া করে আবার চেষ্টা করুন।",
    notSupported: "স্পিচ রিকগনিশন সমর্থিত নয়।更好的体验的 Chrome বা Edge ব্যবহার করুন।",
    initialMessage: "হ্যালো! আমি SafetyAI, আপনার কর্মক্ষেত্র নিরাপত্তা সহকারী। আমি একাধিক ভাষায় নিরাপত্তা প্রোটোকল, PPE, জরুরী পদ্ধতি এবং ঝুঁকি মূল্যায়নে সাহায্য করতে পারি।",
    greetingResponse: "হ্যালো! আমি SafetyAI। আমাকে কর্মক্ষেত্রের নিরাপত্তা সম্পর্কে জিজ্ঞাসা করুন - PPE, জরুরী পদ্ধতি, ঝুঁকি মূল্যায়ন, বা নিরাপত্তা প্রোটোকল।",
    nonSafetyResponse: "আমি PPE, জরুরী পদ্ধতি এবং ঝুঁকি মূল্যায়নের মতো কর্মক্ষেত্র নিরাপত্তা বিষয়ে বিশেষজ্ঞ। দয়া করে কর্মী নিরাপত্তা, সরঞ্জাম, বা নিরাপত্তা প্রোটোকল সম্পর্কে জিজ্ঞাসা করুন।"
  }
};

export default function SafetyBot() {
  const [messages, setMessages] = useState([
    {
      id: "1",
      type: "bot",
      content: translations.en.initialMessage,
      timestamp: new Date(),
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

  const [avatarState, setAvatarState] = useState("idle");
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);

  // Translation helper function
  const t = (key) => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  };

  // Translation function with proper environment variable
  const translateText = async (text, targetLang) => {
    if (!text || targetLang === "en") return text;
    
    try {
      const apiKey = process.env.REACT_APP_TRANSLATE_API_KEY;
      if (!apiKey) {
        console.error("Translation API key not found");
        return text;
      }
      
      const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;
      
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          q: text, 
          target: targetLang,
          format: "text"
        })
      });

      if (!response.ok) {
        throw new Error(`Translation API error: ${response.status}`);
      }

      const data = await response.json();
      if (data.data?.translations?.[0]?.translatedText) {
        return data.data.translations[0].translatedText;
      }
      return text;
    } catch (error) {
      console.error("Translation error:", error);
      return text;
    }
  };

  // Gemini configuration
  const GROQ_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
  const DEFAULT_GEMINI_MODEL = "gemini-2.0-flash";
  const CONFIGURED_GEMINI_MODEL = (process.env.REACT_APP_GEMINI_MODEL || process.env.NEXT_PUBLIC_GEMINI_MODEL || "").trim();
  const GROQ_MODEL = CONFIGURED_GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const GEMINI_MODEL_CANDIDATES = Array.from(new Set([
    GROQ_MODEL,
    DEFAULT_GEMINI_MODEL,
    "gemini-2.0-flash"
  ]));
  const GROQ_API_URL_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

  const languageOptions = [
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "hi", name: "Hindi", flag: "🇮🇳" },
    { code: "te", name: "Telugu", flag: "🇮🇳" },
    { code: "ta", name: "Tamil", flag: "🇮🇳" },
    { code: "kn", name: "Kannada", flag: "🇮🇳" },
    { code: "mr", name: "Marathi", flag: "🇮🇳" },
    { code: "bn", name: "Bengali", flag: "🇮🇳" },
  ];

  const getLanguageName = (code) => {
    return languageOptions.find(lang => lang.code === code)?.name || "English";
  };

  // Enhanced language detection with better Marathi identification
  const detectLanguage = (text) => {
    const trimmedText = text.trim();
    
    // Specific Marathi patterns and words
    const marathiPatterns = [
      'मी', 'तू', 'तो', 'ती', 'आहे', 'आहोत', 'काय', 'कसे', 'कसा', 'कशी', 
      'कुठे', 'कोण', 'का', 'मराठी', 'महाराष्ट्र', 'झाला', 'झाले', 'झाली',
      'आम्ही', 'तुम्ही', 'त्यांनी', 'जातो', 'येतो', 'बघतो', 'करतो', 'असतो',
      'ठिकाणी', 'खबरदाऱ्या', 'घ्याव्यात', 'अपघात', 'टाळण्यासाठी', 'कामाच्या',
      'वाटेत', 'माहिती', 'सांगा', 'मुलांना', 'घरी', 'बाहेर', 'आत', 'फार',
      'चांगले', 'वाईट', 'लहान', 'मोठे', 'जुनं', 'नवीन', 'जेवण', 'झोप'
    ];
    
    const hindiPatterns = [
      'मैं', 'तुम', 'वह', 'यह', 'है', 'हैं', 'क्या', 'कैसे', 'कहाँ', 'कौन',
      'हिंदी', 'भारत', 'जाता', 'आता', 'देखता', 'करता', 'होता', 'था', 'थी',
      'कार्यस्थल', 'दुर्घटना', 'बचने', 'नियमों', 'पालन', 'उपकरण', 'सुरक्षा',
      'कर्मचारी', 'प्रशिक्षण', 'आपातकाल', 'अग्निशामक', 'प्राथमिक', 'चिकित्सा'
    ];

    // Count matches for each language
    let marathiScore = 0;
    let hindiScore = 0;

    marathiPatterns.forEach(pattern => {
      if (trimmedText.includes(pattern)) marathiScore++;
    });

    hindiPatterns.forEach(pattern => {
      if (trimmedText.includes(pattern)) hindiScore++;
    });

    console.log(`Language detection - Marathi: ${marathiScore}, Hindi: ${hindiScore}, Text: ${trimmedText}`);

    // If clear Marathi patterns detected, return Marathi
    if (marathiScore > hindiScore && marathiScore > 0) {
      return "mr";
    }

    // If equal scores but has Marathi-specific words, prefer Marathi
    if (marathiScore === hindiScore && marathiScore > 0) {
      if (/(आहोत|कसा|कशी|मराठी|ठिकाण|खबरदार|घ्याव|टाळण)/.test(trimmedText)) {
        return "mr";
      }
    }

    // Devanagari script detection
    if (/[\u0915-\u0945\u0950-\u097F]/.test(text)) {
      // Additional Marathi-specific character and word checks
      if (/(ळ|क्ष|ज्ञ|श्र|झाल|आहोत|कसा|कशी|कोणती|मराठी|ठिकाण|खबरदार|घ्याव|टाळण)/.test(text)) {
        return "mr";
      }
      // If no clear distinction but has Marathi words, return Marathi
      if (marathiScore > 0) return "mr";
      return "hi";
    }
    
    if (/[\u0C00-\u0C7F]/.test(text)) return "te";
    if (/[\u0B80-\u0BFF]/.test(text)) return "ta";
    if (/[\u0C80-\u0CFF]/.test(text)) return "kn";
    if (/[\u0980-\u09FF]/.test(text)) return "bn";
    return "en";
  };

  // Detect completely unrelated questions
  const isCompletelyUnrelated = (question) => {
    const questionLower = question.toLowerCase();
    
    const unrelatedTopics = [
      // Entertainment
      'dance', 'dancing', 'sing', 'singing', 'music', 'movie', 'film', 'song',
      'entertainment', 'party', 'celebrity', 'actor', 'actress', 'bollywood',
      'नृत्य', 'नाच', 'गाना', 'गायन', 'संगीत', 'फिल्म', 'मूवी', 'गीत',
      'मनोरंजन', 'पार्टी', 'सितारा', 'अभिनेता', 'अभिनेत्री',
      
      // Sports
      'cricket', 'football', 'soccer', 'game', 'sports', 'player', 'team',
      'match', 'tournament', 'olympics', 'world cup',
      'क्रिकेट', 'फुटबॉल', 'खेल', 'खिलाड़ी', 'टीम', 'मैच', 'टूर्नामेंट',
      
      // Personal/Relationships
      'love', 'marriage', 'dating', 'relationship', 'girlfriend', 'boyfriend',
      'romance', 'breakup', 'family', 'personal',
      'प्यार', 'शादी', 'डेटिंग', 'रिश्ता', 'प्रेमिका', 'प्रेमी',
      'रोमांस', 'ब्रेकअप', 'परिवार', 'व्यक्तिगत',
      
      // Food/Cooking
      'recipe', 'cooking', 'food', 'restaurant', 'cook', 'meal', 'dish',
      'खाना', 'पकाना', 'भोजन', 'रेस्तरां', 'व्यंजन', 'भोज',
      
      // Shopping/Fashion
      'shopping', 'fashion', 'clothes', 'dress', 'shoes', 'buy', 'purchase',
      'खरीदारी', 'फैशन', 'कपड़े', 'पोशाक', 'जूते', 'खरीद', 'क्रय',
      
      // Politics/Religion
      'politics', 'religion', 'god', 'prayer', 'worship', 'government',
      'राजनीति', 'धर्म', 'भगवान', 'प्रार्थना', 'पूजा', 'सरकार'
    ];

    return unrelatedTopics.some(topic => questionLower.includes(topic));
  };

  const isSimpleGreeting = (message) => {
    const greetings = [
      'hello', 'hi', 'hey', 'hola', 'namaste', 'good morning', 'good afternoon', 'good evening',
      'नमस्ते', 'हैलो', 'हेलो', 'नमस्कार', 'सुप्रभात', 'शुभ संध्या'
    ];
    return greetings.some(greeting => message.toLowerCase().includes(greeting));
  };

  const getGreetingResponse = async (language) => {
    const response = t('greetingResponse');
    if (language === "en") return response;
    return await translateText(response, language);
  };

  // Get concise non-safety response
  const getNonSafetyResponse = async (language) => {
    const response = t('nonSafetyResponse');
    if (language === "en") return response;
    return await translateText(response, language);
  };

  // Improved Groq API call with strict language enforcement
  const getGroqResponse = async (userMessage, languageName, languageCode) => {
    try {
      const prompt = `As a workplace safety expert, provide a concise response (max 80 words) in ${languageName} to this workplace safety question: "${userMessage}".

CRITICAL LANGUAGE INSTRUCTIONS:
- You MUST respond in ${languageName} language ONLY
- Do NOT mix languages or use English
- Use proper ${languageName} grammar and vocabulary
- Keep response under 80 words
- Focus on practical workplace safety advice
- Provide actionable safety guidance
- Follow OSHA standards and best practices

Provide direct safety advice in ${languageName}:`;

      if (!GROQ_API_KEY) {
        throw new Error("Missing Gemini API key.");
      }

      const payload = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 150,
          topP: 0.8
        }
      };

      let lastError = null;

      for (const modelId of GEMINI_MODEL_CANDIDATES) {
        const targetModel = modelId.trim();
        if (!targetModel) continue;

        const isGoogleApiKey = GROQ_API_KEY.startsWith("AIza");
        const requestUrl = `${GROQ_API_URL_BASE}/${targetModel}:generateContent${
          isGoogleApiKey ? `?key=${GROQ_API_KEY}` : ""
        }`;

        const headers = { "Content-Type": "application/json" };
        if (!isGoogleApiKey) headers["Authorization"] = `Bearer ${GROQ_API_KEY}`;

        try {
          const response = await fetch(requestUrl, {
            method: "POST",
            headers,
            body: JSON.stringify(payload),
            mode: "cors"
          });

          if (!response.ok) {
            const errorPayload = await response.json().catch(() => null);
            const apiErrorMessage = errorPayload?.error?.message;
            const composed = `Gemini request to ${targetModel} failed (${response.status}${
              apiErrorMessage ? `: ${apiErrorMessage}` : ""
            })`;
            lastError = new Error(composed);
            if (response.status === 404) continue;
            throw lastError;
          }

          const data = await response.json();
          const parts = data?.candidates?.[0]?.content?.parts || [];
          let text = parts
            .map(p => p.text || (p.inlineData?.data ? atob(p.inlineData.data) : ""))
            .filter(Boolean)
            .join("\n");

          if (!text) {
            lastError = new Error(`Gemini response from ${targetModel} had no text content`);
            continue;
          }

          return text.trim();
        } catch (err) {
          lastError = err;
          console.error("Gemini call error", err);
          continue;
        }
      }

      throw lastError || new Error("All Gemini model attempts failed");
    } catch (error) {
      console.error("Groq API error:", error);
      return getEnhancedDynamicResponse(userMessage, languageCode);
    }
  };

  // Simplified dynamic safety responses - only English, translation API handles the rest
  const getEnhancedDynamicResponse = async (question, language) => {
    const questionLower = question.toLowerCase().trim();
    
    const safetyTopics = {
      accident: {
        keywords: ['accident', 'incident', 'injured', 'hurt', 'emergency', 'first aid'],
        response: `For workplace accidents: Secure area, provide first aid if trained, call emergency services, report to supervisor, document incident. Prioritize safety and follow emergency plans.`
      },
      ppe: {
        keywords: ['ppe', 'equipment', 'protective', 'helmet', 'gloves', 'goggles', 'mask'],
        response: `PPE essentials: Assess hazards first. Use appropriate protection - eye, hearing, respiratory, clothing, footwear. Ensure proper fit and maintenance. Train employees on correct usage.`
      },
      emergency: {
        keywords: ['emergency', 'evacuation', 'fire', 'alarm', 'spill', 'rescue'],
        response: `Emergency procedures: Know evacuation routes and assembly points. Maintain emergency equipment. Conduct regular drills. Immediate reporting and clear communication are vital.`
      },
      general: {
        keywords: ['safety', 'risk', 'hazard', 'prevention', 'protocol'],
        response: `Workplace safety: Conduct risk assessments before work. Implement safety controls, use proper equipment, follow protocols. Report hazards immediately. Regular training ensures safe environment.`
      }
    };

    // Find the best matching topic
    let bestTopic = 'general';
    let maxScore = 0;

    Object.entries(safetyTopics).forEach(([topic, data]) => {
      const score = data.keywords.filter(keyword => 
        questionLower.includes(keyword.toLowerCase())
      ).length;
      
      if (score > maxScore) {
        maxScore = score;
        bestTopic = topic;
      }
    });

    const response = safetyTopics[bestTopic].response;
    
    // Translate if needed
    if (language === "en") return response;
    return await translateText(response, language);
  };

  // Main AI response function - BALANCED APPROACH
  const getAIResponse = async (userMessage, language) => {
    if (isSimpleGreeting(userMessage)) {
      return await getGreetingResponse(language);
    }

    // Check if question is completely unrelated to workplace safety
    if (isCompletelyUnrelated(userMessage)) {
      return await getNonSafetyResponse(language);
    }

    // For safety-related questions, let Gemini handle them directly
    try {
      const languageName = getLanguageName(language);
      const groqResponse = await getGroqResponse(userMessage, languageName, language);
      if (groqResponse && groqResponse.length > 10) {
        return groqResponse;
      }
    } catch (error) {
      console.error("Groq API error:", error);
    }

    return await getEnhancedDynamicResponse(userMessage, language);
  };

  // Speech synthesis with avatar
const speakWithAvatar = (text, language) => {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    console.warn("Speech synthesis not supported");
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const languageMap = {
    en: "en-US", hi: "hi-IN", te: "te-IN", ta: "ta-IN", 
    kn: "kn-IN", mr: "mr-IN", bn: "bn-IN"
  };

  utterance.lang = languageMap[language] || "en-US";
  utterance.rate = 0.9;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const targetLang = languageMap[language] || "en-US";
  const selectedVoice = voices.find(voice => 
    voice.lang.startsWith(targetLang.split('-')[0])
  );

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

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

  const checkMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      setSpeechError(t('microphoneAccess'));
      return false;
    }
  };

  const toggleSpeechRecognition = async () => {
    if (!recognitionRef.current) {
      setSpeechError(t('notSupported'));
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      setAvatarState("idle");
      setSpeechError("");
    } else {
      const hasPermission = await checkMicrophonePermission();
      if (!hasPermission) return;

      setSpeechError("");
      const recognitionLangMap = {
        en: "en-US", hi: "hi-IN", te: "te-IN", ta: "ta-IN", 
        kn: "kn-IN", mr: "mr-IN", bn: "bn-IN"
      };
      
      recognitionRef.current.lang = recognitionLangMap[currentLanguage] || "en-US";
      try {
        recognitionRef.current.start();
        setIsListening(true);
        setAvatarState("listening");
      } catch (error) {
        console.error("Recognition start error:", error);
        setSpeechError(t('voiceError'));
      }
    }
  };

  const handleSendMessage = async (message = inputMessage) => {
    if (!message.trim()) return;

    const detectedLanguage = detectLanguage(message);
    console.log("Detected language:", detectedLanguage, "for message:", message);
    console.log("Current language state:", currentLanguage);
    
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

    try {
      console.log("Processing message in language:", detectedLanguage);
      const botResponse = await getAIResponse(message, detectedLanguage);
      console.log("Bot response received:", botResponse);

      const botMessage = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: botResponse,
        timestamp: new Date(),
        language: detectedLanguage
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
      
      speakWithAvatar(botResponse, detectedLanguage);
    } catch (error) {
      console.error("Error handling message:", error);
      setIsTyping(false);
      setAvatarState("idle");
      
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: `I understand you're asking about workplace safety. Please try rephrasing your question in ${getLanguageName(detectedLanguage)}.`,
        timestamp: new Date(),
        language: detectedLanguage
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  const HumanAvatar = () => {
  return (
    <div className="avatar-section">
      <VideoAvatar 
        isSpeaking={isAvatarSpeaking} 
        currentLanguage={currentLanguage}  // Add this prop
      />
      <div className="avatar-status">
        <Badge variant="secondary" className="status-badge">
          <div className={`status-dot ${isAvatarSpeaking ? 'speaking' : isListening ? 'listening' : 'idle'}`}></div>
          {isAvatarSpeaking ? t('speaking') : isListening ? t('listening') : t('ready')}
        </Badge>
      </div>
    </div>
  );
};

  const startNewChat = () => {
    setMessages([{
      id: "1",
      type: "bot",
      content: t('initialMessage'),
      timestamp: new Date(),
      language: currentLanguage
    }]);
    setAvatarState("idle");
    stopSpeaking();
  };

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setSpeechError(t('notSupported'));
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();

    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.maxAlternatives = 1;

    recognitionRef.current.onstart = () => {
      console.log("Speech recognition started");
      setIsListening(true);
      setAvatarState("listening");
      setSpeechError("");
    };

    recognitionRef.current.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      console.log("Speech recognized:", transcript);
      setInputMessage(transcript);
      handleSendMessage(transcript);
    };

    recognitionRef.current.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      
      if (event.error === 'no-speech') {
        setSpeechError(t('noSpeech'));
      } else if (event.error === 'not-allowed') {
        setSpeechError(t('permissionDenied'));
      } else {
        setSpeechError(`${t('voiceError')}: ${event.error}`);
      }
      setIsListening(false);
      setAvatarState("idle");
    };

    recognitionRef.current.onend = () => {
      console.log("Speech recognition ended");
      setIsListening(false);
      setAvatarState("idle");
    };

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, [currentLanguage]);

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
            {t('newChat')}
          </Button>
        </div>
        
        <div className="sidebar-content">
          <HumanAvatar />

          <div className="language-section">
            <label className="section-label">
              <Languages className="w-4 h-4" />
              {t('responseLanguage')}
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

          <div className="voice-section">
            <label className="section-label">
              <Mic className="w-4 h-4" />
              {t('voiceControls')}
              {isListening && (
                <span className="listening-indicator">
                  <div className="pulse-animation"></div>
                  {t('listening')}
                </span>
              )}
            </label>
            
            <div className="voice-buttons">
              <Button
                onClick={toggleSpeechRecognition}
                className={`voice-btn ${isListening ? 'listening' : ''}`}
                variant={isListening ? "destructive" : "default"}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4" />
                    {t('stopListening')}
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    {t('startVoiceInput')}
                  </>
                )}
              </Button>
              <Button
                onClick={stopSpeaking}
                variant="outline"
                className="stop-btn"
                disabled={!isSpeaking}
              >
                <VolumeX className="w-4 h-4" />
                {t('stopSpeaking')}
              </Button>
            </div>
            
            {speechError && (
              <div className="error-message">
                <AlertTriangle className="w-4 h-4" />
                <span>{speechError}</span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSpeechError("")}
                  className="ml-2"
                >
                  ×
                </Button>
              </div>
            )}
          </div>

          <div className="safety-tip">
            <Shield className="w-4 h-4" />
            <p><strong>{t('safetyTip')}</strong> {t('workplaceSafety')}</p>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="main-content">
        <header className="chat-header">
          <div className="header-left">
            <div className="avatar-container">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-green-100">
                  <Shield className="w-4 h-4 text-green-600" />
                </AvatarFallback>
              </Avatar>
            </div>
            <div>
              <h1>{t('title')}</h1>
              <p>{t('subtitle')} • {getLanguageName(currentLanguage)}</p>
            </div>
          </div>
          <div className="header-right">
            <Badge variant="secondary" className="online-badge">
              <div className={`online-dot ${avatarState === 'idle' ? 'online' : 'busy'}`}></div>
              {avatarState === 'idle' ? t('online') : t('busy')}
            </Badge>
          </div>
        </header>

        <div className="messages-container">
          <div className="messages-wrapper">
            {messages.map((message) => (
              <div key={message.id} className={`message ${message.type}`}>
                <div className="message-avatar">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className={message.type === "user" ? "bg-blue-100" : "bg-green-100"}>
                      {message.type === "user" ? 
                        <User className="w-4 h-4 text-blue-600" /> : 
                        <Shield className="w-4 h-4 text-green-600" />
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
                      <Shield className="w-4 h-4 text-green-600" />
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
                    <span>{t('analyzing')}</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="input-container">
          <div className="input-wrapper">
            <div className="input-box">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={`${t('placeholder')} ${getLanguageName(currentLanguage)}...`}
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
                <Shield className="w-3 h-3 inline mr-1" />
                {t('disclaimer')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}