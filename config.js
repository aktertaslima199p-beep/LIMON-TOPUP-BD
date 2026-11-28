// Supabase Project Settings থেকে Project URL ও Publishable (anon) key বসান.
// কখনোই service_role / secret key এখানে বা GitHub-এ দেবেন না.
window.LIMON_SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
window.LIMON_SUPABASE_ANON_KEY = "YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY";
// পেমেন্ট নম্বর বসান; গ্রাহককে টাকা পাঠানোর আগে নম্বর যাচাই করতে বলুন।
window.LIMON_PAYMENT_NUMBERS = { bKash: "আপনার বিকাশ নম্বর", Nagad: "আপনার নগদ নম্বর", Rocket: "আপনার রকেট নম্বর" };