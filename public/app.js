const $ = id => document.getElementById(id);

let activeDeal = null;
let recognition = null;
let isListening = false;
let lastSpeechError = null;
let language = 'en-IN';

const prices = {
  tomato: { min: 1000, modal: 1150, max: 1250 },
  onion: { min: 1050, modal: 1250, max: 1450 },
  potato: { min: 700, modal: 850, max: 1000 },
  paddy: { min: 1800, modal: 2100, max: 2400 },
  banana: { min: 900, modal: 1100, max: 1350 }
};

const names = {
  en: { tomato: 'Tomato', onion: 'Onion', potato: 'Potato', paddy: 'Paddy', banana: 'Banana' },
  ta: { tomato: 'தக்காளி', onion: 'வெங்காயம்', potato: 'உருளைக்கிழங்கு', paddy: 'நெல்', banana: 'வாழைப்பழம்' },
  hi: { tomato: 'टमाटर', onion: 'प्याज', potato: 'आलू', paddy: 'धान', banana: 'केला' }
};

const langKey = () => (language === 'ta-IN' ? 'ta' : language === 'hi-IN' ? 'hi' : 'en');

const translations = {
  en: {
    listen: 'Listening… tap to stop',
    start: 'Tap to speak',
    hintDefault: 'Chrome / Edge microphone · Tap once to start',
    transcribed: 'Voice converted to text. Edit if needed or tap Check this offer.',
    micerr: 'Speech recognition could not start. Use a demo phrase or type your offer.',
    micUnsupported: 'Speech recognition is not supported in this browser. Use Chrome or Edge, or type below.',
    micDenied: 'Microphone permission denied. Please allow mic access in browser settings.',
    micNoSpeech: 'No speech detected. Please try speaking closer to the mic.',
    micNoDevice: 'No microphone found. Please connect a microphone.',
    micNetwork: 'Speech service unreachable (network error). Check internet or type below.',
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
    sold: 'Enter the final price you received.',
    saved: 'Sale saved to this device.',
    title: 'Offer analysis'
  },
  ta: {
    listen: 'கேட்கிறது… நிறுத்த தட்டவும்',
    start: 'பேச தொடங்கு',
    hintDefault: 'Chrome / Edge மைக்ரோஃபோன் · தொடங்க தட்டவும்',
    transcribed: 'குரல் உரையாக மாற்றப்பட்டது. தேவைப்பட்டால் திருத்தி சரிபார்க்கவும்.',
    micerr: 'குரலை தொடங்க முடியவில்லை. Demo அல்லது உரையைப் பயன்படுத்தவும்.',
    micUnsupported: 'இந்த உலாவியில் குரல் அங்கீகாரம் இல்லை. Chrome/Edge பயன்படுத்தவும் அல்லது தட்டச்சு செய்யவும்.',
    micDenied: 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்பில் அனுமதிக்கவும்.',
    micNoSpeech: 'பேச்சு கேட்கவில்லை. மைக் அருகே மீண்டும் பேசவும்.',
    micNoDevice: 'மைக்ரோஃபோன் கிடைக்கவில்லை.',
    micNetwork: 'குரல் சேவை இணைப்புப் பிழை. இணையத்தைச் சரிபார்க்கவும் அல்லது தட்டச்சு செய்யவும்.',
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
    sold: 'இறுதி விலையை உள்ளிடுங்கள்.',
    saved: 'விற்பனை சேமிக்கப்பட்டது.',
    title: 'விலை மதிப்பீடு'
  },
  hi: {
    listen: 'सुन रहा है… रोकने के लिए टैप करें',
    start: 'बोलने के लिए टैप करें',
    hintDefault: 'Chrome / Edge माइक्रोफ़ोन · शुरू करने के लिए टैप करें',
    transcribed: 'आवाज़ टेक्स्ट में बदल गई है। चाहें तो बदलें या जांचें।',
    micerr: 'आवाज़ शुरू नहीं हो सकी। डेमो या टेक्स्ट इस्तेमाल करें।',
    micUnsupported: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। Chrome/Edge उपयोग करें या टाइप करें।',
    micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग में अनुमति दें।',
    micNoSpeech: 'कोई आवाज़ नहीं सुनाई दी। माइक के पास फिर से बोलें।',
    micNoDevice: 'कोई माइक्रोफ़ोन नहीं मिला।',
    micNetwork: 'वॉइस सेवा से कनेक्ट नहीं हो सका (नेटवर्क त्रुटि)। इंटरनेट जांचें या टाइप करें।',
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
    sold: 'अंतिम कीमत दर्ज करें।',
    saved: 'बिक्री सहेजी गई।',
    title: 'प्रस्ताव विश्लेषण'
  }
};

