"""
Lightweight RAG retrieval for the Sonzal assistant.

Knowledge base (KB) of Q&A documents -> TF-IDF index -> cosine-similarity
retrieval of the most relevant document(s) for a user question. This is the
"retrieval" half of RAG, done properly with no external API or heavy model.

If an LLM API key is later provided (env KM_LLM_KEY), generate() can be extended
to feed the retrieved context to the model. Without one, it returns the best
matching knowledge-base answer (extractive QA), which works fully offline.
"""
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# ── Knowledge base ──────────────────────────────────────────────────────────
KB = [
    {"q": "What can you do? / help",
     "a": "I'm the Sonzal assistant. I can help you use the app, explain soil values (N, P, K, pH) and climate inputs, tell you which crops we recommend and why, and answer questions about saving your recommendations.",
     "tags": "hi hello help start what can you do assistant chatbot"},
    {"q": "How do I get a crop recommendation?",
     "a": "Open Crop Recommendation, fill in your soil (Nitrogen, Phosphorus, Potassium, pH) and climate (temperature, humidity, rainfall), then press Recommend Crop. You'll get the best crop with a confidence score and alternatives.",
     "tags": "use how recommend crop start steps guide"},
    {"q": "How does the map auto-fill work?",
     "a": "Switch to Auto (Map), then search your village or click your location on the map. We pull your soil N/P/K/pH from real Jammu & Kashmir survey data for the nearest village, and the temperature, humidity and rainfall from local weather  and fill the form for you.",
     "tags": "map auto fill location village click search soil weather"},
    {"q": "Can I enter the values manually?",
     "a": "Yes. Choose Manual Entry and type the values from your Soil Health Card. You can also auto-fill from the map first, then fine-tune any number.",
     "tags": "manual enter type soil health card values"},
    {"q": "What is Nitrogen (N)?",
     "a": "Nitrogen (N) drives leafy, green growth. On your Soil Health Card it's reported in kg/ha. Too little stunts growth; too much delays fruiting. We read it from the soil dataset automatically.",
     "tags": "nitrogen n npk soil nutrient kg/ha"},
    {"q": "What is Phosphorus (P)?",
     "a": "Phosphorus (P) supports roots, flowering and fruiting. It's reported in kg/ha. Most J&K soils are moderate in P.",
     "tags": "phosphorus p npk soil nutrient kg/ha"},
    {"q": "What is Potassium (K)?",
     "a": "Potassium (K) improves overall plant health, disease resistance and fruit quality. It's in kg/ha and tends to be high in J&K mountain soils.",
     "tags": "potassium k npk soil nutrient kg/ha"},
    {"q": "What is pH?",
     "a": "pH measures how acidic or alkaline the soil is, on a 0–14 scale (7 is neutral). Most crops prefer 6–7.5. Our data shows J&K soils are usually near-neutral.",
     "tags": "ph acidity alkaline soil scale"},
    {"q": "What is rainfall in cm/year?",
     "a": "Rainfall is the total yearly rainfall for your location, in centimetres per year. The map fills this from local weather data; you can also type it from your own records.",
     "tags": "rainfall rain cm year climate water"},
    {"q": "What is a Soil Health Card?",
     "a": "It's a free government report of your field's nutrient levels (N, P, K, pH and more). Tap 'Open Soil Health Card' in the app to look yours up, then enter the values.",
     "tags": "soil health card slusi government nutrients"},
    {"q": "Which crops can it recommend?",
     "a": "Over 25 crops  the standard set (rice, maize, cotton, mango, banana, coffee, pulses, etc.) plus Kashmir/temperate crops we added: apple, walnut, saffron, cherry and almond.",
     "tags": "crops list which recommend apple walnut saffron coverage"},
    {"q": "Why does it recommend apple for Kashmir?",
     "a": "Apple is a cold-climate orchard crop suited to the Kashmir valley (roughly 6–20°C). The model knows each crop's temperature range, so for a cold field it suggests apple, cherry or walnut  not warm crops like coffee.",
     "tags": "apple kashmir cold climate why orchard temperature"},
    {"q": "Tell me about saffron",
     "a": "Saffron grows in cool, dry highland areas like Pampore in Kashmir (about 10–18°C with low rainfall). If your field is cool and dry, the app may recommend it.",
     "tags": "saffron pampore kashmir dry cool spice"},
    {"q": "Tell me about walnut and almond",
     "a": "Walnut and almond are temperate nut crops grown across J&K's mid-altitude areas (roughly 12–28°C). The app suggests them for warmer foothill conditions where apple is borderline.",
     "tags": "walnut almond nut temperate foothills warm"},
    {"q": "What does the confidence score mean?",
     "a": "It's how sure the model is about the top crop, as a percentage. High means a clear match; low (with a warning) means your conditions sit at the edge of the data, so treat it as a weak suggestion.",
     "tags": "confidence score percentage accuracy warning"},
    {"q": "How accurate is the model?",
     "a": "About 94% on held-out test data. Accuracy is highest for common conditions; for unusual cold-climate fields it's lower and the app tells you honestly with a low-confidence warning.",
     "tags": "accuracy accurate reliable percent model"},
    {"q": "Why did it say 'No suitable crop'?",
     "a": "Your conditions (usually very cold, below about 5°C) fall outside what any crop in the dataset can grow in. Rather than guess, the app is honest and says no suitable crop.",
     "tags": "no suitable crop cold none warning"},
    {"q": "Can I save my recommendation?",
     "a": "Yes  after a recommendation, tap Save Recommendation. It stores the crop, confidence and all the values you used, with a timestamp, to your account.",
     "tags": "save recommendation store keep"},
    {"q": "Where do I see my saved recommendations?",
     "a": "Open the My Crops tab in the top bar. You'll see every saved recommendation with its crop, confidence, soil & climate values and the date. You can delete any of them.",
     "tags": "my crops history saved previous past view list"},
    {"q": "Where does the soil data come from?",
     "a": "We use official Soil Health Card records  the Government of India's soil survey  for villages across Jammu & Kashmir. Each record holds that field's Nitrogen, Phosphorus, Potassium and pH. When you pick a spot on the map, we fetch the values from the nearest Soil Health Card sample to your location.",
     "tags": "data source soil dataset jammu kashmir survey village soil health card slusi government record fetch"},
    {"q": "What temperature and rainfall does rice need?",
     "a": "Rice likes warm, wet conditions  roughly 20–27°C with high rainfall. It's not suited to the cold Kashmir valley, which is why the app won't suggest it there.",
     "tags": "rice temperature rainfall warm wet requirements"},
    {"q": "How do I enable two-factor authentication (2FA)?",
     "a": "Open Security from your account menu, tap Enable 2FA, scan the QR code with Google Authenticator or Authy, and confirm the 6-digit code. Save the backup codes somewhere safe.",
     "tags": "2fa two factor security authenticator account protect"},
    {"q": "Is my data private?",
     "a": "Yes. Your account is protected with secure login and optional 2FA, and your saved recommendations are tied to your account only.",
     "tags": "privacy data secure private safe account"},
    {"q": "What's the best crop for a cold climate?",
     "a": "In cold areas the app favours apple and cherry (about 6–15°C), then walnut and almond as it warms. For very cold spots it will tell you no crop fits.",
     "tags": "best cold climate crop apple cherry temperature"},
]

