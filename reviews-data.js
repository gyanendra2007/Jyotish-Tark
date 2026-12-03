/* ==========================================================================
   JYOTISH TARK — REVIEWS SETTINGS & APPROVED REVIEWS
   This is the only file you need to edit for reviews.
   ========================================================================== */

window.JT_CONFIG = {
  // WhatsApp number (country code, no +) — used when email sending is not set up.
  whatsapp: "919236491389",

  // Google Business Profile.
  // googleReviewUrl: from Business Profile → "Ask for reviews" → copy link
  //   (looks like https://g.page/r/XXXXXXXX/review). Until it is filled in,
  //   the "Review on Google" button opens your profile page instead.
  googleReviewUrl: "https://g.page/r/CZT7zaDR-9K8EAI/review",
  googleProfileUrl: "https://www.google.com/maps?cid=13606214302004280212",

  // Your current Google rating. Leave null until you have at least 5 reviews;
  // update these two numbers once a month from your Business Profile.
  googleRating: 5.0, // total from Google Business Profile (checked 3 Dec 2026)
  googleCount: 11,

  // Email delivery through EmailJS (the same account the kundali order form uses).
  // Create two templates in EmailJS and paste their IDs here. While an ID is
  // empty, that form sends the message to your WhatsApp instead, so nothing is lost.
  // Website reviews with Google sign-in (stored in the "Reviews" tab of the orders sheet).
  // reviewsApi = the order backend URL. googleClientId = OAuth client ID from Google Cloud
  // (public, not a secret). While googleClientId is empty the old WhatsApp review form is used.
  reviewsApi: "https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec",
  googleClientId: "815352371264-hiiv378orre3n4btgl2pa5unap470c6k.apps.googleusercontent.com",

  emailjs: {
    publicKey: "o-tnka-_5VrrqMgQs",
    serviceId: "service_6w2tj0r",
    reviewTemplateId: "",  // e.g. "template_review"
    contactTemplateId: ""  // e.g. "template_contact"
  }
};

/* --------------------------------------------------------------------------
   APPROVED REVIEWS — shown on the website, newest first.
   Add only real reviews, copied word for word.
   source: "google"  → copied from your Google Business Profile (shows a Google label + link)
           "website" → sent through the old website review form
   Reviews written with Google sign-in on the website come from the Reviews tab of the
   orders sheet and show by themselves (type "no" in the Approved column to hide one).
   date:   "YYYY-MM"
   Example:
   { name: "Ramesh Gupta", city: "Kanpur", date: "2026-10", stars: 5, source: "google",
     service: "Kundali", text: "..." },
   -------------------------------------------------------------------------- */
window.JT_REVIEWS = [
  { name: "Anshika Yadav", city: "", date: "2026-11", stars: 5, source: "google", service: "",
    text: "Excellent experience" },
  { name: "Kabeer Raaz", city: "", date: "2026-11", stars: 5, source: "google", service: "",
    text: "What he said about me .it was totally correct. I impressed and I fell more motivated about future" },
  { name: "Anil Yadav", city: "", date: "2026-11", stars: 5, source: "google", service: "",
    text: "Excellent app with a user-friendly interface and helpful astrology guidance. Highly recommended! 🌟🌟🌟🌟🌟" },
  { name: "Raju Sahu", city: "", date: "2026-11", stars: 5, source: "google", service: "",
    text: "Very good and accurate predict my future" },
  { name: "Aman Yadav", city: "", date: "2026-11", stars: 5, source: "google", service: "",
    text: "This is very perfect platform to know about my future" },
  { name: "Suryansh Singh", city: "", date: "2026-11", stars: 5, source: "google", service: "",
    text: "Nice experience 👍" },
  { name: "ARN . COM", city: "", date: "2026-11", stars: 5, source: "google", service: "",
    text: "I have wonderful experience with jyotish tark their prediction is almost correct it changes my life" },
  { name: "Devendra Prajapati", city: "", date: "2026-11", stars: 5, source: "google", service: "",
    text: "I had a wonderful experience with Joytishtark. The website is user-friendly, the service is impressive, and the overall experience was smooth and satisfying. Everything was explained clearly, and I really appreciate the effort and professionalism. Highly recommended to anyone looking for a reliable astrology-related service!" },
  { name: "Saurabh Prajapati", city: "", date: "2026-11", stars: 5, source: "google", service: "",
    text: "Excellent experience with Jyotish Tark! The website is informative, well-organized, and easy to navigate. The content is insightful and explained in a simple, understandable way. I really appreciate the effort and knowledge behind this platform. Highly recommended to anyone interested in astrology and traditional wisdom. Keep up the great work!" },
  { name: "Abhishek Singh", city: "", date: "2026-11", stars: 5, source: "google", service: "",
    text: "सटीक गणना और बहुत अच्छे उपाय। यहाँ की गई भविष्यवाणियां मेरे जीवन की परिस्थितियों से पूरी तरह मेल खाती हैं। समस्याओं के समाधान के लिए सरल और प्रभावशाली उपाय बताने के लिए आपका बहुत-बहुत धन्यवाद। मैं यहाँ के काम से पूरी तरह संतुष्ट हूँ।🫡" }
];