const tr = () => translations[langKey()];

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = language;
  u.rate = 0.92;
  const voices = window.speechSynthesis.getVoices();
  const v = voices.find(x => x.lang.toLowerCase().startsWith(language.slice(0, 2).toLowerCase()));
  if (v) u.voice = v;
  window.speechSynthesis.speak(u);
}

function normalize(text) {
  const s = text.toLowerCase();
  const aliases = {
    tomato: ['தக்காளி', 'टमाटर'],
    onion: ['வெங்காயம்', 'प्याज'],
    potato: ['உருளைக்கிழங்கு', 'आलू'],
    paddy: ['நெல்', 'धान'],
    banana: ['வாழைப்பழம்', 'केला']
  };
  const crop = Object.keys(prices).find(
    k => s.includes(k) || (aliases[k] || []).some(w => s.includes(w))
  );
  if (!crop) return null;

  const nums = (s.match(/[0-9]+(?:\.[0-9]+)?/g) || []).map(Number);
  let quantity = nums.length >= 2 ? nums[nums.length - 2] : null;
  let offer = nums.length ? nums[nums.length - 1] : null;
  if (nums.length >= 3) {
    quantity = nums[nums.length - 2];
    offer = nums[nums.length - 1];
  }
  if (
    s.includes('offering') ||
    s.includes('offer') ||
    s.includes('offered') ||
    s.includes('கொடுக்க') ||
    s.includes('दे रहा')
  ) {
    offer = nums[nums.length - 1];
  }
  return { crop, quantity, offer, raw: text };
}

function toggleOfferSections(show) {
  document.querySelectorAll('#result .price-grid, #result .range-bar, #result .counter, #result .deal-actions').forEach(el => {
    el.classList.toggle('hidden', !show);
  });
}

function showTextResponse(txt) {
  const isGreeting = /^(hi|hello|hey|namaste|vanakkam|good\s*(morning|afternoon|evening))\b/i.test(txt.trim());
  const reply = isGreeting
    ? `Hello! You said: "${txt}". Speak or type a crop, quantity, and offer (e.g. Tomato, 40 quintal, he is offering 900).`
    : `Recognized: "${txt}". To check a mandi price, include a crop (Tomato, Onion, Potato, Paddy, Banana), quantity, and offer.`;

  activeDeal = null;
  toggleOfferSections(false);
  $('closeForm').classList.add('hidden');
  $('verdict').textContent = isGreeting ? 'HELLO' : 'TEXT';
  $('verdict').className = 'verdict fair';
  $('resultTitle').textContent = 'Recognized text';
  $('reply').textContent = reply;
  $('result').classList.remove('hidden');
  $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  speak(reply);
}

function analyse(parsed) {
  if (!parsed || !parsed.crop || !parsed.quantity || !parsed.offer) {
    if (parsed && parsed.raw) {
      showTextResponse(parsed.raw);
      return;
    }
    alert(tr().missing);
    return;
  }
  if (parsed.offer < 200) {
    if (!confirm(`₹${parsed.offer} seems unusually low. Is it per quintal, not per kilo?`)) return;
  }
  const p = prices[parsed.crop];
  let verdict, reply, counter;
  if (parsed.offer < p.min) {
    verdict = 'low';
    counter = Math.max(p.min, Math.round(p.modal));
    reply = `${tr().adviceLow} ₹${counter} / quintal.`;
  } else if (parsed.offer < p.modal) {
    verdict = 'below';
    counter = Math.max(parsed.offer, p.modal);
    reply = `${tr().adviceBelow} ₹${counter} / quintal.`;
  } else if (parsed.offer < p.max) {
    verdict = 'fair';
    counter = Math.max(parsed.offer, Math.round(p.modal * 1.03));
    reply = `${tr().adviceFair} ₹${counter} / quintal.`;
  } else {
    verdict = 'good';
    counter = parsed.offer;
    reply = tr().adviceGood;
  }

  activeDeal = {
    ...parsed,
    market: p,
    verdict,
    counter,
    initial: parsed.offer,
    current: parsed.offer,
    history: [parsed.offer]
  };
  toggleOfferSections(true);
  showResult(activeDeal);
  $('result').classList.remove('hidden');
  $('closeForm').classList.add('hidden');
  $('updateDeal').classList.add('hidden');
  $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  speak(reply);
}

