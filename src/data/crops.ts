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

export interface DemoPhrase {
  label: string;
  phrase: string;
}

export const DEMO_PHRASES: Record<LangKey, DemoPhrase[]> = {
  en: [
    { label: '🍅 Tomato · ₹900', phrase: 'Tomato, 40 quintal, he is offering 900' },
    { label: '🧅 Onion · ₹1,200', phrase: 'Onion, 20 quintal, he is offering 1200' },
    { label: '🥔 Potato · ₹800', phrase: 'Potato, 15 quintal, he is offering 800' }
  ],
  ta: [
    { label: '🍅 தக்காளி · ₹900', phrase: 'தக்காளி 40 குவிண்டால் 900' },
    { label: '🧅 வெங்காயம் · ₹1,200', phrase: 'வெங்காயம் 20 குவிண்டால் 1200' },
    { label: '🥔 உருளை · ₹800', phrase: 'உருளைக்கிழங்கு 15 குவிண்டால் 800' }
  ],
  hi: [
    { label: '🍅 टमाटर · ₹900', phrase: 'टमाटर 40 क्विंटल 900' },
    { label: '🧅 प्याज · ₹1,200', phrase: 'प्याज 20 क्विंटल 1200' },
    { label: '🥔 आलू · ₹800', phrase: 'आलू 15 क्विंटल 800' }
  ]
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
  offerImprovedPrefix: string;
  saved: string;
  title: string;
  recognizedTitle: string;
  unitLabel: string;
  voiceEngineLabel: string;
  voiceOutOn: string;
  voiceOutOff: string;
  replayVoice: string;
  sampleBadge: string;
  marketLabel: string;
  reportedLabel: string;
  buyerOfferLabel: string;
  modalLabel: string;
  rangeLabel: string;
  counterLabel: string;
  timelineTitle: string;
  offerWord: string;
  askWord: string;
  newDealBtn: string;
  soldBtn: string;
  finalPriceLabel: string;
  finalPricePlaceholder: string;
  invalidFinalPrice: string;
  saveSaleBtn: string;
  salesLogTitle: string;
  savedOnDevice: string;
  clearBtn: string;
  confirmClearBtn: string;
  cancelBtn: string;
  emptySales: string;
  diffTotalLabel: string;
  notVerifiedIncome: string;
  missingTitle: string;
  askCrop: string;
  askQuantity: string;
  askPrice: string;
  detectedSoFar: string;
  unitCheckTitle: string;
  unitCheckAmbiguous: string;
  unitCheckPerKilo: string;
  confirmQuintalBtn: string;
  itsPerKiloBtn: string;
  enterQuintalPrompt: string;
  footerDisclaimer1: string;
  footerDisclaimer2: string;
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
    placeholder: 'Speak or type anything (e.g. "Tomato, 40 quintal, he is offering 900")…',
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
    offerImprovedPrefix: 'The offer has improved.',
    saved: 'Sale saved to this device.',
    title: 'Offer analysis',
    recognizedTitle: 'Recognized text',
    unitLabel: 'quintal',
    voiceEngineLabel: 'Voice engine',
    voiceOutOn: 'Voice ON',
    voiceOutOff: 'Muted',
    replayVoice: 'Replay advice',
    sampleBadge: 'SAMPLE MARKET DATA',
    marketLabel: 'Reference market',
    reportedLabel: 'Sample date',
    buyerOfferLabel: 'Buyer offer',
    modalLabel: 'Indicative modal',
    rangeLabel: 'Range (min–max)',
    counterLabel: 'Suggested counter-offer',
    timelineTitle: 'Negotiation timeline',
    offerWord: 'Offer',
    askWord: 'Ask',
    newDealBtn: 'New deal',
    soldBtn: 'Sold at this price',
    finalPriceLabel: 'Final price per quintal (₹)',
    finalPricePlaceholder: 'Enter final selling price',
    invalidFinalPrice: 'Please enter a valid final selling price greater than 0.',
    saveSaleBtn: 'Save sale',
    salesLogTitle: 'Sales log',
    savedOnDevice: 'Saved on this device',
    clearBtn: 'Clear',
    confirmClearBtn: 'Confirm clear',
    cancelBtn: 'Cancel',
    emptySales: 'Your completed deals will appear here.',
    diffTotalLabel: 'Difference from initial offers',
    notVerifiedIncome: 'Price difference only — not verified income',
    missingTitle: 'Need one more detail',
    askCrop: 'Which crop are you selling? (Tomato, Onion, Potato, Paddy, or Banana)',
    askQuantity: 'How many quintals are you selling?',
    askPrice: 'What price per quintal is the buyer offering?',
    detectedSoFar: 'Understood so far',
    unitCheckTitle: 'Confirm price unit',
    unitCheckAmbiguous: 'looks unusually low for a quintal. Is this price per quintal or per kilo?',
    unitCheckPerKilo: 'Reference prices are per quintal (100 kg), and Mandi Whisper does not auto-convert per-kilo quotes. Please speak or type the buyer offer per quintal.',
    confirmQuintalBtn: 'Yes, per quintal',
    itsPerKiloBtn: "No, it's per kilo",
    enterQuintalPrompt: 'Please enter or speak the buyer offer per quintal (100 kg).',
    footerDisclaimer1:
      'Prices are illustrative sample data—not live mandi prices. Advice ignores quality, transport costs and urgency. You decide when to sell.',
    footerDisclaimer2:
      'Voice is the primary interface. Demo input is available if speech recognition is unavailable.'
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
    offerImprovedPrefix: 'சலுகை முன்பை விட உயர்ந்துள்ளது.',
    saved: 'விற்பனை சேமிக்கப்பட்டது.',
    title: 'விலை மதிப்பீடு',
    recognizedTitle: 'அங்கீகரிக்கப்பட்ட உரை',
    unitLabel: 'குவிண்டால்',
    voiceEngineLabel: 'குரல் இயந்திரம்',
    voiceOutOn: 'குரல் ON',
    voiceOutOff: 'ஒலி நிறுத்தம்',
    replayVoice: 'மீண்டும் கேள்',
    sampleBadge: 'மாதிரி சந்தை தரவு',
    marketLabel: 'குறிப்பு சந்தை',
    reportedLabel: 'மாதிரி தேதி',
    buyerOfferLabel: 'வாங்குபவர் விலை',
    modalLabel: 'மாதிரி பொது விலை',
    rangeLabel: 'வரம்பு (குறை–அதிகம்)',
    counterLabel: 'பரிந்துரைக்கப்படும் எதிர் விலை',
    timelineTitle: 'பேச்சுவார்த்தை வரலாறு',
    offerWord: 'சலுகை',
    askWord: 'கேள்',
    newDealBtn: 'புதிய பேச்சு',
    soldBtn: 'இந்த விலைக்கு விற்றேன்',
    finalPriceLabel: 'இறுதி விற்பனை விலை / குவிண்டால் (₹)',
    finalPricePlaceholder: 'இறுதி விலையை உள்ளிடவும்',
    invalidFinalPrice: 'சரியான இறுதி விலையை (0-ஐ விட அதிகம்) உள்ளிடவும்.',
    saveSaleBtn: 'விற்பனையைச் சேமி',
    salesLogTitle: 'விற்பனை பதிவு',
    savedOnDevice: 'இந்த சாதனத்தில் சேமிக்கப்பட்டது',
    clearBtn: 'அழி',
    confirmClearBtn: 'உறுதியாக அழி',
    cancelBtn: 'ரத்து செய்',
    emptySales: 'முடிந்த விற்பனைகள் இங்கே தோன்றும்.',
    diffTotalLabel: 'முதல் சலுகையிலிருந்து வித்தியாசம்',
    notVerifiedIncome: 'விலை வித்தியாசம் மட்டுமே — உறுதிப்படுத்தப்பட்ட வருமானம் அல்ல',
    missingTitle: 'இன்னும் ஒரு தகவல் தேவை',
    askCrop: 'நீங்கள் எந்த பயிரை விற்கிறீர்கள்? (தக்காளி, வெங்காயம், உருளைக்கிழங்கு, நெல், வாழைப்பழம்)',
    askQuantity: 'எத்தனை குவிண்டால் விற்கிறீர்கள்?',
    askPrice: 'வாங்குபவர் குவிண்டாலுக்கு என்ன விலை சொல்கிறார்?',
    detectedSoFar: 'இதுவரை புரிந்தது',
    unitCheckTitle: 'விலை அலகை உறுதிப்படுத்தவும்',
    unitCheckAmbiguous: 'குவிண்டாலுக்கு மிகவும் குறைவாக தெரிகிறது. இது குவிண்டால் விலையா அல்லது கிலோ விலையா?',
    unitCheckPerKilo: 'குறிப்பு விலைகள் குவிண்டால் (100 கிலோ) அடிப்படையிலானது; கிலோ விலையை தானாக மாற்றாது. குவிண்டாலுக்கான விலையைச் சொல்லவும்.',
    confirmQuintalBtn: 'ஆம், குவிண்டால் விலை',
    itsPerKiloBtn: 'இல்லை, கிலோ விலை',
    enterQuintalPrompt: 'தயவுசெய்து குவிண்டாலுக்கான (100 கிலோ) விலையைப் பேசவும் அல்லது தட்டச்சு செய்யவும்.',
    footerDisclaimer1:
      'விலைகள் மாதிரி குறிப்புகள் மட்டுமே—நேரடி மண்டி விலைகள் அல்ல. தரம், போக்குவரத்து, அவசரம் ஆகியவை இதில் சேர்க்கப்படவில்லை. இறுதி முடிவு உங்களுடையது.',
    footerDisclaimer2:
      'குரல் முதன்மை இடைமுகமாகும். குரல் அங்கீகாரம் இல்லை என்றால் டெமோ அல்லது உரையைப் பயன்படுத்தலாம்.'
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
    offerImprovedPrefix: 'प्रस्ताव पहले से बेहतर हुआ है।',
    saved: 'बिक्री सहेजी गई।',
    title: 'प्रस्ताव विश्लेषण',
    recognizedTitle: 'पहचाना गया टेक्स्ट',
    unitLabel: 'क्विंटल',
    voiceEngineLabel: 'वॉइस इंजन',
    voiceOutOn: 'आवाज़ चालू',
    voiceOutOff: 'म्यूट',
    replayVoice: 'फिर से सुनें',
    sampleBadge: 'नमूना बाजार डेटा',
    marketLabel: 'संदर्भ मंडी',
    reportedLabel: 'नमूना तिथि',
    buyerOfferLabel: 'खरीदार का प्रस्ताव',
    modalLabel: 'सामान्य (मोडल) कीमत',
    rangeLabel: 'सीमा (न्यूनतम–अधिकतम)',
    counterLabel: 'सुझाया गया काउंटर-ऑफर',
    timelineTitle: 'मोलभाव इतिहास',
    offerWord: 'प्रस्ताव',
    askWord: 'मांगें',
    newDealBtn: 'नया सौदा',
    soldBtn: 'इस कीमत पर बेचा',
    finalPriceLabel: 'अंतिम कीमत प्रति क्विंटल (₹)',
    finalPricePlaceholder: 'अंतिम बिक्री मूल्य लिखें',
    invalidFinalPrice: 'कृपया 0 से अधिक सही अंतिम कीमत दर्ज करें।',
    saveSaleBtn: 'बिक्री सहेजें',
    salesLogTitle: 'बिक्री लॉग',
    savedOnDevice: 'इस डिवाइस पर सहेजा गया',
    clearBtn: 'साफ़ करें',
    confirmClearBtn: 'पक्का साफ़ करें',
    cancelBtn: 'रद्द करें',
    emptySales: 'पूरे हुए सौदे यहां दिखेंगे।',
    diffTotalLabel: 'शुरुआती प्रस्ताव से अंतर',
    notVerifiedIncome: 'केवल कीमत का अंतर — सत्यापित आय नहीं',
    missingTitle: 'एक और जानकारी चाहिए',
    askCrop: 'आप कौन-सी फसल बेच रहे हैं? (टमाटर, प्याज, आलू, धान या केला)',
    askQuantity: 'आप कितने क्विंटल बेच रहे हैं?',
    askPrice: 'खरीदार प्रति क्विंटल क्या कीमत दे रहा है?',
    detectedSoFar: 'अब तक समझा गया',
    unitCheckTitle: 'कीमत की इकाई की पुष्टि करें',
    unitCheckAmbiguous: 'प्रति क्विंटल के हिसाब से बहुत कम लग रहा है। क्या यह प्रति क्विंटल कीमत है या प्रति किलो?',
    unitCheckPerKilo: 'संदर्भ कीमतें प्रति क्विंटल (100 किलो) में हैं, और ऐप प्रति-किलो को अपने-आप नहीं बदलता। कृपया प्रति क्विंटल कीमत बोलें या लिखें।',
    confirmQuintalBtn: 'हाँ, प्रति क्विंटल',
    itsPerKiloBtn: 'नहीं, प्रति किलो है',
    enterQuintalPrompt: 'कृपया खरीदार का प्रस्ताव प्रति क्विंटल (100 किलो) में बोलें या लिखें।',
    footerDisclaimer1:
      'ये कीमतें केवल उदाहरण डेटा हैं—लाइव मंडी भाव नहीं। सलाह गुणवत्ता, परिवहन खर्च और तात्कालिकता को नहीं गिनती। बेचने का अंतिम निर्णय आपका है।',
    footerDisclaimer2:
      'आवाज़ मुख्य माध्यम है। स्पीच रिकग्निशन उपलब्ध न होने पर डेमो या टेक्स्ट का उपयोग करें।'
  }
};
