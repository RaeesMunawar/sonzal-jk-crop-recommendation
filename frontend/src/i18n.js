// Simple i18n: English (default), Hindi, Urdu (RTL).
// Tag elements with data-i18n="key" (text) or data-i18n-ph="key" (placeholder).

export const LANGS = { en: 'English', hi: 'हिन्दी', ur: 'اردو' };
const RTL = ['ur'];

const T = {
  // ── top nav / shell ──
  'nav.crop':       { en: 'Crop Recommendation', hi: 'फ़सल अनुशंसा', ur: 'فصل کی سفارش' },
  'nav.mycrops':    { en: 'My Crops', hi: 'मेरी फ़सलें', ur: 'میری فصلیں' },
  'nav.connected':  { en: 'Connected', hi: 'जुड़ा हुआ', ur: 'منسلک' },
  'dd.profile':     { en: 'My Profile', hi: 'मेरी प्रोफ़ाइल', ur: 'میری پروفائل' },
  'dd.security':    { en: 'Security Settings', hi: 'सुरक्षा सेटिंग्स', ur: 'سیکیورٹی ترتیبات' },
  'dd.signout':     { en: 'Sign Out', hi: 'साइन आउट', ur: 'سائن آؤٹ' },

  // ── history ──
  'hist.title':     { en: 'My Recommendations', hi: 'मेरी अनुशंसाएँ', ur: 'میری سفارشات' },
  'hist.sub':       { en: "Crops you've saved, with the soil & climate values you used.",
                      hi: 'आपके द्वारा सहेजी गई फ़सलें, मिट्टी और जलवायु मानों के साथ।',
                      ur: 'آپ کی محفوظ کردہ فصلیں، مٹی اور موسم کی قدروں کے ساتھ۔' },

  // ── chat ──
  'chat.title':     { en: 'Sonzal Assistant', hi: 'सोनज़ल सहायक', ur: 'سونزل اسسٹنٹ' },
  'chat.sub':       { en: 'Online · ask me anything', hi: 'ऑनलाइन · कुछ भी पूछें', ur: 'آن لائن · کچھ بھی پوچھیں' },
  'chat.ph':        { en: 'Ask about crops, soil or the app…', hi: 'फ़सल, मिट्टी या ऐप के बारे में पूछें…', ur: 'فصل، مٹی یا ایپ کے بارے میں پوچھیں…' },
  'chat.suggested': { en: 'Suggested', hi: 'सुझाव', ur: 'تجاویز' },
  'chat.greet':     { en: "Hi {name}! 👋 How are you doing? I'm the Sonzal assistant — how can I help you today?",
                      hi: 'नमस्ते {name}! 👋 आप कैसे हैं? मैं सोनज़ल सहायक हूँ — आज मैं आपकी कैसे मदद कर सकता हूँ?',
                      ur: 'سلام {name}! 👋 آپ کیسے ہیں؟ میں سونزل اسسٹنٹ ہوں — آج میں آپ کی کیا مدد کر سکتا ہوں؟' },

  // ── tutorial ──
  'tut.brand':      { en: 'Sonzal · Quick Tour', hi: 'सोनज़ल · त्वरित गाइड', ur: 'سونزل · فوری ٹور' },
  'tut.skip':       { en: 'Skip tour ✕', hi: 'गाइड छोड़ें ✕', ur: 'ٹور چھوڑیں ✕' },
  'tut.back':       { en: '← Back', hi: '← पीछे', ur: 'پیچھے →' },
  'tut.hide':       { en: "Don't show this again", hi: 'इसे दोबारा न दिखाएँ', ur: 'یہ دوبارہ نہ دکھائیں' },
  'tut.next':       { en: 'Next →', hi: 'आगे →', ur: '← آگے' },
  'tut.start':      { en: 'Get Started →', hi: 'शुरू करें →', ur: '← شروع کریں' },
  'tut.0k':         { en: 'Welcome', hi: 'स्वागत है', ur: 'خوش آمدید' },
  'tut.0t':         { en: 'Welcome to Sonzal', hi: 'सोनज़ल में आपका स्वागत है', ur: 'سونزل میں خوش آمدید' },
  'tut.0p':         { en: 'Your smart farming companion. We find the best crop for your exact land using your soil and local climate. A quick 1-minute tour — skip it any time.',
                      hi: 'आपका स्मार्ट खेती साथी। हम आपकी मिट्टी और स्थानीय जलवायु से आपकी ज़मीन के लिए सबसे अच्छी फ़सल खोजते हैं। एक मिनट का त्वरित गाइड — कभी भी छोड़ें।',
                      ur: 'آپ کا اسمارٹ کاشتکاری ساتھی۔ ہم آپ کی مٹی اور مقامی موسم سے آپ کی زمین کے لیے بہترین فصل تلاش کرتے ہیں۔ ایک منٹ کا فوری ٹور — کبھی بھی چھوڑیں۔' },
  'tut.1k':         { en: 'Step 1 of 5', hi: 'चरण 1 / 5', ur: 'مرحلہ 1 از 5' },
  'tut.1t':         { en: 'Find your field', hi: 'अपना खेत खोजें', ur: 'اپنا کھیت تلاش کریں' },
  'tut.1p':         { en: 'Open Crop Recommendation and switch to Auto (Map). Search your village or tap the map — we pull your soil and weather automatically.',
                      hi: 'फ़सल अनुशंसा खोलें और ऑटो (मानचित्र) पर जाएँ। अपना गाँव खोजें या मानचित्र पर टैप करें — हम आपकी मिट्टी और मौसम अपने आप ले लेते हैं।',
                      ur: 'فصل کی سفارش کھولیں اور آٹو (نقشہ) پر جائیں۔ اپنا گاؤں تلاش کریں یا نقشے پر ٹیپ کریں — ہم آپ کی مٹی اور موسم خود لے لیتے ہیں۔' },
  'tut.2k':         { en: 'Step 2 of 5', hi: 'चरण 2 / 5', ur: 'مرحلہ 2 از 5' },
  'tut.2t':         { en: 'Or enter it yourself', hi: 'या स्वयं भरें', ur: 'یا خود درج کریں' },
  'tut.2p':         { en: 'Have your Soil Health Card? Choose Manual Entry and type the values in.',
                      hi: 'क्या आपके पास मृदा स्वास्थ्य कार्ड है? मैनुअल एंट्री चुनें और मान भरें।',
                      ur: 'کیا آپ کے پاس سوائل ہیلتھ کارڈ ہے؟ مینوئل اندراج منتخب کریں اور قدریں درج کریں۔' },
  'tut.3k':         { en: 'Step 3 of 5', hi: 'चरण 3 / 5', ur: 'مرحلہ 3 از 5' },
  'tut.3t':         { en: 'Get your crop', hi: 'अपनी फ़सल पाएँ', ur: 'اپنی فصل حاصل کریں' },
  'tut.3p':         { en: 'Press Recommend Crop for the best crop, a confidence score and alternatives.',
                      hi: 'सबसे अच्छी फ़सल, विश्वास स्कोर और विकल्पों के लिए "फ़सल सुझाएँ" दबाएँ।',
                      ur: 'بہترین فصل، اعتماد اسکور اور متبادل کے لیے "فصل تجویز کریں" دبائیں۔' },
  'tut.4k':         { en: 'Step 4 of 5', hi: 'चरण 4 / 5', ur: 'مرحلہ 4 از 5' },
  'tut.4t':         { en: 'Tuned for your region', hi: 'आपके क्षेत्र के लिए तैयार', ur: 'آپ کے علاقے کے لیے تیار' },
  'tut.4p':         { en: 'It recommends real local crops — apple, walnut, saffron, cherry, almond — and is honest when conditions are unusual.',
                      hi: 'यह असली स्थानीय फ़सलें सुझाता है — सेब, अखरोट, केसर, चेरी, बादाम — और असामान्य परिस्थितियों में ईमानदार रहता है।',
                      ur: 'یہ اصلی مقامی فصلیں تجویز کرتا ہے — سیب، اخروٹ، زعفران، چیری، بادام — اور غیر معمولی حالات میں ایماندار رہتا ہے۔' },
  'tut.5k':         { en: 'Step 5 of 5', hi: 'चरण 5 / 5', ur: 'مرحلہ 5 از 5' },
  'tut.5t':         { en: 'Keep it secure', hi: 'सुरक्षित रखें', ur: 'محفوظ رکھیں' },
  'tut.5p':         { en: 'Update your details under Profile, and protect your account with 2FA under Security.',
                      hi: 'प्रोफ़ाइल में अपना विवरण अपडेट करें, और सुरक्षा में 2FA से अपना खाता सुरक्षित करें।',
                      ur: 'پروفائل میں اپنی تفصیلات اپ ڈیٹ کریں، اور سیکیورٹی میں 2FA سے اپنا اکاؤنٹ محفوظ کریں۔' },

  // ── auth ──
  'auth.signin':    { en: 'Sign In', hi: 'साइन इन', ur: 'سائن ان' },
  'auth.create':    { en: 'Create Account', hi: 'खाता बनाएँ', ur: 'اکاؤنٹ بنائیں' },
  'auth.welcome':   { en: 'Welcome back', hi: 'वापसी पर स्वागत है', ur: 'واپسی پر خوش آمدید' },
  'auth.welcomesub':{ en: 'Sign in to access your crop analytics dashboard', hi: 'अपने फ़सल डैशबोर्ड तक पहुँचने के लिए साइन इन करें', ur: 'اپنے فصل ڈیش بورڈ تک رسائی کے لیے سائن ان کریں' },
  'auth.email':     { en: 'Email', hi: 'ईमेल', ur: 'ای میل' },
  'auth.password':  { en: 'Password', hi: 'पासवर्ड', ur: 'پاس ورڈ' },
  'auth.firstname': { en: 'First name', hi: 'पहला नाम', ur: 'پہلا نام' },
  'auth.lastname':  { en: 'Last name', hi: 'अंतिम नाम', ur: 'آخری نام' },
  'auth.confirm':   { en: 'Confirm password', hi: 'पासवर्ड की पुष्टि करें', ur: 'پاس ورڈ کی تصدیق کریں' },
  'auth.createhead':{ en: 'Create account', hi: 'खाता बनाएँ', ur: 'اکاؤنٹ بنائیں' },
  'auth.createsub': { en: 'Start using AI-powered crop recommendations today', hi: 'आज ही फ़सल अनुशंसाओं का उपयोग शुरू करें', ur: 'آج ہی فصل کی سفارشات کا استعمال شروع کریں' },

  // ── landing (key bits) ──
  'lp.signin':      { en: 'Sign In', hi: 'साइन इन', ur: 'سائن ان' },
  'lp.getstarted':  { en: 'Get Started', hi: 'शुरू करें', ur: 'شروع کریں' },
  'lp.start':       { en: 'Start', hi: 'शुरू करें', ur: 'شروع کریں' },
  'lp.herosub':     { en: 'Type in your nitrogen, phosphorus and potassium readings. We match them against soil and climate data and rank the crops that actually fit your land.',
                      hi: 'अपने नाइट्रोजन, फॉस्फोरस और पोटैशियम मान भरें। हम उन्हें मिट्टी और जलवायु डेटा से मिलाते हैं और आपकी ज़मीन के लिए उपयुक्त फ़सलों को क्रम देते हैं।',
                      ur: 'اپنے نائٹروجن، فاسفورس اور پوٹاشیم کی قدریں درج کریں۔ ہم انہیں مٹی اور موسم کے ڈیٹا سے ملاتے ہیں اور آپ کی زمین کے لیے موزوں فصلوں کی درجہ بندی کرتے ہیں۔' },
  'lp.kicker':      { en: 'Sonzal · AI crop advisor', hi: 'सोनज़ल · एआई फ़सल सलाहकार', ur: 'سونزل · اے آئی فصل مشیر' },
  'lp.scroll':      { en: 'SCROLL', hi: 'स्क्रॉल', ur: 'اسکرول' },
  'lp.hl1':         { en: 'Enter your soil.', hi: 'अपनी मिट्टी भरें।', ur: 'اپنی مٹی درج کریں۔' },
  'lp.hl2':         { en: 'Get the right crop.', hi: 'सही फ़सल पाएँ।', ur: 'صحیح فصل حاصل کریں۔' },

  // ── showcase slider ──
  'sc.label':       { en: 'Gallery', hi: 'गैलरी', ur: 'گیلری' },
  'sc.title':       { en: 'Crops we recommend', hi: 'हम जो फ़सलें सुझाते हैं', ur: 'فصلیں جو ہم تجویز کرتے ہیں' },
  'sc.sub':         { en: "From Jammu's Basmati paddy to the uplands — a look at what the model ranks for your soil and climate.",
                      hi: 'जम्मू के बासमती धान से लेकर ऊँचे क्षेत्रों तक — देखें कि मॉडल आपकी मिट्टी और जलवायु के लिए क्या सुझाता है।',
                      ur: 'جموں کے باسمتی دھان سے بالائی علاقوں تک — دیکھیں ماڈل آپ کی مٹی اور موسم کے لیے کیا تجویز کرتا ہے۔' },
  'crop.saffron':   { en: 'Saffron', hi: 'केसर', ur: 'زعفران' },
  'crop.rice':      { en: 'Rice', hi: 'चावल', ur: 'چاول' },
  'crop.maize':     { en: 'Maize', hi: 'मक्का', ur: 'مکئی' },
  'crop.coffee':    { en: 'Coffee', hi: 'कॉफ़ी', ur: 'کافی' },
  'crop.cotton':    { en: 'Cotton', hi: 'कपास', ur: 'کپاس' },
  'crop.mango':     { en: 'Mango', hi: 'आम', ur: 'آم' },
  'crop.banana':    { en: 'Banana', hi: 'केला', ur: 'کیلا' },
  'crop.grapes':    { en: 'Grapes', hi: 'अंगूर', ur: 'انگور' },
  'crop.saffron.s': { en: "Cool, dry uplands — Kishtwar's prized spice", hi: 'ठंडे, सूखे ऊँचे क्षेत्र — किश्तवाड़ का बेशकीमती मसाला', ur: 'ٹھنڈے، خشک بالائی علاقے — کشتواڑ کا قیمتی مصالحہ' },
  'crop.rice.s':    { en: "Jammu's R.S. Pura belt — warm, irrigated river plains", hi: 'जम्मू का आर.एस. पुरा क्षेत्र — गर्म, सिंचित नदी मैदान', ur: 'جموں کا آر ایس پورہ علاقہ — گرم، سیراب دریائی میدان' },
  'crop.maize.s':   { en: 'Loves sun, moderate water, rich soil', hi: 'धूप, मध्यम पानी, उपजाऊ मिट्टी पसंद', ur: 'دھوپ، معتدل پانی، زرخیز مٹی پسند' },
  'crop.coffee.s':  { en: 'Shaded hill slopes, mild and humid', hi: 'छायादार पहाड़ी ढलान, हल्की और नम', ur: 'سایہ دار پہاڑی ڈھلوان، ہلکی اور مرطوب' },
  'crop.cotton.s':  { en: 'Long warm season, well-drained black soil', hi: 'लंबा गर्म मौसम, अच्छी जल निकासी वाली काली मिट्टी', ur: 'لمبا گرم موسم، اچھی نکاسی والی کالی مٹی' },
  'crop.mango.s':   { en: 'Hot tropics, a dry spell before flowering', hi: 'गर्म उष्णकटिबंध, फूल आने से पहले सूखा', ur: 'گرم اشنکٹبندی، پھول سے پہلے خشک وقفہ' },
  'crop.banana.s':  { en: 'Steady warmth, plenty of water year-round', hi: 'निरंतर गर्मी, साल भर भरपूर पानी', ur: 'مستقل گرمی، سال بھر کافی پانی' },
  'crop.grapes.s':  { en: 'Warm dry summers, cool nights', hi: 'गर्म सूखी गर्मियाँ, ठंडी रातें', ur: 'گرم خشک گرمیاں، ٹھنڈی راتیں' },

  // ── features ──
  'feat.label':     { en: 'Features', hi: 'विशेषताएँ', ur: 'خصوصیات' },
  'feat.title':     { en: 'What it does', hi: 'यह क्या करता है', ur: 'یہ کیا کرتا ہے' },
  'feat.1t':        { en: 'Geo-Location Mapping', hi: 'भू-स्थान मैपिंग', ur: 'جیو لوکیشن میپنگ' },
  'feat.1p':        { en: 'Detect your exact location and match it with regional climate, rainfall, and soil data to give hyper-local crop advice.',
                      hi: 'आपके सटीक स्थान का पता लगाकर उसे क्षेत्रीय जलवायु, वर्षा और मिट्टी डेटा से मिलाकर अति-स्थानीय फ़सल सलाह देता है।',
                      ur: 'آپ کے درست مقام کا پتہ لگا کر اسے علاقائی موسم، بارش اور مٹی کے ڈیٹا سے ملا کر مقامی فصل مشورہ دیتا ہے۔' },
  'feat.2t':        { en: 'Soil NPK Analysis', hi: 'मिट्टी एनपीके विश्लेषण', ur: 'مٹی این پی کے تجزیہ' },
  'feat.2p':        { en: 'Input Nitrogen, Phosphorus, and Potassium values from your field and get instant ML-powered crop match scores.',
                      hi: 'अपने खेत से नाइट्रोजन, फॉस्फोरस और पोटैशियम मान भरें और तुरंत एमएल-आधारित फ़सल मिलान स्कोर पाएँ।',
                      ur: 'اپنے کھیت سے نائٹروجن، فاسفورس اور پوٹاشیم کی قدریں درج کریں اور فوری ایم ایل فصل میچ اسکور حاصل کریں۔' },
  'feat.3t':        { en: 'Real-Time Recommendations', hi: 'रीयल-टाइम अनुशंसाएँ', ur: 'حقیقی وقت کی سفارشات' },
  'feat.3p':        { en: 'Get the top crop suggestions instantly based on your current season, humidity, temperature, and soil conditions.',
                      hi: 'अपने मौजूदा मौसम, नमी, तापमान और मिट्टी की स्थिति के आधार पर तुरंत शीर्ष फ़सल सुझाव पाएँ।',
                      ur: 'اپنے موجودہ موسم، نمی، درجہ حرارت اور مٹی کی حالت کی بنیاد پر فوری بہترین فصل تجاویز حاصل کریں۔' },
  'feat.4t':        { en: 'Secure & Private', hi: 'सुरक्षित और निजी', ur: 'محفوظ اور نجی' },
  'feat.4p':        { en: 'Your farm data is protected with JWT auth and optional two-factor authentication. Your data never leaves your account.',
                      hi: 'आपका खेत डेटा JWT प्रमाणीकरण और वैकल्पिक टू-फैक्टर प्रमाणीकरण से सुरक्षित है। आपका डेटा कभी आपके खाते से बाहर नहीं जाता।',
                      ur: 'آپ کا فارم ڈیٹا JWT تصدیق اور اختیاری ٹو فیکٹر تصدیق سے محفوظ ہے۔ آپ کا ڈیٹا کبھی آپ کے اکاؤنٹ سے باہر نہیں جاتا۔' },

  // ── how it works ──
  'how.label':      { en: 'How It Works', hi: 'यह कैसे काम करता है', ur: 'یہ کیسے کام کرتا ہے' },
  'how.title':      { en: 'Three steps to smarter farming', hi: 'स्मार्ट खेती के तीन चरण', ur: 'ہوشمند کاشتکاری کے تین مراحل' },
  'how.1t':         { en: 'Create Your Account', hi: 'अपना खाता बनाएँ', ur: 'اپنا اکاؤنٹ بنائیں' },
  'how.1p':         { en: 'Sign up in seconds. Your profile stores your region and soil history for faster future recommendations.',
                      hi: 'कुछ ही सेकंड में साइन अप करें। आपकी प्रोफ़ाइल आपके क्षेत्र और मिट्टी इतिहास को सहेजती है ताकि भविष्य की अनुशंसाएँ तेज़ हों।',
                      ur: 'چند سیکنڈ میں سائن اپ کریں۔ آپ کی پروفائل آپ کے علاقے اور مٹی کی تاریخ محفوظ رکھتی ہے تاکہ مستقبل کی سفارشات تیز ہوں۔' },
  'how.2t':         { en: 'Enter Soil & Location Data', hi: 'मिट्टी और स्थान डेटा भरें', ur: 'مٹی اور مقام کا ڈیٹا درج کریں' },
  'how.2p':         { en: 'Input your soil parameters or let us detect your geo-location. Our ML model processes it instantly.',
                      hi: 'अपने मिट्टी पैरामीटर भरें या हमें अपना भू-स्थान पता लगाने दें। हमारा एमएल मॉडल इसे तुरंत संसाधित करता है।',
                      ur: 'اپنے مٹی پیرامیٹرز درج کریں یا ہمیں اپنا جیو لوکیشن معلوم کرنے دیں۔ ہمارا ایم ایل ماڈل اسے فوری پروسیس کرتا ہے۔' },
  'how.3t':         { en: 'Get Your Best Crop', hi: 'अपनी सबसे अच्छी फ़सल पाएँ', ur: 'اپنی بہترین فصل حاصل کریں' },
  'how.3p':         { en: 'Receive ranked crop recommendations with confidence scores, growing tips, and seasonal advice.',
                      hi: 'विश्वास स्कोर, उगाने के सुझाव और मौसमी सलाह के साथ क्रमबद्ध फ़सल अनुशंसाएँ पाएँ।',
                      ur: 'اعتماد اسکور، اگانے کے مشورے اور موسمی صلاح کے ساتھ درجہ بند فصل سفارشات حاصل کریں۔' },

  // ── contributors / footer ──
  'team.label':     { en: 'Contributors', hi: 'योगदानकर्ता', ur: 'معاونین' },
  'team.title':     { en: 'Who built it', hi: 'इसे किसने बनाया', ur: 'اسے کس نے بنایا' },
  'team.sub':       { en: 'Three people: one on the full-stack platform, one on the ML model, one on the data.',
                      hi: 'तीन लोग: एक फुल-स्टैक प्लेटफ़ॉर्म पर, एक एमएल मॉडल पर, एक डेटा पर।',
                      ur: 'تین لوگ: ایک فل اسٹیک پلیٹ فارم پر، ایک ایم ایل ماڈل پر، ایک ڈیٹا پر۔' },
  'foot.title':     { en: 'Ready to grow smarter?', hi: 'स्मार्ट तरीके से उगाने के लिए तैयार?', ur: 'ہوشمند طریقے سے اگانے کے لیے تیار؟' },
  'foot.sub':       { en: 'Join Sonzal and get your first crop recommendation in under a minute.',
                      hi: 'सोनज़ल से जुड़ें और एक मिनट से कम में अपनी पहली फ़सल अनुशंसा पाएँ।',
                      ur: 'سونزل میں شامل ہوں اور ایک منٹ سے کم میں اپنی پہلی فصل سفارش حاصل کریں۔' },
  'foot.cta':       { en: 'Create Free Account', hi: 'मुफ़्त खाता बनाएँ', ur: 'مفت اکاؤنٹ بنائیں' },
  'foot.tag':       { en: 'Precision Agriculture Platform', hi: 'सटीक कृषि मंच', ur: 'درست زراعت پلیٹ فارم' },

  // ── dashboard nav (new) ──
  'nav.experts':    { en: 'Talk to Experts', hi: 'विशेषज्ञों से बात करें', ur: 'ماہرین سے بات کریں' },
  'nav.market':     { en: 'Seed Market', hi: 'बीज बाज़ार', ur: 'بیج بازار' },

  // ── talk to experts ──
  'exp.title':      { en: 'Talk to Experts', hi: 'विशेषज्ञों से बात करें', ur: 'ماہرین سے بات کریں' },
  'exp.sub':        { en: 'Get advice on fertilizers, yield and crop health from agronomists. Pick an expert and send your question.',
                      hi: 'उर्वरक, उपज और फ़सल स्वास्थ्य पर कृषि विशेषज्ञों से सलाह लें। एक विशेषज्ञ चुनें और अपना प्रश्न भेजें।',
                      ur: 'کھاد، پیداوار اور فصل کی صحت پر ماہرینِ زراعت سے مشورہ لیں۔ ایک ماہر منتخب کریں اور اپنا سوال بھیجیں۔' },
  'exp.q':          { en: 'Your question', hi: 'आपका प्रश्न', ur: 'آپ کا سوال' },
  'exp.send':       { en: 'Send question', hi: 'प्रश्न भेजें', ur: 'سوال بھیجیں' },

  // ── seed market ──
  'mkt.title':      { en: 'Seed Market', hi: 'बीज बाज़ार', ur: 'بیج بازار' },
  'mkt.sub':        { en: 'Buy quality seed from other farmers — or list your own to sell.',
                      hi: 'अन्य किसानों से गुणवत्तापूर्ण बीज खरीदें — या अपना बीज बेचने के लिए सूचीबद्ध करें।',
                      ur: 'دوسرے کسانوں سے معیاری بیج خریدیں — یا اپنا بیج فروخت کے لیے درج کریں۔' },
  'mkt.sell':       { en: 'Sell your seed', hi: 'अपना बीज बेचें', ur: 'اپنا بیج بیچیں' },
  'mkt.cart':       { en: 'Cart', hi: 'कार्ट', ur: 'کارٹ' },
  'mkt.name':       { en: 'Seed / crop name', hi: 'बीज / फ़सल का नाम', ur: 'بیج / فصل کا نام' },
  'mkt.price':      { en: 'Price (₹ per kg)', hi: 'कीमत (₹ प्रति किग्रा)', ur: 'قیمت (₹ فی کلو)' },
  'mkt.qty':        { en: 'Quantity (kg)', hi: 'मात्रा (किग्रा)', ur: 'مقدار (کلو)' },
  'mkt.crop':       { en: 'Crop type', hi: 'फ़सल का प्रकार', ur: 'فصل کی قسم' },
  'mkt.list':       { en: 'List for sale', hi: 'बिक्री के लिए सूचीबद्ध करें', ur: 'فروخت کے لیے درج کریں' },
  'mkt.cancel':     { en: 'Cancel', hi: 'रद्द करें', ur: 'منسوخ کریں' },

  // ── cart / checkout ──
  'cart.title':     { en: 'Your cart', hi: 'आपका कार्ट', ur: 'آپ کا کارٹ' },
  'cart.total':     { en: 'Total', hi: 'कुल', ur: 'کل' },
  'cart.deliver':   { en: 'Delivery details', hi: 'डिलीवरी विवरण', ur: 'ترسیل کی تفصیلات' },
  'cart.name':      { en: 'Full name', hi: 'पूरा नाम', ur: 'پورا نام' },
  'cart.phone':     { en: 'Phone', hi: 'फ़ोन', ur: 'فون' },
  'cart.addr':      { en: 'Delivery address', hi: 'डिलीवरी पता', ur: 'ترسیل کا پتہ' },
  'cart.place':     { en: 'Place order', hi: 'ऑर्डर करें', ur: 'آرڈر کریں' },
};

export function t(key, lang) {
  const e = T[key];
  if (!e) return null;
  return e[lang] || e.en;
}

export function applyLang(lang) {
  if (!LANGS[lang]) lang = 'en';
  localStorage.setItem('km_lang', lang);
  const dir = RTL.includes(lang) ? 'rtl' : 'ltr';
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', dir);
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = t(el.getAttribute('data-i18n'), lang);
    if (v != null) el.textContent = v;
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const v = t(el.getAttribute('data-i18n-ph'), lang);
    if (v != null) el.setAttribute('placeholder', v);
  });
  // keep every language switcher on the page in sync
  document.querySelectorAll('.lang-switch').forEach(s => { s.value = lang; });
  // let other parts (e.g. the model iframe) react
  window.dispatchEvent(new CustomEvent('km:lang', { detail: { lang } }));
}

export function currentLang() {
  return localStorage.getItem('km_lang') || 'en';
}
