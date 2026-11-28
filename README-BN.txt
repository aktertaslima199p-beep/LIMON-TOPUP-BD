LIMON TOP-UP BD — সেটআপ নির্দেশিকা (বাংলা)

এই প্যাকেজে আছে:
- index.html: গ্রাহকের ওয়েবসাইট
- admin.html: অ্যাডমিন প্যানেল
- style.css: ডিজাইন
- config.js: Supabase ও পেমেন্ট নম্বর সেটিংস
- app.js / admin.js: ওয়েবসাইটের কাজ
- schema.sql: ডাটাবেস ও নিরাপত্তা নীতিমালা

গুরুত্বপূর্ণ:
১) এখনই সাইট খুললে ডেমো পণ্য দেখা যাবে। Supabase সেট না করা পর্যন্ত অর্ডার জমা হবে না।
২) বিকাশ/নগদ/রকেট এখানে ম্যানুয়াল পেমেন্ট তথ্য নেয়। এটি স্বয়ংক্রিয় টাকা গ্রহণ/যাচাই করে না।
৩) GitHub-এ কখনো Supabase service_role বা secret key দেবেন না। শুধু Project URL এবং Publishable/anon key ব্যবহার করবেন।
৪) আসল গেম টপ-আপ সরবরাহ/বিক্রি করার অনুমতি ও নির্ভরযোগ্য সোর্স নিজে নিশ্চিত করবেন।

ধাপ ১ — Supabase:
- https://supabase.com এ একটি Free project তৈরি করুন।
- SQL Editor খুলে schema.sql-এর সব SQL চালান।
- Authentication > Users থেকে admin-এর ইমেইল ও শক্তিশালী পাসওয়ার্ড দিয়ে user তৈরি করুন।
- ওই user-এর UUID কপি করুন।
- SQL Editor-এ schema.sql-এর শেষের মন্তব্য করা INSERT লাইনটি UUID বসিয়ে চালান।
- Project Settings > API থেকে Project URL এবং Publishable key (বা legacy anon key) কপি করুন।

ধাপ ২ — config.js:
- YOUR_SUPABASE_PROJECT_URL-এর জায়গায় Project URL বসান।
- YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY-এর জায়গায় Publishable/anon key বসান।
- বিকাশ, নগদ ও রকেটের জায়গায় আপনার পেমেন্ট নম্বর বসান।
- service_role/secret key কখনোই বসাবেন না।

ধাপ ৩ — GitHub Pages:
- GitHub-এ নতুন repository তৈরি করুন, যেমন LIMON-TOPUP-BD।
- এই ফোল্ডারের সব ফাইল repository-এর মূল (root) জায়গায় upload করুন।
- Commit changes করুন।
- Repository > Settings > Pages > Deploy from a branch > main > /(root) > Save।
- কিছুক্ষণ পর GitHub Pages-এর URL খুলুন।
- Admin panel: আপনার সাইটের URL-এর শেষে admin.html যোগ করুন।

ধাপ ৪ — পণ্য ও অর্ডার:
- Admin login-এ Supabase Auth-এর admin email/password দিন।
- Dashboard থেকে পণ্য যোগ, দাম/স্টক/সক্রিয় অবস্থা পরিবর্তন, অর্ডার দেখা ও status পরিবর্তন করতে পারবেন।
- অর্ডার status: pending, processing, completed, cancelled।

নিরাপত্তা:
- Admin পাসওয়ার্ড কাউকে দেবেন না।
- Customer form-এ Player ID, ফোন, TrxID নেয়া হয়। অর্ডার যাচাই না করে completed করবেন না।
- GitHub Pages static hosting; তাই Supabase backend দরকার।
- Supabase Free plan-এর সীমা/নীতি পরিবর্তন হতে পারে; প্রকাশের আগে তাদের বর্তমান শর্ত দেখে নিন।