FAQ_INDEXES = [1, 2, 10, 11, 14, 18]   # which KB questions to surface as suggested FAQs

_vec = None
_mat = None


def _build():
    global _vec, _mat
    # weight the question text by repeating it, so titles dominate matching
    corpus = [f"{e['q']} {e['q']} {e['a']} {e['tags']}" for e in KB]
    _vec = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), min_df=1)
    _mat = _vec.fit_transform(corpus)


_build()


def faqs():
    return [KB[i]["q"] for i in FAQ_INDEXES if i < len(KB)]


def all_questions():
    # Full question pool for client-side type-ahead suggestions.
    return [e["q"] for e in KB]


def answer(message, k=3):
    q = (message or "").strip()
    if not q:
        return {"answer": "Ask me about using the app, soil values (N/P/K/pH), the crops we recommend, or saving recommendations.",
                "related": faqs()[:3], "confidence": 0.0}
    qv = _vec.transform([q])
    sims = cosine_similarity(qv, _mat)[0]
    order = np.argsort(sims)[::-1]
    top = int(order[0])
    score = float(sims[top])
    if score < 0.06:
        return {"answer": "I'm not sure about that one yet. Try asking how to use the app, what N/P/K or pH mean, which crops it recommends, or how to save a recommendation.",
                "related": [KB[int(i)]["q"] for i in order[:3]], "confidence": round(score, 3)}
    related = [KB[int(i)]["q"] for i in order[1:1 + k] if sims[int(i)] > 0.04]
    return {"answer": KB[top]["a"], "matched": KB[top]["q"],
            "related": related, "confidence": round(score, 3)}
