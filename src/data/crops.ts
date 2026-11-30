import type { CropKey, LangKey, LanguageCode, PriceRange } from '../types/mandi';

export const SAMPLE_PRICES: Record<CropKey, PriceRange> = {
  tomato: { min: 1000, modal: 1150, max: 1250 },
  onion: { min: 1050, modal: 1250, max: 1450 },
  potato: { min: 700, modal: 850, max: 1000 },
  paddy: { min: 1800, modal: 2100, max: 2400 },
  banana: { min: 900, modal: 1100, max: 1350 }
};

export const CROP_NAMES: Record<LangKey, Record<CropKey, string>> = {
  en: { tomato: 'Tomato', onion: 'Onion', potato: 'Potato', paddy: 'Paddy', banana: 'Banana' },
  ta: { tomato: 'தக்காளி', onion: 'வெங்காயம்', potato: 'உருளைக்கிழங்கு', paddy: 'நெல்', banana: 'வாழைப்பழம்' },
  hi: { tomato: 'टमाटर', onion: 'प्याज', potato: 'आलू', paddy: 'धान', banana: 'केला' }
};

export const CROP_ALIASES: Record<CropKey, string[]> = {
  tomato: ['tomato', 'tomatoes', 'தக்காளி', 'thakkali', 'takali', 'टमाटर', 'tamatar'],
  onion: ['onion', 'onions', 'வெங்காயம்', 'vengayam', 'venkayam', 'प्याज', 'pyaz', 'pyaj', 'kanda'],
  potato: ['potato', 'potatoes', 'உருளைக்கிழங்கு', 'urulaikizhangu', 'urulai', 'आलू', 'aloo', 'alu'],
  paddy: ['paddy', 'rice', 'நெல்', 'nel', 'nellu', 'धान', 'dhan', 'dhaan'],
  banana: ['banana', 'bananas', 'வாழைப்பழம்', 'vazhaipazham', 'vazhai', 'केला', 'kela']
};

export const getLangKey = (language: LanguageCode): LangKey =>
  language === 'ta-IN' ? 'ta' : language === 'hi-IN' ? 'hi' : 'en';

export interface TranslationBundle {
  subtitle: string;
  tag: string;
  headlineLine1: string;
  headlineLine2: string;
  description: string;
  start: string;
  listen: string;
  transcribing: string;
  hintDefault: string;
  transcribed: string;
  orDemo: string;
  placeholder: string;
  analyzeBtn: string;
  micUnsupported: string;
  micDenied: string;
  micNoSpeech: string;
  micNoDevice: string;
  micNetwork: string;
  micError: string;
  empty: string;
  missing: string;
  confirm: string;
  low: string;
  below: string;
  fair: string;
  good: string;
  adviceLow: string;
  adviceBelow: string;
  adviceFair: string;
  adviceGood: string;
  saved: string;
  title: string;
  recognizedTitle: string;
  unitLabel: string;
}