function showResult(d) {
  const verdictText = tr()[d.verdict];
  $('verdict').textContent = verdictText.toUpperCase();
  $('verdict').className = 'verdict ' + d.verdict;
  $('resultTitle').textContent = tr().title;
  $('reply').textContent = localizedReply(d);
  $('offerValue').textContent = money(d.offer);
  $('modalValue').textContent = money(d.market.modal);
  $('rangeValue').textContent = `${money(d.market.min)}–${money(d.market.max)}`;
  $('counterValue').textContent = `${money(d.counter)} / quintal`;
  $('counterTip').textContent = tr().confirm;

  const position = Math.max(
    0,
    Math.min(100, ((d.offer - d.market.min) / (d.market.max - d.market.min)) * 100)
  );
  $('marker').style.left = position + '%';
  $('rangeFill').style.width = '100%';
}

function localizedReply(d) {
  if (langKey() === 'en') {
    return d.verdict === 'low'
      ? `${tr().adviceLow} ${money(d.counter)} per quintal.`
      : d.verdict === 'below'
        ? `${tr().adviceBelow} ${money(d.counter)} per quintal.`
        : d.verdict === 'fair'
          ? `${tr().adviceFair} ${money(d.counter)} per quintal.`
          : tr().adviceGood;
  }
  const advice =
    d.verdict === 'low'
      ? tr().adviceLow
      : d.verdict === 'below'
        ? tr().adviceBelow
        : d.verdict === 'fair'
          ? tr().adviceFair
          : tr().adviceGood;
  if (langKey() === 'ta') {
    return `${tr()[d.verdict]}. ${advice} ${money(d.counter)} / குவிண்டால்.`;
  }
  return `${tr()[d.verdict]}. ${advice} ${money(d.counter)} / क्विंटल.`;
}

function money(n) {
  return '₹' + Number(n).toLocaleString('en-IN');
}

function speechErrorMessage(code) {
  if (code === 'not-allowed' || code === 'service-not-allowed') return tr().micDenied;
  if (code === 'no-speech') return tr().micNoSpeech;
  if (code === 'audio-capture') return tr().micNoDevice;
  if (code === 'network') return tr().micNetwork;
  return `${tr().micerr} (${code})`;
}

function startSpeech() {
  if (isListening && recognition) {
    recognition.stop();
    return;
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    $('micHint').textContent = tr().micUnsupported;
    return;
  }

  try {
    lastSpeechError = null;
    const prefix = $('textInput').value.trim();
    recognition = new SR();
    recognition.lang = language;
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      $('mic').classList.add('listening');
      $('micText').textContent = tr().listen;
      $('micHint').textContent = tr().listen;
    };

    recognition.onerror = e => {
      lastSpeechError = e.error;
      isListening = false;
      $('mic').classList.remove('listening');
      $('micText').textContent = tr().start;
      if (e.error !== 'aborted') {
        $('micHint').textContent = speechErrorMessage(e.error);
      }
    };

    recognition.onresult = e => {
      let finalText = '';
      let interimText = '';
      for (let i = 0; i < e.results.length; i++) {
        const segment = e.results[i][0].transcript;
        if (e.results[i].isFinal) {
          finalText += segment + ' ';
        } else {
          interimText += segment;
        }
      }
      const combined = (finalText + interimText).trim();
      $('textInput').value = prefix && combined ? `${prefix} ${combined}` : combined || prefix;
    };

    recognition.onend = () => {
      isListening = false;
      $('mic').classList.remove('listening');
      $('micText').textContent = tr().start;

      const txt = $('textInput').value.trim();
      if (!lastSpeechError && txt) {
        $('micHint').textContent = tr().transcribed;
        const parsed = normalize(txt);
        if (parsed && parsed.crop && parsed.quantity && parsed.offer) {
          analyse(parsed);
        } else {
          showTextResponse(txt);
        }
      } else if (!lastSpeechError && !txt) {
        $('micHint').textContent = tr().empty;
      }
    };

    recognition.start();
  } catch (e) {
    isListening = false;
    $('mic').classList.remove('listening');
    $('micText').textContent = tr().start;
    $('micHint').textContent = tr().micerr;
  }
}