export const TRANSLATIONS: Record<LangKey, TranslationBundle> = {
  en: {
    subtitle: 'Your voice. Your price. Your power.',
    tag: 'VOICE-FIRST NEGOTIATION COACH',
    headlineLine1: 'Know your price',
    headlineLine2: 'before you sell.',
    description: "Speak the buyer's offer. Get a price reference and your next move.",
    start: 'Tap to speak',
    listen: 'Listening… tap to stop',
    transcribing: 'Transcribing audio…',
    hintDefault: 'Chrome / Edge microphone · Tap once to start',
    transcribed: 'Voice converted to text. Edit if needed or tap Check this offer.',
    orDemo: 'OR TRY A DEMO',
    placeholder: 'Speak or type anything (e.g. "Hi" or "Tomato, 40 quintal, he is offering 900")…',
    analyzeBtn: 'Check this offer',
    micUnsupported: 'Browser speech recognition is unavailable. Type below or configure WHISPER_API_KEY.',
    micDenied: 'Microphone permission denied. Please allow mic access in browser settings.',
    micNoSpeech: 'No speech detected. Please try speaking closer to the mic.',
    micNoDevice: 'No microphone found. Please connect a microphone.',
    micNetwork: 'Browser speech service unreachable (network error). Check internet or type below.',
    micError: 'Speech recognition could not start. Use a demo phrase or type your offer.',
    empty: 'I could not hear that clearly. Please repeat or use the text box.',
    missing: 'Please include the crop, quantity and buyer offer.',
    confirm: 'Check the offer details before negotiating.',
    low: 'Low',
    below: 'Below fair',
    fair: 'Fair',
    good: 'Good offer',
    adviceLow: 'This is below the sample market minimum. Ask for',
    adviceBelow: 'Try negotiating toward the modal price:',
    adviceFair: 'This offer is within the sample range. You could ask for:',
    adviceGood: 'This looks like a good offer. Consider accepting or asking slightly more.',
    saved: 'Sale saved to this device.',
    title: 'Offer analysis',
    recognizedTitle: 'Recognized text',
    unitLabel: 'quintal'
  },
  ta: {
    subtitle: 'உங்கள் குரல். உங்கள் விலை. உங்கள் பலம்.',
    tag: 'குரல் வழி பேச்சுவார்த்தை உதவியாளர்',
    headlineLine1: 'விற்கும் முன்',
    headlineLine2: 'உங்கள் விலையை அறியுங்கள்.',
    description: 'வாங்குபவரின் விலையைச் சொல்லுங்கள். சந்தை குறிப்பு மற்றும் அடுத்த வழியைப் பெறுங்கள்.',
    start: 'பேச தொடங்கு',
    listen: 'கேட்கிறது… நிறுத்த தட்டவும்',
    transcribing: 'ஒலியை உரையாக்குகிறது…',
    hintDefault: 'Chrome / Edge மைக்ரோஃபோன் · தொடங்க தட்டவும்',
    transcribed: 'குரல் உரையாக மாற்றப்பட்டது. தேவைப்பட்டால் திருத்தி சரிபார்க்கவும்.',
    orDemo: 'அல்லது டெமோவை முயற்சிக்கவும்',
    placeholder: 'எதையும் பேசவும் அல்லது தட்டச்சு செய்யவும் (எ.கா. "தக்காளி 40 குவிண்டால் 900")…',
    analyzeBtn: 'விலையைச் சரிபார்க்கவும்',
    micUnsupported: 'இந்த உலாவியில் குரல் அங்கீகாரம் இல்லை. தட்டச்சு செய்யவும் அல்லது WHISPER_API_KEY அமைக்கவும்.',
    micDenied: 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்பில் அனுமதிக்கவும்.',
    micNoSpeech: 'பேச்சு கேட்கவில்லை. மைக் அருகே மீண்டும் பேசவும்.',
    micNoDevice: 'மைக்ரோஃபோன் கிடைக்கவில்லை.',
    micNetwork: 'குரல் சேவை இணைப்புப் பிழை. இணையத்தைச் சரிபார்க்கவும் அல்லது தட்டச்சு செய்யவும்.',
    micError: 'குரலை தொடங்க முடியவில்லை. Demo அல்லது உரையைப் பயன்படுத்தவும்.',
    empty: 'தெளிவாக கேட்கவில்லை. மீண்டும் பேசவும்.',
    missing: 'பயிர், அளவு, விலை ஆகியவற்றைச் சொல்லுங்கள்.',
    confirm: 'பேச்சுவார்த்தைக்கு முன் விவரங்களைச் சரிபார்க்கவும்.',
    low: 'குறைந்த விலை',
    below: 'நியாய விலைக்குக் கீழ்',
    fair: 'நியாயமானது',
    good: 'நல்ல சலுகை',
    adviceLow: 'இந்த மாதிரி சந்தை குறைந்த விலையை விட குறைவு. கேளுங்கள்',
    adviceBelow: 'நியாய விலை நோக்கி பேச்சுவார்த்தை நடத்துங்கள்:',
    adviceFair: 'இந்த மாதிரி வரம்பில் உள்ளது. இன்னும் கேட்கலாம்:',
    adviceGood: 'இது நல்ல சலுகை. ஏற்கலாம் அல்லது சிறிது கூடுதலாக கேட்கலாம்.',
    saved: 'விற்பனை சேமிக்கப்பட்டது.',
    title: 'விலை மதிப்பீடு',
    recognizedTitle: 'அங்கீகரிக்கப்பட்ட உரை',
    unitLabel: 'குவிண்டால்'
  },
  hi: {
    subtitle: 'आपकी आवाज़। आपकी कीमत। आपकी ताकत।',
    tag: 'आवाज़-आधारित मोलभाव सहायक',
    headlineLine1: 'बेचने से पहले',
    headlineLine2: 'अपनी कीमत जानें.',
    description: 'खरीदार की कीमत बोलें। बाजार संदर्भ और अगला कदम जानें.',
    start: 'बोलने के लिए टैप करें',
    listen: 'सुन रहा है… रोकने के लिए टैप करें',
    transcribing: 'आवाज़ को टेक्स्ट में बदल रहा है…',
    hintDefault: 'Chrome / Edge माइक्रोफ़ोन · शुरू करने के लिए टैप करें',
    transcribed: 'आवाज़ टेक्स्ट में बदल गई है। चाहें तो बदलें या जांचें।',
    orDemo: 'या डेमो आज़माएं',
    placeholder: 'कुछ भी बोलें या लिखें (जैसे "टमाटर 40 क्विंटल 900")…',
    analyzeBtn: 'प्रस्ताव जांचें',
    micUnsupported: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। टाइप करें या WHISPER_API_KEY जोड़ें।',
    micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग में अनुमति दें।',
    micNoSpeech: 'कोई आवाज़ नहीं सुनाई दी। माइक के पास फिर से बोलें।',
    micNoDevice: 'कोई माइक्रोफ़ोन नहीं मिला।',
    micNetwork: 'वॉइस सेवा से कनेक्ट नहीं हो सका (नेटवर्क त्रुटि)। इंटरनेट जांचें या टाइप करें।',
    micError: 'आवाज़ शुरू नहीं हो सकी। डेमो या टेक्स्ट इस्तेमाल करें।',
    empty: 'आवाज़ साफ़ नहीं सुनाई दी। फिर बोलें।',
    missing: 'फसल, मात्रा और कीमत बताएं।',
    confirm: 'बातचीत से पहले विवरण जांचें।',
    low: 'कम कीमत',
    below: 'उचित से कम',
    fair: 'उचित',
    good: 'अच्छा प्रस्ताव',
    adviceLow: 'यह नमूना न्यूनतम से कम है। मांगें',
    adviceBelow: 'मोडल कीमत के करीब बातचीत करें:',
    adviceFair: 'यह नमूना सीमा के भीतर है। मांग सकते हैं:',
    adviceGood: 'यह अच्छा प्रस्ताव है। स्वीकार करें या थोड़ा अधिक मांगें।',
    saved: 'बिक्री सहेजी गई।',
    title: 'प्रस्ताव विश्लेषण',
    recognizedTitle: 'पहचाना गया टेक्स्ट',
    unitLabel: 'क्विंटल'
  }
};