function dealFollowup(text) {
  if (!activeDeal) return;
  const nums = (text.match(/[0-9]+(?:\.[0-9]+)?/g) || []).map(Number);
  if (!nums.length) {
    $('textInput').value = text;
    return;
  }
  const n = nums[nums.length - 1];
  activeDeal.offer = n;
  activeDeal.current = n;
  activeDeal.history.push(n);
  analyse({ ...activeDeal, offer: n, quantity: activeDeal.quantity });
}

function saveDeal() {
  const final = Number($('finalPrice').value);
  if (!final || final <= 0) {
    alert('Enter a valid final price.');
    return;
  }
  const deal = {
    crop: activeDeal.crop,
    quantity: activeDeal.quantity,
    initial: activeDeal.initial,
    final,
    date: new Date().toLocaleString(),
    difference: (final - activeDeal.initial) * (activeDeal.quantity || 0)
  };
  const rows = JSON.parse(localStorage.getItem('mandi-sales') || '[]');
  rows.unshift(deal);
  localStorage.setItem('mandi-sales', JSON.stringify(rows));
  $('closeForm').classList.add('hidden');
  renderSales();
  speak(tr().saved);
}

function renderSales() {
  const rows = JSON.parse(localStorage.getItem('mandi-sales') || '[]');
  if (!rows.length) {
    $('sales').textContent = 'Your completed deals will appear here.';
    $('totalBox').classList.add('hidden');
    return;
  }
  $('sales').innerHTML = rows
    .map(
      x =>
        `<div class="sale"><div><strong>${names.en[x.crop] || x.crop} · ${x.quantity || 0} qtl</strong><small>${x.date} · ${money(x.initial)} → ${money(x.final)} / qtl</small></div><div class="gain">${x.difference >= 0 ? '+' : ''}${money(x.difference)}</div></div>`
    )
    .join('');
  const total = rows.reduce((a, x) => a + x.difference, 0);
  $('totalValue').textContent = (total >= 0 ? '+' : '') + money(total);
  $('totalBox').classList.remove('hidden');
}

function translateUi() {
  $('micText').textContent = isListening ? tr().listen : tr().start;
  $('micHint').textContent = tr().hintDefault;
  $('headline').innerHTML =
    langKey() === 'ta'
      ? 'விற்கும் முன்<br>உங்கள் விலையை அறியுங்கள்.'
      : langKey() === 'hi'
        ? 'बेचने से पहले<br>अपनी कीमत जानें.'
        : 'Know your price<br>before you sell.';
  $('description').textContent =
    langKey() === 'ta'
      ? 'வாங்குபவரின் விலையைச் சொல்லுங்கள். சந்தை குறிப்பு மற்றும் அடுத்த வழியைப் பெறுங்கள்.'
      : langKey() === 'hi'
        ? 'खरीदार की कीमत बोलें। बाजार संदर्भ और अगला कदम जानें.'
        : "Speak the buyer's offer. Get a price reference and your next move.";
}

$('mic').onclick = startSpeech;
$('analyze').onclick = () => {
  const txt = $('textInput').value.trim();
  if (!txt) return alert(tr().empty);
  if (activeDeal && /he says|says|counter|கூற|बोलता/i.test(txt)) {
    dealFollowup(txt);
    return;
  }
  const parsed = normalize(txt);
  if (parsed && parsed.crop && parsed.quantity && parsed.offer) analyse(parsed);
  else showTextResponse(txt);
};

document.querySelectorAll('.chip').forEach(b => {
  b.onclick = () => {
    $('textInput').value = b.dataset.phrase;
    const parsed = normalize(b.dataset.phrase);
    if (parsed) analyse(parsed);
  };
});

$('closeDeal').onclick = () => {
  $('closeForm').classList.remove('hidden');
  $('finalPrice').value = activeDeal?.offer || '';
};

$('saveDeal').onclick = saveDeal;
$('updateDeal').onclick = () => {
  $('textInput').focus();
};

$('clear').onclick = () => {
  if (confirm('Delete all saved sales on this device?')) {
    localStorage.removeItem('mandi-sales');
    renderSales();
  }
};

$('language').onchange = e => {
  language = e.target.value;
  translateUi();
};

renderSales();
translateUi();
