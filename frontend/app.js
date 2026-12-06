const $=s=>document.querySelector(s),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
const BROKEN_IMAGE_FALLBACK='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="#4c1d95"/><circle cx="64" cy="43" r="23" fill="#c4b5fd"/><path d="M17 128c3-31 21-49 47-49s44 18 47 49" fill="#c4b5fd"/></svg>');
document.addEventListener('error',e=>{const img=e.target;if(img instanceof HTMLImageElement&&!img.dataset.b4Fallback){img.dataset.b4Fallback='1';img.removeAttribute('srcset');img.classList.add('b4-image-fallback');img.src=BROKEN_IMAGE_FALLBACK;}},true);
const API=(window.B4_API_URL||'').replace(/\/$/,'');
const B4_THEME_MIGRATION='dark-default-v2';if(localStorage.getItem('b4ThemeMigration')!==B4_THEME_MIGRATION){localStorage.setItem('b4Theme','dark');localStorage.setItem('b4ThemeMigration',B4_THEME_MIGRATION)}
const S={lang:localStorage.b4Lang||'en',theme:localStorage.b4Theme||'dark',view:'dashboard',me:null,linked:[],students:[],teachers:[],subjects:[],schedule:[],assignments:[],resources:[],exams:[],announcements:[],messages:[],developers:[],badges:[],accounts:[],permissions:[],users:[],teacherMessages:[],notifications:[],notificationSettings:{chat_messages:1,class_chat_messages:1,class_chat_reply:1,teacher_chat_messages:1,teacher_chat_reply:1,exam_notifications:1,exam_results:1,announcement_notifications:1,assignment_notifications:1,resource_notifications:1,system_notifications:1,push_enabled:0},examReview:null,examRun:null,examResult:null,examAnswers:null,serverNowMs:0,serverClockOffsetMs:0,serverTimeZone:'Africa/Cairo',error:'',offlineMode:false};
const L={en:{dashboard:'Dashboard',students:'Students',teachers:'Teachers',subjects:'Subjects',schedule:'Schedule',assignments:'Assignments',resources:'Resources',exams:'Exam Center',announcements:'Announcements',chat:'Class Chat',teacherChat:'Teacher Chat',admin:'Admin Center',teacherCenter:'Teacher Center',settings:'Settings',developers:'Developers',reportBug:'Report Bug',login:'Login',logout:'Log out',activate:'Activation Key',ai:'B4 AI',search:'Search...',guest:'Guest',save:'Save',add:'Add',edit:'Edit',delete:'Delete',open:'Open resource',light:'Light mode',dark:'Dark mode',english:'English',arabic:'Arabic',administrator:'Administrator — all permissions',superAdmin:'Super Admin',classRole:'Class role',systemAccess:'System access'},ar:{dashboard:'الرئيسية',students:'الطلاب',teachers:'المدرسين',subjects:'المواد',schedule:'الجدول',assignments:'الواجبات',resources:'المصادر',exams:'الامتحانات',announcements:'الإعلانات',chat:'شات الفصل',teacherChat:'شات المدرسين',admin:'مركز الإدارة',teacherCenter:'مركز المدرس',settings:'الإعدادات',developers:'المطورون',reportBug:'الإبلاغ عن مشكلة',login:'تسجيل الدخول',logout:'تسجيل الخروج',activate:'مفتاح التفعيل',ai:'مساعد B4',search:'ابحث...',guest:'زائر',save:'حفظ',add:'إضافة',edit:'تعديل',delete:'حذف',open:'فتح المصدر',light:'الوضع النهاري',dark:'الوضع الليلي',english:'الإنجليزية',arabic:'العربية',administrator:'مدير النظام — كل الصلاحيات',superAdmin:'المشرف الأعلى',classRole:'دور الحساب',systemAccess:'صلاحية النظام'}};
const t=k=>L[S.lang][k]||k;

const UI_AR={
"Welcome to B4":"أهلاً بك في B4","B4 • TELECOMMUNICATION":"B4 • الاتصالات","WE SCHOOL • B4":"مدرسة WE • B4","B4 Telecommunication":"اتصالات B4","Ask B4 AI":"اسأل مساعد B4","Students":"الطلاب","Teachers":"المدرسون","Subjects":"المواد","Assignments":"الواجبات","View":"عرض","Log in as a B4 student or teacher to see class announcements.":"سجّل الدخول بحساب طالب أو مدرس في B4 لعرض إعلانات الفصل.","No announcements.":"لا توجد إعلانات حاليًا.","ONLINE":"متصل","Open AI":"فتح المساعد الذكي","B4 installed ✓":"تم تثبيت B4 ✓","Installing B4…":"جارٍ تثبيت B4…","Could not open the install prompt":"تعذّر فتح نافذة التثبيت","Confirm action":"تأكيد الإجراء","Confirm":"تأكيد","Cancel":"إلغاء","B4 CLASS":"فصل B4","B4 student":"طلاب B4","B4 teacher":"مدرسين B4","Subjects and resources.":"المواد والمصادر","No subjects.":"لا توجد مواد حاليًا.","Remove file":"إزالة الملف","Period":"الحصة","BREAK 1":"الفسحة الأولى","BREAK 2":"الفسحة الثانية","Edit schedule":"تعديل الجدول","Expand":"توسيع","Day":"اليوم","No deadline":"لا يوجد موعد نهائي","Deadline passed":"انتهى الموعد النهائي","Time left":"الوقت المتبقي","No file attached":"لم يتم إرفاق ملف","Submissions":"التسليمات","No exams.":"لا توجد امتحانات حاليًا.","Exam time":"مدة الامتحان","Open":"فتح","Website temporarily locked":"الموقع مغلق مؤقتًا","No file selected":"لم يتم اختيار ملف","The assignment deadline has passed":"انتهى موعد تسليم الواجب","Submit your work":"سلّم واجبك","Upload any file up to 25 MB. You can replace your submission before the deadline.":"ارفع أي ملف بحجم يصل إلى 25 ميجابايت. يمكنك استبدال التسليم قبل الموعد النهائي.","Upload & Submit":"رفع وتسليم","Your submission":"تسليمك","ASSIGNMENT":"الواجب","📎 Open assignment file":"📎 فتح ملف الواجب","No assignment file attached.":"لا يوجد ملف مرفق بالواجب.","Assignment":"الواجب","Title":"العنوان","Assignment file":"ملف الواجب","Current file:":"الملف الحالي:","Subject":"المادة","Description":"الوصف","Deadline":"الموعد النهائي","Save":"حفظ","TEACHER CENTER":"مركز المدرس","Assignment submissions":"تسليمات الواجبات","Open file ↗":"فتح الملف ↗","No file":"لا يوجد ملف","No student submissions yet.":"لا توجد تسليمات من الطلاب حتى الآن.","Open subject →":"فتح المادة ←","No resources.":"لا توجد مصادر حاليًا.","View Answers":"عرض الإجابات","🔒 Exam Locked — waiting for Teacher":"🔒 الامتحان مغلق — في انتظار المدرس","Continue Exam":"متابعة الامتحان","Copy Exam Link":"نسخ رابط الامتحان","Exam time":"وقت الامتحان","Exams, submissions and results.":"الامتحانات والتسليمات والنتائج","class announcements.":"إعلانات الفصل","Choose file":"اختر ملفًا","Delete your uploaded submission?":"هل تريد حذف التسليم الذي رفعته؟","Remove this assignment file?":"هل تريد إزالة ملف الواجب؟","Lessons, links and PDFs.":"الدروس والروابط وملفات PDF","Exams, submissions and results.":"الامتحانات والتسليمات والنتائج","No items yet.":"لا توجد عناصر حتى الآن.","Not sent":"لم يتم الإرسال","Seen by everyone":"تمت مشاهدته من الجميع","Delivered to everyone":"تم تسليمه للجميع","Sent":"تم الإرسال","Deleted user":"مستخدم محذوف","Roles":"الأدوار","Permissions":"الصلاحيات","Accounts":"الحسابات","Manage Students":"إدارة الطلاب","Manage Teachers":"إدارة المدرسين","Activation Keys":"مفاتيح التفعيل","Manage Badges":"إدارة الشارات","Manage Subjects":"إدارة المواد","Manage Schedule":"إدارة الجدول","Manage Assignments":"إدارة الواجبات","Manage Resources":"إدارة المصادر","Manage Exams":"إدارة الامتحانات","Manage Announcements":"إدارة الإعلانات","Teacher tools":"أدوات المدرس","Create assignments":"إنشاء واجبات","Assignment submissions":"تسليمات الواجبات","Profile":"الملف الشخصي","Display name":"اسم العرض","Profile picture":"الصورة الشخصية","Preferences":"التفضيلات","B4 Alerts":"تنبيهات B4","Device Notifications":"إشعارات الجهاز","The Wep Devoleper":"مطور الويب","No developers added yet.":"لم تتم إضافة مطورين حتى الآن.","Open profile ↗":"فتح الملف الشخصي ↗","What went wrong?":"إيه المشكلة اللي قابلتك؟","Problem description":"وصف المشكلة","Attach images or videos":"إرفاق صور أو فيديوهات","Optional • Up to 5 files • 15 MB per file":"اختياري • حتى 5 ملفات • 15 ميجابايت للملف","Submit report":"إرسال البلاغ","No files selected":"لم يتم اختيار ملفات","Description must be 10–5000 characters":"الوصف لازم يكون من 10 إلى 5000 حرف","Check the number and size of attachments":"راجع عدد الملفات وحجم المرفقات","Report submitted successfully ✓":"تم إرسال البلاغ بنجاح ✓","Your report has been received":"وصلنا بلاغك","Thanks for helping us improve the website.":"شكرًا لمساعدتنا في تحسين الموقع.","Could not submit report":"تعذّر إرسال البلاغ","Roles":"الأدوار","Account role is only Student or Teacher. Super Admin is a private system flag, never a role.":"دور الحساب إما طالب أو مدرس فقط. أما المشرف الأعلى فهو صلاحية نظام خاصة وليس دورًا.","Permissions":"الصلاحيات","Direct permissions are independent from the account role.":"الصلاحيات المباشرة مستقلة عن دور الحساب.","Login successful ✓":"تم تسجيل الدخول بنجاح ✓","Forgot my password":"نسيت كلمة المرور","One-time key":"مفتاح استخدام لمرة واحدة","Create account":"إنشاء حساب","Alerts":"التنبيهات","ACCOUNT RECOVERY":"استعادة الحساب","Find Your Account":"العثور على حسابك","Enter the Gmail address linked to your B4 Class Google account.":"أدخل عنوان Gmail المرتبط بحساب Google الخاص بك في B4 Class.","Gmail address":"عنوان Gmail","Send Verification Code →":"إرسال رمز التحقق ←","Back to Login":"العودة لتسجيل الدخول","VERIFY YOUR ACCOUNT":"التحقق من حسابك","Enter Your Code":"أدخل رمز التحقق","We sent a 4-digit code to":"أرسلنا رمزًا مكوّنًا من 4 أرقام إلى","Verify Code →":"تحقق من الرمز ←","Resend available in 60s":"يمكنك إعادة الإرسال خلال 60 ثانية","Resend Code":"إعادة إرسال الرمز","Use another email":"استخدام بريد إلكتروني آخر","ALMOST DONE":"أوشكت على الانتهاء","Create New Password":"إنشاء كلمة مرور جديدة","Choose a new password with at least 8 characters.":"اختر كلمة مرور جديدة لا تقل عن 8 أحرف.","New Password":"كلمة المرور الجديدة","Confirm Password":"تأكيد كلمة المرور","Change password":"تغيير كلمة المرور","Current password":"كلمة المرور الحالية","Ask a study question.":"اسأل سؤالًا دراسيًا.","Send":"إرسال","Message":"الرسالة","Reply":"رد","Close":"إغلاق","Edit message":"تعديل الرسالة","Message updated ✓":"تم تحديث الرسالة ✓","Message deleted ✓":"تم حذف الرسالة ✓","Delete message?":"هل تريد حذف الرسالة؟","Reply mode enabled":"تم تفعيل وضع الرد","Replying to":"الرد على","No exam activity yet.":"لا توجد أنشطة امتحانات حتى الآن.","Loading site status…":"جارٍ تحميل حالة الموقع…","SITE STATUS":"حالة الموقع","Visitor message":"رسالة الزوار","Lock":"قفل","MANAGE SITE":"إدارة الموقع","Lock Site":"قفل الموقع","Lock message":"رسالة القفل","Site is Locked":"الموقع مقفول","Site is Open":"الموقع مفتوح","Visitors are blocked. Super Admin access remains available.":"تم منع دخول الزوار. يظل دخول المشرف الأعلى متاحًا.","The website is currently available to everyone.":"الموقع متاح حاليًا للجميع.","Account role":"دور الحساب","Class identity":"هوية الفصل","System access":"صلاحية النظام","Super Admin has every permission automatically.":"يمتلك المشرف الأعلى جميع الصلاحيات تلقائيًا.","Save permissions":"حفظ الصلاحيات","Choose student":"اختر طالبًا","Choose teacher":"اختر مدرسًا","Identity type":"نوع الهوية","Student":"طالب","Teacher":"مدرس","No class identity":"لا توجد هوية فصل","Save identity":"حفظ الهوية","Link Teacher Profile":"ربط ملف المدرس","Choose the teacher profile this account represents.":"اختر ملف المدرس الذي يمثله هذا الحساب.","Save Teacher role":"حفظ دور المدرس","Link Student Profile":"ربط ملف الطالب","Choose the student profile this account represents.":"اختر ملف الطالب الذي يمثله هذا الحساب.","Save Student role":"حفظ دور الطالب","ACCOUNT MANAGEMENT":"إدارة الحسابات","Manage passwords, sessions and access":"إدارة كلمات المرور والجلسات وصلاحيات الدخول","Google not linked":"حساب Google غير مرتبط","Identity":"الهوية","Status":"الحالة","Create one-time link":"إنشاء رابط لمرة واحدة","Reset Password":"إعادة تعيين كلمة المرور","End Session":"إنهاء الجلسة","No accounts found.":"لم يتم العثور على حسابات.","One-time account link":"رابط حساب لمرة واحدة","Link copied. It expires in 15 minutes and works once only. Anyone who opens it first will enter this student account.":"تم نسخ الرابط. تنتهي صلاحيته خلال 15 دقيقة ويعمل مرة واحدة فقط. أول شخص يفتحه سيتمكن من الدخول إلى حساب الطالب هذا.","Copy link":"نسخ الرابط","this account":"هذا الحساب","ACCOUNT SECURITY":"أمان الحساب","Set a new password for":"تعيين كلمة مرور جديدة لـ","The old password will stop working immediately.":"ستتوقف كلمة المرور القديمة عن العمل فورًا.","Minimum 8 characters":"8 أحرف على الأقل","Change Password":"تغيير كلمة المرور","Session ended ✓":"تم إنهاء الجلسة ✓","ACCESS CONTROL":"التحكم في الوصول","Activation keys":"مفاتيح التفعيل","Create, copy and revoke B4 access keys.":"إنشاء مفاتيح دخول B4 ونسخها وإلغاء تفعيلها.","Generate key":"إنشاء مفتاح","Unassigned":"غير مخصص","Copy":"نسخ","Revoke":"إلغاء التفعيل","No activation keys yet.":"لا توجد مفاتيح تفعيل حتى الآن.","This older key cannot be recovered":"لا يمكن استرجاع مفتاح التفعيل القديم هذا","Activation key copied ✓":"تم نسخ مفتاح التفعيل ✓","Key revoked ✓":"تم إلغاء تفعيل المفتاح ✓","Key deleted ✓":"تم حذف المفتاح ✓","Generate activation key":"إنشاء مفتاح تفعيل","Activation key":"مفتاح التفعيل","Add badge":"إضافة شارة","Assign":"تعيين","Remove From":"إزالة من","Edit badge":"تعديل الشارة","Badge name":"اسم الشارة","Icon":"الأيقونة","Save badge":"حفظ الشارة","New badge":"شارة جديدة","Create":"إنشاء","Assign badge":"تعيين شارة","Manage admin access":"إدارة صلاحيات المشرف","Grant to a person":"منح الصلاحية لشخص","Admin access":"صلاحيات الإدارة","Save admin permissions":"حفظ صلاحيات الإدارة","Message content":"محتوى الرسالة","Additional details":"تفاصيل إضافية","Historical log":"سجل قديم","This log was created before detailed audit information was enabled. The original action, actor, time and entity information are shown above.":"تم إنشاء هذا السجل قبل تفعيل تفاصيل المراجعة. الإجراء الأصلي والمنفذ والوقت ومعلومات العنصر موضحة بالأعلى.","LOG DETAILS":"تفاصيل السجل","Activity + security · Live · Tap any log for details":"النشاط والأمان · مباشر · اضغط على أي سجل لعرض التفاصيل","No activity yet.":"لا توجد أنشطة حتى الآن.","Loading developers…":"جارٍ تحميل المطورين…","Developers":"المطورون","Title, name, photo, profile link and custom information.":"المسمى والاسم والصورة ورابط الملف الشخصي والمعلومات المخصصة.","Add developer":"إضافة مطور","No developers yet.":"لا يوجد مطورون حتى الآن.","Title / Role":"المسمى / الدور","Title / Role 2":"المسمى / الدور الثاني","Name":"الاسم","Profile / Discord / GitHub link":"رابط الملف الشخصي / Discord / GitHub","Photo":"الصورة","Save developer":"حفظ بيانات المطور","Save schedule":"حفظ الجدول","Link (optional)":"رابط (اختياري)","PDF (optional)":"ملف PDF (اختياري)","PDF files up to 20 MB.":"ملفات PDF حتى 20 ميجابايت.","Current PDF:":"ملف PDF الحالي:","Announcement":"إعلان","Publish":"نشر","TRUE":"صح","FALSE":"خطأ","Teacher graded":"تم التصحيح بواسطة المدرس","This question will not be auto-graded.":"لن يتم تصحيح هذا السؤال تلقائيًا.","Question":"السؤال","Remove":"إزالة","Type":"النوع","Multiple choice":"اختيار من متعدد","True / False":"صح / خطأ","Short answer":"إجابة قصيرة","Long answer":"إجابة مقالية","Points":"الدرجات","No questions yet. Add one.":"لا توجد أسئلة حتى الآن. أضف سؤالًا.","Add question":"إضافة سؤال","Time limit (minutes)":"المدة (بالدقائق)","Questions":"الأسئلة","Add questions from the bottom":"أضف الأسئلة من الأسفل","Save exam":"حفظ الامتحان","Exam Link":"رابط الامتحان","Copy this link and send it to your students.":"انسخ هذا الرابط وأرسله لطلابك.","Copy Link":"نسخ الرابط","EXAM CENTER":"مركز الامتحانات","Ready to start?":"جاهز للبدء؟","⛶ Full Screen &amp; Start Exam":"⛶ ملء الشاشة وبدء الامتحان","True":"صح","False":"خطأ","Your handwritten answer":"إجابتك المكتوبة بخط اليد","Write your answer on paper, then take a clear photo.":"اكتب إجابتك على ورقة ثم التقط صورة واضحة لها.","Your answer":"إجابتك","Loading…":"جارٍ التحميل…","Submit Exam":"تسليم الامتحان","← Back to Exams":"العودة إلى الامتحانات ←","EXAM UNAVAILABLE":"الامتحان غير متاح","Back to Exams":"العودة إلى الامتحانات","EXAM LOCKED":"الامتحان مقفول","Exam Locked":"الامتحان مقفول","Your answers were not deleted. A Teacher can unlock this attempt from Submissions.":"لم يتم حذف إجاباتك. يمكن للمدرس فتح المحاولة من قسم التسليمات.","Submitted successfully":"تم التسليم بنجاح","← Back":"← رجوع","Correct questions":"الأسئلة الصحيحة","MCQ & T/F completion":"اكتمال أسئلة الاختيار من متعدد والصح والخطأ","MANUAL GRADING":"تصحيح يدوي","Grade Answer":"تصحيح الإجابة","Student answer":"إجابة الطالب","✓ Correct":"✓ صحيحة","✕ Incorrect":"✕ خاطئة","Correct Answer":"الإجابة الصحيحة","Write the correct answer. This will be shown to the student.":"اكتب الإجابة الصحيحة. ستظهر هذه الإجابة للطالب.","Save as Incorrect":"حفظ كإجابة خاطئة","Exam Security Log":"سجل أمان الامتحان","Recorded":"تم التسجيل","No security events were recorded for this attempt.":"لم يتم تسجيل أي أحداث أمنية لهذه المحاولة.","Unlock":"فتح","Delete Submission":"حذف التسليم","⚠ Screenshot attempts:":"⚠ محاولات التقاط الشاشة:","Correct answer":"الإجابة الصحيحة","⚠ Security events:":"⚠ أحداث الأمان:","No submissions yet.":"لا توجد تسليمات حتى الآن.","More":"المزيد","Class members":"أفراد الفصل","Lessons and materials":"الدروس والمواد","Class timetable":"جدول الفصل","Account and preferences":"الحساب والتفضيلات","B4 development team":"فريق تطوير B4","Edit student":"تعديل بيانات الطالب","Add student":"إضافة طالب","Edit teacher":"تعديل بيانات المدرس","Add teacher":"إضافة مدرس","Delete student?":"هل تريد حذف الطالب؟","Delete teacher?":"هل تريد حذف المدرس؟","Subject":"المادة","Delete subject?":"هل تريد حذف المادة؟","Schedule":"الجدول","Resource title":"عنوان المصدر","Description":"الوصف","Please select a PDF file":"من فضلك اختر ملف PDF","PDF is too large — maximum size is 20 MB":"حجم ملف PDF كبير — الحد الأقصى 20 ميجابايت","Resource title is required":"عنوان المصدر مطلوب","Link must start with http:// or https://":"يجب أن يبدأ الرابط بـ http:// أو https://","Resource published ✓":"تم نشر المصدر ✓","Resource upload failed":"فشل رفع المصدر","Remove the attached PDF from this resource? The resource itself will remain.":"هل تريد إزالة ملف PDF المرفق؟ سيظل المصدر نفسه موجودًا.","Resource file removed ✓":"تمت إزالة ملف المصدر ✓","Delete developer?":"هل تريد حذف المطور؟","Delete this account permanently?":"هل تريد حذف هذا الحساب نهائيًا؟","Passwords do not match":"كلمتا المرور غير متطابقتين","Password must be at least 8 characters":"يجب ألا تقل كلمة المرور عن 8 أحرف","Password changed successfully ✓":"تم تغيير كلمة المرور بنجاح ✓","Could not change password":"تعذّر تغيير كلمة المرور","Delete this activation key permanently? This cannot be undone.":"هل تريد حذف مفتاح التفعيل نهائيًا؟ لا يمكن التراجع عن هذا الإجراء.","Revoke this activation key?":"هل تريد إلغاء تفعيل مفتاح التفعيل؟","No one has this badge":"لا يمتلك أي شخص هذه الشارة","Badge removed ✓":"تمت إزالة الشارة ✓","Badge deleted ✓":"تم حذف الشارة ✓","Badge assigned ✓":"تم تعيين الشارة ✓","Badge updated ✓":"تم تحديث الشارة ✓","Admin access":"صلاحيات الإدارة","Account deleted ✓":"تم حذف الحساب ✓","Class identity updated ✓":"تم تحديث هوية الفصل ✓","Role and profile link updated ✓":"تم تحديث الدور وربط الملف الشخصي ✓","Site locked ✓":"تم قفل الموقع ✓","Site opened ✓":"تم فتح الموقع ✓","Report status updated ✓":"تم تحديث حالة البلاغ ✓","Could not update report":"تعذّر تحديث البلاغ","Edit":"تعديل","Delete":"حذف","Add":"إضافة","No file selected":"لم يتم اختيار ملف","No one has this badge":"لا يوجد أحد لديه هذه الشارة","Open management":"فتح الإدارة","Google":"Google","🔔 Test Notification":"🔔 تجربة الإشعارات","Copy Exam Link":"نسخ رابط الامتحان","No exam activity yet.":"لا توجد أنشطة امتحانات حتى الآن."
};

Object.assign(UI_AR,{
"Scroll to latest messages":"الانتقال إلى أحدث الرسائل","Roles":"الأدوار","Account role is only Student or Teacher. Super Admin is a private system flag, never a role.":"دور الحساب إما طالب أو مدرس فقط. المشرف الأعلى صلاحية نظام خاصة وليس دورًا.","Direct permissions are independent from the account role. Administrator grants every permission.":"الصلاحيات المباشرة مستقلة عن دور الحساب. المدير يمتلك جميع الصلاحيات.","Activation key, Google link, password and sessions.":"مفتاح التفعيل وربط Google وكلمة المرور والجلسات.","Display name":"اسم العرض","Password":"كلمة المرور","or":"أو","One-time key":"مفتاح لمرة واحدة","Enable B4 Notifications":"تفعيل إشعارات B4","Allow notifications so you can receive messages, exams and assignments even when B4 is closed.":"اسمح بالإشعارات لتصلك الرسائل والامتحانات والواجبات حتى عندما يكون B4 مغلقًا.","Your browser will ask for permission once.":"سيطلب المتصفح إذنك مرة واحدة.","Allow Notifications":"السماح بالإشعارات","This browser does not support device notifications":"هذا المتصفح لا يدعم إشعارات الجهاز","Device notifications require HTTPS":"إشعارات الجهاز تتطلب اتصال HTTPS","Device notifications are not supported here — try Chrome":"إشعارات الجهاز غير مدعومة هنا — جرّب Chrome","Enabling device notifications…":"جارٍ تفعيل إشعارات الجهاز…","Notifications are blocked in browser settings — allow them for this site and try again":"الإشعارات محظورة من إعدادات المتصفح — اسمح بها للموقع ثم حاول مرة أخرى","Notification permission was not granted":"لم يتم منح إذن الإشعارات","Please log in first":"من فضلك سجّل الدخول أولًا","Device notifications enabled ✓":"تم تفعيل إشعارات الجهاز ✓","Could not enable notifications:":"تعذّر تفعيل الإشعارات:","Could not enable device notifications":"تعذّر تفعيل إشعارات الجهاز","Sending test notification…":"جارٍ إرسال إشعار تجريبي…","Test push sent ✓":"تم إرسال الإشعار التجريبي ✓","Push test failed:":"فشل اختبار الإشعار:","Device notifications disabled":"تم إيقاف إشعارات الجهاز","Could not disable device notifications":"تعذّر إيقاف إشعارات الجهاز","Notification enabled ✓":"تم تفعيل الإشعار ✓","Notification disabled":"تم إيقاف الإشعار","Read":"مقروء","Mark read":"تحديد كمقروء","No unread notifications":"لا توجد إشعارات غير مقروءة","No notifications":"لا توجد إشعارات","You are all caught up":"أنت على اطلاع بكل جديد","Notifications":"الإشعارات","unread":"غير مقروء","Everything is read":"تمت قراءة كل الإشعارات","All":"الكل","Unread":"غير مقروء","Mark all read":"تحديد الكل كمقروء","Delete read":"حذف المقروء","All notifications marked as read ✓":"تم تحديد كل الإشعارات كمقروءة ✓","Read notifications deleted":"تم حذف الإشعارات المقروءة","Find Your Account":"العثور على حسابك","Enter your Gmail address":"أدخل عنوان Gmail الخاص بك","Verification code sent ✓":"تم إرسال رمز التحقق ✓","Could not send the verification code":"تعذّر إرسال رمز التحقق","Digit 1":"الرقم الأول","Digit 2":"الرقم الثاني","Digit 3":"الرقم الثالث","Digit 4":"الرقم الرابع","Resend Code":"إعادة إرسال الرمز","New code sent ✓":"تم إرسال رمز جديد ✓","Could not resend the code":"تعذّر إعادة إرسال الرمز","Create New Password →":"إنشاء كلمة مرور جديدة ←","Enter your Gmail address":"أدخل عنوان Gmail الخاص بك","Login successful ✓":"تم تسجيل الدخول بنجاح ✓","Account created ✓":"تم إنشاء الحساب ✓","Enable B4 Notifications":"تفعيل إشعارات B4","Admin Center":"مركز الإدارة","Teacher Center":"مركز المدرس","Account role is only Student or Teacher.":"دور الحساب إما طالب أو مدرس فقط.","Administrator grants every permission.":"المدير يمتلك جميع الصلاحيات.","Accounts":"الحسابات","Manage passwords, sessions and access":"إدارة كلمات المرور والجلسات وصلاحيات الدخول","Google not linked":"حساب Google غير مرتبط","No accounts found.":"لم يتم العثور على حسابات.","Set class identity":"تعيين هوية الفصل","STUDENT":"طالب","TEACHER":"مدرس","SUPER ADMIN • SYSTEM":"مشرف أعلى • النظام","Standard":"عادي","ADMINISTRATOR":"مدير","Unassigned":"غير مخصص","Generate key":"إنشاء مفتاح","No activation keys yet.":"لا توجد مفاتيح تفعيل حتى الآن.","No one has this badge":"لا أحد يمتلك هذه الشارة","No exam activity yet.":"لا توجد أنشطة امتحانات حتى الآن.","No activity yet.":"لا توجد أنشطة حتى الآن.","No developers yet.":"لا يوجد مطورون حتى الآن.","Open link ↗":"فتح الرابط ↗","Main Dev":"المطور الرئيسي","Frontend Developer":"مطور الواجهة الأمامية","Student code":"كود الطالب","Teacher code":"كود المدرس","Official name":"الاسم الرسمي","Subject name":"اسم المادة","Teacher":"المدرس","Sunday":"الأحد","Monday":"الاثنين","Tuesday":"الثلاثاء","Wednesday":"الأربعاء","Thursday":"الخميس","Resource title":"عنوان المصدر","Save changes":"حفظ التغييرات","Publish resource":"نشر المصدر","Please select a PDF file":"من فضلك اختر ملف PDF","PDF is too large — maximum size is 20 MB":"حجم ملف PDF أكبر من المسموح — الحد الأقصى 20 ميجابايت","Resource title is required":"عنوان المصدر مطلوب","Link must start with http:// or https://":"يجب أن يبدأ الرابط بـ http:// أو https://","Resource published ✓":"تم نشر المصدر ✓","Resource upload failed":"فشل رفع المصدر","Remove the attached PDF from this resource? The resource itself will remain.":"هل تريد إزالة ملف PDF المرفق؟ سيظل المصدر نفسه موجودًا.","Could not remove resource file":"تعذّر إزالة ملف المصدر","Announcement":"إعلان","Category":"التصنيف","Publish":"نشر","Add developer":"إضافة مطور","Edit developer":"تعديل بيانات المطور","Title / Role":"المسمى / الدور","Title / Role 2":"المسمى / الدور الثاني","Profile / Discord / GitHub link":"رابط الملف الشخصي / Discord / GitHub","Photo":"الصورة","Save developer":"حفظ بيانات المطور","Add student":"إضافة طالب","Edit student":"تعديل بيانات الطالب","Add teacher":"إضافة مدرس","Edit teacher":"تعديل بيانات المدرس","Delete student?":"هل تريد حذف الطالب؟","Delete teacher?":"هل تريد حذف المدرس؟","Delete subject?":"هل تريد حذف المادة؟","Save schedule":"حفظ الجدول","Day":"اليوم","PDF files up to 20 MB.":"ملفات PDF حتى 20 ميجابايت.","Current PDF:":"ملف PDF الحالي:","Edit resource":"تعديل المصدر","New resource":"مصدر جديد","Edit announcement":"تعديل الإعلان","Delete announcement?":"هل تريد حذف الإعلان؟","Teacher graded":"تم التصحيح بواسطة المدرس","This question will not be auto-graded.":"لن يتم تصحيح هذا السؤال تلقائيًا.","Multiple choice":"اختيار من متعدد","True / False":"صح / خطأ","Short answer":"إجابة قصيرة","Long answer":"إجابة مقالية","Time limit (minutes)":"المدة (بالدقائق)","Questions":"الأسئلة","Add questions from the bottom":"أضف الأسئلة من الأسفل","Save exam":"حفظ الامتحان","Copy this link and send it to your students.":"انسخ هذا الرابط وأرسله إلى طلابك.","Ready to start?":"هل أنت جاهز للبدء؟","Full Screen & Start Exam":"ملء الشاشة وبدء الامتحان","Write your answer on paper, then take a clear photo.":"اكتب إجابتك على ورقة ثم التقط صورة واضحة لها.","Submit Exam":"تسليم الامتحان","EXAM UNAVAILABLE":"الامتحان غير متاح","EXAM LOCKED":"الامتحان مقفول","Your answers were not deleted. A Teacher can unlock this attempt from Submissions.":"لم يتم حذف إجاباتك. يمكن للمدرس فتح هذه المحاولة من قسم التسليمات.","Submitted successfully":"تم التسليم بنجاح","MANUAL GRADING":"تصحيح يدوي","Grade Answer":"تصحيح الإجابة","Student answer":"إجابة الطالب","Correct Answer":"الإجابة الصحيحة","Write the correct answer. This will be shown to the student.":"اكتب الإجابة الصحيحة. ستظهر للطالب.","Save as Incorrect":"حفظ كإجابة خاطئة","Exam Security Log":"سجل أمان الامتحان","Recorded":"تم التسجيل","No security events were recorded for this attempt.":"لم يتم تسجيل أي أحداث أمنية لهذه المحاولة.","Delete Submission":"حذف التسليم","Screenshot attempts:":"محاولات التقاط الشاشة:","Security events:":"أحداث الأمان:","No submissions yet.":"لا توجد تسليمات حتى الآن.","Class members":"أفراد الفصل","Lessons and materials":"الدروس والمواد","Class timetable":"جدول الفصل","Account and preferences":"الحساب والتفضيلات","B4 development team":"فريق تطوير B4","Open management":"فتح الإدارة","Test Notification":"إشعار تجريبي","Google":"Google","One-time account link":"رابط حساب لمرة واحدة","Copy link":"نسخ الرابط","Reset Password":"إعادة تعيين كلمة المرور","Change Password":"تغيير كلمة المرور","End Session":"إنهاء الجلسة","Create, copy and revoke B4 access keys.":"إنشاء مفاتيح دخول B4 ونسخها وإلغاء تفعيلها.","Activation keys":"مفاتيح التفعيل","ACCESS CONTROL":"التحكم في الوصول","ACTIVATION KEY":"مفتاح التفعيل","No activation keys yet.":"لا توجد مفاتيح تفعيل حتى الآن.","Assign badge":"تعيين شارة","Remove From":"إزالة من","Edit badge":"تعديل الشارة","New badge":"شارة جديدة","Manage admin access":"إدارة صلاحيات المشرف","Grant to a person":"منح الصلاحية لشخص","Save admin permissions":"حفظ صلاحيات الإدارة","Message content":"محتوى الرسالة","Additional details":"تفاصيل إضافية","Historical log":"سجل قديم","LOG DETAILS":"تفاصيل السجل","Developers":"المطورون","Title, name, photo, profile link and custom information.":"المسمى والاسم والصورة ورابط الملف الشخصي والمعلومات المخصصة.","Open profile ↗":"فتح الملف الشخصي ↗","Link (optional)":"رابط (اختياري)","PDF (optional)":"ملف PDF (اختياري)","Announcement":"إعلان","Edit message":"تعديل الرسالة","Reply":"رد","Edit":"تعديل","Delete":"حذف","Save":"حفظ","Send":"إرسال","or":"أو"
});


Object.assign(UI_AR,{
"Search...":"ابحث...","Search everything":"ابحث في كل شيء","Open navigation menu":"فتح قائمة التنقل","Menu":"القائمة","Install App":"تثبيت التطبيق","CLASS":"الفصل","Dashboard":"الرئيسية","Exam Center":"مركز الامتحانات","Class Chat":"شات الفصل","Teacher Chat":"شات المدرسين","Admin Center":"مركز الإدارة","Teacher Center":"مركز المدرس","Settings":"الإعدادات","Report Bug":"الإبلاغ عن مشكلة","Developers":"المطورون","Log out":"تسجيل الخروج","Login":"تسجيل الدخول","Activation Key":"مفتاح التفعيل","B4 AI":"مساعد B4","Light mode":"الوضع الفاتح","Dark mode":"الوضع الداكن","English":"الإنجليزية","Arabic":"العربية","Administrator — all permissions":"مدير — كل الصلاحيات","Super Admin":"المشرف الأعلى","Class role":"دور الفصل","System access":"صلاحية النظام","General":"عام","ONLINE":"متصل","View":"عرض","Open AI":"فتح مساعد B4","No announcements.":"لا توجد إعلانات حتى الآن.","No subjects.":"لا توجد مواد حتى الآن.","No resources.":"لا توجد مصادر حتى الآن.","No exams.":"لا توجد امتحانات حتى الآن.","No developers added yet.":"لم تتم إضافة مطورين حتى الآن.","Loading B4":"جارٍ تحميل B4","No exam activity yet.":"لا توجد أنشطة امتحانات حتى الآن.","No activity yet.":"لا توجد أنشطة حتى الآن.","No reports yet":"لا توجد بلاغات حتى الآن","New bug reports will appear here.":"ستظهر البلاغات الجديدة هنا.","Main Dev":"المطور الرئيسي","Frontend Developer":"مطور الواجهة الأمامية","No file attached":"لا يوجد ملف مرفق","No file selected":"لم يتم اختيار ملف","No items yet.":"لا توجد عناصر حتى الآن.","No student submissions yet.":"لا توجد تسليمات من الطلاب حتى الآن.","No one has this badge":"لا أحد يمتلك هذه الشارة","No accounts found.":"لم يتم العثور على حسابات.","No activation keys yet.":"لا توجد مفاتيح تفعيل حتى الآن.","No submissions yet.":"لا توجد تسليمات حتى الآن.","Save changes":"حفظ التغييرات","Create account":"إنشاء حساب","Forgot my password":"نسيت كلمة المرور","Continue with Google":"المتابعة باستخدام Google","Forgot password?":"نسيت كلمة المرور؟","or":"أو","Replying to":"الرد على","message":"رسالة","Not sent":"لم يتم الإرسال","Seen by everyone":"تمت مشاهدته من الجميع","Delivered to everyone":"تم تسليمه للجميع","Sent":"تم الإرسال","New notification":"إشعار جديد","The website is currently available to everyone.":"الموقع متاح حاليًا للجميع.","Visitors are blocked. Super Admin access remains available.":"تم منع دخول الزوار. يظل دخول المشرف الأعلى متاحًا.","Site is Locked":"الموقع مقفول","Site is Open":"الموقع مفتوح","Visitor message":"رسالة الزوار","Lock message":"رسالة القفل","Open link ↗":"فتح الرابط ↗","Open profile ↗":"فتح الملف الشخصي ↗","Open file ↗":"فتح الملف ↗","Current file:":"الملف الحالي:","No file":"لا يوجد ملف","General":"عام","Standard":"عادي","Unknown user":"مستخدم غير معروف","Unnamed account":"حساب بدون اسم","Unknown error":"خطأ غير معروف","Could not send the verification code":"تعذّر إرسال رمز التحقق","Enter your Gmail address":"أدخل عنوان Gmail الخاص بك","Please log in first":"من فضلك سجّل الدخول أولًا","Could not open the install prompt":"تعذّر فتح نافذة التثبيت","Website temporarily locked":"الموقع مغلق مؤقتًا","Exam unlocked — press Full Screen to continue.":"تم فتح الامتحان — اضغط على ملء الشاشة للمتابعة.","Your exam has been unlocked":"تم فتح امتحانك","All notifications marked as read ✓":"تم تحديد كل الإشعارات كمقروءة ✓","Read notifications deleted":"تم حذف الإشعارات المقروءة"
});

const UI_AR_KEYS=Object.keys(UI_AR).sort((a,b)=>b.length-a.length);
function translateUiText(value){
  if(S.lang!=='ar'||!value)return value;
  const original=String(value);
  const trimmed=original.trim();
  const translated=UI_AR[trimmed];
  // Translate a complete UI text node only. Replacing fragments inside a sentence
  // can leave Arabic and English words glued together or corrupt user content.
  return translated===undefined?original:original.replace(trimmed,translated);
}
function translateUiElement(el){
  if(!el||el.nodeType!==1)return;
  for(const attr of ['placeholder','title','aria-label']){
    const value=el.getAttribute(attr);
    if(value){const translated=translateUiText(value);if(translated!==value)el.setAttribute(attr,translated);}
  }
  if(el.matches('input[type="button"],input[type="submit"]')&&el.value){
    const translated=translateUiText(el.value);if(translated!==el.value)el.value=translated;
  }
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  let node;
  while((node=walker.nextNode())){
    const translated=translateUiText(node.nodeValue);
    if(translated!==node.nodeValue)node.nodeValue=translated;
  }
}
function applyArabicUiTranslations(root=document.body){
  if(S.lang!=='ar'||!root)return;
  if(root.nodeType===1)translateUiElement(root);
  root.querySelectorAll?.('*').forEach(translateUiElement);
}
const uiTranslationObserver=new MutationObserver(records=>{
  if(S.lang!=='ar')return;
  for(const record of records){
    if(record.type==='childList')record.addedNodes.forEach(node=>{
      if(node.nodeType===1)translateUiElement(node);
      else if(node.nodeType===3){const translated=translateUiText(node.nodeValue);if(translated!==node.nodeValue)node.nodeValue=translated;}
    });
    else if(record.type==='characterData'){
      const translated=translateUiText(record.target.nodeValue);
      if(translated!==record.target.nodeValue)record.target.nodeValue=translated;
    }else if(record.type==='attributes')translateUiElement(record.target);
  }
});
uiTranslationObserver.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']});

const PERMS=[['MANAGE_CHAT','Manage Chat / Moderate messages'],['MANAGE_ACCOUNTS','Manage Accounts'],['MANAGE_PERMISSIONS','Manage Permissions'],['VIEW_LOGS','View Logs'],['VIEW_ADMIN_CENTER','View Admin Center'],['MANAGE_STUDENTS','Manage Students'],['MANAGE_TEACHERS','Manage Teachers'],['MANAGE_ROLES','Manage Roles'],['MANAGE_ADMINS','Manage Admins'],['MANAGE_KEYS','Manage Activation Keys'],['MANAGE_BADGES','Manage Badges'],['MANAGE_SUBJECTS','Manage Subjects'],['MANAGE_SCHEDULE','Manage Schedule'],['MANAGE_ASSIGNMENTS','Manage Assignments'],['MANAGE_RESOURCES','Manage Resources / PDFs'],['MANAGE_EXAMS','Manage Exams'],['MANAGE_ANNOUNCEMENTS','Manage Announcements'],['MANAGE_TEACHER_CHAT','Teacher Chat'],['MANAGE_SITE','Manage Site'],['USE_AI','Use AI'],['MANAGE_DEVELOPERS','Manage Developers'],['MANAGE_REPORTS','Manage Bug Reports'],['VIEW_CLASS','View Class'],['ADMINISTRATOR','Administrator — ALL permissions']];
const api=async(path,opt={})=>{const r=await fetch(API+path,{credentials:'include',...opt,headers:{'Content-Type':'application/json',...(opt.headers||{})}});let d={};try{d=await r.json()}catch{}if(!r.ok){const error=new Error(d.error||d.message||'Request failed');error.status=r.status;throw error}const submittedForm=$('#modal form');if(submittedForm?.dataset.b4Submitted==='1')submittedForm.dataset.b4SubmitSucceeded='1';return d};
const toast=m=>{const e=document.createElement('div');e.className='toast';e.textContent=m;document.body.append(e);setTimeout(()=>e.remove(),2500)};
let deferredInstallPrompt=null;
let b4InstallState='unknown';
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  deferredInstallPrompt=e;
  b4InstallState='available';
});
window.addEventListener('appinstalled',()=>{
  deferredInstallPrompt=null;
  b4InstallState='installed';
  toast('B4 installed ✓');
});
function isB4Standalone(){
  return !!(
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    window.matchMedia?.('(display-mode: minimal-ui)').matches ||
    window.navigator.standalone===true ||
    String(document.referrer||'').startsWith('android-app://')
  );
}
async function detectB4Installed(){
  if(isB4Standalone())return true;
  // Avoid stale install flags: an uninstalled PWA can leave localStorage behind.
  try{
    if(typeof navigator.getInstalledRelatedApps==='function'){
      const apps=await navigator.getInstalledRelatedApps();
      if(Array.isArray(apps)&&apps.some(x=>x?.platform==='webapp')){
        return true;
      }
    }
  }catch{}
  return false;
}
function openInstallModal(state='ready'){
  const ar=S.lang==='ar';
  const installed=state==='installed';
  const unavailable=state==='unavailable';
  const title=installed?(ar?'B4 مثبت بالفعل':'B4 is already installed'):(ar?'تثبيت B4':'Install B4');
  const text=installed
    ?(ar?'التطبيق موجود بالفعل على جهازك ويمكنك فتحه من قائمة التطبيقات.':'B4 is already installed on this device and is ready to use.')
    :(unavailable
      ?(ar?'المتصفح لم يوفّر نافذة التثبيت الآن. جرّب فتح الموقع من Chrome وتأكد أن الموقع مؤهل للتثبيت.':'This browser has not made the install prompt available yet. Try opening B4 in Chrome and refresh the page.')
      :(ar?'ثبّت B4 كتطبيق مستقل للوصول السريع وتجربة أفضل.':'Install B4 as an app for faster access and a cleaner experience.'));
  const action=installed?(ar?'تم':'Done'):(unavailable?(ar?'حسنًا':'Got it'):(ar?'تثبيت الآن':'Install now'));
  modal(
    '<div class="install-modal">'+
      '<div class="install-modal-icon"><img src="/assets/logo.svg" alt="B4"></div>'+
      '<div class="install-modal-copy">'+
        '<div class="install-modal-kicker">B4 • TELECOMMUNICATION</div>'+
        '<h2>'+esc(title)+'</h2>'+
        '<p>'+esc(text)+'</p>'+
      '</div>'+
      (!installed&&!unavailable?'<div class="install-modal-points"><span>✓ '+(ar?'يعمل كتطبيق مستقل':'Runs like an app')+'</span><span>✓ '+(ar?'وصول أسرع':'Faster access')+'</span><span>✓ '+(ar?'واجهة أنظف':'Cleaner experience')+'</span></div>':'')+
      '<div class="install-modal-actions">'+
        '<button type="button" class="btn ghost install-modal-cancel">'+(installed||unavailable?(ar?'إغلاق':'Close'):(ar?'لاحقًا':'Later'))+'</button>'+
        '<button type="button" class="btn primary install-modal-confirm">'+esc(action)+'</button>'+
      '</div>'+
    '</div>'
  );
  $('#modal .install-modal-cancel')?.addEventListener('click',close);
  $('#modal .install-modal-confirm')?.addEventListener('click',async()=>{
    if(installed||unavailable)return close();
    close();
    await triggerB4Install();
  });
}
async function triggerB4Install(){
  if(!deferredInstallPrompt)return openInstallModal('unavailable');
  const prompt=deferredInstallPrompt;
  deferredInstallPrompt=null;
  try{
    await prompt.prompt();
    const result=await prompt.userChoice;
    if(result?.outcome==='accepted'){
      b4InstallState='installed';
      toast('Installing B4…');
    }else{
      b4InstallState='available';
      deferredInstallPrompt=prompt;
    }
  }catch(e){
    b4InstallState='available';
    deferredInstallPrompt=prompt;
    toast('Could not open the install prompt');
  }
}
async function installB4(){
  if(await detectB4Installed()){
    b4InstallState='installed';
    return openInstallModal('installed');
  }
  if(!deferredInstallPrompt){
    b4InstallState='unavailable';
    return openInstallModal('unavailable');
  }
  openInstallModal('ready');
}
let activeConfirmCancel=null;
const modalDrafts=new Map();
let activeModalDraftKey='';
function getModalDraftKey(html){
  const submit=(html.match(/onsubmit="([^"]+)"/)||[])[1]||'';
  const heading=(html.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/i)||[])[1]||'';
  const title=heading.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim();
  return submit||title?submit+'|'+title:'';
}
function captureModalDraft(){
  const root=$('#modal');
  if(!root||!activeModalDraftKey)return;
  if(activeModalDraftKey.includes('saveExam')&&typeof collectExamQuestions==='function'){
    collectExamQuestions();
    modalDrafts.set(activeModalDraftKey,{examDraft:JSON.parse(JSON.stringify(examDraft||[]))});
  }
  const fields=[...root.querySelectorAll('input,textarea,select')].filter(el=>el.type!=='password'&&el.type!=='file'&&(!activeModalDraftKey.includes('saveExam')||!el.closest('[data-qindex]')));
  const old=modalDrafts.get(activeModalDraftKey)||{};
  old.fields=fields.map(el=>({value:el.value,checked:!!el.checked}));
  old.savedAt=Date.now();
  modalDrafts.set(activeModalDraftKey,old);
}
function restoreModalDraft(key){
  if(!key)return;
  const saved=modalDrafts.get(key);
  if(!saved)return;
  if(saved.savedAt&&Date.now()-saved.savedAt>24*60*60*1000){modalDrafts.delete(key);return;}
  if(saved.examDraft&&key.includes('saveExam'))examDraft=JSON.parse(JSON.stringify(saved.examDraft));
  const fields=[...$('#modal').querySelectorAll('input,textarea,select')].filter(el=>el.type!=='password'&&el.type!=='file'&&(!key.includes('saveExam')||!el.closest('[data-qindex]')));
  (saved.fields||[]).forEach((item,i)=>{
    const el=fields[i];if(!el)return;
    if(el.type==='checkbox'||el.type==='radio')el.checked=item.checked;
    else el.value=item.value;
  });
}
const close=(fromPopstate=false)=>{
  if(activeConfirmCancel){
    const cancel=activeConfirmCancel;
    activeConfirmCancel=null;
    cancel();
    return
  }
  const form=$('#modal form');
  if(form?.dataset.b4SubmitSucceeded==='1')modalDrafts.delete(activeModalDraftKey);
  else captureModalDraft();
  $('#back')?.classList.remove('show');
  activeModalDraftKey='';
  if(!fromPopstate&&history.state?.b4Modal)history.back()
};
window.b4Close=close;
document.addEventListener('click',e=>{const back=$('#back');if(back?.classList.contains('show')&&e.target===back)close()});
document.addEventListener('input',e=>{
  if(!$('#back')?.classList.contains('show')||!$('#modal')?.contains(e.target))return;
  const form=e.target.closest('form');if(form)delete form.dataset.b4Submitted;
  captureModalDraft();
});
document.addEventListener('change',e=>{
  if(!$('#back')?.classList.contains('show')||!$('#modal')?.contains(e.target))return;
  const form=e.target.closest('form');if(form)delete form.dataset.b4Submitted;
  captureModalDraft();
});
document.addEventListener('submit',e=>{
  if(!$('#modal')?.contains(e.target))return;
  e.target.dataset.b4Submitted='1';
});
const modal=h=>{
  if($('#back')?.classList.contains('show'))captureModalDraft();
  else history.pushState({...history.state,b4View:S.view,b4Modal:true},'',location.href);
  $('#modal').innerHTML='<div class="modal">'+h+'</div>';
  activeModalDraftKey=getModalDraftKey(h);
  restoreModalDraft(activeModalDraftKey);
  $('#back').classList.add('show')
};
function confirmAction(message,options={}){
  const title=options.title||'Confirm action';
  const confirmText=options.confirmText||'Confirm';
  const cancelText=options.cancelText||'Cancel';
  const danger=options.danger!==false;
  return new Promise(resolve=>{
    let settled=false;
    const finish=value=>{
      if(settled)return;
      settled=true;
      activeConfirmCancel=null;
      $('#back')?.classList.remove('show');
      // Do not let closing a confirmation modal navigate to an older view.
      // This was sending users from Chat back to Dashboard after deletion.
      if(history.state?.b4Modal)history.replaceState({...history.state,b4Modal:false,b4View:S.view},'',location.href);
      resolve(value)
    };
    activeConfirmCancel=()=>finish(false);
    modal(
      '<div class="confirm-modal">'+
        '<div class="confirm-icon '+(danger?'danger':'')+'">'+(danger?'!':'✓')+'</div>'+
        '<div class="confirm-content">'+
          '<div class="confirm-kicker">B4 CLASS</div>'+
          '<h2>'+esc(title)+'</h2>'+
          '<p>'+esc(message)+'</p>'+
        '</div>'+
        '<div class="confirm-actions">'+
          '<button type="button" class="btn ghost confirm-cancel">'+esc(cancelText)+'</button>'+
          '<button type="button" class="btn '+(danger?'danger':'primary')+' confirm-ok">'+esc(confirmText)+'</button>'+
        '</div>'+
      '</div>'
    );
    $('#modal .confirm-cancel')?.addEventListener('click',()=>finish(false));
    $('#modal .confirm-ok')?.addEventListener('click',()=>finish(true));
  })
}
const can=p=>{if(!S.me)return false;if(Number(S.me.is_super_admin)===1)return true;return (S.me.permissions||[]).includes(p)};
const nav=[['dashboard','⌂'],['students','♙'],['teachers','♟'],['subjects','▣'],['schedule','◫'],['assignments','✓'],['resources','▤'],['exams','⌁'],['announcements','◈'],['chat','◌'],];
const B4_ROUTE_PATHS={
  dashboard:'/',students:'/students',teachers:'/teachers',subjects:'/subjects',schedule:'/schedule',
  assignments:'/assignments',resources:'/resources',exams:'/exam',announcements:'/announcements',
  chat:'/chat',ai:'/ai',teacherChat:'/teacher-chat',admin:'/admin',teacherCenter:'/teacher-center',
  settings:'/settings',reportBug:'/report-bug',developers:'/developers',
  'admin:reports':'/admin/reports','admin:accounts':'/admin/accounts','admin:permissions':'/admin/permissions',
  'admin:roles':'/admin/roles','admin:students':'/admin/students','admin:teachers':'/admin/teachers',
  'admin:subjects':'/admin/subjects','admin:schedule':'/admin/schedule','admin:keys':'/admin/keys',
  'admin:badges':'/admin/badges','admin:admins':'/admin/admins','admin:logs':'/admin/logs',
  'admin:site':'/admin/site','admin:ai-conversations':'/admin/ai-conversations','admin:notifications':'/admin/notifications','teacher:exam-logs':'/teacher-center/exam-logs'
};
function b4PathForView(view){
  if(view==='subject'&&Number(S.subjectId)>0)return '/subjects/'+Number(S.subjectId);
  if(['exam-fullscreen','exam-run','exam-locked','exam-unavailable','exam-result','exam-answers','exam-review'].includes(view)){
    const examId=Number(S.pendingExamId||S.examRun?.id||S.examResult?.exam_id||S.examReview?.exam_id||S.examAnswers?.exam_id||0);
    return examId?'/exam/'+examId:'/exam';
  }
  return B4_ROUTE_PATHS[view]||B4_ROUTE_PATHS.dashboard;
}
function b4ReadRoute(pathname){
  let path=String(pathname||'/').split('?')[0].split('#')[0]||'/';
  while(path.length>1&&path.endsWith('/'))path=path.slice(0,-1);
  if(path==='/')return {view:null,id:0};
  const direct=Object.entries(B4_ROUTE_PATHS).find(([,url])=>url===path);
  if(direct)return {view:direct[0],id:0};
  let m=path.match(/^\/subjects\/(\d+)$/);if(m)return {view:'subject',id:Number(m[1])};
  m=path.match(/^\/assignments\/(\d+)$/);if(m)return {view:'assignments',id:Number(m[1])};
  m=path.match(/^\/exam\/(\d+)$/);if(m)return {view:'exams',id:Number(m[1]),examId:Number(m[1])};
  return {view:null,id:0};
}

function go(v){
  if(!S.me&&!['students','teachers','subjects','schedule','developers','reportBug'].includes(v)){loginModal();return}
  if(S.view==='exam-run'&&v!=='exam-run'&&isExamCameraCaptureActive())return;
  if(S.view==='exam-run'&&v!=='exam-run'&&!window.examExitAllowed)lockActiveExam('LEFT_EXAM');
  const changeView=()=>{S.view=v;window.b4SaveView?.(v);render()};
  if(S.view!==v&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.startViewTransition(changeView);
  }else changeView();
  window.scrollTo({top:0,behavior:'smooth'});
  $('#side')?.classList.remove('open');
}
function buildNav(){if(!S.me)return nav.filter(x=>['students','teachers','subjects','schedule'].includes(x[0])).concat([['reportBug','⚑'],['developers','⌘']]).map(x=>'<button data-v="'+x[0]+'" class="'+(S.view===x[0]?'active':'')+'">'+x[1]+' <span>'+t(x[0])+'</span></button>').join('');
let a=nav.map(x=>'<button data-v="'+x[0]+'" class="'+(S.view===x[0]?'active':'')+'">'+x[1]+' <span>'+t(x[0])+'</span></button>').join('');
if(S.me.role==='TEACHER'||can('MANAGE_ASSIGNMENTS'))a+='<button data-v="teacherCenter" class="'+(S.view==='teacherCenter'?'active':'')+'">◈ <span>'+t('teacherCenter')+'</span></button>';
if(can('MANAGE_TEACHER_CHAT')||S.me.role==='TEACHER'||Number(S.me.is_super_admin)===1)a+='<button data-v="teacherChat" class="'+(S.view==='teacherChat'?'active':'')+'">☷ <span>'+t('teacherChat')+'</span></button>';
if(can('VIEW_ADMIN_CENTER')||can('MANAGE_REPORTS'))a+='<button data-v="admin" class="'+(S.view==='admin'?'active':'')+'">⚙ <span>'+t('admin')+'</span></button>';
a+='<button data-v="settings" class="'+(S.view==='settings'?'active':'')+'">⚙ <span>'+t('settings')+'</span></button>';a+='<button data-v="reportBug" class="'+(S.view==='reportBug'?'active':'')+'">⚑ <span>'+t('reportBug')+'</span></button>';a+='<button data-v="developers" class="'+(S.view==='developers'?'active':'')+'">⌘ <span>'+t('developers')+'</span></button>';return a}
function title(h,p,b=''){return '<div class="title"><div><div class="eyebrow">B4 • TELECOMMUNICATION</div><h1>'+h+'</h1><p>'+p+'</p></div><div class="actions">'+b+'</div></div>'}
function dashboard(){return title('Welcome to B4 ',S.me?'<button class="btn primary" onclick="aiModal()">✦ '+t('ai')+'</button>':'<button class="btn primary" onclick="loginModal()">'+t('login')+'</button>')+
'<div class="hero"><div><span class="eyebrow">WE SCHOOL • B4</span><h1>B4 Telecommunication</h1><p></p><button class="btn primary ai-ask-btn" onclick="aiModal()">✦ Ask B4 AI</button></div></div>'+
'<div class="grid stats"><div class="card stat"><small>Students</small><b data-stat-count="'+S.students.length+'">0</b></div><div class="card stat"><small>Teachers</small><b data-stat-count="'+S.teachers.length+'">0</b></div><div class="card stat"><small>Subjects</small><b data-stat-count="'+S.subjects.length+'">0</b></div><div class="card stat"><small>Assignments</small><b data-stat-count="'+S.assignments.length+'">0</b></div></div>'+
'<div class="grid c2"><div class="card dashboard-announcements"><div class="head"><h3>'+t('announcements')+'</h3>'+ (S.me?'<button class="btn ghost" onclick="go(\'announcements\')">View</button>':'')+'</div>'+(!S.me?'<p class="muted">Log in as a B4 student or teacher to see class announcements.</p>':S.announcements.slice(0,5).map(a=>'<div class="item"><div class="grow"><b>'+esc(a.title)+'</b><p class="muted">'+esc(a.body||'')+'</p></div></div>').join('')||'<div class="empty">No announcements.</div>')+'</div>'+
'<div class="card ai-dashboard-card"><div class="head ai-dashboard-head"><h3>✦ '+t('ai')+'</h3><span class="badge good"><i class="ai-live-dot"></i> ONLINE</span></div><div class="ai-dashboard-art"><div class="ai-orbit ai-orbit-one"></div><div class="ai-orbit ai-orbit-two"></div><div class="ai-dashboard-core">✦</div><span class="ai-spark ai-spark-one">✧</span><span class="ai-spark ai-spark-two">✦</span></div><div class="ai-dashboard-copy"><span class="ai-kicker">YOUR STUDY COMPANION</span><h2>Study smarter with <em>B4 AI</em></h2><p>Ask questions, understand difficult lessons, and get help with your studies — all in one place.</p><button class="btn primary ai-dashboard-open" onclick="aiModal()">✦ Open B4 AI <span>→</span></button></div><div class="ai-dashboard-foot"><span>✦ Built for B4 students</span><span>Always ready to help</span></div></div></div>'}
function isSuperAdminAccount(user=S.me){
  const flag=user?.is_super_admin;
  return Number(flag)===1||flag===true||String(flag??'').trim().toLowerCase()==='true';
}
function applySuperAdminCrown(){
  const me=S.me;
  const ownName=String(me?.display_name||'').trim();
  const publicName=String(window.B4_PUBLIC_SUPER_ADMIN?.display_name||'').trim();
  const isOwnSuper=isSuperAdminAccount(me);
  const isSuperName=name=>!!name&&((!!publicName&&name===publicName)||(isOwnSuper&&name===ownName));
  const topName=$('#topName');
  if(topName){
    const label=(ownName||t('guest'));
    if(topName.textContent!==label)topName.textContent=label;
    const topIsSuper=isSuperName(label);
    topName.classList.toggle('super-admin-crown-name',topIsSuper);
    if(topIsSuper)topName.setAttribute('title',label+' • Super Admin');
    else if(String(topName.getAttribute('title')||'').includes('Super Admin'))topName.removeAttribute('title');
  }
  document.querySelectorAll('b,strong,span,small,p,a,button,div').forEach(el=>{
    if(el===topName||el.children.length||!el.childNodes.length)return;
    const label=el.textContent.trim(),matches=isSuperName(label);
    if(matches){el.classList.add('super-admin-crown-name');if(!String(el.getAttribute('title')||'').includes('Super Admin'))el.setAttribute('title',label+' • Super Admin');}
    else if(el.classList.contains('super-admin-crown-name'))el.classList.remove('super-admin-crown-name');
  });
}
function badgeHTML(badges,compact=false){
  const list=Array.isArray(badges)?badges:[];
  if(!list.length)return '';
  return '<span class="profile-badges" aria-label="Badges">'+list.map(b=>{
    const icon=b.icon_url?'<img src="'+esc(b.icon_url)+'" alt="">':'<span class="badge-fallback">✦</span>';
    return '<span class="profile-badge'+(compact?' compact':'')+'" title="'+esc(b.description||b.name||'Badge')+'">'+icon+'<span>'+esc(b.name||'Badge')+'</span></span>';
  }).join('')+'</span>';
}
function peopleCard(x,type){const code=type==='student'?(x.student_code||''):(x.teacher_code||'');return '<article id="person-'+type+'-'+Number(x.id)+'" class="card people-card"><div class="item person-item" style="padding:0;border:0"><img class="avatar" data-user-avatar="'+esc(x.user_id||'')+'" src="'+esc(x.avatar_url||BROKEN_IMAGE_FALLBACK)+'"><div class="grow"><div class="person-name-line"><b>'+esc(x.display_name||x.official_name||'')+'</b>'+badgeHTML(x.badges)+'</div><small class="muted identity-line">'+(code?'<span class="identity-code">'+esc(code)+'</span>':'<span class="identity-code empty-code">—</span>')+'</small></div><span class="badge">'+type+'</span></div>'+(can(type==='student'?'MANAGE_STUDENTS':'MANAGE_TEACHERS')?'<div class="actions-row"><button class="btn ghost" onclick="'+(type==='student'?'studentEdit('+x.id+')':'teacherEdit('+x.id+')')+'">Edit</button><button class="btn danger" onclick="'+(type==='student'?'studentDelete('+x.id+')':'teacherDelete('+x.id+')')+'">Delete</button></div>':'')+'</article>'}
function studentsV(){return title(t('students'),'B4 student',can('MANAGE_STUDENTS')?'<button class="btn primary" onclick="studentEdit()">＋ '+t('add')+'</button>':'')+'<div class="grid c3">'+S.students.map(x=>peopleCard(x,'student')).join('')+'</div>'}
function teachersV(){return title(t('teachers'),'B4 teacher',can('MANAGE_TEACHERS')?'<button class="btn primary" onclick="teacherEdit()">＋ '+t('add')+'</button>':'')+'<div class="grid c3">'+S.teachers.map(x=>peopleCard(x,'teacher')).join('')+'</div>'}
function subjectsV(){return title(t('subjects'),'Subjects and resources.',can('MANAGE_SUBJECTS')?'<button class="btn primary" onclick="subjectEdit()">＋ '+t('add')+'</button>':'')+'<div class="grid c3">'+S.subjects.map(s=>'<article class="card"><div class="head"><h3>'+esc(s.name)+'</h3></div><p class="muted">'+esc(s.teacher_name||'')+'</p><button class="btn primary" onclick="openSubject('+s.id+')">'+t('open')+' →</button>'+(can('MANAGE_SUBJECTS')?'<div class="actions-row"><button class="btn ghost" onclick="subjectEdit('+s.id+')">Edit</button><button class="btn danger" onclick="subjectDelete('+s.id+')">Delete</button></div>':'')+'</article>').join('')||'<div class="card empty">No subjects.</div>'+'</div>'}
function openSubject(id){const s=S.subjects.find(x=>Number(x.id)===Number(id));if(!s)return;S.subjectId=Number(id);S.view='subject';render();window.scrollTo({top:0,behavior:'smooth'})}
function subjectV(){const s=S.subjects.find(x=>Number(x.id)===Number(S.subjectId));if(!s){S.view='subjects';return subjectsV()}const resources=S.resources.filter(r=>Number(r.subject_id)===Number(s.id));const assignments=S.assignments.filter(a=>Number(a.subject_id)===Number(s.id));const exams=S.exams.filter(e=>Number(e.subject_id)===Number(s.id));const ar=S.lang==='ar';const labels={materials:ar?'موارد المادة':'Subject materials',resources:ar?'المصادر':'Resources',assignments:ar?'الواجبات':'Assignments',exams:ar?'الامتحانات':'Exams',noResources:ar?'لا توجد مصادر مرتبطة بهذه المادة حتى الآن':'No resources for this subject yet.',noAssignments:ar?'لا توجد واجبات مرتبطة بهذه المادة حتى الآن':'No assignments for this subject yet.',noExams:ar?'لا توجد امتحانات مرتبطة بهذه المادة حتى الآن':'No exams for this subject yet.',noFile:ar?'لا يوجد ملف':'No file',back:ar?'← المواد':'← Subjects',open:ar?'فتح →':'Open →'};return title(esc(s.name),esc(s.teacher_name||labels.materials),'<button class="btn ghost" onclick="go(\'subjects\')">'+labels.back+'</button>')+'<div class="grid c2"><div class="card"><div class="head"><h3>'+labels.resources+'</h3><span class="badge">'+resources.length+'</span></div>'+(resources.length?resources.map(r=>'<div class="item"><div class="grow"><b>'+esc(r.title)+'</b><p class="muted">'+esc(r.description||'')+'</p></div>'+(r.url||r.file_url?'<a class="btn primary" href="'+esc(r.url||r.file_url)+'" target="_blank" rel="noopener">'+labels.open+'</a>':'<span class="muted">'+labels.noFile+'</span>')+(can('MANAGE_RESOURCES')&&(r.filename||r.file_url)?'<button class="btn ghost" onclick="deleteResourceFile('+r.id+')">Remove file</button>':'')+'</div>').join(''): '<div class="empty">'+labels.noResources+'</div>')+'</div><div class="card"><div class="head"><h3>'+labels.assignments+'</h3><span class="badge">'+assignments.length+'</span></div>'+(assignments.length?assignments.map(a=>'<div class="item"><div class="grow"><b>'+esc(a.title)+'</b><p class="muted">'+esc(a.description||'')+'</p></div><button class="btn ghost" onclick="openAssignment('+a.id+')">'+labels.open+'</button></div>').join(''):'<div class="empty">'+labels.noAssignments+'</div>')+'</div></div>'+(exams.length?'<div class="card subject-section"><div class="head"><h3>'+labels.exams+'</h3><span class="badge">'+exams.length+'</span></div>'+exams.map(e=>'<div class="item"><div class="grow"><b>'+esc(e.title)+'</b><p class="muted">'+esc(e.description||'')+'</p></div><button class="btn ghost" onclick="startExam('+e.id+')">'+labels.open+'</button></div>').join('')+'</div>':'')}
function scheduleCell(v){const a=String(v||'').split('|');return '<div class="schedule-subject">'+esc(a[0]||'—')+'</div>'+(a[1]?'<div class="schedule-teacher">'+esc(a.slice(1).join('|'))+'</div>':'')}
function scheduleV(){const ar=S.lang==='ar';const periodName=n=>ar?['الحصة الأولى','الحصة الثانية','الحصة الثالثة','الحصة الرابعة','الحصة الخامسة','الحصة السادسة','الحصة السابعة','الحصة الثامنة'][n-1]:'Period '+n;const periods=[['8:00','8:50'],['8:50','9:40'],['9:40','10:30'],['11:00','11:50'],['11:50','12:40'],['12:40','1:30'],['1:50','2:40'],['2:40','3:30']];const head=(n)=>'<th data-period-head="'+n+'"><small>'+periods[n-1][0]+'–'+periods[n-1][1]+'</small><b>'+periodName(n)+'</b></th>';const days=S.schedule.map((r,i)=>'<section class="mobile-day-card" data-mobile-day="'+i+'"><h3>'+esc(r.day_name)+'</h3><div class="mobile-period-grid">'+periods.map((p,j)=>{const n=j+1;return '<div class="mobile-period" data-schedule-period="'+n+'"><small>'+periodName(n)+' · '+p[0]+'–'+p[1]+'</small>'+scheduleCell(r['p'+n]||'')+'</div>'+(n===3?'<div class="mobile-break" data-schedule-break="1"><b>BREAK 1</b><small>10:30–11:00</small></div>':'')+(n===6?'<div class="mobile-break" data-schedule-break="2"><b>BREAK 2</b><small>1:30–1:50</small></div>':'')}).join('')+'</div></section>').join('');const rows=S.schedule.map((r,i)=>'<tr data-schedule-day="'+i+'"><th class="schedule-day">'+esc(r.day_name)+'</th>'+[r.p1,r.p2,r.p3].map((v,j)=>'<td data-schedule-period="'+(j+1)+'">'+scheduleCell(v)+'</td>').join('')+(i===0?'<td class="break-cell break-cell-merged" data-schedule-break="1" rowspan="'+Math.max(S.schedule.length,1)+'"><span>BREAK 1</span></td>':'')+[r.p4,r.p5,r.p6].map((v,j)=>'<td data-schedule-period="'+(j+4)+'">'+scheduleCell(v)+'</td>').join('')+(i===0?'<td class="break-cell break-cell-merged" data-schedule-break="2" rowspan="'+Math.max(S.schedule.length,1)+'"><span>BREAK 2</span></td>':'')+[r.p7,r.p8].map((v,j)=>'<td data-schedule-period="'+(j+7)+'">'+scheduleCell(v)+'</td>').join('')+'</tr>').join('');return title(t('schedule'),'B4 • Telecommunication',can('MANAGE_SCHEDULE')?'<button class="btn primary" onclick="scheduleEdit()">Edit schedule</button>':'')+'<button class="btn ghost schedule-expand-btn" onclick="openScheduleModal()" title="Expand schedule">⛶ <span>Expand</span></button>'+'<div class="card tablewrap b4-schedule-wrap"><table class="table b4-schedule"><thead><tr><th class="schedule-day-head">Day</th>'+head(1)+head(2)+head(3)+'<th class="break-head" data-break-head="1" aria-label="Break 1"></th>'+head(4)+head(5)+head(6)+'<th class="break-head" data-break-head="2" aria-label="Break 2"></th>'+head(7)+head(8)+'</tr></thead><tbody>'+rows+'</tbody></table></div><div class="b4-mobile-schedule">'+days+'</div>'}
function openScheduleModal(){const source=document.querySelector('.b4-schedule-wrap .b4-schedule');if(!source)return;closeScheduleModal();const modal=document.createElement('div');modal.className='schedule-fullscreen-modal';modal.dataset.theme=S.theme||document.documentElement.dataset.theme||'light';modal.id='scheduleFullscreenModal';modal.innerHTML='<div class="schedule-modal-landscape"><button class="schedule-modal-close" type="button" aria-label="Close schedule" onclick="closeScheduleModal()">×</button><div class="schedule-modal-stage"><div class="schedule-modal-scaled"></div></div></div>';const table=source.cloneNode(true);table.classList.add('schedule-modal-table');modal.querySelector('.schedule-modal-scaled').appendChild(table);document.body.appendChild(modal);document.body.classList.add('schedule-modal-open');document.addEventListener('keydown',scheduleModalEsc);fitScheduleModal();requestAnimationFrame(()=>{modal.classList.add('is-open');fitScheduleModal()});modal.addEventListener('click',e=>{if(e.target===modal)closeScheduleModal()});window.addEventListener('resize',fitScheduleModal,{passive:true})}
function fitScheduleModal(){const modal=document.getElementById('scheduleFullscreenModal');if(!modal)return;const table=modal.querySelector('.schedule-modal-table'),scaled=modal.querySelector('.schedule-modal-scaled'),stage=modal.querySelector('.schedule-modal-stage');if(!table||!scaled||!stage)return;const portrait=window.matchMedia('(max-width:800px) and (orientation:portrait)').matches;const card=modal.querySelector('.schedule-modal-landscape');if(card){card.style.width=portrait?'100dvh':'min(98vw,1600px)';card.style.height=portrait?'100vw':'min(96dvh,1100px)'}scaled.style.position='relative';scaled.style.left='auto';scaled.style.top='auto';scaled.style.transform='none';scaled.style.transformOrigin='initial';scaled.style.width='100%';scaled.style.height='100%';scaled.style.margin='0';scaled.style.flex='1 1 auto';scaled.style.minWidth='0';scaled.style.minHeight='0';stage.style.width='100%';stage.style.height='100%';stage.style.display='flex';stage.style.flex='1 1 auto';stage.style.minWidth='0';stage.style.minHeight='0';table.style.width='100%';table.style.minWidth='0';table.style.maxWidth='100%';table.style.height='100%';table.style.minHeight='0';table.style.tableLayout='fixed';table.style.transform='none';table.style.borderCollapse='separate';table.style.borderSpacing=portrait?'2px':'4px';}function closeScheduleModal(){const modal=document.getElementById('scheduleFullscreenModal');if(modal)modal.remove();document.body.classList.remove('schedule-modal-open');document.removeEventListener('keydown',scheduleModalEsc)}
function scheduleModalEsc(e){if(e.key==='Escape')closeScheduleModal()}
window.addEventListener('resize',()=>{if(document.getElementById('scheduleFullscreenModal'))fitScheduleModal()});
function getSchoolStatus(now=new Date(siteNowMs())){const local=new Date(now.toLocaleString('en-US',{timeZone:'Africa/Cairo'}));const day=local.getDay(),mins=local.getHours()*60+local.getMinutes(),seconds=local.getSeconds();const ranges=[{type:'period',n:1,start:480,end:530},{type:'period',n:2,start:530,end:580},{type:'period',n:3,start:580,end:630},{type:'break',n:1,start:630,end:660},{type:'period',n:4,start:660,end:710},{type:'period',n:5,start:710,end:760},{type:'period',n:6,start:760,end:810},{type:'break',n:2,start:810,end:830},{type:'period',n:7,start:830,end:880},{type:'period',n:8,start:880,end:930}];if(day===5||day===6||mins<480||mins>=930)return {type:'out',day,mins};const active=ranges.find(x=>mins>=x.start&&mins<x.end);if(!active)return {type:'out',day,mins};const row=S.schedule.find((r,i)=>{const name=String(r.day_name||'').trim().toLowerCase();const map={sunday:0,sun:0,'الأحد':0,monday:1,mon:1,'الاثنين':1,'الإثنين':1,tuesday:2,tue:2,'الثلاثاء':2,wednesday:3,wed:3,'الأربعاء':3,thursday:4,thu:4,'الخميس':4};return (map[name]??i)===day});const val=active.type==='period'?(row?.['p'+active.n]||''):'';const parts=String(val).split('|');return {...active,day,mins,row,subject:parts[0]?.trim()||'',teacher:parts.slice(1).join('|').trim(),left:active.end-mins,leftSeconds:Math.max(0,active.end*60-(mins*60+seconds))}}
function updateSchoolStatus(){const status=getSchoolStatus();const label=$('#liveLabel'),detail=$('#miniTime'),live=document.querySelector('.live');if(!label||!detail||!live)return;live.classList.toggle('is-break',status.type==='break');live.classList.toggle('is-out',status.type==='out');live.classList.toggle('is-period',status.type==='period');const remaining=Number(status.leftSeconds||0),countdown=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');if(status.type==='period'){label.textContent=status.subject||('PERIOD '+status.n);detail.textContent=countdown+' left';detail.title=(status.teacher?status.teacher+' • ':'')+'Class ends at '+({1:'08:50',2:'09:40',3:'10:30',4:'11:50',5:'12:40',6:'13:30',7:'14:40',8:'15:30'}[status.n]||'')}else if(status.type==='break'){label.textContent='BREAK';detail.textContent=countdown+' left';detail.title='Break '+status.n+' • '+(status.n===1?'10:30–11:00':'13:30–13:50')}else{label.textContent='OUT';detail.textContent='Outside school hours';detail.title='School hours: 08:00–15:30'}document.querySelectorAll('[data-schedule-period],[data-schedule-break]').forEach(el=>el.classList.remove('is-current-period','is-current-break'));document.querySelectorAll('[data-period-head],[data-break-head]').forEach(el=>el.classList.remove('is-current-period','is-current-break'));const dayIndex=S.schedule.findIndex((r,j)=>{const n=String(r.day_name||'').trim().toLowerCase();const m={sunday:0,sun:0,'الأحد':0,monday:1,mon:1,'الاثنين':1,'الإثنين':1,tuesday:2,tue:2,'الثلاثاء':2,wednesday:3,wed:3,'الأربعاء':3,thursday:4,thu:4,'الخميس':4};return (m[n]??j)===status.day});if(status.type==='period'){const activeDay=document.querySelector('[data-schedule-day="'+dayIndex+'"]');activeDay?.querySelectorAll('td[data-schedule-period="'+status.n+'"]').forEach(el=>el.classList.add('is-current-period'));const activeMobileDay=document.querySelector('[data-mobile-day="'+dayIndex+'"]');activeMobileDay?.querySelectorAll('.mobile-period[data-schedule-period="'+status.n+'"]').forEach(el=>el.classList.add('is-current-period'))}if(status.type==='break'){const activeDay=document.querySelector('[data-schedule-day="'+dayIndex+'"]');activeDay?.querySelectorAll('[data-schedule-break="'+status.n+'"]').forEach(el=>el.classList.add('is-current-break'));const activeMobileDay=document.querySelector('[data-mobile-day="'+dayIndex+'"]');activeMobileDay?.querySelectorAll('[data-schedule-break="'+status.n+'"]').forEach(el=>el.classList.add('is-current-break'))}document.querySelectorAll('[data-schedule-day]').forEach(el=>el.classList.toggle('is-today',Number(el.dataset.scheduleDay)===dayIndex));document.querySelectorAll('[data-mobile-day]').forEach(el=>el.classList.toggle('is-today',Number(el.dataset.mobileDay)===dayIndex));const modalTable=document.querySelector('#scheduleFullscreenModal .schedule-modal-table');if(modalTable){modalTable.querySelectorAll('[data-schedule-period],[data-schedule-break]').forEach(el=>el.classList.remove('is-current-period','is-current-break'));const sourceTable=document.querySelector('.b4-schedule-wrap .b4-schedule');if(sourceTable){sourceTable.querySelectorAll('.is-current-period,.is-current-break').forEach(el=>{const key=el.getAttribute('data-schedule-period')?'[data-schedule-period="'+el.getAttribute('data-schedule-period')+'"]':el.getAttribute('data-schedule-break')?'[data-schedule-break="'+el.getAttribute('data-schedule-break')+'"]':null;if(key){const row=el.closest('tr[data-schedule-day]');const selector=row?'tr[data-schedule-day="'+row.getAttribute('data-schedule-day')+'"] '+key:key;const target=modalTable.querySelector(selector);if(target)target.classList.add(el.classList.contains('is-current-period')?'is-current-period':'is-current-break')}})}}}
function assignmentTime(a){const due=Number(a?.assignment_due_ms),start=Number(a?.assignment_start_ms);if(!Number.isFinite(due)||due<=0)return {label:'No deadline',tone:'green',pct:100};const now=siteNowMs(),left=due-now;if(left<=0)return {label:'Deadline passed',tone:'red',pct:0};if(!Number.isFinite(start)||start>=due)return {label:'Time left '+Math.ceil(left/1000)+'s',tone:'green',pct:100};const total=due-start;const pct=Math.min(100,Math.max(0,(left/total)*100));const minutes=left/60000;const tone=minutes<=10?'red':minutes<=30?'yellow':'green';const d=Math.floor(left/86400000),h=Math.floor(left%86400000/3600000),m=Math.floor(left%3600000/60000),ss=Math.floor(left%60000/1000);return {label:d>0?d+'d '+h+'h '+m+'m':h>0?h+'h '+m+'m '+String(ss).padStart(2,'0')+'s':m>0?m+'m '+String(ss).padStart(2,'0')+'s':String(ss)+'s',tone,pct}}
function examTime(e){
  const endValue=e?.end_ms;
  const startValue=e?.exam_start_ms;
  const end=(endValue===null||endValue===undefined||endValue==='')?NaN:Number(endValue);
  const start=(startValue===null||startValue===undefined||startValue==='')?NaN:Number(startValue);
  const now=siteNowMs();
  const fmt=ms=>{const total=Math.max(0,Math.floor(ms/1000)),d=Math.floor(total/86400),h=Math.floor(total%86400/3600),m=Math.floor(total%3600/60),s=total%60;return d>0?d+'d '+h+'h '+m+'m':h>0?h+'h '+m+'m '+String(s).padStart(2,'0')+'s':m>0?m+'m '+String(s).padStart(2,'0')+'s':s+'s'};
  if(Number.isFinite(end)){const left=end-now;if(left<=0)return {label:'Exam closed',tone:'red',pct:0};if(!Number.isFinite(start)||start>=end)return {label:'Time left '+fmt(left),tone:'green',pct:100};const total=end-start;const pct=Math.min(100,Math.max(0,(left/total)*100));const tone=left<=10*60000?'red':left<=30*60000?'yellow':'green';return {label:'Time left '+fmt(left),tone,pct}}
  return {label:'No Deadline',tone:'green',pct:100};
}
function updateExamCountdowns(){document.querySelectorAll('[data-exam-id]').forEach(el=>{const e=S.exams.find(x=>Number(x.id)===Number(el.dataset.examId));if(!e)return;const tm=examTime(e);el.textContent=tm.label;el.className='countdown '+tm.tone;const bar=document.querySelector('[data-exam-bar="'+e.id+'"]');if(bar){bar.className=tm.tone;bar.style.width=tm.pct+'%'}const open=el.closest('.card')?.querySelector('[data-exam-open]');if(open){const closed=tm.label==='Exam closed';open.disabled=closed;open.classList.toggle('disabled',closed);open.title=tm.label}}
)}
function assignmentCard(a){const tm=assignmentTime(a);const studentExpired=!!(S.me&&S.me.role==='STUDENT'&&tm.label==='Deadline passed');return '<article class="card assignment-card" data-live-id="'+esc(a.id)+'"><div class="head"><div><span class="badge">'+esc(a.status||'OPEN')+'</span><h3>'+esc(a.title)+'</h3></div><span class="assignment-subject">'+esc(a.subject_name||'')+'</span></div><p>'+esc(a.description||'')+'</p><div class="assignment-countdown"><span>Time left</span><b class="countdown '+tm.tone+'" data-assignment-id="'+a.id+'">'+tm.label+'</b></div><div class="assignment-bar"><span class="'+tm.tone+'" data-assignment-bar="'+a.id+'" style="width:'+tm.pct+'%"></span></div><div class="assignment-file">'+(a.attachment_id?'<span>📎 '+esc(a.attachment_name||'Assignment file')+'</span>':'<span class="muted">No file attached</span>')+'<button type="button" data-assignment-open="'+a.id+'" class="btn primary'+(studentExpired?' disabled':'')+'" '+(studentExpired?'disabled ':'')+'onclick="openAssignment('+a.id+')">'+(studentExpired?'Deadline passed':'Open Assignment →')+'</button></div>'+(can('MANAGE_ASSIGNMENTS')?'<div class="actions-row"><button class="btn ghost" onclick="assignmentEdit('+a.id+')">Edit</button><button class="btn ghost" onclick="assignmentSubmissions('+a.id+')">Submissions</button><button class="btn danger" onclick="delAPI(\'/api/admin/assignments/'+a.id+'\',\'Assignment deleted\')">Delete</button></div>':'')+'</article>'}
function tasksV(){return title(t('assignments'),' ',can('MANAGE_ASSIGNMENTS')?'<button class="btn primary" onclick="assignmentEdit()">＋ '+t('add')+'</button>':'')+'<div class="grid c2">'+S.assignments.map(assignmentCard).join('')+'</div>'}
function updateAssignmentCountdowns(){if(S.view!=='assignments')return;document.querySelectorAll('[data-assignment-id]').forEach(el=>{const a=S.assignments.find(x=>Number(x.id)===Number(el.dataset.assignmentId));if(!a)return;const tm=assignmentTime(a);el.textContent=tm.label;el.className='countdown '+tm.tone;const bar=document.querySelector('[data-assignment-bar="'+a.id+'"]');if(bar){bar.className=tm.tone;bar.style.width=tm.pct+'%'}const open=document.querySelector('[data-assignment-open="'+a.id+'"]');if(open&&S.me?.role==='STUDENT'){const expired=tm.label==='Deadline passed';open.disabled=expired;open.classList.toggle('disabled',expired);open.textContent=expired?'Deadline passed':'Open Assignment →'}})}
function siteNowMs(){const o=Number(S.serverClockOffsetMs);return Date.now()+(Number.isFinite(o)?o:0)}
function updateLiveClock(){
  updateSchoolStatus();
  updateAssignmentCountdowns();
  updateExamCountdowns();
}
async function syncSiteClock(){
  try{
    const before=Date.now();
    const d=await api('/api/time');
    const after=Date.now();
    const server=Number(d.epoch_ms);
    if(!Number.isFinite(server))return;
    S.serverClockOffsetMs=server-((before+after)/2);
    S.serverNowMs=server;
    S.serverTimeZone=d.time_zone||'Africa/Cairo';
    updateLiveClock();
  }catch{}
}
function startAssignmentCountdown(){
  if(window.assignmentCountdownTimer)return;
  updateLiveClock();
  syncSiteClock();
  window.assignmentCountdownTimer=setInterval(updateLiveClock,1000);
  clearInterval(window.siteClockSyncTimer);
  window.siteClockSyncTimer=setInterval(syncSiteClock,60000);
}
function liveDataSignature(){
  return JSON.stringify({
    students:S.students.map(x=>[x.id,x.display_name,x.avatar_url]),
    teachers:S.teachers.map(x=>[x.id,x.display_name,x.avatar_url]),
    subjects:S.subjects.map(x=>[x.id,x.name,x.progress,x.teacher_name]),
    schedule:S.schedule,
    assignments:S.assignments.map(x=>[x.id,x.title,x.status,x.description,x.due_at,x.attachment_id,x.submission_id,x.submission_file_id,x.submission_name,x.score]),
    resources:S.resources.map(x=>[x.id,x.title,x.description,x.url,x.file_url,x.filename]),
    exams:S.exams.map(x=>[x.id,x.title,x.status,x.starts_at,x.ends_at,x.duration_minutes]),
    announcements:S.announcements.map(x=>[x.id,x.title,x.body,x.category,x.source,x.creator_name,x.creator_photo_url,(x.attachments||[]).map(f=>[f.id,f.title,f.url,f.mime_type]),(x.comments||[]).map(k=>[k.id,k.user_id,k.body,k.created_at,k.author_name])]),
    notifications:S.notifications.map(x=>[x.id,x.title,x.body,x.read_at]),
    developers:S.developers.map(x=>[x.id,x.name,x.title,x.title2,x.avatar_url])
  })
}
let examExitGuardInstalled=false;
window.examExitAllowed=false;
window.examViewportBaseline=null;
function captureExamViewport(){
  window.examViewportBaseline={
    width:Number(window.innerWidth||0),
    outerWidth:Number(window.outerWidth||window.innerWidth||0),
    height:Number(window.outerHeight||window.innerHeight||0),
    screenWidth:Number(window.screen?.width||0),
    screenHeight:Number(window.screen?.height||0),
    availWidth:Number(window.screen?.availWidth||0),
    availHeight:Number(window.screen?.availHeight||0)
  };
}
function isExamCameraCaptureActive(){
  if(window.examCameraCapturePending)return true;
  try{
    const until=Number(sessionStorage.getItem('b4ExamCameraCaptureUntil')||0);
    return until>Date.now();
  }catch{return false}
}
function beginExamCameraCapture(){
  window.examCameraCapturePending=true;
  try{sessionStorage.setItem('b4ExamCameraCaptureUntil',String(Date.now()+10*60*1000))}catch{}
  clearTimeout(window.examCameraCaptureReturnTimer);
}
function finishExamCameraCapture(hasFile){
  clearTimeout(window.examCameraCaptureReturnTimer);
  window.examCameraCapturePending=false;
  try{sessionStorage.removeItem('b4ExamCameraCaptureUntil')}catch{}
  if(S.view==='exam-run'&&!window.examExitAllowed){
    // Opening the native camera/file picker can leave browser fullscreen and
    // restore the page with different viewport dimensions. Re-baseline first.
    captureExamViewport();
    window.examCameraReturnGraceUntil=Date.now()+8000;
    const activeFullscreen=!!(document.fullscreenElement||document.webkitFullscreenElement);
    if(window.examFullscreenRequired&&!activeFullscreen){
      // Mobile browsers generally cannot re-enter fullscreen without a fresh user gesture.
      // Do not punish the student for the camera picker exiting fullscreen.
      window.examFullscreenRequired=false;
      window.examFullscreenSuspendedForCamera=true;
    }
  }
}
function lockActiveExam(reason='LEFT_EXAM'){
  const id=Number(S.examRun?.id||0);
  if(!id||window.examExitAllowed||S.view!=='exam-run'||isExamCameraCaptureActive())return;
  window.examExitAllowed=true;
  clearInterval(window.examTimer);
  clearTimeout(examSaveTimer);
  if(S.examRun){
    S.examRun.locked=true;
    S.examRun.lockReason=reason;
    const messages={
      SCREENSHOT_KEY_DETECTED:'A Print Screen key press was detected. Your exam was automatically locked.',
      APP_SWITCH_OR_CAPTURE:'The exam tab or browser became hidden. The website cannot identify whether this was an app switch, screen recording, or screen sharing.',
      FULLSCREEN_EXIT:'Full Screen was exited during the exam.',
      WINDOW_RESIZED:'A major window-size change was detected during the exam.',
      PAGE_CLOSED_OR_RELOADED:'The exam page was closed or reloaded.',
      LEFT_EXAM:'You left the exam screen during the exam.'
    };
    S.examRun.lockMessage=messages[reason]||'A security rule was triggered. Your exam was automatically locked.';
  }
  const local=S.exams.find(x=>Number(x.id)===id);
  if(local)local.attempt_status='LOCKED';
  window.examFullscreenRequired=false;
  try{
    const payload=JSON.stringify({reason,answers:collectExamAnswers()});
    const url=API+'/api/exams/'+id+'/lock';
    fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:payload,credentials:'include',keepalive:true})
      .then(response=>{if(!response.ok)throw new Error('Exam lock request failed');})
      .catch(()=>{
        try{navigator.sendBeacon?.(url,new Blob([payload],{type:'application/json'}));}catch{}
      });
  }catch{}
}
function showExamLockedIfNeeded(){
  if(S.view!=='exam-run'||!S.examRun?.locked)return;
  S.view='exam-locked';
  render();
  window.scrollTo({top:0,behavior:'smooth'});
}
function installExamExitGuard(){
  if(examExitGuardInstalled)return;
  examExitGuardInstalled=true;
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='hidden'&&S.view==='exam-run'&&!window.examExitAllowed&&!isExamCameraCaptureActive()){
      lockActiveExam('APP_SWITCH_OR_CAPTURE');
      return;
    }
    if(document.visibilityState==='visible')showExamLockedIfNeeded();
  });
  window.addEventListener('pagehide',()=>{
    if(S.view==='exam-run'&&!window.examExitAllowed&&!isExamCameraCaptureActive()){
      lockActiveExam('PAGE_CLOSED_OR_RELOADED');
    }
  });
  const checkExamFullscreen=()=>{
    if(S.view!=='exam-run'||!window.examFullscreenRequired||window.examExitAllowed||isExamCameraCaptureActive())return;
    const activeFullscreen=!!(document.fullscreenElement||document.webkitFullscreenElement);
    if(!activeFullscreen){
      // Native camera/file pickers may dispatch fullscreenchange AFTER the
      // input change/focus event. During this short return grace, treat that
      // delayed exit as part of the camera flow, not as an exam violation.
      const cameraGraceUntil=Number(window.examCameraReturnGraceUntil||0);
      if(cameraGraceUntil>Date.now()){
        window.examFullscreenRequired=false;
        window.examFullscreenSuspendedForCamera=true;
        return;
      }
      lockActiveExam('FULLSCREEN_EXIT');
      showExamLockedIfNeeded();
    }
  };
  document.addEventListener('fullscreenchange',checkExamFullscreen);
  document.addEventListener('webkitfullscreenchange',checkExamFullscreen);
  // Some mobile browsers miss or delay the fullscreenchange event. Keep a small watchdog
  // while an exam is active so leaving fullscreen is still caught.
  clearInterval(window.examFullscreenWatchdog);
  window.examFullscreenWatchdog=setInterval(checkExamFullscreen,500);
  // Detect split-screen and floating/pop-up windows by comparing both inner and outer dimensions.
  // Use outerHeight rather than innerHeight to avoid treating the on-screen keyboard as a resize.
  const checkWindowDimensions=()=>{
    if(S.view!=='exam-run'||window.examExitAllowed||isExamCameraCaptureActive())return;
    const base=window.examViewportBaseline;
    if(!base)return;
    const width=Number(window.innerWidth||0);
    const outerWidth=Number(window.outerWidth||width);
    const height=Number(window.outerHeight||window.innerHeight||0);
    const widthReduced=(base.width>0&&width>0&&width<=base.width*0.90)||
      (base.outerWidth>0&&outerWidth>0&&outerWidth<=base.outerWidth*0.90);
    const heightReduced=base.height>0&&height>0&&height<=base.height*0.82;
    const screenWidth=Number(window.screen?.width||base.screenWidth||0);
    const screenHeight=Number(window.screen?.height||base.screenHeight||0);
    const availWidth=Number(window.screen?.availWidth||base.availWidth||screenWidth);
    const availHeight=Number(window.screen?.availHeight||base.availHeight||screenHeight);
    const alreadyInNarrowWindow=(screenWidth>0&&width>0&&width<=screenWidth*0.86)||
      (availWidth>0&&outerWidth>0&&outerWidth<=availWidth*0.86);
    const alreadyInShortWindow=(screenHeight>0&&height>0&&height<=screenHeight*0.76)||
      (availHeight>0&&height>0&&height<=availHeight*0.76);
    if(!widthReduced&&!heightReduced&&!alreadyInNarrowWindow&&!alreadyInShortWindow)return;
    lockActiveExam('WINDOW_RESIZED');
    showExamLockedIfNeeded();
  };
  window.addEventListener('resize',checkWindowDimensions,{passive:true});
  window.visualViewport?.addEventListener('resize',checkWindowDimensions,{passive:true});
  window.addEventListener('orientationchange',()=>{setTimeout(checkWindowDimensions,300)});
  window.addEventListener('pageshow',checkWindowDimensions);
  const resumeAfterCameraClosed=()=>{
    if(!isExamCameraCaptureActive())return;
    clearTimeout(window.examCameraCaptureReturnTimer);
    // Some mobile browsers return from the native camera without firing input/change
    // (for example when the user cancels). Keep the exemption briefly after focus returns.
    window.examCameraCaptureReturnTimer=setTimeout(()=>{
      if(!isExamCameraCaptureActive())return;
      finishExamCameraCapture(false);
      // finishExamCameraCapture refreshes the viewport baseline. Do not immediately
      // run the old resize baseline against the camera/browser transition.
    },12000);
  };
  window.addEventListener('focus',resumeAfterCameraClosed);
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible')resumeAfterCameraClosed();
  });
  checkWindowDimensions();
}
installExamExitGuard();
installExamContentProtection();

function patchExamCards(items){
  const root=document.querySelector('#content > .grid.exam-cards');
  if(!root)return;
  const nextItems=Array.isArray(items)?items:[];
  const existing=new Map([...root.children].filter(el=>el.dataset?.liveId).map(el=>[String(el.dataset.liveId),el]));
  if(!nextItems.length){
    root.innerHTML='<div class="card empty">No exams.</div>';
    return;
  }
  root.querySelectorAll(':scope > .empty, :scope > .card.empty').forEach(el=>el.remove());
  const ordered=[];
  for(const item of nextItems){
    const id=String(item.id);
    let node=existing.get(id);
    const holder=document.createElement('template');
    holder.innerHTML=String(examCard(item)).trim();
    const fresh=holder.content.firstElementChild;
    if(!fresh)continue;
    if(node){
      existing.delete(id);
      [...node.attributes].forEach(attr=>{if(!fresh.hasAttribute(attr.name))node.removeAttribute(attr.name)});
      [...fresh.attributes].forEach(attr=>{if(node.getAttribute(attr.name)!==attr.value)node.setAttribute(attr.name,attr.value)});
      morphHtml(node,fresh.innerHTML);
    }else{
      node=fresh;
    }
    ordered.push(node);
  }
  ordered.forEach((node,index)=>{
    const current=root.children[index];
    if(current!==node)root.insertBefore(node,current||null);
  });
  existing.forEach(node=>node.remove());
}
let liveSyncBusy=false;
let examCenterSyncBusy=false;
let examCenterSyncPending=false;
async function syncExamCenter(){
  if(!S.me||S.view!=='exams')return;
  if(examCenterSyncBusy){examCenterSyncPending=true;return;}
  examCenterSyncBusy=true;
  try{
    const data=await api('/api/exams/live',{cache:'no-store'});
    const next=Array.isArray(data.exams)?data.exams:[];
    if(JSON.stringify(next)===JSON.stringify(S.exams||[]))return;
    S.exams=next;
    patchExamCards(S.exams);
    updateExamCountdowns();
  }catch(e){
    console.warn('Live Exam Center sync failed:',e.message);
  }finally{
    examCenterSyncBusy=false;
    if(examCenterSyncPending){
      examCenterSyncPending=false;
      Promise.resolve().then(()=>syncExamCenter());
    }
  }
}
async function syncLiveData(forceFull=false){
  if(liveSyncBusy||!S.me)return;
  if(!forceFull&&S.view==='exams'){await syncExamCenter();return;}
  liveSyncBusy=true;
  try{
    const before=liveDataSignature();
    const beforeMe=JSON.stringify({
      id:S.me?.id,
      role:S.me?.role,
      is_super_admin:Number(S.me?.is_super_admin||0),
      status:S.me?.status,
      permissions:[...(S.me?.permissions||[])].slice().sort()
    });
    let meChanged=false;
    try{
      const meRes=await api('/api/auth/me',{cache:'no-store'});
      const nextMe=meRes.user;
      const afterMe=JSON.stringify({
        id:nextMe?.id,
        role:nextMe?.role,
        is_super_admin:Number(nextMe?.is_super_admin||0),
        status:nextMe?.status,
        permissions:[...(nextMe?.permissions||[])].slice().sort()
      });
      meChanged=beforeMe!==afterMe;
      S.me=nextMe;
    }catch(e){
      if(/Session expired|Not logged in|Login required/i.test(String(e?.message||''))){
        S.me=null;S.offlineMode=false;try{localStorage.removeItem('b4OfflineUser')}catch{}
        try{window.globalRealtimeStream?.close()}catch{}
        window.globalRealtimeStream=null;
        render();
        return;
      }
    }
    await loadData();
    const changed=before!==liveDataSignature();
    if(!changed&&!meChanged)return;

    // Permission / role / account-status changes must take effect immediately.
    // They are more important than preserving an open modal or form because
    // the current user's visible navigation and access may have changed.
    if(meChanged){
      render();
      return;
    }

    if($('#back')?.classList.contains('show'))return;
    if(S.view==='chat'||S.view==='teacherChat')return;
    if(S.view==='exam-run'||S.view==='exam-result'||S.view==='exam-answers'||S.view==='exam-review')return;
    if(!changed)return;
    if(S.view==='admin:logs'){loadLogs({silent:true});return}if(S.view==='teacher:exam-logs'){teacherExamLogsLoad({silent:true});return}
    if(S.view==='admin:reports'){loadReports({silent:true});return}
    if(S.view==='admin:permissions'){loadPermissions();return}
    if(S.view==='admin:accounts'){loadAccounts({silent:true});return}
    if($('#back')?.classList.contains('show'))return;
    if(S.view==='chat'||S.view==='teacherChat')return;
    if(S.view==='exam-run'||S.view==='exam-result'||S.view==='exam-answers'||S.view==='exam-review')return;
    if(S.view==='assignments'){
      patchLiveCards('#content > .grid.c2',S.assignments,assignmentCard);
      updateAssignmentCountdowns();
      return;
    }
    if(S.view==='exams'){
      patchLiveCards('#content > .grid.c2',S.exams,e=>{
        const tm=examTime(e);
        return '<article class="card" data-live-id="'+esc(e.id)+'"><div class="head"><span class="badge">'+esc(e.status)+'</span><span class="muted">'+esc(e.subject_name||'')+'</span></div><h3>'+esc(e.title)+'</h3><p class="muted">'+esc(e.description||'')+'</p><div class="meter"><span>Exam time</span><b class="countdown '+tm.tone+'" data-exam-id="'+e.id+'">'+tm.label+'</b></div><div class="assignment-bar exam-time-bar"><span class="'+tm.tone+'" data-exam-bar="'+e.id+'" style="width:'+tm.pct+'%"></span></div><div class="actions-row"><button class="btn primary" data-exam-open '+(tm.label==='Exam closed'?'disabled':'')+' onclick="startExam('+e.id+')">Open</button>'+(can('MANAGE_EXAMS')?'<button class="btn ghost" onclick="examEdit('+e.id+')">Edit</button><button class="btn danger" onclick="delAPI(\'/api/admin/exams/'+e.id+'\',\'Exam deleted\')">Delete</button><button class="btn ghost" onclick="submissions('+e.id+')">Submissions</button>':'')+'</div></article>';
      });
      updateExamCountdowns();
      return;
    }
    if(S.view==='announcements'){
      patchLiveCards('#content > .grid',S.announcements,a=>'<article class="card" data-live-id="'+esc(a.id)+'"><div class="head"><span class="badge">'+esc(a.category||'General')+'</span><small>'+esc(announcementTime(a.created_at))+'</small></div>'+(a.creator_name||a.creator_photo_url?renderAnnouncementAuthor(a):'')+'<h3>'+esc(a.title)+'</h3>'+formatAnnouncementBody(a.body||'')+renderClassroomAttachments(a.attachments)+renderAnnouncementComments(a)+(can('MANAGE_ANNOUNCEMENTS')?'<div class="actions-row"><button class="btn ghost" onclick="announcementEdit('+a.id+')">Edit</button><button class="btn danger" onclick="delAPI(\'/api/admin/announcements/'+a.id+'\',\'Announcement deleted\')">Delete</button></div>':'')+'</article>');
      return;
    }
    render();
  }catch{}
  finally{liveSyncBusy=false}
}
function ensureGlobalRealtime(){
  if(!S.me)return;
  if(window.globalRealtimeStream&&window.globalRealtimeStream.readyState!==2)return;
  try{
    window.globalRealtimeStream=new EventSource(API+'/api/live/stream',{withCredentials:true});
    window.globalRealtimeStream.addEventListener('open',()=>{
      window.globalRealtimeOnline=true;
      clearInterval(window.liveFallbackTimer);
    });
    let liveEventQueue=[];
    let liveEventFlushQueued=false;
    window.globalRealtimeStream.addEventListener('data-changed',(event)=>{
      try{liveEventQueue.push(JSON.parse(event.data||'{}'))}catch{liveEventQueue.push({})}
      if(liveEventFlushQueued)return;
      liveEventFlushQueued=true;
      queueMicrotask(async()=>{
        liveEventFlushQueued=false;
        const events=liveEventQueue.splice(0);
        await syncLiveData();
        const paths=events.map(x=>String(x.path||''));
        if(S.view==='admin:logs')loadLogs({silent:true});
        else if(S.view==='teacher:exam-logs')teacherExamLogsLoad({silent:true});
        else if(S.view==='admin:reports'&&paths.some(p=>p.includes('/api/admin/reports')))loadReports({silent:true});
        if(S.view==='exam-review'&&paths.some(p=>/\/api\/(admin\/exams|exams)\/.*(submission|grade|unlock|lock)/i.test(p)))refreshExamReviewLive();
        if(S.view==='exam-answers'&&paths.some(p=>/\/api\/(admin\/exams|exams)\/.*(grade|submission)/i.test(p)))refreshExamAnswersLive();
      });
    });
    window.globalRealtimeStream.addEventListener('permissions-changed',()=>syncLiveData(true));
    window.globalRealtimeStream.addEventListener('exam-locked',(event)=>{
      try{
        const data=JSON.parse(event.data||'{}');
        const examId=Number(data.examId||0);
        if(!examId)return;
        if(Number(S.examRun?.id)===examId&&S.view==='exam-run'){
          clearInterval(window.examTimer);clearTimeout(examSaveTimer);
          S.examRun={...S.examRun,locked:true,lockMessage:'This exam was locked on the device where it was started.'};
          S.view='exam-locked';window.examExitAllowed=true;
          if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
          render();window.scrollTo({top:0,behavior:'smooth'});
        }else if(Number(S.pendingExamId)===examId&&S.view==='exam-fullscreen'){
          S.pendingExamId=null;S.examRun={id:examId,locked:true,lockMessage:'This exam was locked on another device.'};
          S.view='exam-locked';render();
        }
        if(S.view==='exams')syncExamCenter();
      }catch{}
    });
    window.globalRealtimeStream.addEventListener('exam-submitted',(event)=>{
      try{
        const data=JSON.parse(event.data||'{}');
        const examId=Number(data.examId||0);
        if(examId&&Number(S.examRun?.id)===examId&&S.view==='exam-run'){
          clearInterval(window.examTimer);clearTimeout(examSaveTimer);
          window.examExitAllowed=true;S.examRun=null;
          loadStudentExamAnswers(examId);
        }
      }catch{}
    });
    window.globalRealtimeStream.addEventListener('exam-auto-submitted',(event)=>{
      try{
        const data=JSON.parse(event.data||'{}');
        const examId=Number(data.examId||0);
        if(examId&&Number(S.examRun?.id)===examId&&S.view==='exam-run'){
          clearInterval(window.examTimer);clearTimeout(examSaveTimer);
          window.examExitAllowed=true;S.examRun=null;
          loadStudentExamAnswers(examId);
        }
      }catch{}
    });
    window.globalRealtimeStream.addEventListener('exam-unlocked',async(event)=>{
      try{
        const data=JSON.parse(event.data||'{}');
        const examId=Number(data.examId||0);
        if(examId&&S.view==='exam-locked'&&Number(S.examRun?.id)===examId){
          toast('🔓 Exam unlocked — press Full Screen to continue.');
          await startExam(examId);
          return;
        }
        if(S.view==='exams')await syncExamCenter();
        else await syncLiveData();
        if(examId)toast('🔓 Your exam has been unlocked');
      }catch{}
    });
    window.globalRealtimeStream.addEventListener('notification',(event)=>{
      try{
        const n=JSON.parse(event.data||'{}');
        if(!n?.id)return;
        if((S.notifications||[]).some(x=>Number(x.id)===Number(n.id)))return;
        S.notifications=[n,...(S.notifications||[])].slice(0,30);
        updateNotificationBadge();
        const title=String(n.title||'New notification');
        const body=String(n.body||'');
        toast(body?title+' — '+body:title);
        if($('#back')?.classList.contains('show')&&document.querySelector('.notification-modal'))openNotifications();
      }catch{}
    });
    window.globalRealtimeStream.addEventListener('site-status',()=>checkSiteLock());
    window.globalRealtimeStream.addEventListener('ready',()=>{window.globalRealtimeOnline=true});
    window.globalRealtimeStream.onerror=()=>{
      window.globalRealtimeOnline=false;
      clearInterval(window.liveFallbackTimer);
      window.liveFallbackTimer=setInterval(()=>{if(!window.globalRealtimeOnline)syncLiveData()},3000);
    };
  }catch{
    window.globalRealtimeOnline=false;
    clearInterval(window.liveFallbackTimer);
    window.liveFallbackTimer=setInterval(syncLiveData,15000);
  }
}
let siteLockTimer=null;
let siteLockTransitioning=false;
function applySiteLockOverlay(locked,message=''){
  let overlay=document.getElementById('b4SiteLockOverlay');
  if(!locked){overlay?.remove();siteLockTransitioning=false;return}
  if(Number(S.me?.is_super_admin)===1)return;
  if(!overlay){
    overlay=document.createElement('section');
    overlay.id='b4SiteLockOverlay';
    overlay.setAttribute('role','alertdialog');
    overlay.setAttribute('aria-modal','true');
    overlay.style.cssText='position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;background:rgba(7,9,18,.97);color:#fff;text-align:center;font-family:inherit';
    document.body.appendChild(overlay);
  }
  overlay.innerHTML='<div style="width:min(560px,100%);padding:32px;border:1px solid rgba(160,120,255,.35);border-radius:24px;background:linear-gradient(145deg,#202333,#11131e);box-shadow:0 24px 90px rgba(0,0,0,.45)"><div style="font-size:42px;margin-bottom:14px">🔒</div><div style="font-size:12px;letter-spacing:.18em;opacity:.7">B4 CLASS</div><h1 style="font-size:clamp(26px,6vw,38px);margin:12px 0">Website temporarily locked</h1><p style="line-height:1.7;opacity:.82;margin:0">'+esc(message||'The website is temporarily unavailable. Please try again later.')+'</p></div>';
  siteLockTransitioning=true;
}
async function checkSiteLock(){
  try{
    const r=await fetch(API+'/api/site/status',{
      method:'GET',credentials:'include',cache:'no-store',
      headers:{'Cache-Control':'no-cache'}
    });
    if(!r.ok)return;
    const d=await r.json();
    applySiteLockOverlay(!!d.locked&&!d.isSuperAdmin,d.message||'');
  }catch{}
}
function startSiteLockWatcher(){
  clearInterval(siteLockTimer);
  siteLockTimer=null;
  checkSiteLock();
}

function liveDataLoop(){
  clearInterval(window.liveDataTimer);
  clearInterval(window.liveFallbackTimer);
  ensureGlobalRealtime();
}

function filePicked(input){const name=input?.files?.[0]?.name||'No file selected';const out=input?.parentElement?.querySelector('.file-name');if(out)out.textContent=name}
function filePicker(id,label='Choose file',accept=''){return '<label class="file-picker" for="'+esc(id)+'"><input id="'+esc(id)+'" type="file" '+(accept?'accept="'+esc(accept)+'" ':'')+'onchange="filePicked(this)"><span class="file-picker-icon">↥</span><span class="file-picker-copy"><b>'+esc(label)+'</b><small class="file-name">No file selected</small></span></label>'}
function openAssignment(id){const x=S.assignments.find(a=>Number(a.id)===Number(id));if(!x)return;const tm=assignmentTime(x);if(S.me?.role==='STUDENT'&&tm.label==='Deadline passed'){toast('The assignment deadline has passed');return}const upload=(S.me&&S.me.role==='STUDENT'&&x.status==='OPEN'&&tm.label!=='Deadline passed')?'<form class="assignment-submit" onsubmit="submitAssignment(event,'+x.id+')"><label class="field-label">Submit your work</label>'+filePicker('submissionFile','Choose your work')+'<small class="muted">Upload any file up to 25 MB. You can replace your submission before the deadline.</small><button class="btn primary">Upload & Submit</button></form>':'';const own=x.submission_id?'<div class="notice submission-own"><div><b>Your submission</b><small>'+esc(x.submission_name||'file')+'</small></div><div class="submission-own-actions"><a class="btn ghost" href="'+esc(API+'/api/assignments/submissions/files/'+(x.submission_file_id||x.submission_id))+'" target="_blank" rel="noopener">Open</a><button class="btn danger" type="button" onclick="deleteMySubmission('+x.id+')">Delete</button></div></div>':'';modal('<div class="modalhead"><div><span class="eyebrow">ASSIGNMENT</span><h2>'+esc(x.title)+'</h2></div><button class="close" onclick="b4Close()">×</button></div><div class="assignment-open"><p class="muted">'+esc(x.subject_name||'')+'</p><div class="rich-content">'+b4AiMarkdown(x.description||'')+'</div><div class="assignment-countdown large"><span>Time left</span><b class="countdown '+tm.tone+'">'+tm.label+'</b></div><div class="assignment-bar"><span class="'+tm.tone+'" style="width:'+tm.pct+'%"></span></div>'+(x.attachment_id?'<a class="btn primary assignment-open-file" href="'+esc(API+'/api/assignments/files/'+x.attachment_id)+'" target="_blank" rel="noopener">📎 Open assignment file</a>':'<div class="notice">No assignment file attached.</div>')+own+upload+'</div>')}
function assignmentEdit(id){const x=S.assignments.find(a=>Number(a.id)===Number(id))||{};modal('<div class="modalhead"><h2>Assignment</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveAssignment(event,'+(id||'null')+')"><label>Title<input id="at" value="'+esc(x.title||'')+'" placeholder="Title" required></label><label class="field-label">Assignment file</label>'+filePicker('af','Choose assignment file')+'<small class="muted">Upload any file up to 25 MB.</small>'+(x.attachment_name?'<div class="notice current-assignment-file">Current file: <b>'+esc(x.attachment_name)+'</b><button class="btn danger" type="button" onclick="deleteAssignmentFile('+x.id+')">Remove file</button></div>':'')+'<label>Subject<select id="as">'+S.subjects.map(s=>'<option value="'+s.id+'" '+(Number(s.id)===Number(x.subject_id)?'selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select></label><label>Description<textarea id="ad">'+esc(x.description||'')+'</textarea></label><label>Deadline<input id="due" type="datetime-local" value="'+(x.due_at?String(x.due_at).replace(' ','T').slice(0,16):'')+'"></label><button class="btn primary">Save</button></form>')}
async function saveAssignment(e,id){e.preventDefault();const b={title:$('#at').value,subjectId:Number($('#as').value)||null,description:$('#ad').value,dueAt:$('#due').value||null};try{let assignmentId=id;if(id){await api('/api/admin/assignments/'+id,{method:'PATCH',body:JSON.stringify(b)})}else{const d=await api('/api/admin/assignments',{method:'POST',body:JSON.stringify(b)});assignmentId=d.id}const file=$('#af')?.files?.[0];if(file){const fd=new FormData();fd.append('file',file);const r=await fetch(API+'/api/admin/assignments/'+assignmentId+'/file',{method:'POST',credentials:'include',body:fd});let d={};try{d=await r.json()}catch{}if(!r.ok)throw Error(d.error||'Assignment file upload failed')}close();await loadData();render();toast('Assignment saved ✓')}catch(x){toast(x.message)}}
async function assignmentSubmissions(id){try{const url=id?'/api/admin/assignment-submissions?assignmentId='+encodeURIComponent(id):'/api/admin/assignment-submissions';const d=await api(url);const rows=d.submissions||[];modal('<div class="modalhead"><div><span class="eyebrow">TEACHER CENTER</span><h2>Assignment submissions</h2></div><button class="close" onclick="b4Close()">×</button></div><div class="submission-list">'+(rows.length?rows.map(x=>'<article class="submission-card"><div class="submission-person"><div class="submission-avatar">♙</div><div><b>'+esc(x.display_name||'Student')+'</b><small>'+esc(x.student_code||'Student')+'</small></div></div><div class="submission-main"><span class="badge">'+esc(x.assignment_title||'Assignment')+'</span><b>'+esc(x.filename||'No file')+'</b><small class="muted">'+esc(x.submitted_at||'')+'</small></div><div class="submission-actions">'+(x.file_id?'<a class="btn primary" href="'+esc(API+'/api/admin/assignment-submissions/files/'+x.file_id)+'" target="_blank" rel="noopener">Open file ↗</a>':'<span class="muted">No file</span>')+'</div></article>').join(''):'<div class="empty">No student submissions yet.</div>')+'</div>')}catch(e){toast(e.message)}}
async function deleteMySubmission(id){if(!await confirmAction('Delete your uploaded submission?'))return;try{await api('/api/assignments/'+id+'/submission',{method:'DELETE'});await loadData();render();openAssignment(id);toast('Submission deleted ✓')}catch(e){toast(e.message)}}
async function deleteAssignmentFile(id){if(!await confirmAction('Remove this assignment file?'))return;try{await api('/api/admin/assignments/'+id+'/file',{method:'DELETE'});await loadData();render();assignmentEdit(id);toast('Assignment file removed ✓')}catch(e){toast(e.message)}}
async function submitAssignment(e,id){e.preventDefault();const file=$('#submissionFile')?.files?.[0];if(!file)return;const fd=new FormData();fd.append('file',file);try{const r=await fetch(API+'/api/assignments/'+id+'/submission',{method:'POST',credentials:'include',body:fd});let d={};try{d=await r.json()}catch{}if(!r.ok)throw Error(d.error||'Submission upload failed');await loadData();render();openAssignment(id);toast('Assignment submitted ✓')}catch(x){toast(x.message)}}
function resourcesV(){return title(t('resources'),'Lessons, links and PDFs.',can('MANAGE_RESOURCES')?'<button class="btn primary" onclick="resourceEdit()">＋ '+t('add')+'</button>':'')+'<div class="grid c3">'+S.resources.map(r=>'<article class="card"><span class="badge">'+esc(r.resource_type||'RESOURCE')+'</span><h3>'+esc(r.title)+'</h3><div class="muted rich-content">'+b4AiMarkdown(r.description||'')+'</div>'+(r.subject_id?'<button class="btn primary" onclick="openSubject('+Number(r.subject_id)+')">Open subject →</button>':(r.url||r.file_url?'<a class="btn primary" href="'+esc(r.url||r.file_url)+'" target="_blank" rel="noopener">'+t('open')+' →</a>':''))+(can('MANAGE_RESOURCES')?'<div class="actions-row"><button class="btn ghost" onclick="resourceEdit('+r.id+')">Edit</button>'+(r.filename||r.file_url?'<button class="btn ghost" onclick="deleteResourceFile('+r.id+')">Remove file</button>':'')+'<button class="btn danger" onclick="delAPI(\'/api/admin/resources/'+r.id+'\',\'Resource deleted\')">Delete</button></div>':'')+'</article>').join('')||'<div class="card empty">No resources.</div>'+'</div>'}
function examCard(e){
  const canSubmit=can('MANAGE_EXAMS')&&(S.me?.role==='TEACHER'||Number(S.me?.is_super_admin)===1);
  const tm=examTime(e),submitted=e.attempt_status==='SUBMITTED',started=e.attempt_status==='STARTED',locked=e.attempt_status==='LOCKED';
  const action=submitted
    ?'<button class="btn primary" onclick="loadStudentExamAnswers('+e.id+')">View Answers</button>'
    :locked
      ?'<button class="btn danger" disabled>🔒 Exam Locked — waiting for Teacher</button>'
      :started
        ?'<button class="btn primary" onclick="startExam('+e.id+')">Continue Exam</button>'
        :'<button class="btn primary" data-exam-open '+(tm.label==='Exam closed'?'disabled':'')+' onclick="startExam('+e.id+')">Open</button>';
  return '<article class="card exam-card" data-live-id="'+esc(e.id)+'"><div class="head"><span class="badge">'+esc(e.status)+'</span><span class="muted">'+esc(e.subject_name||'')+'</span></div><h3>'+esc(e.title)+'</h3><p class="muted">'+esc(e.description||'')+'</p><div class="meter"><span>Exam time</span><b class="countdown '+tm.tone+'" data-exam-id="'+e.id+'">'+tm.label+'</b></div><div class="assignment-bar exam-time-bar"><span class="'+tm.tone+'" data-exam-bar="'+e.id+'" style="width:'+tm.pct+'%"></span></div><div class="actions-row">'+action+(can('MANAGE_EXAMS')?'<button class="btn ghost" onclick="copyExamLink('+e.id+')">Copy Exam Link</button><button class="btn ghost" onclick="examEdit('+e.id+')">Edit</button><button class="btn danger" onclick="delAPI(\'/api/admin/exams/'+e.id+'\',\'Exam deleted\')">Delete</button>':'')+(canSubmit?'<button class="btn ghost" onclick="submissions('+e.id+')">Submissions</button>':'')+'</div></article>';
}
function examsV(){
  return title(t('exams'),'Exams, submissions and results.',can('MANAGE_EXAMS')?'<button class="btn primary" onclick="examEdit()">＋ '+t('add')+'</button>':'')+
  '<div class="grid c2 exam-cards">'+(S.exams.length?S.exams.map(examCard).join(''):'<div class="card empty">No exams.</div>')+'</div>';
}
function announcementTime(value){
  const d=new Date(value);
  if(!Number.isFinite(d.getTime()))return String(value||'');
  const locale=S.lang==='ar'?'ar-EG':'en-EG';
  return d.toLocaleString(locale,{timeZone:'Africa/Cairo',day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit',hour12:S.lang!=='ar'});
}
function formatAnnouncementBody(value){
 return '<div class="announcement-body rich-content">'+b4AiMarkdown(value||'')+'</div>';
}
function renderAnnouncementAuthor(a){
 const isClassroom=a.source==='GOOGLE_CLASSROOM';
 const name=esc(a.creator_name||(isClassroom?'Google Classroom':'B4 Class'));
 if(isClassroom){const fallback=esc(String(BROKEN_IMAGE_FALLBACK||''));return '<div class="classroom-author classroom-author-classroom"><img src="'+fallback+'" alt="" loading="lazy"><div><small>Posted by</small><strong>'+name+'</strong></div></div>';}
 const photo=String(a.creator_photo_url||'').trim();
 const fallback=String(BROKEN_IMAGE_FALLBACK||'');
 const safeFallback=esc(fallback);
 const avatar=photo?'<img src="'+esc(photo)+'" alt="" loading="lazy" onerror="this.onerror=null;this.src=\''+safeFallback+'\'">':'<img src="'+safeFallback+'" alt="" loading="lazy">';
 return '<div class="classroom-author">'+avatar+'<div><small>Posted by</small><strong>'+name+'</strong></div></div>';
}
function renderClassroomAttachments(items){
 if(!Array.isArray(items)||!items.length)return '';
 return '<div class="classroom-attachments">'+items.map(file=>{
  const url=esc(file.url||'#'),name=esc(file.title||file.original_name||'Attachment'),mime=String(file.mime_type||'');
  if(file.is_image||mime.startsWith('image/'))return '<a class="classroom-attachment-image" href="'+url+'" target="_blank" rel="noopener noreferrer"><img src="'+url+'" alt="'+name+'" loading="lazy"><span>🖼 '+name+'</span></a>';
  const icon=mime==='application/pdf'?'📕':mime.includes('word')?'📘':mime.includes('sheet')||mime.includes('excel')?'📗':mime.includes('presentation')||mime.includes('powerpoint')?'📙':'📎';
  return '<a class="classroom-attachment-file" href="'+url+'" target="_blank" rel="noopener noreferrer">'+icon+' '+name+' <span>↗</span></a>';
 }).join('')+'</div>';
}
function renderAnnouncementComments(a){
  const comments=Array.isArray(a.comments)?a.comments:[];
  const ar=S.lang==='ar';
  return '<section class="announcement-comments"><div class="announcement-comments-title">💬 '+(ar?'التعليقات':'Comments')+' <span>'+comments.length+'</span></div>'+
   (comments.length?'<div class="announcement-comment-list">'+comments.map(x=>'<div class="announcement-comment"><div class="announcement-comment-top"><b>'+esc(x.author_name||'B4 User')+'</b>'+(S.me&&Number(x.user_id)===Number(S.me.id)?'<div class="announcement-comment-tools"><button type="button" class="btn ghost" onclick="editAnnouncementComment('+Number(x.id)+','+Number(a.id)+')">'+(ar?'تعديل':'Edit')+'</button><button type="button" class="btn danger" onclick="deleteAnnouncementComment('+Number(x.id)+','+Number(a.id)+')">'+(ar?'مسح':'Delete')+'</button></div>':'')+'</div><p>'+esc(x.body||'')+'</p><small>'+esc(announcementTime(x.created_at))+'</small></div>').join('')+'</div>':'<p class="muted announcement-no-comments">'+(ar?'مفيش تعليقات لسه':'No comments yet')+'</p>')+
   (S.me?'<form class="announcement-comment-form" onsubmit="postAnnouncementComment(event,'+Number(a.id)+')"><input name="comment" maxlength="2000" placeholder="'+(ar?'اكتب تعليقك...':'Write a comment...')+'" required><button class="btn primary" type="submit">'+(ar?'إرسال':'Comment')+'</button></form>':'<small class="muted">'+(ar?'سجل الدخول للتعليق':'Log in to comment')+'</small>')+'</section>';
}
async function editAnnouncementComment(commentId,announcementId){
 const item=S.announcements.find(a=>Number(a.id)===Number(announcementId));const comment=item?.comments?.find(c=>Number(c.id)===Number(commentId));if(!comment)return;
 const ar=S.lang==='ar';
 modal('<div class="comment-edit-modal"><div class="comment-edit-heading"><span class="comment-edit-icon">✎</span><div><h2>'+(ar?'تعديل التعليق':'Edit comment')+'</h2><p>'+(ar?'عدّل نص تعليقك قبل الحفظ':'Update your comment before saving')+'</p></div></div><textarea class="comment-edit-input" maxlength="2000" rows="5">'+esc(comment.body||'')+'</textarea><div class="comment-edit-actions"><button type="button" class="btn ghost comment-edit-cancel">'+(ar?'إلغاء':'Cancel')+'</button><button type="button" class="btn primary comment-edit-save">'+(ar?'حفظ التعديل':'Save changes')+'</button></div></div>');
 const field=$('#modal .comment-edit-input');
 $('#modal .comment-edit-cancel')?.addEventListener('click',()=>close());
 $('#modal .comment-edit-save')?.addEventListener('click',async()=>{
  const next=field?.value?.trim();if(!next)return toast(ar?'التعليق مينفعش يكون فاضي':'Comment cannot be empty');
  const save=$('#modal .comment-edit-save');if(save)save.disabled=true;
  try{const r=await api('/api/announcements/comments/'+commentId,{method:'PATCH',body:JSON.stringify({body:next})});Object.assign(comment,r.comment);close();render();toast(ar?'تم تعديل التعليق':'Comment updated')}
  catch(e){if(save)save.disabled=false;toast(e.message||'Could not edit comment')}
 });
}
async function deleteAnnouncementComment(commentId,announcementId){
 const ar=S.lang==='ar';
 const ok=await confirmAction(ar?'متأكد إنك عايز تمسح التعليق؟':'Are you sure you want to delete this comment?',{title:ar?'حذف التعليق':'Delete comment',confirmText:ar?'حذف':'Delete',cancelText:ar?'إلغاء':'Cancel',danger:true});
 if(!ok)return;
 try{await api('/api/announcements/comments/'+commentId,{method:'DELETE'});const item=S.announcements.find(a=>Number(a.id)===Number(announcementId));if(item)item.comments=(item.comments||[]).filter(c=>Number(c.id)!==Number(commentId));render();toast(ar?'تم حذف التعليق':'Comment deleted')}
 catch(e){toast(e.message||'Could not delete comment')}
}
async function postAnnouncementComment(e,id){
  e.preventDefault();const form=e.currentTarget,field=form.elements.comment,body=field.value.trim();if(!body)return;
  const button=form.querySelector('button');button.disabled=true;
  try{const result=await api('/api/announcements/'+id+'/comments',{method:'POST',body:JSON.stringify({body})});const item=S.announcements.find(x=>Number(x.id)===Number(id));if(item){item.comments=item.comments||[];item.comments.push(result.comment)}render();toast(S.lang==='ar'?'تم نشر التعليق ✓':'Comment posted ✓')}
  catch(err){toast(err.message||'Could not post comment');button.disabled=false}
}
function announcementsV(){return title(t('announcements'),'class announcements.',can('MANAGE_ANNOUNCEMENTS')?'<button class="btn primary" onclick="announcementEdit()">＋ '+t('add')+'</button>':'')+'<div class="grid">'+S.announcements.map(a=>'<article class="card" data-live-id="'+esc(a.id)+'"><div class="head"><span class="badge">'+esc(a.category||'General')+'</span><small>'+esc(announcementTime(a.created_at))+'</small></div>'+(a.creator_name||a.creator_photo_url?renderAnnouncementAuthor(a):'')+'<h3>'+esc(a.title)+'</h3>'+formatAnnouncementBody(a.body||'')+renderClassroomAttachments(a.attachments)+renderAnnouncementComments(a)+(can('MANAGE_ANNOUNCEMENTS')?'<div class="actions-row"><button class="btn ghost" onclick="announcementEdit('+a.id+')">Edit</button><button class="btn danger" onclick="delAPI(\'/api/admin/announcements/'+a.id+'\',\'Announcement deleted\')">Delete</button></div>':'')+'</article>').join('')+'</div>'}
function chatTime(value){
  const d=new Date(value);
  if(!Number.isFinite(d.getTime()))return String(value||'');
  return d.toLocaleString('en-US',{
    timeZone:'Africa/Cairo',
    day:'2-digit',
    month:'2-digit',
    hour:'numeric',
    minute:'2-digit',
    hour12:true
  }).replace(',',' •');
}
function examSecurityTime(value){
  const d=new Date(value);
  if(!Number.isFinite(d.getTime()))return String(value||'');
  const locale=S.lang==='ar'?'ar-EG':'en-GB';
  return d.toLocaleString(locale,{
    timeZone:'Africa/Cairo',
    day:'2-digit',
    month:'2-digit',
    hour:'2-digit',
    minute:'2-digit',
    hour12:false
  }).replace(',',' •');
}
function chatV(){
  return title(t('chat'),'')+'<div class="card chat"><div class="messages" id="messages">'+S.messages.map(messageHTML).join('')+'</div><div id="typing" class="typing-indicator"></div><button type="button" id="chatJumpBottom" class="chat-jump-bottom" onclick="jumpChatBottom(\'messages\')" aria-label="Scroll to latest messages" title="Scroll to latest messages">↓</button><form class="chatform" onsubmit="sendChat(event)"><textarea id="chatInput" dir="auto" rows="1" oninput="typing(!!this.value.trim());autoGrowChat(this)" placeholder="Write a message..." onkeydown="if(event.key===&quot;Enter&quot;&amp;&amp;!event.shiftKey){event.preventDefault();this.form.requestSubmit()}"></textarea><button class="btn primary">➤</button></form></div>'
}
function autoGrowChat(el){
  if(!el)return;
  el.style.height='auto';
  const max=180;
  el.style.height=Math.min(el.scrollHeight,max)+'px';
  el.style.overflowY=el.scrollHeight>max?'auto':'hidden';
}
function jumpChatBottom(id){
  const box=document.getElementById(id);
  if(!box)return;
  box.scrollTo({top:box.scrollHeight,behavior:'smooth'});
  requestAnimationFrame(()=>rememberChatPosition(id));
}
function chatSeenKey(id){return 'b4ChatSeen:'+id}
function rememberChatPosition(boxId){
  const box=document.getElementById(boxId);
  if(!box)return;
  const msgs=[...box.querySelectorAll('[data-message-id]')];
  if(!msgs.length)return;
  const boxRect=box.getBoundingClientRect();
  let last=null;
  for(const msg of msgs){
    const r=msg.getBoundingClientRect();
    if(r.top<boxRect.bottom-6)last=msg;
  }
  if(last){
    localStorage.setItem(chatSeenKey(boxId),String(last.dataset.messageId));
  }
}
function restoreChatPosition(boxId){
  const box=document.getElementById(boxId);
  if(!box)return;
  const saved=Number(localStorage.getItem(chatSeenKey(boxId)||'')||0);
  const nodes=[...box.querySelectorAll('[data-message-id]')];
  const latest=nodes.reduce((max,node)=>Math.max(max,Number(node.dataset.messageId)||0),0);
  if(!saved||!latest||saved>=latest){
    box.scrollTop=box.scrollHeight;
    return;
  }
  const target=box.querySelector('[data-message-id="'+CSS.escape(String(saved))+'"]');
  if(target){
    const boxRect=box.getBoundingClientRect(),r=target.getBoundingClientRect();
    const delta=r.top-boxRect.top-Math.min(70,box.clientHeight*.18);
    box.scrollTop=Math.max(0,box.scrollTop+delta);
  }else{
    box.scrollTop=box.scrollHeight;
  }
}
function markChatSeen(boxId){
  const box=document.getElementById(boxId);
  if(!box)return;
  const distance=box.scrollHeight-box.scrollTop-box.clientHeight;
  if(distance>80)return;
  const nodes=[...box.querySelectorAll('[data-message-id]')];
  if(!nodes.length)return;
  const latest=nodes[nodes.length-1];
  localStorage.setItem(chatSeenKey(boxId),String(latest.dataset.messageId));
}
function setupChatPosition(boxId){
  const box=document.getElementById(boxId);
  if(!box)return;
  restoreChatPosition(boxId);
  if(box.__b4PositionBound)return;
  box.__b4PositionBound=true;
  box.addEventListener('scroll',()=>{
    if(box.scrollHeight-box.scrollTop-box.clientHeight<80)markChatSeen(boxId);
    if(box.__b4ReadTimer)clearTimeout(box.__b4ReadTimer);
    box.__b4ReadTimer=setTimeout(()=>{
      const type=boxId==='teacherMessages'?'teacher':'class';
      const messages=type==='teacher'?S.teacherMessages:S.messages;
      ackChatReceipts(type,messages||[],true);
    },350);
  },{passive:true});
}
function setupChatJumpButton(boxId,buttonId){
  const box=document.getElementById(boxId),button=document.getElementById(buttonId);
  if(!box||!button)return;
  const update=()=>{
    const distance=box.scrollHeight-box.scrollTop-box.clientHeight;
    button.classList.toggle('show',distance>120);
  };
  box.addEventListener('scroll',update,{passive:true});
  update();
}


function chatHistoryCacheKey(type,userId=S.me?.id){
  return 'b4ChatHistory:'+String(userId||'guest')+':'+type;
}
function readChatHistoryCache(type,userId=S.me?.id){
  try{
    const value=JSON.parse(localStorage.getItem(chatHistoryCacheKey(type,userId))||'[]');
    return Array.isArray(value)?value.slice(-150):[];
  }catch{return []}
}
function saveChatHistoryCache(type,messages,userId=S.me?.id){
  if(!userId||!Array.isArray(messages))return;
  try{localStorage.setItem(chatHistoryCacheKey(type,userId),JSON.stringify(messages.slice(-150)))}catch{}
}
function hydrateChatHistoryCache(){
  if(!S.me?.id)return;
  const cachedClass=readChatHistoryCache('class');
  const cachedTeacher=readChatHistoryCache('teacher');
  if(!S.messages.length&&cachedClass.length)S.messages=cachedClass;
  if(!S.teacherMessages.length&&cachedTeacher.length)S.teacherMessages=cachedTeacher;
}

function chatReceiptHTML(m){
  if(!S.me||Number(m.user_id)!==Number(S.me.id))return '';
  if(m.pending)return '<span class="chat-receipt pending" title="Not sent" aria-label="Not sent">◷</span>';
  const total=Number(m.receipt_total||0),delivered=Number(m.receipt_delivered||0),read=Number(m.receipt_read||0);
  if(total>0&&read>=total)return '<span class="chat-receipt read" title="Seen by everyone" aria-label="Seen by everyone">✓✓</span>';
  if(total>0&&delivered>=total)return '<span class="chat-receipt delivered" title="Delivered to everyone" aria-label="Delivered to everyone">✓✓</span>';
  return '<span class="chat-receipt sent" title="Sent" aria-label="Sent">✓</span>';
}
function isChatMessageVisible(type,id){
  const box=document.getElementById(type==='teacher'?'teacherMessages':'messages');
  if(!box||document.visibilityState!=='visible'||S.view!==(type==='teacher'?'teacherChat':'chat'))return false;
  const node=[...box.querySelectorAll('[data-message-id]')].find(el=>Number(el.dataset.messageId)===Number(id));
  if(!node)return false;
  const a=node.getBoundingClientRect(),b=box.getBoundingClientRect();
  return a.bottom>b.top+2&&a.top<b.bottom-2;
}
function ackChatReceipts(type,messages,read=false){
  if(!S.me||!Array.isArray(messages)||!messages.length)return;
  const ids=[...new Set(messages.filter(m=>Number(m.user_id)!==Number(S.me.id)&&Number(m.id)>0).map(m=>Number(m.id)))];
  if(!ids.length)return;
  const url=type==='teacher'?'/api/teacher-chat/receipts':'/api/chat/receipts';
  const update=async(messageIds,markRead)=>{
    if(!messageIds.length)return;
    const d=await api(url,{method:'POST',body:JSON.stringify({messageIds,read:!!markRead})});
    const current=type==='teacher'?S.teacherMessages:S.messages;
    const updates=new Map((d.receipts||[]).map(x=>[Number(x.id),x]));
    if(!updates.size)return;
    const next=current.map(m=>updates.has(Number(m.id))?{...m,...updates.get(Number(m.id))}:m);
    if(type==='teacher')applyTeacherMessages(next);else applyChatMessages(next);
  };
  update(ids,false).then(()=>{
    if(read){
      const visibleIds=ids.filter(id=>isChatMessageVisible(type,id));
      return update(visibleIds,true);
    }
  }).catch(()=>{});
}
function chatOutboxKey(type){return 'b4ChatOutbox:'+String(S.me?.id||'')+':'+type}
function readChatOutbox(type){
  try{return JSON.parse(localStorage.getItem(chatOutboxKey(type))||'[]').filter(x=>x&&x.tempId&&x.body)}catch{return []}
}
function writeChatOutbox(type,items){
  try{localStorage.setItem(chatOutboxKey(type),JSON.stringify(items))}catch{}
}
async function retryChatOutbox(type){
  if(!S.me||!navigator.onLine)return;
  const teacher=type==='teacher',items=readChatOutbox(type);
  for(const item of items){
    try{
      const result=await api(teacher?'/api/teacher-chat/messages':'/api/chat/messages',{method:'POST',body:JSON.stringify({body:item.body,replyToId:item.replyToId||null})});
      const left=readChatOutbox(type).filter(x=>String(x.tempId)!==String(item.tempId));
      writeChatOutbox(type,left);
      if(teacher)applyTeacherMessages([...S.teacherMessages.filter(m=>Number(m.id)!==Number(item.tempId)),result.message]);
      else applyChatMessages([...S.messages.filter(m=>Number(m.id)!==Number(item.tempId)),result.message]);
    }catch{break}
  }
}
if(!window.__b4OutboxOnlineBound){
  window.__b4OutboxOnlineBound=true;
  window.addEventListener('online',()=>{retryChatOutbox('class');retryChatOutbox('teacher')});
}

function messageHTML(m){
  const reply=m.reply_to_id?'<div class="reply-preview"><div class="reply-preview-head"><span class="reply-mark">↩</span><b>'+esc(m.reply_display_name||'Reply')+'</b></div><div class="reply-preview-body">'+esc(m.reply_body||'')+'</div></div>':'';
  const edited=m.edited_at?'<span class="chat-edited-pill">'+(S.lang==='ar'?'تم التعديل':'EDITED')+'</span>':'';
  return '<div class="msg '+(S.me&&Number(m.user_id)===Number(S.me.id)?'me':'')+'" data-message-id="'+esc(m.id)+'" '+(m.pending?'':'onclick="messageMenu(event,'+m.id+')"')+'><img class="avatar" src="'+esc(m.avatar_url||BROKEN_IMAGE_FALLBACK)+'"><div class="msg-content"><div class="chat-name-line"><b>'+esc(m.display_name||'Deleted user')+'</b>'+badgeHTML(m.badges,true)+'</div>'+reply+'<div class="bubble"><div class="bubble-text" dir="auto">'+esc(m.body||'')+'</div>'+(edited?'<div class="bubble-edited">'+edited+'</div>':'')+'</div><small class="muted msg-time">'+esc(chatTime(m.created_at))+chatReceiptHTML(m)+'</small></div></div>'
} function adminV(){const cards=[['roles','Roles','MANAGE_ROLES'],['permissions','Permissions','MANAGE_PERMISSIONS'],['accounts','Accounts','MANAGE_ACCOUNTS'],['students','Manage Students','MANAGE_STUDENTS'],['teachers','Manage Teachers','MANAGE_TEACHERS'],['keys','Activation Keys','MANAGE_KEYS'],['badges','Manage Badges','MANAGE_BADGES'],['subjects','Manage Subjects','MANAGE_SUBJECTS'],['schedule','Manage Schedule','MANAGE_SCHEDULE'],['admins','Manage Admins','MANAGE_ADMINS'],['logs','View Logs','VIEW_LOGS'],...(isSuperAdminAccount()? [['visitors','Visitors','VIEW_LOGS']] : []),['reports',S.lang==='ar'?'البلاغات':'Reports','MANAGE_REPORTS'],['site','Manage Site','MANAGE_SITE'],...(isSuperAdminAccount()? [['ai-conversations','AI Conversations','SUPER_ADMIN_ONLY'],['notifications','Notification Subscriptions','SUPER_ADMIN_ONLY']] : [])];if(Number(S.me?.is_super_admin)===1||can('MANAGE_DEVELOPERS'))cards.push(['developers','Manage Developers','MANAGE_DEVELOPERS']);return title(t('admin'),'Control center')+'<div class="grid c3 admin-cards">'+cards.filter(x=>x[2]==='SUPER_ADMIN_ONLY'?isSuperAdminAccount():can(x[2])).map(x=>'<button class="card admin-card" onclick="go(\'admin:'+x[0]+'\')"><span>◈</span><h3>'+x[1]+'</h3><small>Open management</small></button>').join('')+'</div>'}
function teacherCenterV(){const ar=S.lang==='ar';return title(t('teacherCenter'),'Teacher tools')+'<div class="grid c3">'+[['assignments',ar?'إنشاء واجبات':'Create assignments','MANAGE_ASSIGNMENTS'],['assignment-submissions',ar?'تسليمات الواجبات':'Assignment submissions','MANAGE_ASSIGNMENTS'],['resources',ar?'نشر المصادر':'Publish resources/PDFs','MANAGE_RESOURCES'],['exams',ar?'إنشاء الامتحانات':'Create exams','MANAGE_EXAMS'],['exam-logs',ar?'سجلات الامتحانات':'Exam Logs','MANAGE_EXAMS'],['announcements',ar?'نشر الإعلانات':'Publish announcements','MANAGE_ANNOUNCEMENTS'],['subjects',ar?'إدارة المواد':'Manage teaching subjects','MANAGE_SUBJECTS'],['schedule',ar?'عرض الجدول':'View schedule','VIEW_CLASS']].filter(x=>can(x[2])).map(x=>'<button class="card admin-card" onclick="'+(x[0]==='assignment-submissions'?'assignmentSubmissions()':x[0]==='exam-logs'?'go(\'teacher:exam-logs\')':'go(\''+x[0]+'\')')+'"><span>'+(x[0]==='exam-logs'?'◷':'✦')+'</span><h3>'+x[1]+'</h3></button>').join('')+'</div>'}
function settingsV(){
  const ar=S.lang==='ar';
  const ns=S.notificationSettings||{};
  const pushOn=typeof Notification!=='undefined' && Notification.permission==='granted' && Number(ns.push_enabled)===1;
  const alerts=[
    ['class_chat_messages','💬',ar?'رسائل شات الفصل':'Class Chat messages'],
    ['class_chat_reply','↩',ar?'الردود على رسائلك في شات الفصل':'Replies to your Class Chat messages'],
    ['teacher_chat_messages','☷',ar?'رسائل Teacher Chat':'Teacher Chat messages'],
    ['teacher_chat_reply','↩',ar?'الردود في Teacher Chat':'Teacher Chat replies'],
    ['exam_notifications','📝',ar?'الامتحانات وإرسال الامتحان':'Exams and exam submissions'],
    ['exam_results','🏆',ar?'نتائج الامتحانات':'Exam results'],
    ['announcement_notifications','📢',ar?'الإعلانات':'Announcements'],
    ['assignment_notifications','✓',ar?'الواجبات وإرسال الواجبات':'Assignments and submissions'],
    ['resource_notifications','📚',ar?'المصادر الجديدة':'New resources'],
    ['system_notifications','⚙',ar?'إشعارات النظام':'System notifications']
  ];
  const alertRows=alerts.map(([key,icon,label])=>{
    const on=Number(ns[key])===1;
    return '<div class="settings-lang notification-setting-row"><div><b>'+icon+' '+esc(label)+'</b><small class="muted" style="display:block;margin-top:3px">'+(ar?'تنبيه داخل B4 ويمكن إرساله لجهازك عند تفعيل إشعارات الجهاز':'Shows in B4 Alerts and can be pushed to your device when Device Notifications are enabled')+'</small></div><button type="button" class="btn '+(on?'primary':'ghost')+'" onclick="toggleNotificationSetting(\''+key+'\','+(!on)+')">'+(on?(ar?'مفعّل ✓':'Enabled ✓'):(ar?'تفعيل':'Enable'))+'</button></div>';
  }).join('');
  return title(t('settings'),ar?'إعدادات الحساب واللغة والمظهر والتنبيهات وإشعارات الجهاز وربط Google.':'Account, language, theme, Alerts, device notifications and Google linking.')+
  '<div class="grid c2"><div class="card"><h3>'+ (ar?'الملف الشخصي':'Profile') +'</h3><form class="form" onsubmit="saveProfile(event)"><label>'+ (ar?'اسم العرض':'Display name') +'<input id="displayName" value="'+esc(S.me?.display_name||'')+'" required></label><label>'+ (ar?'صورة الملف الشخصي':'Profile image') +'<input id="profileAvatar" type="file" accept="image/png,image/jpeg,image/webp"></label><button class="btn primary">'+t('save')+'</button></form><button class="btn ghost" onclick="passwordModal()">'+(ar?'تغيير كلمة المرور':'Change password')+'</button><button class="btn danger" onclick="logout()"> '+t('logout')+'</button></div>'+
  '<div class="card"><h3>'+ (ar?'التفضيلات':'Preferences') +'</h3><div class="settings-lang"><span class="muted">'+t('arabic')+' / '+t('english')+'</span><div><button class="btn '+(S.lang==='en'?'primary':'ghost')+'" onclick="setLang(\'en\')">EN</button><button class="btn '+(S.lang==='ar'?'primary':'ghost')+'" onclick="setLang(\'ar\')">عربي</button></div></div><button class="btn ghost" onclick="toggleTheme()">'+(S.theme==='dark'?t('light'):t('dark'))+'</button><hr><h3>Google</h3><p class="muted">'+(S.linked.length?(ar?'Google مرتبط':'Google linked'):(ar?'Google غير مرتبط':'Google not linked'))+'</p><button class="btn primary" onclick="googleLink()">'+(S.linked.length?(ar?'إعادة ربط Google':'Relink Google'):(ar?'ربط Google':'Link Google'))+'</button>'+(S.linked.length?'<button class="btn danger" onclick="unlinkGoogle()">'+(ar?'إلغاء ربط Google':'Unlink Google')+'</button>':'')+'</div>'+
  '<div class="card" style="grid-column:1/-1"><div class="head"><div><h3>🔔 '+(ar?'Alerts / إشعارات B4':'B4 Alerts')+'</h3><p class="muted">'+(ar?'الاختيارات دي تتحكم في التنبيهات اللي تظهر داخل B4 ويمكن إرسالها كإشعارات للجهاز':'These control the Alerts shown inside B4 and the event types that may be pushed to your device.')+'</p></div></div>'+
  '<div class="settings-lang notification-setting-row" style="margin-top:8px"><div><b>📱 '+(ar?'إشعارات الجهاز':'Device Notifications')+'</b><small class="muted" style="display:block;margin-top:3px">'+(ar?'تظهر حتى لو B4 مقفول — فعّلها مرة واحدة من جهازك':'Can appear even when B4 is closed — enable them once on your device')+'</small></div><div class="actions-row"><button type="button" class="btn '+(pushOn?'primary':'ghost')+'" onclick="togglePushNotifications('+(pushOn?'false':'true')+')">'+(pushOn?(ar?'مفعلة ✓':'Enabled ✓'):(ar?'تفعيل':'Enable'))+'</button></div></div>'+
  '<div class="actions-row" style="margin:12px 0"><button type="button" class="btn ghost" onclick="sendTestPush()">🔔 '+(ar?'تجربة إشعار على التليفون':'Test phone notification')+'</button></div>'+alertRows+
  '</div></div>';
}
function devV(){return title(t('developers'),'The Wep Devoleper')+'<div class="grid developers-grid">'+S.developers.map(d=>'<article class="card developer-card"><div class="developer-photo"><img class="avatar xl" src="'+esc(d.avatar_url||BROKEN_IMAGE_FALLBACK)+'"></div><div class="developer-info"><span class="badge">B4 DEVELOPER</span>'+(d.title?'<span class="developer-title">'+esc(d.title)+'</span>':'')+(d.title2?'<span class="developer-title">'+esc(d.title2)+'</span>':'')+'<h3>'+esc(d.name)+'</h3>'+(d.link_url?'<a class="btn ghost developer-link" href="'+esc(d.link_url)+'" target="_blank" rel="noopener">Open profile ↗</a>':'')+'</div></article>').join('')||'<div class="card empty">No developers added yet.</div>'+'</div>'}
function reportBugV(){
  const ar=S.lang==='ar',logged=!!S.me;
  return title(t('reportBug'),ar?'بلغنا عن أي مشكلة أو خطأ في الموقع، وأرفق صورة أو فيديو لو ده هيساعد.':'Tell us what went wrong on the website. Add screenshots or a short video to help us understand.')+
    '<div class="report-layout"><div class="card report-form-card"><div class="report-intro"><span class="report-icon">⚑</span><div><h2>'+(ar?'إيه المشكلة اللي قابلتك؟':'What went wrong?')+'</h2><p class="muted">'+(ar?'اكتب تفاصيل المشكلة والخطوات اللي حصلت قبلها.':'Describe the issue and what you were doing when it happened.')+'</p></div></div>'+
    (!logged?'<div class="notice">'+(ar?'الزوار يقدروا يشوفوا النموذج، لكن لازم تسجل دخولك قبل إرسال البلاغ.':'Guests can view this form, but you must sign in before submitting a report.')+'</div>':'')+
    '<form class="form" id="bugReportForm" onsubmit="submitBugReport(event)"><label>'+(ar?'وصف المشكلة':'Problem description')+'<textarea id="bugReportDescription" rows="10" minlength="10" maxlength="5000" required placeholder="'+(ar?'اشرح المشكلة بالتفصيل، وإيه اللي كنت بتعمله لما ظهرت...':'Explain the issue in detail, including what you clicked and what happened...')+'"></textarea></label>'+
    '<label class="report-file-picker"><span class="report-file-icon">＋</span><span><b>'+(ar?'إرفاق صور أو فيديوهات':'Attach images or videos')+'</b><small class="muted">'+(ar?'اختياري • حتى 5 ملفات • 15 ميجابايت للملف':'Optional • Up to 5 files • 15 MB per file')+'</small></span><input id="bugReportFiles" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime" multiple onchange="showBugFiles()"></label><div id="bugReportFileList" class="report-file-list muted">'+(ar?'لم يتم اختيار ملفات':'No files selected')+'</div>'+
    '<button class="btn primary report-submit" type="submit">➤ '+(ar?'إرسال البلاغ':'Submit report')+'</button></form></div>'+
    '</div>';
}
function showBugFiles(){
  const ar=S.lang==='ar',input=$('#bugReportFiles'),box=$('#bugReportFileList');
  if(!input||!box)return;
  const files=[...(input.files||[])];
  if(files.length>5){input.value='';box.textContent=ar?'اختار 5 ملفات بحد أقصى':'Choose up to 5 files';return}
  if(files.some(f=>f.size>15*1024*1024)){input.value='';box.textContent=ar?'حجم الملف الواحد لازم يكون 15 ميجابايت أو أقل':'Each file must be 15 MB or smaller';return}
  box.innerHTML=files.length?files.map(f=>'<div class="report-file-row"><span>📎</span><span>'+esc(f.name)+'</span><small>'+esc((f.size/1024/1024).toFixed(2))+' MB</small></div>').join(''):(ar?'لم يتم اختيار ملفات':'No files selected');
}
async function submitBugReport(e){
  e.preventDefault();
  if(!S.me){loginModal();return}
  const description=$('#bugReportDescription')?.value.trim()||'',files=[...($('#bugReportFiles')?.files||[])];
  if(description.length<10||description.length>5000){toast(S.lang==='ar'?'اكتب وصفًا من 10 إلى 5000 حرف':'Description must be 10–5000 characters');return}
  if(files.length>5||files.some(f=>f.size>15*1024*1024)){toast(S.lang==='ar'?'راجع عدد الملفات وحجمها':'Check the number and size of attachments');return}
  const fd=new FormData();fd.append('description',description);files.forEach(f=>fd.append('files',f));
  const btn=e.submitter;if(btn){btn.disabled=true;btn.textContent=S.lang==='ar'?'جارٍ الإرسال...':'Submitting...'}
  try{
    const response=await fetch(API+'/api/reports',{method:'POST',credentials:'include',body:fd});
    let data={};try{data=await response.json()}catch{}
    if(!response.ok)throw Error(data.error||'Could not submit report');
    e.target.reset();showBugFiles();toast(S.lang==='ar'?'تم إرسال البلاغ بنجاح ✓':'Report submitted successfully ✓');
    const form=$('#bugReportForm');if(form){form.innerHTML='<div class="report-success"><span>✓</span><h2>'+(S.lang==='ar'?'وصلنا بلاغك':'Your report has been received')+'</h2><p class="muted">'+(S.lang==='ar'?'شكرًا لمساعدتنا في تحسين الموقع.':'Thanks for helping us improve the website.')+'</p><button class="btn ghost" type="button" onclick="go(\'dashboard\')">'+(S.lang==='ar'?'العودة للرئيسية':'Back to Dashboard')+'</button></div>'}
  }catch(err){toast(err.message||'Could not submit report')}
  finally{if(btn&&btn.isConnected){btn.disabled=false;btn.textContent='➤ '+(S.lang==='ar'?'إرسال البلاغ':'Submit report')}}
}

const dashboardCountTargets=new WeakMap();
function animateDashboardStats(){
  document.querySelectorAll('[data-stat-count]').forEach(function(el){
    var target=parseInt(el.getAttribute('data-stat-count'),10)||0;
    if(dashboardCountTargets.get(el)===target)return;
    dashboardCountTargets.set(el,target);
    var from=Math.max(0,Number(el.textContent)||0);
    if(target<=0){el.textContent='0';return}
    var start=performance.now(),duration=5000;
    function tick(now){
      var progress=Math.min(1,(now-start)/duration);
      var eased=1-Math.pow(1-progress,3);
      el.textContent=String(Math.round(from+(target-from)*eased));
      if(progress<1)requestAnimationFrame(tick);
      else el.textContent=String(target);
    }
    requestAnimationFrame(tick);
  });
}
function showInitialSkeleton(){
  const root=$('#content');if(!root||root.children.length)return;
  root.innerHTML='<div class="b4-skeleton-page" aria-label="Loading B4"><div class="b4-skeleton-line wide"></div><div class="b4-skeleton-line short"></div><div class="b4-skeleton-hero"></div><div class="b4-skeleton-grid">'+Array.from({length:4},()=>'<div class="b4-skeleton-card"><i></i><b></b><span></span></div>').join('')+'</div><div class="b4-skeleton-grid lower">'+Array.from({length:2},()=>'<div class="b4-skeleton-card large"><i></i><b></b><span></span><span></span></div>').join('')+'</div></div>';
}
let lastAnimatedView=null;
function animatePageEntrance(force=false){
  const root=$('#content');if(!root||(!force&&lastAnimatedView===S.view))return;
  lastAnimatedView=S.view;
  const page=root.firstElementChild;
  if(page){page.classList.remove('b4-page-enter');void page.offsetWidth;page.classList.add('b4-page-enter');}
  root.querySelectorAll('.card,.hero,.title,.grid > article').forEach((el,i)=>{el.classList.remove('b4-stagger-in');el.style.setProperty('--b4-enter-delay',Math.min(i,9)*30+'ms');void el.offsetWidth;el.classList.add('b4-stagger-in')});
}
function morphHtml(root,html){
  if(!root)return;
  const template=document.createElement('template');template.innerHTML=String(html??'');
  const key=n=>n.nodeType===1?(n.getAttribute('data-live-id')||n.id||n.getAttribute('data-v')||''):'';
  const compatible=(a,b)=>a&&b&&a.nodeType===b.nodeType&&(a.nodeType!==1||a.tagName===b.tagName);
  const sync=(oldNode,newNode)=>{
    if(oldNode.nodeType===3||oldNode.nodeType===8){if(oldNode.nodeValue!==newNode.nodeValue){const p=oldNode.parentElement,np=newNode.parentElement;if(!(p?.hasAttribute('data-stat-count')&&p.getAttribute('data-stat-count')===np?.getAttribute('data-stat-count')))oldNode.nodeValue=newNode.nodeValue}return}
    if(oldNode.nodeType!==1)return;
    const active=oldNode===document.activeElement,keepValue=active&&('value'in oldNode),value=keepValue?oldNode.value:null,keepChecked=active&&('checked'in oldNode),checked=keepChecked?oldNode.checked:null,st=oldNode.scrollTop,sl=oldNode.scrollLeft;
    [...oldNode.attributes].forEach(a=>{if(!newNode.hasAttribute(a.name))oldNode.removeAttribute(a.name)});
    [...newNode.attributes].forEach(a=>{if(oldNode.getAttribute(a.name)!==a.value)oldNode.setAttribute(a.name,a.value)});
    children(oldNode,newNode);
    if(keepValue)oldNode.value=value;if(keepChecked)oldNode.checked=checked;
    if(st)oldNode.scrollTop=st;if(sl)oldNode.scrollLeft=sl;
  };
  const children=(oldParent,newParent)=>{
    const olds=[...oldParent.childNodes],news=[...newParent.childNodes],keyed=new Map(),used=new Set();
    olds.forEach(n=>{const k=key(n);if(k)keyed.set(k,n)});
    news.forEach((fresh,i)=>{
      const k=key(fresh);let match=k?keyed.get(k):null;
      if(match&&!compatible(match,fresh))match=null;
      if(!match){const at=olds[i];if(at&&!used.has(at)&&!key(at)&&compatible(at,fresh))match=at}
      if(!match&&!k)match=olds.find(n=>!used.has(n)&&!key(n)&&compatible(n,fresh))||null;
      if(match){used.add(match);sync(match,fresh);const at=oldParent.childNodes[i];if(at!==match)oldParent.insertBefore(match,at||null)}
      else{const clone=fresh.cloneNode(true);oldParent.insertBefore(clone,oldParent.childNodes[i]||null);used.add(clone)}
    });
    [...oldParent.childNodes].forEach(n=>{if(!used.has(n))n.remove()});
  };
  children(root,template.content);
}
function render(){
  window.b4SaveView?.(S.view);
  // Keep the browser history aligned with in-app navigation so Android Back returns to the previous B4 view.
  if(!window.b4HandlingPopState && S.view && history.state?.b4View!==S.view){
    history.pushState({...(history.state||{}),b4View:S.view},'',b4PathForView(S.view));
  }
  document.documentElement.dataset.theme=S.theme;
  document.documentElement.classList.toggle('dark',S.theme==='dark');
  document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='ar'?'rtl':'ltr';
  if($('#lang span'))$('#lang span').textContent=S.lang==='ar'?'EN':'عربي';
  const previousView=lastAnimatedView;let v=S.view;
  if(window.b4ReportsLiveTimer){clearInterval(window.b4ReportsLiveTimer);window.b4ReportsLiveTimer=null}
  if(window.b4TeacherExamLogsTimer){clearInterval(window.b4TeacherExamLogsTimer);window.b4TeacherExamLogsTimer=null}
  if(window.b4LogsLiveTimer){clearInterval(window.b4LogsLiveTimer);window.b4LogsLiveTimer=null}
  morphHtml($('#nav'),buildNav());
  let html=v==='teacher:exam-logs'?title(S.lang==='ar'?'سجلات الامتحانات':'Exam Logs',S.lang==='ar'?'سجل أنشطة الامتحانات فقط.':'Exam-related activity only.')+'<div id="teacherExamLogsRoot"></div>':v==='dashboard'?dashboard():v==='students'?studentsV():v==='teachers'?teachersV():v==='subjects'?subjectsV():v==='subject'?subjectV():v==='schedule'?scheduleV():v==='assignments'?tasksV():v==='resources'?resourcesV():v==='exams'?examsV():v==='announcements'?announcementsV():v==='chat'?chatV():v==='ai'?aiChatV():v==='teacherChat'?teacherChatV():v==='admin'?adminV():v==='teacherCenter'?teacherCenterV():v==='settings'?settingsV():v==='reportBug'?reportBugV():v==='developers'?devV():v==='exam-fullscreen'?examFullscreenV():v==='exam-run'?examRunV():v==='exam-locked'?examLockedV():v==='exam-unavailable'?examUnavailableV():v==='exam-result'?examResultV():v==='exam-answers'?examAnswersV():v==='exam-review'?examReviewV():v.startsWith('admin:')?adminPage(v.slice(6)):dashboard();
  morphHtml($('#content'),html);
  if(pendingSearchPerson&&pendingSearchPerson.view===v){
    const target=document.getElementById('person-'+pendingSearchPerson.kind+'-'+pendingSearchPerson.id);
    if(target){
      pendingSearchPerson=null;
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        target.scrollIntoView({behavior:'smooth',block:'center'});
        target.classList.add('search-target');
        setTimeout(()=>target.classList.remove('search-target'),2400);
      }));
    }
  }
  animatePageEntrance(previousView!==v);
  if(v==='dashboard')animateDashboardStats();
  applySuperAdminCrown();
  if(S.me?.avatar_url&&$('#topAvatar'))$('#topAvatar').src=S.me.avatar_url;
  if(v==='chat'){chatLoop();setupChatPosition('messages');setupChatJumpButton('messages','chatJumpBottom')}if(v==='ai'){window.b4AiMessages=window.b4AiMessages||b4AiLoad();requestAnimationFrame(()=>{const box=$('#b4AiMessages');if(!box)return;box.scrollTop=box.scrollHeight;b4AiSetupScroll()})}
  if(v==='teacherChat'){teacherChatLoop();setupChatPosition('teacherMessages');setupChatJumpButton('teacherMessages','teacherChatJumpBottom')}
  if(v==='teacher:exam-logs')teacherExamLogsLoad();if(v.startsWith('admin:'))adminLoad(v.slice(6));
  if(v==='assignments')startAssignmentCountdown();
  if(v==='exam-answers')examAnswersLoop(S.examAnswers?.examId);
  if(S.lang==='ar')applyArabicUiTranslations($('#content')||document.body);
}
function teacherChatV(){
  return title(t('teacherChat'),'')+'<div class="card chat"><div class="messages" id="teacherMessages">'+S.teacherMessages.map(teacherMessageHTML).join('')+'</div><div id="teacherTyping" class="typing-indicator"></div><button type="button" id="teacherChatJumpBottom" class="chat-jump-bottom" onclick="jumpChatBottom(\'teacherMessages\')" aria-label="Scroll to latest messages" title="Scroll to latest messages">↓</button><form class="chatform" onsubmit="sendTeacherChat(event)"><textarea id="teacherInput" dir="auto" rows="1" oninput="teacherTyping(!!this.value.trim());autoGrowChat(this)" placeholder="Write a message..." onkeydown="if(event.key===&quot;Enter&quot;&amp;&amp;!event.shiftKey){event.preventDefault();this.form.requestSubmit()}"></textarea><button class="btn primary" aria-label="Send message">➤</button></form></div>'
}
function adminPage(p){if(p==='notifications'){if(!isSuperAdminAccount())return title('Access denied','Super Admin only.')+'<div class="card notice">Super Admin access required.</div>';return title('Notification Subscriptions','Devices that have enabled browser push notifications. Device details are limited to browser-provided information.','<button class="btn ghost" onclick="loadNotificationSubscriptions()">↻ Refresh</button>')+'<div id="adminRoot"></div>';}if(p==='ai-conversations'){if(!isSuperAdminAccount())return title('Access denied','Super Admin only.')+'<div class="card notice">Super Admin access required.</div>';return title('AI Conversations','Private AI chat history. Visible only to the Super Admin.')+'<div id="adminRoot"></div>';}if(p==='roles')return title('Roles','Account role is only Student or Teacher. Super Admin is a private system flag, never a role.')+'<div id="adminRoot"></div>';if(p==='permissions')return title('Permissions','Direct permissions are independent from the account role. Administrator grants every permission.')+'<div id="adminRoot"></div>';if(p==='accounts')return title('Accounts','Activation key, Google link, password and sessions.')+'<div id="adminRoot"></div>';if(p==='students')return title('Manage Students','Edit identity, display name and photo.','<button class="btn primary" onclick="studentEdit()">＋ Add</button>')+'<div class="grid c3">'+S.students.map(x=>peopleCard(x,'student')).join('')+'</div>';if(p==='teachers')return title('Manage Teachers','Edit identity, display name and photo.','<button class="btn primary" onclick="teacherEdit()">＋ Add</button>')+'<div class="grid c3">'+S.teachers.map(x=>peopleCard(x,'teacher')).join('')+'</div>';if(p==='keys')return title('Activation Keys','One-time keys.')+'<div id="adminRoot"></div>';if(p==='badges')return title('Manage Badges','Create icons and assign badges.')+'<div id="adminRoot"></div>';if(p==='subjects')return subjectsV();if(p==='schedule')return scheduleV();if(p==='admins')return title('Manage Admins','Admin access is independent from Student/Teacher role.')+'<div id="adminRoot"></div>';if(p==='logs')return title('Logs','All platform activity and security events.')+'<div id="adminRoot"></div>';if(p==='visitors'){if(!isSuperAdminAccount())return title('Access denied','This section is available to the Super Admin only.')+'<div class="card notice">Super Admin access required.</div>';return title('Visitors','Device, browser and connection details shared by the browser.','<button class="btn ghost" onclick="loadVisitors()">↻ Refresh</button>')+'<div id="adminRoot"></div>';}if(p==='reports')return title(S.lang==='ar'?'البلاغات':'Reports',S.lang==='ar'?'بلاغات وأعطال الموقع الواردة من المستخدمين.':'User-submitted website bug reports and complaints.')+'<div id="adminRoot"></div>';if(p==='site')return title('Manage Site','Lock the entire site for everyone except Super Admin.')+'<div id="adminRoot"></div>';if(p==='developers')return title('Manage Developers','Super Admin only.')+'<div id="adminRoot"></div>';return adminV()}
async function syncProfiles(){
  if(!S.me)return;
  try{
    const d=await api('/api/profile/live');
    for(const u of d.users||[]){
      const uid=Number(u.id),avatar=u.avatar_url||BROKEN_IMAGE_FALLBACK;
      if(S.me&&Number(S.me.id)===uid)S.me.avatar_url=avatar;
      S.messages=(S.messages||[]).map(m=>Number(m.user_id)===uid?{...m,avatar_url:avatar}:m);
      S.students=(S.students||[]).map(x=>Number(x.user_id)===uid?{...x,avatar_url:avatar}:x);
      S.teachers=(S.teachers||[]).map(x=>Number(x.user_id)===uid?{...x,avatar_url:avatar}:x);
      document.querySelectorAll('[data-user-avatar="'+uid+'"]').forEach(img=>{img.src=avatar});
    }
    if(S.me?.avatar_url&&$('#topAvatar'))$('#topAvatar').src=S.me.avatar_url;
  }catch{}
}
function profileSyncLoop(){clearInterval(window.profileSyncTimer);window.profileSyncTimer=null;if(S.me)syncProfiles()}
async function loadMe(){
  try{
    const d=await api('/api/auth/me');
    S.me=d.user;
    S.offlineMode=false;
    try{localStorage.setItem('b4OfflineUser',JSON.stringify({user:S.me,savedAt:Date.now()}))}catch{}
    hydrateChatHistoryCache();
    S.linked=(await api('/api/auth/linked')).linked||[];
    try{
      const ns=await api('/api/notifications/settings');
      S.notificationSettings={...(S.notificationSettings||{}),...(ns.settings||{})};
      S.vapidPublicKey=ns.vapidPublicKey||'';
      await reconcileDeviceNotificationState();
    }catch{
      S.notificationSettings={...(S.notificationSettings||{}),push_enabled:0};
      S.vapidPublicKey='';
    }
    ensureRealtime();
    ensureGlobalRealtime();
  }catch(error){
    let cached=null;try{cached=JSON.parse(localStorage.getItem('b4OfflineUser')||'null')}catch{}
    const canUseOffline=(!error?.status||error.status>=500)&&cached?.user?.id;
    if(canUseOffline){S.me=cached.user;S.offlineMode=true;S.linked=[];hydrateChatHistoryCache()}
    else{S.me=null;S.offlineMode=false;S.linked=[];try{localStorage.removeItem('b4OfflineUser')}catch{}}
    S.notificationSettings={chat_messages:1,class_chat_messages:1,class_chat_reply:1,teacher_chat_messages:1,teacher_chat_reply:1,exam_notifications:1,exam_results:1,announcement_notifications:1,assignment_notifications:1,resource_notifications:1,system_notifications:1,push_enabled:0};
    S.vapidPublicKey='';
  }
  await loadData();trackVisitor().catch(()=>{});render();updateNotificationBadge();profileSyncLoop();startAssignmentCountdown();liveDataLoop();
  // Import old local AI chats for every signed-in user at normal site startup, not only when they visit B4 AI.
  if(S.me&&!S.offlineMode){window.b4AiMessages=b4AiLoad();b4AiImportLegacyHistory()}
  if(S.me){
    maybeEnableDeviceNotifications();
    // Show the opt-in reminder again after every refresh until device push is truly enabled.
    try{
      const hasNotificationApi=typeof Notification!=='undefined';
      const needsSetup=!hasNotificationApi || Notification.permission!=='granted' || Number(S.notificationSettings?.push_enabled)!==1;
      const needsDeviceInfoConsent=localStorage.getItem('b4DeviceInfoConsent')!=='yes';
      if(needsSetup||needsDeviceInfoConsent)notificationPermissionModal();
    }catch{notificationPermissionModal()}
  }
}
async function loadData(){try{const d=await api('/api/bootstrap');const server=Number(d.server_now_ms)||Date.now();S.serverNowMs=server;if(!Number.isFinite(Number(S.serverClockOffsetMs))||!S.serverClockOffsetMs)S.serverClockOffsetMs=server-Date.now();Object.assign(S,{students:d.students||[],teachers:d.teachers||[],subjects:d.subjects||[],schedule:d.schedule||[],assignments:d.assignments||[],announcements:d.announcements||[],resources:d.resources||[],exams:d.exams||[],messages:Array.isArray(d.messages)?d.messages:S.messages,notifications:d.notifications||[]});saveChatHistoryCache('class',S.messages);try{S.developers=(await api('/api/admin/developers/public')).developers||[]}catch{}try{S.accounts=(await api('/api/admin/accounts')).accounts||[]}catch{}updateNotificationBadge();S.error=''}catch(e){S.error=e.message}}


async function login(e){e.preventDefault();try{await api('/api/auth/login',{method:'POST',body:JSON.stringify({login:$('#loginName').value.trim(),password:$('#loginPassword').value})});close();await loadMe();toast('Login successful ✓');if(S.pendingExamId)startExam(S.pendingExamId)}catch(x){toast(x.message)}}
function loginModal(){modal('<div class="modalhead"><h2>'+t('login')+'</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="login(event)"><label>Display name<input id="loginName" required autocomplete="username"></label><label>Password<input id="loginPassword" type="password" required autocomplete="current-password"></label><button class="btn primary">'+t('login')+' →</button></form><div class="login-divider"><span>or</span></div><button class="google-btn" onclick="googleLogin()">Continue with Google</button><button class="btn ghost" onclick="forgotPassword()">Forgot my password</button><button class="btn ghost" onclick="activationModal()">'+t('activate')+'</button>')}
function activationModal(){modal('<div class="modalhead"><h2>'+t('activate')+'</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="activate(event)"><label>One-time key<input id="actKey" required></label><label>Display name<input id="actName" required></label><label>Password<input id="actPw" type="password" minlength="8" required></label><button class="btn primary">Create account</button></form>')}
async function activate(e){e.preventDefault();try{await api('/api/auth/activate',{method:'POST',body:JSON.stringify({key:$('#actKey').value.trim(),displayName:$('#actName').value.trim(),password:$('#actPw').value})});close();toast('Account created ✓');loginModal()}catch(x){toast(x.message)}}
function googleLogin(){location.href=API+'/api/auth/google/login'}
function notificationPermissionModal(){
  const ar=S.lang==='ar',alreadyEnabled=typeof Notification!=='undefined'&&Notification.permission==='granted'&&Number(S.notificationSettings?.push_enabled)===1;
  modal(
    '<div class="modalhead"><div><h2>🔔 '+(ar?(alreadyEnabled?'تأكيد بيانات الجهاز':'تفعيل إشعارات B4'):(alreadyEnabled?'Confirm Device Details':'Enable B4 Notifications'))+'</h2><p class="muted">'+(ar?'فعّل الإشعارات عشان توصلك الرسائل والامتحانات والواجبات حتى لو B4 مقفول':'Allow notifications so you can receive messages, exams and assignments even when B4 is closed.')+'</p></div><button class="close" onclick="b4Close()">×</button></div>'+
    '<div class="card" style="margin:12px 0"><b>📱 '+(ar?'بيانات الجهاز والإشعارات':'Device notifications and details')+'</b><p class="muted" style="margin:6px 0 0">'+(ar?'بموافقتك، هيتسجل نوع الجهاز والمتصفح ونظام التشغيل واللغة والمنطقة الزمنية ودقة الشاشة ووقت التفعيل. البيانات دي هيشوفها الـ Super Admin فقط.':'With your consent, B4 will save your device type, browser, operating system, language, timezone, screen resolution and activation time. Only the Super Admin can view these details.')+'</p></div>'+
    '<div class="actions-row"><button class="btn ghost" onclick="b4Close()">'+(ar?'لاحقًا':'Later')+'</button><button class="btn primary" onclick="requestDeviceNotificationPermission({fromUser:true,closePrompt:true})">'+(ar?(alreadyEnabled?'موافق ومتابعة':'السماح بالإشعارات'):(alreadyEnabled?'Confirm & Continue':'Allow Notifications'))+' →</button></div>'
  );
}
async function requestDeviceNotificationPermission({fromUser=false,closePrompt=false}={}){
  try{
    if(!('Notification' in window)){toast(S.lang==='ar'?'المتصفح لا يدعم إشعارات الجهاز':'This browser does not support device notifications');return false;}
    if(!window.isSecureContext){toast(S.lang==='ar'?'إشعارات الجهاز تحتاج HTTPS':'Device notifications require HTTPS');return false;}
    if(!('serviceWorker' in navigator)||!('PushManager' in window)){toast(S.lang==='ar'?'إشعارات الجهاز غير مدعومة هنا — جرّب Chrome':'Device notifications are not supported here — try Chrome');return false;}
    toast(S.lang==='ar'?'جاري تفعيل إشعارات الجهاز…':'Enabling device notifications…');
    let permission=Notification.permission;
    if(permission==='default')permission=await Notification.requestPermission();
    if(permission!=='granted'){toast(permission==='denied'?(S.lang==='ar'?'الإشعارات مقفولة من إعدادات المتصفح — اسمح بها للموقع ثم جرّب مرة أخرى':'Notifications are blocked in browser settings — allow them for this site and try again'):(S.lang==='ar'?'لم يتم السماح بالإشعارات':'Notification permission was not granted'));return false;}
    if(!S.me){toast(S.lang==='ar'?'لازم تسجل دخول الأول':'Please log in first');return false;}
    localStorage.setItem('b4DeviceInfoConsent','yes');
    localStorage.setItem('b4NotificationPermission','granted');
    const ok=await syncPushSubscription(true);
    if(!ok)return false;
    const d=await api('/api/notifications/settings',{method:'PATCH',body:JSON.stringify({...S.notificationSettings,chat_messages:1,class_chat_messages:1,class_chat_reply:1,teacher_chat_messages:1,teacher_chat_reply:1,exam_notifications:1,exam_results:1,announcement_notifications:1,assignment_notifications:1,resource_notifications:1,system_notifications:1,push_enabled:1})});
    S.notificationSettings={...(S.notificationSettings||{}),...(d.settings||{}),push_enabled:1};
    render();
    if(closePrompt)b4Close();
    toast(S.lang==='ar'?'تم تفعيل إشعارات الجهاز ✓':'Device notifications enabled ✓');
    return true;
  }catch(e){console.error('B4 device notifications:',e);toast((S.lang==='ar'?'فشل تفعيل الإشعارات: ':'Could not enable notifications: ')+(e?.message||'Unknown error'));return false;}
}
async function reconcileDeviceNotificationState(){
  try{
    const enabled=Number(S.notificationSettings?.push_enabled)===1;
    if(!enabled)return;
    const permission=typeof Notification!=='undefined'?Notification.permission:'unsupported';
    let subscription=null;
    if(permission==='granted'&&'serviceWorker' in navigator&&'PushManager' in window){
      const registration=await navigator.serviceWorker.getRegistration('/');
      subscription=registration?await registration.pushManager.getSubscription():null;
    }
    if(permission!=='granted'||!subscription){
      const next={...(S.notificationSettings||{}),push_enabled:0};
      S.notificationSettings=next;
      await api('/api/notifications/settings',{method:'PATCH',body:JSON.stringify(next)});
    }
  }catch(error){console.warn('Could not verify device notification state:',error?.message||error)}
}
async function maybeEnableDeviceNotifications(){
  try{
    if(!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window))return;
    // Device notifications stay OFF until the user explicitly enables them.
    // Having browser permission alone must never turn B4 notifications on.
    if(!S.me||Number(S.notificationSettings?.push_enabled)!==1)return;
    if(Notification.permission!=='granted')return;
    if(localStorage.getItem('b4DeviceInfoConsent')!=='yes')return;
    localStorage.setItem('b4NotificationPermission','granted');
    await syncPushSubscription(false);
  }catch{}
}
function base64ToUint8Array(base64){const pad='='.repeat((4-base64.length%4)%4),s=(base64+pad).replace(/-/g,'+').replace(/_/g,'/');const raw=atob(s);return Uint8Array.from([...raw].map(ch=>ch.charCodeAt(0)))}
async function syncPushSubscription(showErrors=true){
  try{
    if(!('serviceWorker' in navigator)||!('PushManager' in window))throw Error('Push notifications are not supported by this browser');
    if(!window.isSecureContext)throw Error('Push notifications require HTTPS');
    const cfg=S.vapidPublicKey?{vapidPublicKey:S.vapidPublicKey}:await api('/api/notifications/settings');
    const publicKey=cfg.vapidPublicKey;if(!publicKey)throw Error('Push notifications are not configured on the server');
    if(Notification.permission!=='granted')throw Error(Notification.permission==='denied'?'Browser notifications are blocked. Allow them for this site.':'Notification permission is required');
    // Always register the current worker script. getRegistration() alone does not
    // trigger an update check, so returning users could remain on a stale worker.
    let registration=await navigator.serviceWorker.register('/sw.js?v=push13',{scope:'/',updateViaCache:'none'});
    try{await registration.update();}catch(updateError){console.warn('B4 service worker update check failed:',updateError?.message||updateError);}
    registration=await navigator.serviceWorker.ready;
    let subscription=await registration.pushManager.getSubscription();
    if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:base64ToUint8Array(publicKey)});
    const ua=navigator.userAgent||'',uaData=navigator.userAgentData||{},platform=String(uaData.platform||navigator.platform||'Unknown'),model=String(uaData.model||'').trim();
    const osName=/Android/i.test(ua)?'Android':/iPhone|iPad|iPod/i.test(ua)?'iOS':/Windows/i.test(ua)?'Windows':/Mac OS|Macintosh/i.test(ua)?'macOS':/CrOS/i.test(ua)?'ChromeOS':/Linux/i.test(ua)?'Linux':platform;
    const browserName=/SamsungBrowser/i.test(ua)?'Samsung Internet':/Edg\//i.test(ua)?'Microsoft Edge':/OPR\//i.test(ua)?'Opera':/Firefox\//i.test(ua)?'Firefox':/Chrome\//i.test(ua)?'Chrome':/Safari\//i.test(ua)?'Safari':'Other browser';
    const deviceType=uaData.mobile||/Android|iPhone|iPod|Mobile/i.test(ua)?'Mobile':/iPad|Tablet/i.test(ua)?'Tablet':'Desktop',samsungModel=ua.match(/SM-[A-Z0-9]+/i)?.[0]||'';
    const deviceName=model||(samsungModel?'Samsung '+samsungModel:deviceType==='Mobile'?(osName+' phone'):deviceType==='Tablet'?(osName+' tablet'):(osName+' computer'));
    const deviceInfo={deviceName,browserName,osName,deviceType,platform,language:navigator.language||'',timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'',screenResolution:screen.width+'x'+screen.height};
    await api('/api/notifications/push/subscribe',{method:'POST',body:JSON.stringify({...subscription.toJSON(),deviceInfo})});
    S.notificationSettings={...(S.notificationSettings||{}),push_enabled:1};updateNotificationBadge();return true;
  }catch(e){console.error('B4 push subscription:',e);if(showErrors)toast(e?.message||'Could not enable device notifications');return false;}
}
async function sendTestPush(){
  try{
    const ar=S.lang==='ar';
    toast(ar?'جاري إرسال إشعار تجريبي لهاتفك…':'Sending a test notification to your phone…');
    const result=await api('/api/notifications/push/test',{method:'POST',body:JSON.stringify({})});
    toast(ar?'تم إرسال إشعار تجريبي لهاتفك ✓':'Test notification sent to your phone ✓');
    return result;
  }catch(e){
    toast((S.lang==='ar'?'فشل إرسال إشعار الهاتف: ':'Phone notification failed: ')+(e.message||'Unknown error'));
  }
}
async function togglePushNotifications(enabled){
  if(!enabled){
    try{
      const registration=await navigator.serviceWorker.ready;
      const sub=await registration.pushManager.getSubscription();
      await api('/api/notifications/push/unsubscribe',{method:'POST',body:JSON.stringify({endpoint:sub?.endpoint||''})});
      if(sub)await sub.unsubscribe();
      S.notificationSettings={...(S.notificationSettings||{}),push_enabled:0};
      render();
      toast('Device notifications disabled');
    }catch(e){toast(e.message||'Could not disable device notifications')}
    return;
  }
  await requestDeviceNotificationPermission({fromUser:true});
}
async function toggleNotificationSetting(key,enabled){
  try{
    const next={...(S.notificationSettings||{}),[key]:enabled?1:0};
    const d=await api('/api/notifications/settings',{method:'PATCH',body:JSON.stringify(next)});
    S.notificationSettings=d.settings||next;render();toast(enabled?'Notification enabled ✓':'Notification disabled');
  }catch(e){toast(e.message)}
}
function updateNotificationBadge(){const count=(S.notifications||[]).filter(n=>!n.read_at).length;const dot=$('#bell i');if(dot)dot.style.display=count?'block':'none';const mobile=$('#mobileAlerts');if(mobile)mobile.innerHTML='♢'+(count?' <sup>'+Math.min(count,99)+'</sup>':'')+'<br>Alerts'}
async function markNotificationRead(id){try{await api('/api/notifications/'+id+'/read',{method:'POST'});S.notifications=(S.notifications||[]).map(n=>Number(n.id)===Number(id)?{...n,read_at:new Date().toISOString()}:n);updateNotificationBadge()}catch{}}
function openNotificationTarget(id){const n=(S.notifications||[]).find(x=>Number(x.id)===Number(id));if(!n)return;if(n.id)markNotificationRead(n.id);close();const type=String(n.type||'');const entityId=Number(n.entity_id||0);if(type.includes('chat'))go(type==='teacher_chat_reply'?'teacherChat':'chat');else if(type.includes('exam')){go('exams');if(entityId)setTimeout(()=>startExam(entityId),80)}else if(type.includes('assignment')){go('assignments');if(entityId)setTimeout(()=>openAssignment(entityId),80)}else if(type==='announcement')go('announcements');}
async function notificationTime(value){
  if(!value)return '';
  const d=new Date(value);
  if(Number.isNaN(d.getTime()))return String(value);
  return d.toLocaleString(S.lang==='ar'?'ar-EG':'en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hour12:false});
}
function notificationMeta(n){
  const type=String(n?.type||'');
  if(type==='class_chat_message'||type==='class_chat_reply')return {icon:'💬',tone:'chat',label:'Chat'};
  if(type==='teacher_chat_message'||type==='teacher_chat_reply')return {icon:'☷',tone:'teacher',label:'Teacher Chat'};
  if(type==='exam'||type==='exam_submission'||type==='exam_result')return {icon:'📝',tone:'exam',label:'Exam'};
  if(type==='announcement')return {icon:'📢',tone:'announcement',label:'Announcement'};
  if(type==='assignment'||type==='assignment_submission')return {icon:'✓',tone:'assignment',label:'Assignment'};
  if(type==='resource')return {icon:'📚',tone:'resource',label:'Resource'};
  
  return {icon:'⚙',tone:'system',label:'System'};
}
async function openNotifications(filter='all'){
  try{
    await loadData();
    const all=S.notifications||[];
    const ar=S.lang==='ar';
    const unread=all.filter(n=>!n.read_at).length;
    const list=filter==='unread'?all.filter(n=>!n.read_at):all;
    const items=list.length?list.map((n,i)=>{
      const meta=notificationMeta(n);
      return '<div class="notification-row '+(n.read_at?'':'unread')+'" style="--notification-i:'+i+';" data-notification-id="'+Number(n.id)+'">'+
        '<button class="notification-main" type="button" onclick="openNotificationTarget('+Number(n.id)+')" style="display:flex;align-items:center;gap:10px;flex:1;background:none;border:0;color:inherit;text-align:inherit;padding:0;min-width:0">'+
          '<span class="notification-dot"></span><span class="notification-icon '+meta.tone+'">'+meta.icon+'</span>'+
          '<span class="notification-copy"><span class="notification-title">'+esc(n.title)+'</span><span class="notification-body">'+esc(n.body||'')+'</span><span class="notification-type">'+esc(meta.label)+'</span></span>'+
          '<span class="notification-time">'+esc(notificationTime(n.created_at))+'</span>'+
        '</button>'+
        '<div class="notification-row-actions"><button class="btn ghost" title="'+(n.read_at?(ar?'مقروء':'Read'):(ar?'تحديد كمقروء':'Mark read'))+'" onclick="event.stopPropagation();markNotificationRead('+Number(n.id)+');setTimeout(()=>openNotifications(\''+filter+'\'),120)">'+(n.read_at?'✓':'○')+'</button><button class="btn danger" title="'+(ar?'حذف':'Delete')+'" onclick="event.stopPropagation();deleteNotification('+Number(n.id)+')">×</button></div>'+
      '</div>';
    }).join(''):'<div class="notification-empty"><span>🔔</span><b>'+(filter==='unread'?(ar?'لا توجد إشعارات غير مقروءة':'No unread notifications'):(ar?'لا توجد إشعارات':'No notifications'))+'</b><small>'+(ar?'كل شيء محدث':'You are all caught up')+'</small></div>';
    modal('<div class="notification-modal">'+
      '<div class="notification-head"><div class="notification-heading"><span class="notification-heading-icon">🔔</span><div><h2>'+(ar?'الإشعارات':'Notifications')+'</h2><p>'+(unread?unread+' '+(ar?'غير مقروء':'unread'):(ar?'كل الإشعارات مقروءة':'Everything is read'))+'</p></div></div>'+
      '<div class="notification-actions"><button class="btn ghost" onclick="openNotifications(\'all\')">'+(ar?'الكل':'All')+'</button><button class="btn ghost" onclick="openNotifications(\'unread\')">'+(ar?'غير مقروء':'Unread')+(unread?' <span>'+unread+'</span>':'')+'</button><button class="btn ghost notification-readall" onclick="markAllNotifications()">'+(ar?'قراءة الكل':'Mark all read')+'</button><button class="btn danger" onclick="deleteReadNotifications();">'+(ar?'حذف المقروء':'Delete read')+'</button><button class="close notification-close" onclick="b4Close()">×</button></div></div>'+
      '<div class="notification-list">'+items+'</div></div>');
  }catch(e){toast(e.message)}
}
async function markAllNotifications(){
  try{await api('/api/notifications/read-all',{method:'POST'});S.notifications=(S.notifications||[]).map(n=>({...n,read_at:new Date().toISOString()}));updateNotificationBadge();openNotifications('all');toast('All notifications marked as read ✓')}catch(e){toast(e.message)}
}
async function deleteNotification(id){
  try{await api('/api/notifications/'+id,{method:'DELETE'});S.notifications=(S.notifications||[]).filter(n=>Number(n.id)!==Number(id));updateNotificationBadge();openNotifications('all')}catch(e){toast(e.message)}
}
async function deleteReadNotifications(){
  try{await api('/api/notifications/read',{method:'DELETE'});S.notifications=(S.notifications||[]).filter(n=>!n.read_at);updateNotificationBadge();openNotifications('all');toast('Read notifications deleted')}catch(e){toast(e.message)}
}
let passwordResetState={email:'',maskedEmail:'',resetToken:'',resendAt:0,countdownTimer:null};

function forgotPassword(){
  passwordResetState={email:'',maskedEmail:'',resetToken:'',resendAt:0,countdownTimer:null};
  renderForgotPasswordEmail();
}

function renderForgotPasswordEmail(){
  modal('<div class="password-reset-shell"><div class="password-reset-orb orb-a"></div><div class="password-reset-orb orb-b"></div><div class="password-reset-content">'+
    '<div class="password-reset-icon">🔐</div>'+
    '<div class="password-reset-kicker">ACCOUNT RECOVERY</div>'+
    '<div class="password-reset-head"><h2>Find Your Account</h2><p class="muted">Enter the Gmail address linked to your B4 Class Google account.</p></div>'+
    '<form class="form" onsubmit="requestPasswordReset(event)">'+
      '<label>Gmail address<input id="resetEmail" type="email" inputmode="email" autocomplete="email" placeholder="you@gmail.com" required></label>'+
      '<button class="btn primary password-reset-submit" type="submit">Send Verification Code →</button>'+
      '<button class="btn ghost password-reset-back" type="button" onclick="loginModal()">Back to Login</button>'+
    '</form></div></div>');
  setTimeout(()=>$('#resetEmail')?.focus(),120);
}

async function requestPasswordReset(e){
  e.preventDefault();
  const email=String($('#resetEmail')?.value||'').trim().toLowerCase();
  if(!email){toast('Enter your Gmail address');return;}
  const btn=e.submitter||document.querySelector('.password-reset-submit');
  if(btn){btn.disabled=true;btn.textContent='Sending code…';}
  try{
    const d=await api('/api/auth/password-reset/request',{method:'POST',body:JSON.stringify({email})});
    passwordResetState.email=email;
    passwordResetState.maskedEmail=d.maskedEmail||email;
    renderPasswordResetOtp();
    toast('Verification code sent ✓');
  }catch(err){
    toast(err.message||'Could not send the verification code');
    if(btn){btn.disabled=false;btn.textContent='Send Verification Code →';}
  }
}

function renderPasswordResetOtp(){
  modal('<div class="password-reset-shell"><div class="password-reset-orb orb-a"></div><div class="password-reset-orb orb-b"></div><div class="password-reset-content">'+
    '<div class="password-reset-icon">✉️</div>'+
    '<div class="password-reset-kicker">VERIFY YOUR ACCOUNT</div>'+
    '<div class="password-reset-head"><h2>Enter Your Code</h2><p class="muted">We sent a 4-digit code to <b>'+esc(passwordResetState.maskedEmail)+'</b>.</p></div>'+
    '<form class="form" onsubmit="verifyPasswordReset(event)">'+
      '<div class="otp-inputs" id="otpInputs"><input class="otp-input" maxlength="4" inputmode="numeric" autocomplete="one-time-code" aria-label="Digit 1"><input class="otp-input" maxlength="4" inputmode="numeric" aria-label="Digit 2"><input class="otp-input" maxlength="4" inputmode="numeric" aria-label="Digit 3"><input class="otp-input" maxlength="4" inputmode="numeric" aria-label="Digit 4"></div>'+
      '<p id="resetOtpError" class="reset-error"></p>'+
      '<button class="btn primary password-reset-submit" type="submit">Verify Code →</button>'+
      '<div class="otp-resend-row"><span class="muted" id="otpCountdown">Resend available in 60s</span><button class="btn ghost" id="otpResend" type="button" onclick="resendPasswordReset()" disabled>Resend Code</button></div>'+
      '<button class="btn ghost password-reset-back" type="button" onclick="renderForgotPasswordEmail()">Use another email</button>'+
    '</form></div></div>');
  setupOtpInputs();
  startOtpCountdown(60);
}

function setupOtpInputs(){
  const wrap=document.getElementById('otpInputs');
  const inputs=[...document.querySelectorAll('.otp-input')];
  if(inputs.length!==4)return;

  const distribute=(raw,startAt=0)=>{
    const digits=String(raw||'').replace(/\\D/g,'').slice(0,4);
    if(!digits)return;
    inputs.forEach((input,index)=>{if(index>=startAt)input.value='';});
    [...digits].forEach((digit,offset)=>{
      const target=inputs[startAt+offset];
      if(target)target.value=digit;
    });
    const complete=inputs.every(input=>/^\\d$/.test(input.value));
    wrap?.classList.toggle('otp-complete',complete);
    (inputs[Math.min(startAt+digits.length,3)]||inputs[3]).focus();
  };

  inputs.forEach((input,index)=>{
    input.addEventListener('input',()=>{
      const digits=input.value.replace(/\\D/g,'');
      if(digits.length>1){
        distribute(digits,index);
        return;
      }
      input.value=digits.slice(0,1);
      if(input.value&&inputs[index+1])inputs[index+1].focus();
      wrap?.classList.toggle('otp-complete',inputs.every(x=>/^\\d$/.test(x.value)));
    });
    input.addEventListener('keydown',ev=>{
      if(ev.key==='Backspace'&&!input.value&&inputs[index-1])inputs[index-1].focus();
      if(ev.key==='ArrowLeft'&&inputs[index-1]){ev.preventDefault();inputs[index-1].focus();}
      if(ev.key==='ArrowRight'&&inputs[index+1]){ev.preventDefault();inputs[index+1].focus();}
    });
    input.addEventListener('paste',ev=>{
      ev.preventDefault();
      distribute(ev.clipboardData?.getData('text')||'',index);
    });
  });

  // Capture paste on the whole OTP row too, so Android/browser paste menus
  // distribute all four digits even when the event targets the row.
  wrap?.addEventListener('paste',ev=>{
    ev.preventDefault();
    distribute(ev.clipboardData?.getData('text')||'',0);
  });
  inputs[0]?.focus();
}
function startOtpCountdown(seconds){
  if(passwordResetState.countdownTimer)clearInterval(passwordResetState.countdownTimer);
  passwordResetState.resendAt=Date.now()+seconds*1000;
  const tick=()=>{
    const left=Math.max(0,Math.ceil((passwordResetState.resendAt-Date.now())/1000));
    const label=$('#otpCountdown'),btn=$('#otpResend');
    if(label)label.textContent=left?'Resend available in '+left+'s':'You can request a new code';
    if(btn)btn.disabled=left>0;
    if(!left){clearInterval(passwordResetState.countdownTimer);passwordResetState.countdownTimer=null;}
  };
  tick();
  passwordResetState.countdownTimer=setInterval(tick,250);
}

async function resendPasswordReset(){
  if(Date.now()<passwordResetState.resendAt)return;
  const btn=$('#otpResend');
  if(btn){btn.disabled=true;btn.textContent='Sending…';}
  try{
    const d=await api('/api/auth/password-reset/request',{method:'POST',body:JSON.stringify({email:passwordResetState.email})});
    passwordResetState.maskedEmail=d.maskedEmail||passwordResetState.maskedEmail;
    renderPasswordResetOtp();
    toast('New code sent ✓');
  }catch(err){
    toast(err.message||'Could not resend the code');
    startOtpCountdown(err.status===429?60:5);
    if(btn)btn.textContent='Resend Code';
  }
}

async function verifyPasswordReset(e){
  e.preventDefault();
  const otp=[...document.querySelectorAll('.otp-input')].map(x=>x.value).join('');
  const error=$('#resetOtpError');
  if(otp.length!==4){if(error)error.textContent='Enter all 4 digits';return;}
  const form=e.currentTarget,btn=form.querySelector('.password-reset-submit');
  if(btn){btn.disabled=true;btn.textContent='Verifying…';}
  try{
    const d=await api('/api/auth/password-reset/verify',{method:'POST',body:JSON.stringify({email:passwordResetState.email,otp})});
    passwordResetState.resetToken=d.resetToken;
    if(passwordResetState.countdownTimer)clearInterval(passwordResetState.countdownTimer);
    renderPasswordResetPassword();
  }catch(err){
    if(error)error.textContent=err.message||'Invalid verification code';
    document.getElementById('otpInputs')?.classList.add('otp-shake');
    setTimeout(()=>document.getElementById('otpInputs')?.classList.remove('otp-shake'),500);
    if(btn){btn.disabled=false;btn.textContent='Verify Code →';}
  }
}

function renderPasswordResetPassword(){
  modal('<div class="password-reset-shell"><div class="password-reset-orb orb-a"></div><div class="password-reset-orb orb-b"></div><div class="password-reset-content">'+
    '<div class="password-reset-icon">🔑</div>'+
    '<div class="password-reset-kicker">ALMOST DONE</div>'+
    '<div class="password-reset-head"><h2>Create New Password</h2><p class="muted">Choose a new password with at least 8 characters.</p></div>'+
    '<form class="form" onsubmit="completePasswordReset(event)">'+
      '<label>New Password<input id="resetNewPassword" type="password" minlength="8" autocomplete="new-password" required></label>'+
      '<label>Confirm Password<input id="resetConfirmPassword" type="password" minlength="8" autocomplete="new-password" required></label>'+
      '<button class="btn primary password-reset-submit" type="submit">Create New Password →</button>'+
    '</form></div></div>');
  setTimeout(()=>$('#resetNewPassword')?.focus(),120);
}

async function completePasswordReset(e){
  e.preventDefault();
  const newPassword=String($('#resetNewPassword')?.value||'');
  const confirmPassword=String($('#resetConfirmPassword')?.value||'');
  const btn=e.submitter||document.querySelector('.password-reset-submit');
  if(newPassword!==confirmPassword){toast('Passwords do not match');return;}
  if(newPassword.length<8){toast('Password must be at least 8 characters');return;}
  if(btn){btn.disabled=true;btn.textContent='Updating password…';}
  try{
    await api('/api/auth/password-reset/complete',{method:'POST',body:JSON.stringify({resetToken:passwordResetState.resetToken,newPassword,confirmPassword})});
    if(passwordResetState.countdownTimer)clearInterval(passwordResetState.countdownTimer);
    toast('Password changed successfully ✓');
    setTimeout(()=>loginModal(),350);
  }catch(err){
    toast(err.message||'Could not change password');
    if(btn){btn.disabled=false;btn.textContent='Create New Password →';}
  }
} 
function passwordModal(){modal('<div class="modalhead"><h2>Change password</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="changePassword(event)"><label>Current password<input id="oldPw" type="password" required></label><label>New password<input id="newPw" type="password" minlength="8" required></label><button class="btn primary">Save</button></form>')}
async function changePassword(e){e.preventDefault();try{await api('/api/auth/password',{method:'POST',body:JSON.stringify({currentPassword:$('#oldPw').value,newPassword:$('#newPw').value})});close();toast('Password changed ✓')}catch(x){toast(x.message)}}
async function compressAvatarFile(file){
  if(!file)return file;
  if(!/^image\/(png|jpe?g|webp)$/i.test(file.type))throw Error('Choose a PNG, JPG or WEBP image');
  if(!('createImageBitmap' in window))return file;
  let bitmap;
  try{bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});}
  catch{bitmap=await createImageBitmap(file);}
  try{
    const scale=Math.min(1,512/Math.max(bitmap.width,bitmap.height));
    const width=Math.max(1,Math.round(bitmap.width*scale)),height=Math.max(1,Math.round(bitmap.height*scale));
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d',{alpha:false});
    ctx.drawImage(bitmap,0,0,width,height);
    const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Could not compress image')),'image/webp',0.78));
    const base=(file.name||'profile').replace(/\.[^.]+$/,'');
    return new File([blob],base+'.webp',{type:'image/webp',lastModified:Date.now()});
  }finally{bitmap.close?.();}
}
async function saveProfile(e){e.preventDefault();try{await api('/api/auth/profile',{method:'PATCH',body:JSON.stringify({displayName:$('#displayName').value.trim()})});const f=$('#profileAvatar')?.files?.[0];if(f){const compressed=await compressAvatarFile(f);const fd=new FormData();fd.append('file',compressed);const r=await fetch(API+'/api/auth/avatar',{method:'POST',credentials:'include',body:fd});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Image upload failed')}await loadMe();toast('Saved ✓')}catch(x){toast(x.message)}}
async function logout(){await api('/api/auth/logout',{method:'POST'}).catch(()=>{});if(window.realtimeStream){window.realtimeStream.close();window.realtimeStream=null}if(window.teacherRealtimeStream){window.teacherRealtimeStream.close();window.teacherRealtimeStream=null}if(window.globalRealtimeStream){window.globalRealtimeStream.close();window.globalRealtimeStream=null}clearInterval(window.liveFallbackTimer);S.me=null;S.offlineMode=false;try{localStorage.removeItem('b4OfflineUser')}catch{}clearInterval(window.profileSyncTimer);S.view='students';await loadData();render();toast('Logged out')}
function googleLink(){location.href=API+'/api/auth/google/start'}async function unlinkGoogle(){try{await api('/api/auth/linked/GOOGLE',{method:'DELETE'});await loadMe()}catch(e){toast(e.message)}}
function aiModal(){go('ai')}
function b4AiStoreKey(){return 'b4AiChat:'+String(S.me?.id||S.me?.user_id||S.me?.display_name||'student')}
function b4AiConversationKey(){
 const key=b4AiStoreKey()+':conversation';
 try{let value=localStorage.getItem(key);if(!value){value=(crypto.randomUUID?crypto.randomUUID():('b4'+Date.now().toString(36)+Math.random().toString(36).slice(2))).replace(/[^A-Za-z0-9_-]/g,'');localStorage.setItem(key,value);}return value;}
 catch{return ('b4'+Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/[^A-Za-z0-9_-]/g,'').slice(0,70);}
}
function b4AiLoad(){try{const x=JSON.parse(localStorage.getItem(b4AiStoreKey())||'[]');return Array.isArray(x)?x:[]}catch{return []}}
function b4AiSave(){try{localStorage.setItem(b4AiStoreKey(),JSON.stringify(window.b4AiMessages||[]))}catch{}}
function b4AiImportLegacyHistory(){
 if(window.b4AiLegacyImportBusy||!S.me||S.offlineMode)return;
 // Load the pre-AI-Conversations browser history even when the student has not opened the AI page yet.
 if(!Array.isArray(window.b4AiMessages))window.b4AiMessages=b4AiLoad();
 if(!window.b4AiMessages.length)return;
 const key=b4AiConversationKey(),flag=b4AiStoreKey()+':legacy-imported:'+key;
 try{if(localStorage.getItem(flag)==='1')return}catch{}
 window.b4AiLegacyImportBusy=true;
 fetch(API+'/api/ai/import-legacy',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',cache:'no-store',body:JSON.stringify({conversationId:key,messages:window.b4AiMessages})})
  .then(async response=>{const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'Legacy conversation import failed');try{localStorage.setItem(flag,'1')}catch{};return data})
  .catch(error=>console.warn('B4 AI legacy history import:',error.message))
  .finally(()=>{window.b4AiLegacyImportBusy=false});
}
function b4AiInlineMarkdown(value){
  let s=esc(value);
  s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
  s=s.replace(/\*\*(.+?)\*\*/gs,'<strong>$1</strong>').replace(/__(.+?)__/gs,'<strong>$1</strong>');
  s=s.replace(/~~(.+?)~~/gs,'<del>$1</del>');
  s=s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g,'$1<em>$2</em>');
  s=s.replace(/(^|[^_])_([^_\n]+)_(?!_)/g,'$1<em>$2</em>');
  s=s.replace(/(https?:\/\/[^\s<]+|www\.[^\s<]+)/gi,raw=>{
    let url=raw,tail='';
    while(/[.,!?;:،؛؟)]$/.test(url)){tail=url.slice(-1)+tail;url=url.slice(0,-1)}
    const href=/^https?:\/\//i.test(url)?url:'https://'+url;
    return '<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+url+'</a>'+tail;
  });
  return s;
}
function b4AiMarkdown(value){
  const lines=String(value??'').replace(/\r\n?/g,'\n').split('\n');
  const out=[];let paragraph=[],listType='',listItems=[],codeLines=null;
  const flushParagraph=()=>{if(paragraph.length){out.push('<p>'+paragraph.map(b4AiInlineMarkdown).join('<br>')+'</p>');paragraph=[]}};
  const flushList=()=>{if(listItems.length){const tag=listType==='ol'?'ol':'ul';out.push('<'+tag+'>'+listItems.map(x=>'<li>'+b4AiInlineMarkdown(x)+'</li>').join('')+'</'+tag+'>');listItems=[];listType=''}};
  for(const line of lines){
    if(codeLines){
      if(/^\s*```/.test(line)){out.push('<pre><code>'+esc(codeLines.join('\n'))+'</code></pre>');codeLines=null}
      else codeLines.push(line);
      continue;
    }
    if(/^\s*```/.test(line)){flushParagraph();flushList();codeLines=[];continue}
    const heading=line.match(/^\s*(#{1,3})\s+(.+?)\s*#*\s*$/);
    const bullet=line.match(/^\s*[-*+]\s+(.+)$/);
    const numbered=line.match(/^\s*\d+[.)]\s+(.+)$/);
    if(heading){flushParagraph();flushList();const level=heading[1].length;out.push('<h'+level+'>'+b4AiInlineMarkdown(heading[2])+'</h'+level+'>');continue}
    if(bullet||numbered){flushParagraph();const type=numbered?'ol':'ul';if(listType&&listType!==type)flushList();listType=type;listItems.push((bullet||numbered)[1]);continue}
    if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)){flushParagraph();flushList();out.push('<hr>');continue}
    if(/^\s*>\s?/.test(line)){flushParagraph();flushList();out.push('<blockquote>'+b4AiInlineMarkdown(line.replace(/^\s*>\s?/,''))+'</blockquote>');continue}
    if(!line.trim()){flushParagraph();flushList();continue}
    flushList();paragraph.push(line);
  }
  if(codeLines)out.push('<pre><code>'+esc(codeLines.join('\n'))+'</code></pre>');
  flushParagraph();flushList();return out.join('');
}
function b4AiMessageHTML(item){
  const assistant=item.role==='assistant';
  const avatar=assistant?BROKEN_IMAGE_FALLBACK:(S.me?.avatar_url||BROKEN_IMAGE_FALLBACK);
  return '<article class="b4-ai-message '+(assistant?'assistant':'user')+'"><div class="b4-ai-avatar '+(assistant?'assistant-avatar':'user-avatar')+'">'+(assistant?'✦':'<img src="'+esc(avatar)+'" alt="'+esc(S.me?.display_name||'Profile')+'">')+'</div><div class="b4-ai-bubble"><div class="b4-ai-role">'+(assistant?'B4 AI':esc(S.me?.display_name||'You'))+'</div><div class="b4-ai-text">'+b4AiMarkdown(item.content||'')+'</div></div></article>';
}
function aiChatV(){
  window.b4AiMessages=b4AiLoad();
  b4AiImportLegacyHistory();
  const messages=window.b4AiMessages;
  return '<section class="b4-ai-page"><header class="b4-ai-top"><button class="btn ghost" onclick="go(\'dashboard\')">← '+(S.lang==='ar'?'العودة إلى B4':'Back to B4')+'</button><div class="b4-ai-brand"><span class="b4-ai-mark">✦</span><div><b>B4 AI</b><small>'+(S.lang==='ar'?'مساعدك الدراسي الذكي':'Your AI study companion')+'</small></div></div></header><div class="b4-ai-workspace"><div class="b4-ai-heading"><span class="b4-ai-eyebrow">B4 • TELECOMMUNICATION</span><h1>'+(messages.length?(S.lang==='ar'?'محادثتك مع B4 AI':'Your conversation with B4 AI'):(S.lang==='ar'?'أهلاً بيك، أقدر أساعدك في إيه؟':'What can I help you with today?'))+'</h1><p>'+(S.lang==='ar'?'اسأل عن دروس الاتصالات أو اطلب شرحًا وأمثلة خطوة بخطوة.':'Ask about Telecommunication lessons, explanations, examples, or step-by-step help.')+'</p></div><div id="b4AiMessages" class="b4-ai-messages">'+(messages.length?messages.map(b4AiMessageHTML).join(''):'<div class="b4-ai-empty"><div class="b4-ai-empty-icon">✦</div><h2>'+(S.lang==='ar'?'ابدأ سؤال جديد':'Start a new conversation')+'</h2><p>'+(S.lang==='ar'?'اكتب سؤالك تحت، وB4 AI هيساعدك تفهمه.':'Write your question below and B4 AI will help you understand it.')+'</p><div class="b4-ai-suggestions"><button onclick="b4AiPrompt(\'اشرح لي أساسيات الألياف الضوئية\')">شرح درس</button><button onclick="b4AiPrompt(\'اعمل لي ملخص لأهم النقاط\')">تلخيص</button><button onclick="b4AiPrompt(\'اختبرني في درس الاتصالات\')">اختبرني</button></div></div>')+'</div><button id="b4AiJumpBottom" class="b4-ai-jump-bottom" type="button" onclick="jumpChatBottom(\'b4AiMessages\')" aria-label="Scroll to latest message" title="Scroll to latest message">↓</button><form class="b4-ai-composer" action="#" novalidate><textarea id="b4AiInput" rows="1" maxlength="4000" dir="auto" placeholder="'+(S.lang==='ar'?'اكتب سؤالك هنا...':'Ask B4 AI anything...')+'" onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();this.form.requestSubmit()}"></textarea><button id="b4AiSend" class="btn primary" type="submit" aria-label="Send">➤</button></form><p class="b4-ai-disclaimer">'+(S.lang==='ar'?'قد يخطئ الذكاء الاصطناعي؛ راجع المعلومات المهمة من مصادرك الدراسية. محادثات AI يطلع عليها Super Admin فقط.':'AI can make mistakes. Verify important information with your study materials. AI conversations are visible only to the B4 Super Admin.')+'</p></div></section>';
}
function b4AiNewChat(){
  if(!confirm(S.lang==='ar'?'تبدأ محادثة جديدة؟':'Start a new chat?'))return;
  window.b4AiMessages=[];b4AiSave();render();
}
function b4AiSetupScroll(){
  const box=$('#b4AiMessages'),button=$('#b4AiJumpBottom');
  if(!box||!button)return;
  const update=()=>button.classList.toggle('show',box.scrollHeight-box.scrollTop-box.clientHeight>120);
  if(!box.__b4AiScrollBound){box.__b4AiScrollBound=true;box.addEventListener('scroll',update,{passive:true})}
  update();
}
function b4AiPrompt(value){const input=$('#b4AiInput');if(input){input.value=value;input.focus()}}
async function b4AiSend(e){
  e.preventDefault();
  if(!S.me||(S.me.role!=='STUDENT'&&Number(S.me.is_super_admin)!==1)){toast('لازم تكون حساب B4 مفعل عشان تستخدم الـAI');return}
  const input=$('#b4AiInput'),send=$('#b4AiSend'),message=input?.value.trim();
  if(!message||window.b4AiLoading)return;
  window.b4AiMessages=window.b4AiMessages||b4AiLoad();
  window.b4AiMessages.push({role:'user',content:message});
  b4AiSave();input.value='';window.b4AiLoading=true;
  const box=$('#b4AiMessages');if(box)box.innerHTML=window.b4AiMessages.map(b4AiMessageHTML).join('')+'<div class="b4-ai-thinking"><span></span><span></span><span></span> '+(S.lang==='ar'?'B4 AI بيفكر...':'B4 AI is thinking...')+'</div>';
  if(box){box.scrollTop=box.scrollHeight;b4AiSetupScroll()}if(send)send.disabled=true;
  try{
    const history=window.b4AiMessages.slice(-13,-1).map(x=>(x.role==='user'?'Student: ':'B4 AI: ')+x.content).join('\n');
    const prompt=(history?'Previous conversation:\n'+history+'\n\n':'')+'Student: '+message+'\nB4 AI:';
    const r=await fetch(API+'/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({message:prompt,userMessage:message,conversationId:b4AiConversationKey()})});
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw Error(d.error||`AI request failed (${r.status})`);
    window.b4AiMessages.push({role:'assistant',content:d.answer||'No answer returned.'});
    b4AiSave();
  }catch(x){window.b4AiMessages.push({role:'assistant',content:(S.lang==='ar'?'حصلت مشكلة: ':'Something went wrong: ')+x.message});b4AiSave()}
  finally{window.b4AiLoading=false;const next=$('#b4AiMessages');if(next){next.innerHTML=window.b4AiMessages.map(b4AiMessageHTML).join('');next.scrollTop=next.scrollHeight;b4AiSetupScroll()}if(send)send.disabled=false}
}
// Handle B4 AI submits in capture phase so no browser-native form navigation can refresh the app.
if(!window.b4AiSubmitGuardInstalled){
  window.b4AiSubmitGuardInstalled=true;
  document.addEventListener('submit',event=>{
    const form=event.target;
    if(!(form instanceof HTMLFormElement)||!form.matches('.b4-ai-composer'))return;
    event.preventDefault();
    event.stopImmediatePropagation();
    b4AiSend(event);
  },true);
}
function patchLiveCards(selector,items,renderItem){
  const root=document.querySelector(selector);
  if(!root)return;
  const nextItems=Array.isArray(items)?items:[];
  const existing=[...root.children].filter(el=>el.dataset?.liveId);
  const byId=new Map(existing.map(el=>[String(el.dataset.liveId),el]));
  const keep=new Set();
  if(!nextItems.length){
    if(existing.length===0)return;
    root.innerHTML='<div class="card empty">No items yet.</div>';
    return;
  }
  root.querySelectorAll(':scope > .empty, :scope > .card.empty').forEach(el=>el.remove());
  nextItems.forEach(item=>{
    const id=String(item.id);
    let node=byId.get(id);
    const holder=document.createElement('div');
    holder.innerHTML=String(renderItem(item)).trim();
    const next=holder.firstElementChild;
    if(!next)return;
    next.dataset.liveId=id;
    if(node){
      keep.add(id);
      if(node.outerHTML!==next.outerHTML){
        node.replaceWith(next);
        node=next;
      }
    }else{
      node=next;
      keep.add(id);
    }
    root.appendChild(node);
  });
  existing.forEach(node=>{
    if(!keep.has(String(node.dataset.liveId)))node.remove();
  });
}
function patchChatList(box,next,htmlFn){
  if(!box)return;
  const items=Array.isArray(next)?next:[];
  const existing=[...box.children];
  const byId=new Map(existing.map(el=>[String(el.dataset.messageId||''),el]).filter(([id])=>id));
  const keep=new Set();
  const unique=[];
  const seen=new Set();
  for(const message of items){
    const id=String(message?.id||'');
    if(!id||seen.has(id))continue;
    seen.add(id);
    unique.push(message);
  }
  unique.forEach(message=>{
    const id=String(message.id);
    const holder=document.createElement('div');
    holder.innerHTML=String(htmlFn(message)).trim();
    const nextNode=holder.firstElementChild;
    if(!nextNode)return;
    nextNode.dataset.messageId=id;
    let node=byId.get(id);
    if(node){
      keep.add(id);
      if(node.outerHTML!==nextNode.outerHTML){
        node.replaceWith(nextNode);
        node=nextNode;
        byId.set(id,node);
      }
    }else{
      node=nextNode;
      keep.add(id);
      byId.set(id,node);
      box.appendChild(node);
    }
  });
  existing.forEach(node=>{
    const id=String(node.dataset.messageId||'');
    if(id&&!keep.has(id))node.remove();
  });
}
function applyChatMessages(messages){
  const pending=readChatOutbox('class').map(x=>x.message);
  const incoming=messages||[];
  const next=[...incoming,...pending.filter(p=>!incoming.some(m=>Number(m.id)===Number(p.id)))];
  const changed=JSON.stringify(next.map(m=>[m.id,m.body,m.edited_at,m.deleted_at,m.avatar_url,m.receipt_total,m.receipt_delivered,m.receipt_read,m.pending]))!==JSON.stringify((S.messages||[]).map(m=>[m.id,m.body,m.edited_at,m.deleted_at,m.avatar_url,m.receipt_total,m.receipt_delivered,m.receipt_read,m.pending]));
  if(!changed)return;
  S.messages=next;
  saveChatHistoryCache('class',S.messages);
  const box=$('#messages');
  if(box){
    const wasNearBottom=box.scrollHeight-box.scrollTop-box.clientHeight<120;
    patchChatList(box,S.messages,messageHTML);
    if(wasNearBottom){
      box.scrollTop=box.scrollHeight;
      markChatSeen('messages');
    }
    setupChatJumpButton('messages','chatJumpBottom');
  }
}
function ensureRealtime(){
  if(!S.me)return;
  if(window.realtimeStream&&window.realtimeStream.readyState!==2)return;
  try{
    window.realtimeStream=new EventSource(API+'/api/chat/stream',{withCredentials:true});
    window.realtimeStream.addEventListener('open',()=>{window.realtimeOnline=true});
    window.realtimeStream.addEventListener('chat',e=>{
      try{
        const d=JSON.parse(e.data);
        if(d.type==='created'&&!S.messages.some(m=>Number(m.id)===Number(d.message.id))){applyChatMessages([...S.messages,d.message]);ackChatReceipts('class',[d.message],S.view==='chat'&&document.visibilityState==='visible')}
        else if(d.type==='updated')applyChatMessages(S.messages.map(m=>Number(m.id)===Number(d.message.id)?d.message:m));
        else if(d.type==='receipts')applyChatMessages(S.messages.map(m=>Number(m.id)===Number(d.message.id)?{...m,...d.message}:m));
        else if(d.type==='deleted')applyChatMessages(S.messages.filter(m=>Number(m.id)!==Number(d.id)));
      }catch{}
    });
    window.realtimeStream.addEventListener('profile',e=>{try{applyProfileEvent(JSON.parse(e.data))}catch{}});
    window.realtimeStream.onerror=()=>{window.realtimeOnline=false};
  }catch{window.realtimeOnline=false}
}
function chatLoop(){
  clearInterval(window.chatTimer);
  clearInterval(window.chatTypingTimer);
  if(!S.me||S.view!=='chat')return;
  retryChatOutbox('class');
  ensureRealtime();
  ackChatReceipts('class',S.messages||[],document.visibilityState==='visible');
  const sync=async(force=false)=>{
    if(!force&&window.realtimeOnline===true)return;
    try{
      const d=await api('/api/chat/messages?_='+Date.now(),{cache:'no-store'});
      applyChatMessages(d.messages||[]);
      ackChatReceipts('class',d.messages||[],document.visibilityState==='visible');
    }catch{}
  };
  window.chatTimer=setInterval(()=>sync(false),5000);
  window.chatTypingTimer=setInterval(async()=>{
    if(S.view!=='chat')return;
    try{
      const ty=await api('/api/chat/typing');
      const el=$('#typing');
      if(el)el.textContent=(ty.users||[]).filter(x=>Number(x.user_id)!==Number(S.me.id)).map(x=>x.display_name+' is typing…').join(' • ');
    }catch{}
  },1000);
  sync(true);
}
async function sendChat(e){e.preventDefault();const i=$('#chatInput');if(i.dataset.sending==='1'||!i.value.trim())return;i.dataset.sending='1';const btn=e.submitter||e.target.querySelector('button');if(btn)btn.disabled=true;const body=i.value.trim(),replyToId=window.replyTo||null,tempId=-Date.now(),draft={tempId,body,replyToId,message:{id:tempId,user_id:S.me.id,display_name:S.me.display_name,avatar_url:S.me.avatar_url,body,created_at:new Date().toISOString(),pending:true}};const outbox=readChatOutbox('class');outbox.push(draft);writeChatOutbox('class',outbox);applyChatMessages([...S.messages,draft.message]);i.value='';i.placeholder='Write a message...';window.replyTo=null;typing(false);try{const result=await api('/api/chat/messages',{method:'POST',body:JSON.stringify({body,replyToId})});writeChatOutbox('class',readChatOutbox('class').filter(x=>Number(x.tempId)!==tempId));applyChatMessages([...S.messages.filter(m=>Number(m.id)!==tempId),result.message]);toast('Message sent ✓')}catch(x){toast('Message waiting for connection · '+x.message)}finally{i.dataset.sending='0';if(btn)btn.disabled=false}}
function typing(v){if(!S.me)return;api('/api/chat/typing',{method:'POST',body:JSON.stringify({typing:v})}).catch(()=>{});if(window.typingT)clearTimeout(window.typingT);if(v)window.typingT=setTimeout(()=>typing(false),1600)}
function messageMenu(e,id){e.preventDefault();if(!S.me)return;const m=S.messages.find(x=>Number(x.id)===Number(id));if(!m)return;const own=Number(m.user_id)===Number(S.me.id),moderator=can('MANAGE_CHAT');modal('<div class="modalhead"><h2>Message</h2><button class="close" onclick="b4Close()">×</button></div><button class="btn ghost" onclick="replyMessage('+id+')">Reply</button>'+(own?'<button class="btn ghost" onclick="editMessage('+id+')">Edit</button>':'')+((own||moderator)?'<button class="btn danger" onclick="deleteMessage('+id+')">Delete</button>':'')+'<button class="btn ghost" onclick="b4Close()">Close</button>')}
function replyMessage(id){const m=S.messages.find(x=>Number(x.id)===Number(id));close();window.replyTo=id;const input=$('#chatInput');if(input){input.value='';input.placeholder='Replying to '+(m?.display_name||'message')+'…';input.focus()}toast('Reply mode enabled')}
function editMessage(id){const m=S.messages.find(x=>Number(x.id)===Number(id));if(!m)return;modal('<div class="modalhead"><h2>Edit message</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveMessage(event,'+id+')"><textarea id="editMsg" rows="4">'+esc(m.body)+'</textarea><button class="btn primary">Save</button></form>')}
async function saveMessage(e,id){e.preventDefault();try{await api('/api/chat/messages/'+id,{method:'PATCH',body:JSON.stringify({body:$('#editMsg').value})});close();toast('Message updated ✓')}catch(x){toast(x.message)}}
async function deleteMessage(id){if(!await confirmAction('Delete message?'))return;try{await api('/api/chat/messages/'+id,{method:'DELETE'});close();toast('Message deleted ✓')}catch(x){toast(x.message)}}
function applyTeacherMessages(messages){
  const pending=readChatOutbox('teacher').map(x=>x.message);
  const incoming=messages||[];
  const next=[...incoming,...pending.filter(p=>!incoming.some(m=>Number(m.id)===Number(p.id)))];
  const changed=JSON.stringify(next.map(m=>[m.id,m.body,m.edited_at,m.deleted_at,m.avatar_url,m.receipt_total,m.receipt_delivered,m.receipt_read,m.pending]))!==JSON.stringify((S.teacherMessages||[]).map(m=>[m.id,m.body,m.edited_at,m.deleted_at,m.avatar_url,m.receipt_total,m.receipt_delivered,m.receipt_read,m.pending]));
  if(!changed)return;
  S.teacherMessages=next;
  saveChatHistoryCache('teacher',S.teacherMessages);
  const box=$('#teacherMessages');
  if(box){
    const wasNearBottom=box.scrollHeight-box.scrollTop-box.clientHeight<120;
    patchChatList(box,S.teacherMessages,teacherMessageHTML);
    if(wasNearBottom)box.scrollTop=box.scrollHeight;
  }
}
function ensureTeacherRealtime(){if(!S.me)return;if(window.teacherRealtimeStream&&window.teacherRealtimeStream.readyState!==2)return;try{window.teacherRealtimeStream=new EventSource(API+'/api/teacher-chat/stream',{withCredentials:true});window.teacherRealtimeStream.addEventListener('open',()=>{window.teacherRealtimeOnline=true});window.teacherRealtimeStream.addEventListener('teacher-chat',e=>{try{const d=JSON.parse(e.data);if(d.type==='created'&&!S.teacherMessages.some(m=>Number(m.id)===Number(d.message.id))){applyTeacherMessages([...S.teacherMessages,d.message]);ackChatReceipts('teacher',[d.message],S.view==='teacherChat'&&document.visibilityState==='visible')}else if(d.type==='updated')applyTeacherMessages(S.teacherMessages.map(m=>Number(m.id)===Number(d.message.id)?d.message:m));else if(d.type==='receipts')applyTeacherMessages(S.teacherMessages.map(m=>Number(m.id)===Number(d.message.id)?{...m,...d.message}:m));else if(d.type==='deleted')applyTeacherMessages(S.teacherMessages.filter(m=>Number(m.id)!==Number(d.id)))}catch{}});window.teacherRealtimeStream.addEventListener('profile',e=>{try{applyProfileEvent(JSON.parse(e.data))}catch{}});window.teacherRealtimeStream.onerror=()=>{window.teacherRealtimeOnline=false}}catch{window.teacherRealtimeOnline=false}}
function teacherChatLoop(){
  clearInterval(window.teacherTimer);
  clearInterval(window.teacherTypingTimer);
  if(!S.me||S.view!=='teacherChat')return;
  retryChatOutbox('teacher');
  ensureTeacherRealtime();
  ackChatReceipts('teacher',S.teacherMessages||[],document.visibilityState==='visible');
  const sync=async()=>{
    if(window.teacherSyncBusy)return;
    window.teacherSyncBusy=true;
    try{
      const d=await api('/api/teacher-chat/messages?_='+Date.now(),{cache:'no-store'});
      applyTeacherMessages(d.messages||[]);
      ackChatReceipts('teacher',d.messages||[],document.visibilityState==='visible');
    }catch{}finally{window.teacherSyncBusy=false}
  };
  // SSE is the primary live transport. Poll only while the SSE connection is unavailable.
  window.teacherTimer=setInterval(()=>{if(window.teacherRealtimeOnline!==true)sync()},5000);
  window.teacherTypingTimer=setInterval(async()=>{
    if(S.view!=='teacherChat')return;
    try{
      const ty=await api('/api/teacher-chat/typing');
      const el=$('#teacherTyping');
      if(el)el.textContent=(ty.users||[]).filter(x=>Number(x.user_id)!==Number(S.me.id)).map(x=>x.display_name+' is typing…').join(' • ');
    }catch{}
  },1000);
  sync();
}
async function sendTeacherChat(e){e.preventDefault();const i=$('#teacherInput');if(i.dataset.sending==='1'||!i.value.trim())return;i.dataset.sending='1';const btn=e.submitter||e.target.querySelector('button');if(btn)btn.disabled=true;const body=i.value.trim(),replyToId=window.teacherReplyTo||null,tempId=-Date.now(),draft={tempId,body,replyToId,message:{id:tempId,user_id:S.me.id,display_name:S.me.display_name,avatar_url:S.me.avatar_url,body,created_at:new Date().toISOString(),pending:true}};const outbox=readChatOutbox('teacher');outbox.push(draft);writeChatOutbox('teacher',outbox);applyTeacherMessages([...S.teacherMessages,draft.message]);i.value='';i.style.height='auto';i.placeholder='Write a message...';window.teacherReplyTo=null;teacherTyping(false);try{const result=await api('/api/teacher-chat/messages',{method:'POST',body:JSON.stringify({body,replyToId})});writeChatOutbox('teacher',readChatOutbox('teacher').filter(x=>Number(x.tempId)!==tempId));applyTeacherMessages([...S.teacherMessages.filter(m=>Number(m.id)!==tempId),result.message]);toast('Message sent ✓')}catch(x){toast('Message waiting for connection · '+x.message)}finally{i.dataset.sending='0';if(btn)btn.disabled=false}}
function teacherTyping(v){if(!S.me)return;api('/api/teacher-chat/typing',{method:'POST',body:JSON.stringify({typing:v})}).catch(()=>{});if(window.teacherTypingT)clearTimeout(window.teacherTypingT);if(v)window.teacherTypingT=setTimeout(()=>teacherTyping(false),1600)}
function teacherMessageMenu(e,id){e.preventDefault();if(!S.me)return;const m=S.teacherMessages.find(x=>Number(x.id)===Number(id));if(!m)return;const own=Number(m.user_id)===Number(S.me.id),moderator=can('MANAGE_TEACHER_CHAT');modal('<div class="modalhead"><h2>Message</h2><button class="close" onclick="b4Close()">×</button></div><button class="btn ghost" onclick="replyTeacherMessage('+id+')">Reply</button>'+(own?'<button class="btn ghost" onclick="editTeacherMessage('+id+')">Edit</button>':'')+((own||moderator)?'<button class="btn danger" onclick="deleteTeacherMessage('+id+')">Delete</button>':'')+'<button class="btn ghost" onclick="b4Close()">Close</button>')}
function replyTeacherMessage(id){const m=S.teacherMessages.find(x=>Number(x.id)===Number(id));close();window.teacherReplyTo=id;const input=$('#teacherInput');if(input){input.value='';input.placeholder='Replying to '+(m?.display_name||'message')+'…';input.focus()}toast('Reply mode enabled')}
function editTeacherMessage(id){const m=S.teacherMessages.find(x=>Number(x.id)===Number(id));if(!m)return;modal('<div class="modalhead"><h2>Edit message</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveTeacherMessage(event,'+id+')"><textarea id="editMsg" rows="4">'+esc(m.body)+'</textarea><button class="btn primary">Save</button></form>')}
async function saveTeacherMessage(e,id){e.preventDefault();try{await api('/api/teacher-chat/messages/'+id,{method:'PATCH',body:JSON.stringify({body:$('#editMsg').value})});close();toast('Message updated ✓')}catch(x){toast(x.message)}}
async function deleteTeacherMessage(id){if(!await confirmAction('Delete message?'))return;try{await api('/api/teacher-chat/messages/'+id,{method:'DELETE'});close();toast('Message deleted ✓')}catch(x){toast(x.message)}}
function teacherMessageHTML(m){
  const reply=m.reply_to_id?'<div class="reply-preview"><div class="reply-preview-head"><span class="reply-mark">↩</span><b>'+esc(m.reply_display_name||'Reply')+'</b></div><div class="reply-preview-body">'+esc(m.reply_body||'')+'</div></div>':'';
  const edited=m.edited_at?'<span class="chat-edited-pill">'+(S.lang==='ar'?'تم التعديل':'EDITED')+'</span>':'';
  return '<div class="msg '+(S.me&&Number(m.user_id)===Number(S.me.id)?'me':'')+'" data-message-id="'+esc(m.id)+'" '+(m.pending?'':'onclick="teacherMessageMenu(event,'+m.id+')"')+'><img class="avatar" src="'+esc(m.avatar_url||BROKEN_IMAGE_FALLBACK)+'"><div class="msg-content"><div class="chat-name-line"><b>'+esc(m.display_name||'Deleted user')+'</b>'+badgeHTML(m.badges,true)+'</div>'+reply+'<div class="bubble"><div class="bubble-text" dir="auto">'+esc(m.body||'')+'</div>'+(edited?'<div class="bubble-edited">'+edited+'</div>':'')+'</div><small class="muted msg-time">'+esc(chatTime(m.created_at))+chatReceiptHTML(m)+'</small></div></div>';
}

function teacherExamLogsLoad(options={}){const r=$('#teacherExamLogsRoot');if(!r||window.b4TeacherExamLogsBusy)return;const silent=!!options.silent;window.b4TeacherExamLogsBusy=true;api('/api/teacher/exam-logs',{cache:'no-store'}).then(d=>{if(!r.isConnected||S.view!=='teacher:exam-logs')return;const rows=(d.activity||[]).map(x=>({...x,kind:'activity'})).sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));const signature=JSON.stringify(rows);window.__b4TeacherExamLogRows=rows;window.__b4LogRows=rows;if(silent&&signature===window.__b4TeacherExamLogSignature)return;window.__b4TeacherExamLogSignature=signature;const html='<div class="logs-toolbar"><div><b>'+rows.length+'</b> events</div><span class="muted">Exam activity · Live · Tap any log for details</span></div><div class="log-list">'+(rows.map(logRowHTML).join('')||'<div class="empty">No exam activity yet.</div>')+'</div>';if(r.innerHTML!==html)r.innerHTML=html;}).catch(e=>{if(!silent)r.innerHTML='<div class="card notice">'+esc(e.message)+'</div>'}).finally(()=>{window.b4TeacherExamLogsBusy=false})}
function adminLoad(p){if(p==='notifications'){if(isSuperAdminAccount())loadNotificationSubscriptions();return;}if(p==='ai-conversations'){if(isSuperAdminAccount())loadAiConversationUsers();return;}if(p==='roles')loadRoles();if(p==='permissions')loadPermissions();if(p==='accounts')loadAccounts();if(p==='keys')loadKeys();if(p==='badges')loadBadges();if(p==='admins')loadAdmins();if(p==='logs')loadLogs();if(p==='visitors'&&isSuperAdminAccount())loadVisitors();if(p==='site')loadSiteManagement();if(p==='reports')loadReports();if(p==='developers')loadDevelopers()}

async function loadReports(options={}){
  const root=$('#adminRoot');if(!root||window.reportsLoadBusy)return;
  const ar=S.lang==='ar',silent=!!options.silent;
  window.reportsLoadBusy=true;
  if(!silent&&!root.childElementCount)root.innerHTML='<div class="card notice">'+(ar?'جارٍ تحميل البلاغات...':'Loading reports...')+'</div>';
  try{
    const d=await api('/api/admin/reports'),reports=d.reports||[];
    if(!root.isConnected||S.view!=='admin:reports')return;
    let html;
    if(!reports.length)html='<div class="card empty"><div class="report-icon">✓</div><h3>'+(ar?'مفيش بلاغات لحد دلوقتي':'No reports yet')+'</h3><p class="muted">'+(ar?'أي بلاغ جديد هيظهر هنا.':'New bug reports will appear here.')+'</p></div>';
    else html='<div class="reports-toolbar"><span class="badge">'+reports.length+' '+(ar?'بلاغ':'reports')+'</span><span class="muted">'+(ar?'مرتبة حسب الحالة والأحدث':'Sorted by status and newest first')+'</span></div><div class="reports-list">'+reports.map(r=>{
      const status=String(r.status||'OPEN'),statusText=ar?(status==='RESOLVED'?'تم الحل':status==='IN_PROGRESS'?'قيد المراجعة':'مفتوحة'):(status==='RESOLVED'?'Resolved':status==='IN_PROGRESS'?'In progress':'Open');
      const files=(r.files||[]).map(f=>{
        const url=API+'/api/admin/reports/'+r.id+'/files/'+f.id,isVideo=String(f.mime_type||'').startsWith('video/');
        return '<a class="report-attachment" href="'+url+'" target="_blank" rel="noopener">'+(isVideo?'▶':'▧')+' '+esc(f.filename)+' <small>'+esc((Number(f.size_bytes||0)/1024/1024).toFixed(2))+' MB</small></a>';
      }).join('');
      const date=r.created_at?new Date(r.created_at).toLocaleString(ar?'ar-EG':'en-US'):'';
      return '<article class="card report-admin-card"><div class="report-admin-head"><div><span class="eyebrow">REPORT #'+esc(r.id)+'</span><h3>'+esc(r.reporter_name||'Unknown user')+'</h3><p class="muted">'+esc(r.reporter_role||'USER')+' • '+esc(date)+'</p></div><span class="badge '+(status==='RESOLVED'?'good':status==='IN_PROGRESS'?'warn':'red')+'">'+statusText+'</span></div><div class="report-description">'+esc(r.description)+'</div>'+(files?'<div class="report-attachments"><b>'+(ar?'المرفقات':'Attachments')+'</b>'+files+'</div>':'')+'<div class="report-admin-actions">'+(status!=='IN_PROGRESS'?'<button class="btn ghost" onclick="setReportStatus('+r.id+',\'IN_PROGRESS\')">'+(ar?'قيد المراجعة':'Mark in progress')+'</button>':'')+(status!=='RESOLVED'?'<button class="btn primary" onclick="setReportStatus('+r.id+',\'RESOLVED\')">✓ '+(ar?'تم حل المشكلة':'Mark resolved')+'</button>':'<button class="btn ghost" onclick="setReportStatus('+r.id+',\'OPEN\')">'+(ar?'إعادة فتح البلاغ':'Reopen report')+'</button>')+'</div></article>';
    }).join('')+'</div>';
    morphHtml(root,html);
  }catch(e){if(root.isConnected)morphHtml(root,'<div class="card notice">'+esc(e.message)+'</div>')}
  finally{window.reportsLoadBusy=false}
}
async function setReportStatus(id,status){
  try{await api('/api/admin/reports/'+id+'/status',{method:'PATCH',body:JSON.stringify({status})});toast(S.lang==='ar'?'تم تحديث حالة البلاغ ✓':'Report status updated ✓');await loadReports({silent:true})}
  catch(e){toast(e.message||'Could not update report')}
}
async function loadSiteManagement(){
  const r=$('#adminRoot');
  if(!r)return;
  r.innerHTML='<div class="card notice">Loading site status…</div>';
  try{
    const d=await api('/api/admin/site');
    const site=d.site||{};
    const locked=Number(site.is_locked)===1;
    r.innerHTML='<div class="site-control-card '+(locked?'is-locked':'is-open')+'">'+
      '<div class="site-control-status"><div class="site-lock-icon '+(locked?'locked':'open')+'">'+(locked?'🔒':'🔓')+'</div><div><span class="eyebrow">SITE STATUS</span><h2>'+ (locked?'Site is Locked':'Site is Open') +'</h2><p class="muted">'+(locked?'Visitors are blocked. Super Admin access remains available.':'The website is currently available to everyone.')+'</p></div></div>'+
      (locked?'<div class="site-lock-message"><small>Visitor message</small><p>'+esc(site.lock_message||'')+'</p></div>':'')+
      '<div class="site-control-actions">'+
        '<button type="button" class="btn site-lock-btn" onclick="siteLockModal()"><span>🔒</span> Lock</button>'+
        '<button type="button" class="btn danger site-open-btn" onclick="openSite()"> <span>🔓</span> Open</button>'+
      '</div>'+
      '</div>';
    const lockBtn=r.querySelector('.site-lock-btn'),openBtn=r.querySelector('.site-open-btn');
    if(locked){lockBtn.disabled=true;lockBtn.classList.add('disabled');}else{openBtn.disabled=true;openBtn.classList.add('disabled');}
  }catch(e){r.innerHTML='<div class="card notice">'+esc(e.message)+'</div>'}
}
function siteLockModal(){
  modal('<div class="site-lock-modal"><div class="modalhead"><div><span class="eyebrow">MANAGE SITE</span><h2>Lock Site</h2></div><button class="close" onclick="b4Close()">×</button></div><p class="muted">Write the message visitors will see while the site is locked. The site will remain fully open for your Super Admin account.</p><form class="form" onsubmit="saveSiteLock(event)"><label>Lock message<textarea id="siteLockMessage" rows="6" maxlength="2000" required placeholder="The site is temporarily unavailable. Please try again later."></textarea></label><button class="btn site-lock-btn" type="submit">🔒 Save</button></form></div>');
}
async function saveSiteLock(e){
  e.preventDefault();
  const message=$('#siteLockMessage')?.value.trim()||'';
  if(!message)return;
  try{
    await api('/api/admin/site',{method:'PATCH',body:JSON.stringify({locked:true,message})});
    close();
    toast('Site locked ✓');
    if(S.view==='admin:site')loadSiteManagement();
  }catch(x){toast(x.message)}
}
async function openSite(){
  try{
    await api('/api/admin/site',{method:'PATCH',body:JSON.stringify({locked:false,message:''})});
    toast('Site opened ✓');
    if(S.view==='admin:site')loadSiteManagement();
  }catch(x){toast(x.message)}
}
async function loadRoles(){
  const r=$('#adminRoot');
  try{
    const d=await api('/api/admin/users');S.users=d.users||[];
    r.innerHTML='<div class="grid c2">'+S.users.map(u=>{
      const linked=u.role==='TEACHER'?(u.teacher_code||'Not linked'):(u.student_code||'Not linked');
      const options='<option value="STUDENT" '+(u.role==='STUDENT'?'selected':'')+'>STUDENT</option><option value="TEACHER" '+(u.role==='TEACHER'?'selected':'')+'>TEACHER</option>';
      const systemBadge=Number(u.is_super_admin)===1?'<span class="badge super-badge">SUPER ADMIN • SYSTEM</span>':'';
      const roleBadge='<span class="badge">'+esc(u.role)+'</span>';
      const linkAction=Number(u.is_super_admin)===1?'<button class="btn ghost" onclick="identityEdit('+u.id+')">Set class identity</button>':'<label>Account role<select onchange="changeRole('+u.id+',this.value)">'+options+'</select></label>';
      return '<div class="card role-card"><div class="head"><div><b>'+esc(u.display_name)+'</b><p class="muted">'+esc(u.official_name||'')+'</p></div><div class="badges">'+systemBadge+roleBadge+'</div></div><div class="role-meta"><span><small>Class identity</small><b>'+esc(linked)+'</b></span><span><small>System access</small><b>'+ (Number(u.is_super_admin)===1?'Super Admin':'Standard') +'</b></span></div>'+ (Number(u.is_super_admin)===1?'<div class="notice">Super Admin is not a role. This account keeps its Student/Teacher class identity while having full system access.</div>':'')+linkAction+'</div>';
    }).join('')+'</div>';
  }catch(e){r.innerHTML='<div class="card notice">'+esc(e.message)+'</div>'}
}
async function loadPermissions(){
  const r=$('#adminRoot');
  if(!r||!r.isConnected)return;
  try{
    const d=await api('/api/admin/users');S.users=d.users||[];
    if(!r.isConnected||S.view!=='admin:permissions')return;
    const signature=JSON.stringify(S.users.map(u=>({id:u.id,name:u.display_name,official:u.official_name,role:u.role,super:Number(u.is_super_admin),student:u.student_code,teacher:u.teacher_code,permissions:[...(u.direct_permissions||[])].sort()})));
    if(window.permissionsRenderedRoot===r&&window.permissionsRenderedSignature===signature)return;
    window.permissionsRenderedRoot=r;
    window.permissionsRenderedSignature=signature;
    const html='<div class="grid c2">'+S.users.map(u=>{
      const superAdmin=Number(u.is_super_admin)===1, administrator=(u.direct_permissions||[]).includes('ADMINISTRATOR');
      return '<div class="card permission-user" data-user-id="'+u.id+'"><div class="head"><div><b>'+esc(u.display_name)+'</b><p class="muted identity-line">'+((u.student_code||u.teacher_code)?'<span class="identity-code">'+esc(u.student_code||u.teacher_code)+'</span>':'')+' <span>'+esc(u.role)+'</span></p></div><span class="badge">'+(superAdmin?'SUPER ADMIN':(administrator?'ADMINISTRATOR':((u.direct_permissions||[]).length||0)+' direct'))+'</span></div><div class="permission-grid">'+PERMS.map(p=>'<label class="permission-tile '+(((u.direct_permissions||[]).includes(p[0])||superAdmin)?'is-on':'')+'"><input type="checkbox" class="permission-checkbox" data-perm="'+p[0]+'" '+(((u.direct_permissions||[]).includes(p[0])||superAdmin)?'checked':'')+' '+(superAdmin?'disabled':'')+'><span>'+p[1]+'</span></label>').join('')+'</div>'+(superAdmin?'<div class="notice">Super Admin has every permission automatically.</div>':'<button class="btn primary" onclick="savePermissions('+u.id+')">Save permissions</button>')+'</div>';
    }).join('')+'</div>';
    /* Morph existing cards in place instead of replacing the entire permission panel;
       this avoids animation/reflow flicker during live updates. */
    morphHtml(r,html);
  }catch(e){if(r.isConnected)morphHtml(r,'<div class="card notice">'+esc(e.message)+'</div>')}
}
function identityEdit(id){
  const u=S.users.find(x=>Number(x.id)===Number(id))||{};
  const studentOpts='<option value="">Choose student</option>'+S.students.map(x=>'<option value="'+x.id+'" '+(Number(x.id)===Number(u.student_id)?'selected':'')+'>'+esc(x.display_name)+' • '+esc(x.student_code||'')+'</option>').join('');
  const teacherOpts='<option value="">Choose teacher</option>'+S.teachers.map(x=>'<option value="'+x.id+'" '+(Number(x.id)===Number(u.teacher_id)?'selected':'')+'>'+esc(x.display_name)+' • '+esc(x.teacher_code||'')+'</option>').join('');
  modal('<div class="modalhead"><h2>Class identity</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveIdentity(event,'+id+')"><label>Identity type<select id="identityType" onchange="document.querySelectorAll(\'.identity-select\').forEach(x=>x.hidden=x.dataset.type!==this.value)"><option value="STUDENT" '+(u.student_id?'selected':'')+'>Student</option><option value="TEACHER" '+(u.teacher_id?'selected':'')+'>Teacher</option><option value="NONE" '+(!u.student_id&&!u.teacher_id?'selected':'')+'>No class identity</option></select></label><select id="studentIdentity" class="identity-select" data-type="STUDENT" '+(u.student_id?'':'hidden')+'>'+studentOpts+'</select><select id="teacherIdentity" class="identity-select" data-type="TEACHER" '+(u.teacher_id?'':'hidden')+'>'+teacherOpts+'</select><button class="btn primary">Save identity</button></form>')
}
async function saveIdentity(e,id){
  e.preventDefault();
  const type=$('#identityType').value, identityId=type==='STUDENT'?Number($('#studentIdentity').value):type==='TEACHER'?Number($('#teacherIdentity').value):null;
  try{await api('/api/admin/users/'+id+'/identity',{method:'PATCH',body:JSON.stringify({type,identityId})});close();await loadMe();await loadRoles();toast('Class identity updated ✓')}catch(e){toast(e.message)}
}
async function changeRole(id,role){
  const user=S.users.find(u=>Number(u.id)===Number(id));if(!user)return;
  if(role==='TEACHER'){
    const opts=S.teachers.map(x=>'<option value="'+x.id+'" '+(Number(x.id)===Number(user.teacher_id)?'selected':'')+'>'+esc(x.display_name)+' • '+esc(x.teacher_code||'')+'</option>').join('');
    modal('<div class="modalhead"><h2>Link Teacher Profile</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveRoleLink(event,'+id+',\'TEACHER\')"><p class="muted">Choose the teacher profile this account represents.</p><select id="roleLink">'+opts+'</select><button class="btn primary">Save Teacher role</button></form>');
  }else{
    const opts=S.students.map(x=>'<option value="'+x.id+'" '+(Number(x.id)===Number(user.student_id)?'selected':'')+'>'+esc(x.display_name)+' • '+esc(x.student_code||'')+'</option>').join('');
    modal('<div class="modalhead"><h2>Link Student Profile</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveRoleLink(event,'+id+',\'STUDENT\')"><p class="muted">Choose the student profile this account represents.</p><select id="roleLink">'+opts+'</select><button class="btn primary">Save Student role</button></form>');
  }
}
async function saveRoleLink(e,id,role){
  e.preventDefault();
  const linkId=Number($('#roleLink').value);
  try{
    const body=role==='TEACHER'?{role,teacherId:linkId}:{role,studentId:linkId};
    await api('/api/admin/users/'+id+'/role',{method:'PATCH',body:JSON.stringify(body)});
    close();await loadMe();await loadRoles();toast('Role and profile link updated ✓');
  }catch(e){toast(e.message)}
}
async function savePermissions(id){try{const card=[...document.querySelectorAll('.permission-user')].find(x=>x.dataset.userId===String(id));const codes=card?[...card.querySelectorAll('[data-perm]:checked')].map(x=>x.dataset.perm):[];await api('/api/admin/users/'+id+'/permissions',{method:'PUT',body:JSON.stringify({permissionCodes:codes})});window.permissionsRenderedSignature=null;toast('Permissions saved ✓');loadPermissions()}catch(e){toast(e.message)}}
async function loadAccounts(options={}){
  const r=$('#adminRoot');
  if(!r)return;
  const silent=!!options.silent;
  try{
    const d=await api('/api/admin/accounts');
    const accounts=d.accounts||[];
    const signature=JSON.stringify(accounts);
    if(window.accountsRenderedRoot===r&&window.accountsRenderedSignature===signature)return;
    window.accountsRenderedRoot=r;
    window.accountsRenderedSignature=signature;
    r.innerHTML='<div class="accounts-toolbar"><div><div class="eyebrow">ACCOUNT MANAGEMENT</div><b>'+accounts.length+'</b><span class="muted"> accounts</span></div><span class="muted">Manage passwords, sessions and access</span></div>'+
      '<div class="account-list">'+(accounts.length?accounts.map((a,i)=>{
        const roleTone=Number(a.is_super_admin)===1?'super':String(a.role||'').toLowerCase();
        const google=a.google_linked
  ?'<span class="account-chip google">✓ '+esc(a.google_email||'Google linked')+'</span>'
  :'<span class="account-chip muted-chip">Google not linked</span>';
        const identity=a.activation_key_preview||a.identity_code||'—';
        return '<article class="account-row" style="--i:'+i+'"><div class="account-avatar-wrap"><img class="avatar account-avatar" src="'+esc(a.avatar_url||BROKEN_IMAGE_FALLBACK)+'"><span class="account-status '+(String(a.status)==='ACTIVE'?'active':'inactive')+'"></span></div><div class="account-main"><div class="account-head"><div><div class="account-name">'+esc(a.display_name||'Unnamed account')+'</div><div class="account-sub">'+esc(a.official_name||'')+'</div></div><span class="account-role '+roleTone+'">'+(Number(a.is_super_admin)===1?'SUPER ADMIN':esc(a.role||'ACCOUNT'))+'</span></div><div class="account-meta"><span><small>Identity</small><b>'+esc(identity)+'</b></span><span><small>Google</small>'+google+'</span><span><small>Status</small><b>'+esc(a.status||'—')+'</b></span></div><div class="account-actions">'+(String(a.role)==='STUDENT'?'<button class="btn ghost" onclick="createStudentAccountLink('+a.id+')">🔗 Create one-time link</button>':'')+'<button class="btn primary" onclick="resetAccount('+a.id+')">🔑 Reset Password</button><button class="btn ghost" onclick="endSession('+a.id+')">↻ End Session</button><button class="btn danger" onclick="deleteAccount('+a.id+')">Delete</button></div></div></article>';
      }).join(''):'<div class="card empty">No accounts found.</div>')+'</div>';
  }catch(e){if(!silent)r.innerHTML='<div class="card notice">'+esc(e.message)+'</div>'}
}
async function createStudentAccountLink(id){
  try{
    const d=await api('/api/admin/accounts/'+id+'/one-time-link',{method:'POST'});
    const url=location.origin+'/?account-link='+encodeURIComponent(d.token);
    await navigator.clipboard.writeText(url);
    modal('<div class="modalhead"><h2>One-time account link</h2><button class="close" onclick="b4Close()">×</button></div><p class="muted">Link copied. It expires in 15 minutes and works once only. Anyone who opens it first will enter this student account.</p><div class="form"><input readonly value="'+esc(url)+'" onclick="this.select()"><button class="btn primary" onclick="navigator.clipboard.writeText('+JSON.stringify(url)+').then(()=>toast(\'Link copied ✓\'))">Copy link</button></div>');
  }catch(e){toast(e.message||'Could not create account link')}
}
async function deleteAccount(id){
  if(!await confirmAction('Delete this account permanently?'))return;
  try{await api('/api/admin/accounts/'+id,{method:'DELETE'});await loadData();loadAccounts();toast('Account deleted ✓')}catch(e){toast(e.message)}
}
function resetAccount(id){
  const account=(S.accounts||[]).find(x=>Number(x.id)===Number(id));
  const title=account?.display_name||'this account';
  modal('<div class="account-password-modal"><div class="modalhead"><div><span class="eyebrow">ACCOUNT SECURITY</span><h2>Reset Password</h2></div><button class="close" onclick="b4Close()">×</button></div><p class="muted">Set a new password for <b>'+esc(title)+'</b>. The old password will stop working immediately.</p><form class="form" onsubmit="submitAccountPassword(event,'+Number(id)+')"><label>New Password<input id="accountResetPassword" type="password" minlength="8" autocomplete="new-password" placeholder="Enter a new password" required></label><label>Confirm Password<input id="accountResetConfirm" type="password" minlength="8" autocomplete="new-password" placeholder="Confirm the new password" required></label><div class="password-reset-hint">Minimum 8 characters</div><div class="account-password-actions"><button type="button" class="btn ghost" onclick="b4Close()">Cancel</button><button type="submit" class="btn primary" id="accountResetSubmit">Change Password</button></div></form></div>');
  setTimeout(()=>$('#accountResetPassword')?.focus(),120);
}
async function submitAccountPassword(e,id){
  e.preventDefault();
  const password=String($('#accountResetPassword')?.value||''),confirm=String($('#accountResetConfirm')?.value||'');
  if(password.length<8)return toast('Password must be at least 8 characters');
  if(password!==confirm)return toast('Passwords do not match');
  const btn=e.submitter||$('#accountResetSubmit');
  if(btn){btn.disabled=true;btn.textContent='Changing…'}
  try{await api('/api/admin/accounts/'+id+'/reset-password',{method:'POST',body:JSON.stringify({newPassword:password})});close();await loadAccounts();toast('Password changed successfully ✓')}
  catch(e){toast(e.message||'Could not change password');if(btn){btn.disabled=false;btn.textContent='Change Password'}}
}
async function endSession(id){try{await api('/api/admin/accounts/'+id+'/end-session',{method:'POST'});toast('Session ended ✓')}catch(e){toast(e.message)}}
async function loadKeys(){
  const r=$('#adminRoot');
  try{
    const d=await api('/api/admin/activation-keys');
    r.innerHTML=`<div class="keys-toolbar"><div><div class="eyebrow">ACCESS CONTROL</div><h3>Activation keys</h3><p class="muted">Create, copy and revoke B4 access keys.</p></div><button class="btn primary" onclick="createKey()">＋ Generate key</button></div>
      <div class="keys-list">${(d.keys||[]).map((k,i)=>`<article class="key-card" style="--i:${i}">
        <div class="key-icon">⌁</div>
        <div class="key-main">
          <div class="key-top"><span class="key-label">ACTIVATION KEY</span><span class="badge ${String(k.status||'').toUpperCase()==='ACTIVE'?'good':String(k.status||'').toUpperCase()==='REVOKED'?'red':''}">${esc(k.status)}</span></div>
          <div class="key-value mono">${esc(k.key_value||k.key_preview)}</div>
          <div class="key-person"><span>♙</span><b>${esc(k.person_name||'Unassigned')}</b><small>${esc(k.person_type||'')}</small></div>
        </div>
        <div class="key-actions">${k.key_value?`<button type="button" class="btn ghost key-copy" data-key-id="${esc(String(k.id))}">Copy</button>`:''}${k.status==='ACTIVE'?`<button type="button" class="btn key-revoke key-revoke-action" data-key-id="${esc(String(k.id))}">Revoke</button>`:''}</div>
      </article>`).join('')||'<div class="card empty">No activation keys yet.</div>'}</div>`;
  }catch(e){r.innerHTML='<div class="card notice">'+esc(e.message)+'</div>'}
  r.querySelectorAll('.key-copy').forEach(btn=>btn.addEventListener('click',()=>copyKey(btn.dataset.keyId)));
  r.querySelectorAll('.key-revoke-action').forEach(btn=>btn.addEventListener('click',()=>revokeKey(btn.dataset.keyId)));
  r.querySelectorAll('.key-delete').forEach(btn=>btn.addEventListener('click',()=>deleteKey(btn.dataset.keyId)));
}
async function copyKey(id){
  try{const d=await api('/api/admin/activation-keys');const k=(d.keys||[]).find(x=>Number(x.id)===Number(id));if(!k?.key_value)return toast('This older key cannot be recovered');await navigator.clipboard.writeText(k.key_value);toast('Activation key copied ✓')}catch(e){toast(e.message)}
}
async function revokeKey(id){
  if(!await confirmAction('Revoke this activation key?'))return;
  try{await api('/api/admin/activation-keys/'+id+'/revoke',{method:'POST'});loadKeys();toast('Key revoked ✓')}catch(e){toast(e.message)}
}
async function deleteKey(id){
  if(!await confirmAction('Delete this activation key permanently? This cannot be undone.'))return;
  try{await api('/api/admin/activation-keys/'+id+'/delete',{method:'POST'});loadKeys();toast('Key deleted ✓')}catch(e){toast(e.message)}
}
async function createKey(){try{const d=await api('/api/admin/people');const opts=[...d.students.map(x=>'<option value="STUDENT:'+x.id+'">'+esc(x.display_name)+'</option>'),...d.teachers.map(x=>'<option value="TEACHER:'+x.id+'">'+esc(x.display_name)+'</option>')].join('');modal('<div class="modalhead"><h2>Generate activation key</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="makeKey(event)"><select id="keyPerson">'+opts+'</select><button class="btn primary">Generate</button></form>')}catch(e){toast(e.message)}}
async function makeKey(e){e.preventDefault();const [personType,personId]=$('#keyPerson').value.split(':');try{const d=await api('/api/admin/activation-keys',{method:'POST',body:JSON.stringify({personType,personId:Number(personId)})});close();await navigator.clipboard?.writeText(d.key);modal('<div class="modalhead"><h2>Activation key</h2><button class="close" onclick="b4Close()">×</button></div><div class="notice mono">'+esc(d.key)+'</div>')}catch(x){toast(x.message)}}
async function loadBadges(){const r=$('#adminRoot');try{const d=await api('/api/admin/badges');S.badges=d.badges||[];r.innerHTML='<button class="btn primary" onclick="badgeCreate()">＋ Add badge</button><div class="grid c3">'+d.badges.map(b=>'<article class="card"><img class="avatar" src="/api/badges/'+b.id+'/icon"><h3>'+esc(b.name)+'</h3><p>'+esc(b.description||'')+'</p><div class="actions-row"><button class="btn ghost" onclick="badgeEdit('+b.id+')">Edit</button><button class="btn primary" onclick="badgeAssign('+b.id+')">Assign</button><button class="btn ghost" onclick="badgeRemove('+b.id+')">Remove From</button><button class="btn danger" onclick="badgeDelete('+b.id+')">Delete</button></div></article>').join('')+'</div>'}catch(e){r.innerHTML='<div class="card notice">'+esc(e.message)+'</div>'}}
function badgeEdit(id){
  const b=(S.badges||[]).find(x=>Number(x.id)===Number(id))||{};
  modal('<div class="modalhead"><h2>Edit badge</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveBadge(event,'+Number(id)+')"><label>Badge name<input id="editBadgeName" value="'+esc(b.name||'')+'" required></label><label>Description<input id="editBadgeDesc" value="'+esc(b.description||'')+'" placeholder="Description"></label><label>Icon <span class="muted">(optional)</span><input id="editBadgeIcon" type="file" accept="image/*"></label><button class="btn primary">Save badge</button></form>');
}
async function saveBadge(e,id){
  e.preventDefault();
  try{
    await api('/api/admin/badges/'+id,{method:'PATCH',body:JSON.stringify({name:$('#editBadgeName').value.trim(),description:$('#editBadgeDesc').value.trim()})});
    const f=$('#editBadgeIcon').files?.[0];
    if(f){const fd=new FormData();fd.append('file',f);const rr=await fetch(API+'/api/admin/badges/'+id+'/icon',{method:'POST',credentials:'include',body:fd});if(!rr.ok)throw Error('Badge icon upload failed')}
    close();toast('Badge updated ✓');loadBadges();
  }catch(x){toast(x.message)}
}
function badgeCreate(){modal('<div class="modalhead"><h2>New badge</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="makeBadge(event)"><input id="badgeName" placeholder="Badge name" required><input id="badgeDesc" placeholder="Description"><input id="badgeIcon" type="file" accept="image/*"><button class="btn primary">Create</button></form>')}
async function makeBadge(e){e.preventDefault();try{const d=await api('/api/admin/badges',{method:'POST',body:JSON.stringify({name:$('#badgeName').value,description:$('#badgeDesc').value})});const f=$('#badgeIcon').files[0];if(f){const fd=new FormData();fd.append('file',f);await fetch(API+'/api/admin/badges/'+d.id+'/icon',{method:'POST',credentials:'include',body:fd})}close();loadBadges()}catch(x){toast(x.message)}}
async function badgeAssign(bid){const d=await api('/api/admin/badges');const opts=d.people.map(p=>'<option value="'+p.id+'">'+esc(p.display_name)+' • '+p.role+'</option>').join('');modal('<div class="modalhead"><h2>Assign badge</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="doBadgeAssign(event,'+bid+')"><select id="badgeUser">'+opts+'</select><button class="btn primary">Assign</button></form>')}
async function badgeRemove(bid){
  const d=await api('/api/admin/badges');
  const assigned=(d.people||[]).filter(p=>Number(p.badge_id)===Number(bid));
  if(!assigned.length){toast('No one has this badge');return}
  const rows=assigned.map(p=>'<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px"><div><b>'+esc(p.display_name)+'</b><div class="muted">'+esc(p.role||'')+'</div></div><button class="btn danger" onclick="removeBadgeFromUser('+p.id+','+bid+')">Remove From</button></div>').join('');
  modal('<div class="modalhead"><h2>Remove From</h2><button class="close" onclick="b4Close()">×</button></div><div class="form">'+rows+'</div>');
}
async function removeBadgeFromUser(uid,bid){
  try{
    await api('/api/admin/badges/assign',{method:'DELETE',body:JSON.stringify({userId:Number(uid),badgeId:Number(bid)})});
    toast('Badge removed ✓');
    badgeRemove(bid);
  }catch(e){toast(e.message)}
}
async function badgeDelete(bid){
  if(!confirm('Delete this badge? It will also be removed from everyone who has it.'))return;
  try{
    await api('/api/admin/badges/'+bid,{method:'DELETE'});
    toast('Badge deleted ✓');
    loadBadges();
  }catch(e){toast(e.message)}
}
async function doBadgeAssign(e,bid){e.preventDefault();try{await api('/api/admin/badges/assign',{method:'POST',body:JSON.stringify({userId:Number($('#badgeUser').value),badgeId:bid})});close();toast('Badge assigned ✓')}catch(x){toast(x.message)}}
async function loadAdmins(){const r=$('#adminRoot');const d=await api('/api/admin/users');r.innerHTML='<div class="grid c2">'+d.users.filter(u=>Number(u.is_super_admin)!==1).map(u=>'<div class="card"><b>'+esc(u.display_name)+'</b><p class="muted">'+esc(u.role)+'</p><button class="btn primary" onclick="adminPermissions('+u.id+')">Manage admin access</button></div>').join('')+'</div><button class="btn ghost" onclick="adminPermissions()">Grant to a person</button>'}
async function adminPermissions(id){const d=await api('/api/admin/users');const opts=d.users.filter(u=>Number(u.is_super_admin)!==1).map(u=>'<option value="'+u.id+'">'+esc(u.display_name)+' • '+u.role+'</option>').join('');modal('<div class="modalhead"><h2>Admin access</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="grantAdmin(event)"><select id="adminUser">'+opts+'</select><div class="permission-grid">'+PERMS.map(p=>'<label class="permission-tile"><input type="checkbox" name="ap" value="'+p[0]+'"><span>'+p[1]+'</span></label>').join('')+'</div><button class="btn primary">Save admin permissions</button></form>')}
async function grantAdmin(e){e.preventDefault();const id=Number($('#adminUser').value),codes=[...document.querySelectorAll('input[name="ap"]:checked')].map(x=>x.value);try{await api('/api/admin/users/'+id+'/permissions',{method:'PUT',body:JSON.stringify({permissionCodes:codes})});close();toast('Admin access saved ✓')}catch(x){toast(x.message)}}
function logTime(value){
  const d=new Date(value);
  if(!Number.isFinite(d.getTime()))return String(value||'');
  return d.toLocaleString('en-US',{timeZone:'Africa/Cairo',day:'2-digit',month:'2-digit',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true}).replace(',',' •');
}
function parseLogDetails(value){
  if(value&&typeof value==='object')return value;
  try{const d=JSON.parse(value||'null');return d&&typeof d==='object'?d:{message:String(value||'')};}catch{return value?{message:String(value)}:{}}
}
function logIcon(x){
  return x.kind==='security'?'⚿':/DELETE|REMOVED|FAILED|DENIED/i.test(x.action||'')?'✕':/CREATE|ADD|ACTIV/i.test(x.action||'')?'＋':/UPDATE|EDIT|CHANGED/i.test(x.action||'')?'✦':'•';
}
function logKey(x){return String(x.kind||'activity')+':'+String(x.id||'')}
function logRowHTML(x){
  const details=parseLogDetails(x.details);
  const summary=details.message_content?String(details.message_content).slice(0,120):details.message?String(details.message).slice(0,120):'';
  const key=esc(logKey(x));
  return '<article class="log-row log-row-clickable" role="button" tabindex="0" data-log-key="'+key+'" onclick="openLogDetailsByKey(\''+key+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();openLogDetailsByKey(\''+key+'\')}"><span class="log-icon">'+logIcon(x)+'</span><div class="grow"><div class="log-top"><b>'+esc(x.action||'EVENT')+'</b><span class="log-kind '+esc(x.kind||'activity')+'">'+esc(x.kind||'activity')+'</span></div><small class="muted">'+esc(x.actor_name||'System')+' · '+esc(logTime(x.created_at))+'</small>'+(summary?'<div class="log-detail">'+esc(summary)+'</div>':'')+'</div><span class="log-open">›</span></article>';
}
function openLogDetailsByKey(key){
  const x=(window.__b4LogRows||[]).find(v=>logKey(v)===String(key));
  if(!x)return;
  const d=parseLogDetails(x.details);
  const isDeleted=/MESSAGE_DELETED/i.test(x.action||'');
  const field=(label,value)=>'<div class="log-detail-field"><small>'+esc(label)+'</small><b>'+esc(value===null||value===undefined||value===''?'—':String(value))+'</b></div>';
  const ownerName=d.message_owner_name??d.message_owner??'—';
  const ownerId=d.message_owner_id??d.message_owner_user_id??'—';
  const messageDate=d.message_created_at??d.created_at;
  const deletedBy=d.deleted_by_name??d.deleted_by??x.actor_name??'—';
  const deletedById=d.deleted_by_id??d.deleted_by_user_id??x.actor_user_id??'—';
  const deletionType=d.deletion_type??d.delete_type??'—';
  let body='<div class="log-detail-grid">';
  body+=field('Action',x.action||'EVENT');
  body+=field('Log actor',x.actor_name||'System');
  body+=field('Actor ID',x.actor_user_id||'—');
  body+=field('Date',logTime(x.created_at));
  body+=field('Log type',x.kind||'activity');
  body+=field('Entity type',x.entity_type||'—');
  body+=field('Entity ID',x.entity_id||'—');
  if(isDeleted){
    body+=field('Message owner',ownerName)+field('Message owner ID',ownerId)+field('Message date',messageDate?logTime(messageDate):'—')+field('Deleted by',deletedBy)+field('Deleted by ID',deletedById)+field('Deletion type',deletionType);
    body+='<div class="log-detail-content"><small>Message content</small><div>'+esc(d.message_content??d.message??'—')+'</div></div>';
  }
  const hidden=['message_owner_name','message_owner','message_owner_id','message_owner_user_id','message_created_at','created_at','deleted_by_name','deleted_by','deleted_by_id','deleted_by_user_id','deletion_type','delete_type','message_content','message'];
  const extra=Object.entries(d).filter(([k])=>!hidden.includes(k));
  if(extra.length)body+='<div class="log-detail-content"><small>Additional details</small><div>'+extra.map(([k,v])=>'<b>'+esc(k.replaceAll('_',' '))+'</b>: '+esc(typeof v==='object'?JSON.stringify(v):String(v))).join('<br>')+'</div></div>';
  if(!x.details)body+='<div class="log-detail-content"><small>Historical log</small><div>This log was created before detailed audit information was enabled. The original action, actor, time and entity information are shown above.</div></div>';
  body+='</div>';
  modal('<div class="modalhead"><div><span class="eyebrow">LOG DETAILS</span><h2>'+esc(x.action||'EVENT')+'</h2></div><button class="close" onclick="b4Close()">×</button></div>'+body);
}
function openLogDetails(index){
  const rows=window.__b4LogRows||[],x=rows[index];
  if(x)openLogDetailsByKey(logKey(x));
}
async function trackVisitor(){
  if(!window.fetch||!navigator)return;
  const ua=String(navigator.userAgent||'');
  const pick=(re)=>{const m=ua.match(re);return m?m[1]+' '+(m[2]||''):''};
  const browser=pick(/(EdgA?|EdgiOS)\/([\d.]+)/)||pick(/(OPR)\/([\d.]+)/)||pick(/(Chrome)\/([\d.]+)/)||pick(/(Firefox)\/([\d.]+)/)||pick(/(Version)\/([\d.]+).*Safari/)||pick(/(Safari)\/([\d.]+)/)||'Unknown';
  const operatingSystem=pick(/(Android)[ \/]?([\d.]*)/i)||pick(/(iPhone OS|iOS) ([\d_]+)/i)||pick(/(Windows NT) ([\d.]+)/i)||pick(/(Mac OS X) ([\d_]+)/i)||pick(/(CrOS) ([\d.]+)/i)||navigator.platform||'Unknown';
  const deviceType=/tablet|ipad/i.test(ua)?'Tablet':/mobile|iphone|ipod|android/i.test(ua)?'Mobile':'Desktop';
  let deviceInfo=deviceType;
  try{const data=navigator.userAgentData;if(data){deviceInfo=[data.platform,data.mobile?'Mobile':'Desktop'].filter(Boolean).join(' · ');if(data.getHighEntropyValues){const high=await data.getHighEntropyValues(['model','platformVersion','architecture']);deviceInfo=[high.model,high.platformVersion,high.architecture].filter(Boolean).join(' · ')||deviceInfo;}}}catch{}
  const payload={browser,operatingSystem,deviceType,deviceInfo,screenResolution:screen?screen.width+' × '+screen.height+' ('+(window.devicePixelRatio||1)+'x)':'',language:navigator.languages?.join(', ')||navigator.language||'',timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'',referrer:document.referrer||'',cookiesEnabled:!!navigator.cookieEnabled,platform:navigator.userAgentData?.platform||navigator.platform||'',hardwareConcurrency:navigator.hardwareConcurrency||0,deviceMemory:navigator.deviceMemory||0,touchPoints:navigator.maxTouchPoints||0};
  await fetch(API+'/api/visitors/track',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:true});
}
async function loadVisitors(){
  const root=$('#adminRoot');if(!root||window.b4VisitorsBusy)return;
  window.b4VisitorsBusy=true;root.innerHTML='<div class="card notice">Loading visitor records…</div>';
  try{
    const d=await api('/api/admin/visitors',{cache:'no-store'}),rows=d.visitors||[];
    if(!root.isConnected||S.view!=='admin:visitors')return;
    const ar=S.lang==='ar';
    const field=(label,value)=>'<div class="visitor-field"><small>'+esc(label)+'</small><b>'+esc(value===null||value===undefined||value===''?'—':String(value))+'</b></div>';
    const date=value=>value?new Date(value).toLocaleString(ar?'ar-EG':'en-US'):'—';
    root.innerHTML='<div class="logs-toolbar"><div><b>'+rows.length+'</b> visitor sessions</div><span class="muted">Latest activity first · Up to 1,000 sessions</span></div><div class="visitor-list">'+(rows.map(v=>{
      const title=v.account_name||'Guest visitor';
      const email=v.google_email||'Not linked / not shared';
      return '<article class="card visitor-card"><div class="visitor-head"><div><span class="eyebrow">VISITOR #'+esc(v.id)+'</span><h3>'+esc(title)+'</h3><p class="muted">'+esc(v.device_type||'Unknown device')+' · '+esc(v.browser||'Unknown browser')+'</p></div><span class="badge">'+esc(date(v.last_seen))+'</span></div><div class="visitor-fields">'+field('IP Address',v.ip_address)+field('Account name',title)+field('Google email',email)+field('Browser',v.browser)+field('User-Agent',v.user_agent)+field('Operating system',v.operating_system)+field('Device type',v.device_type)+field('Device information',v.device_info)+field('Screen resolution',v.screen_resolution)+field('Language',v.language)+field('Timezone',v.timezone)+field('Referrer',v.referrer)+field('Cookies enabled',Number(v.cookies_enabled)?'Yes':'No')+field('Platform',v.platform)+field('CPU cores',v.hardware_concurrency)+field('Device memory (GB)',v.device_memory)+field('Touch points',v.touch_points)+field('First visit',date(v.first_seen))+field('Last seen',date(v.last_seen))+'</div></article>';
    }).join('')||'<div class="card empty">No visitor sessions recorded yet.</div>')+'</div>';
  }catch(e){root.innerHTML='<div class="card notice">'+esc(e.message)+'</div>'}
  finally{window.b4VisitorsBusy=false}
}

async function loadNotificationSubscriptions(){
  const root=$('#adminRoot');if(!root||!isSuperAdminAccount())return;
  root.innerHTML='<div class="card muted">Loading notification subscriptions…</div>';
  try{
    const d=await api('/api/admin/push-subscriptions',{cache:'no-store'}),rows=d.subscriptions||[];
    if(!root.isConnected||S.view!=='admin:notifications')return;
    const ar=S.lang==='ar',date=value=>value?new Date(value).toLocaleString(ar?'ar-EG':'en-US'):'—';
    const active=rows.filter(x=>Number(x.push_enabled)===1&&x.permission_status==='granted').length,paused=rows.length-active;
    const field=(label,value)=>'<div class="visitor-field"><small>'+esc(label)+'</small><b>'+esc(value===null||value===undefined||value===''?'—':String(value))+'</b></div>';
    root.innerHTML='<div class="grid c3"><div class="card stat"><small>'+(ar?'إجمالي الأجهزة المسجلة':'Registered devices')+'</small><b>'+rows.length+'</b></div><div class="card stat"><small>'+(ar?'نشطة':'Active')+'</small><b>'+active+'</b></div><div class="card stat"><small>'+(ar?'متوقفة مؤقتًا':'Paused')+'</small><b>'+paused+'</b></div></div><div class="logs-toolbar"><span class="muted">'+(ar?'أحدث اشتراك أولًا · البيانات التي يتيحها المتصفح فقط':'Latest subscription first · Browser-provided details only')+'</span><button class="btn ghost" onclick="loadNotificationSubscriptions()">↻ '+(ar?'تحديث':'Refresh')+'</button></div><div class="visitor-list">'+(rows.map(s=>{
      const name=s.display_name||s.official_name||'B4 user',device=s.device_name||s.device_type||'Unknown device',status=Number(s.push_enabled)===1&&s.permission_status==='granted';
      return '<article class="card visitor-card"><div class="visitor-head"><div><span class="eyebrow">DEVICE #'+esc(s.id)+'</span><h3>'+esc(name)+'</h3><p class="muted">'+esc(s.official_name||s.role||'')+' · '+esc(device)+'</p></div><span class="badge '+(status?'good':'warn')+'">'+(status?(ar?'نشط':'Active'):(ar?'متوقف':'Paused'))+'</span></div><div class="visitor-fields">'+field(ar?'الجهاز':'Device',device)+field(ar?'المتصفح':'Browser',s.browser_name)+field(ar?'نظام التشغيل':'Operating system',s.os_name)+field(ar?'نوع الجهاز':'Device type',s.device_type)+field('Platform',s.platform)+field(ar?'لغة الجهاز':'Device language',s.language)+field(ar?'المنطقة الزمنية':'Timezone',s.timezone)+field(ar?'دقة الشاشة':'Screen resolution',s.screen_resolution)+field(ar?'إذن الإشعارات':'Notification permission',s.permission_status)+field('User-Agent',s.user_agent)+field(ar?'تاريخ التفعيل':'Enabled since',date(s.created_at))+field(ar?'آخر تحديث للاشتراك':'Last subscription update',date(s.updated_at))+'</div></article>';
    }).join('')||'<div class="card empty">'+(ar?'لا توجد أجهزة فعّلت إشعارات الموقع حتى الآن.':'No devices have enabled website notifications yet.')+'</div>')+'</div>';
  }catch(e){root.innerHTML='<div class="card notice">'+esc(e.message)+'</div>'}
}

async function loadAiConversationUsers(){
 const root=$('#adminRoot');if(!root)return;root.innerHTML='<div class="card muted">Loading AI conversations…</div>';
 try{const d=await api('/api/admin/ai-conversations'),users=d.users||[];
 root.innerHTML='<div class="ai-admin-toolbar"><div><b>'+users.length+'</b> <span class="muted">accounts with AI conversations</span></div><button class="btn ghost" onclick="loadAiConversationUsers()">↻ Refresh</button></div>'+(users.length?'<div class="grid c3 ai-admin-users">'+users.map(u=>'<article class="card ai-admin-user"><div class="ai-admin-user-head"><img class="avatar" src="'+esc(u.avatar_url||BROKEN_IMAGE_FALLBACK)+'" alt=""><div class="grow"><b>'+esc(u.display_name||u.official_name||'B4 user')+'</b><small class="muted">'+esc(u.official_name||u.role||'')+'</small></div></div><div class="ai-admin-stats"><span>'+Number(u.conversation_count||0)+' conversations</span><span>'+Number(u.message_count||0)+' messages</span></div><small class="muted">Last activity: '+esc(u.last_activity||'—')+'</small><button class="btn primary" onclick="loadAiUserConversations('+Number(u.id)+')">View conversations →</button></article>').join('')+'</div>':'<div class="card empty">No AI conversations have been saved yet.</div>');
 }catch(e){root.innerHTML='<div class="card notice">'+esc(e.message)+'</div>';}
}
async function loadAiUserConversations(userId){
 const root=$('#adminRoot');if(!root||!isSuperAdminAccount())return;root.innerHTML='<div class="card muted">Loading conversations…</div>';
 try{const d=await api('/api/admin/ai-conversations/'+Number(userId)),u=d.user||{},items=d.conversations||[];
 root.innerHTML='<button class="btn ghost" onclick="loadAiConversationUsers()">← All accounts</button><div class="card ai-admin-user-head"><img class="avatar" src="'+esc(u.avatar_url||BROKEN_IMAGE_FALLBACK)+'" alt=""><div><h2>'+esc(u.display_name||u.official_name||'B4 user')+'</h2><small class="muted">'+esc(u.official_name||u.role||'')+'</small></div></div><div class="grid c2">'+(items.length?items.map(c=>'<article class="card"><span class="badge">'+Number(c.message_count||0)+' messages</span><h3>'+esc(c.title||'Conversation')+'</h3><p class="muted">Updated: '+esc(c.updated_at||'—')+'</p><button class="btn primary" onclick="loadAiConversationDetail('+Number(userId)+','+Number(c.id)+')">Open conversation →</button></article>').join(''):'<div class="card empty">No conversations for this account.</div>')+'</div>';
 }catch(e){root.innerHTML='<div class="card notice">'+esc(e.message)+'</div>';}
}
async function loadAiConversationDetail(userId,conversationId){
 const root=$('#adminRoot');if(!root||!isSuperAdminAccount())return;root.innerHTML='<div class="card muted">Loading messages…</div>';
 try{const d=await api('/api/admin/ai-conversations/'+Number(userId)+'/'+Number(conversationId)),u=d.user||{},messages=d.messages||[];
 root.innerHTML='<button class="btn ghost" onclick="loadAiUserConversations('+Number(userId)+')">← Back to conversations</button><div class="card ai-admin-user-head"><img class="avatar" src="'+esc(u.avatar_url||BROKEN_IMAGE_FALLBACK)+'" alt=""><div><h2>'+esc(u.display_name||u.official_name||'B4 user')+'</h2><small class="muted">'+esc(d.conversation?.title||'AI Conversation')+'</small><div class="ai-admin-stats"><span>Complete transcript · '+messages.length+' messages</span></div></div></div><div class="ai-admin-transcript">'+messages.map(m=>'<article class="ai-admin-message '+(m.role==='assistant'?'assistant':'user')+'"><div class="ai-admin-message-meta"><b>'+(m.role==='assistant'?'B4 AI':esc(u.display_name||'Student'))+'</b><span>'+esc(m.provider||'')+(m.model?' · '+esc(m.model):'')+'</span><time>'+esc(m.created_at||'')+'</time></div><div class="ai-admin-message-body">'+b4AiMarkdown(m.content||'')+'</div></article>').join('')+'</div>';
 root.querySelectorAll('.ai-admin-message-body a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});
 }catch(e){root.innerHTML='<div class="card notice">'+esc(e.message)+'</div>';}
}

async function loadLogs(options={}){
  const r=$('#adminRoot');
  if(!r||window.b4LogsLoadBusy)return;
  const silent=!!options.silent;
  window.b4LogsLoadBusy=true;
  try{
    const d=await api('/api/admin/logs',{cache:'no-store'});
    const rows=[...(d.activity||[]).map(x=>({...x,kind:'activity'})),...(d.security||[]).map(x=>({...x,kind:'security'}))].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
    const signature=JSON.stringify(rows);
    window.__b4LogRows=rows;
    if(silent&&signature===window.__b4LogSignature)return;
    window.__b4LogSignature=signature;
    const html='<div class="logs-toolbar"><div><b>'+rows.length+'</b> events</div><span class="muted">Activity + security · Live · Tap any log for details</span></div><div class="log-list">'+(rows.map(logRowHTML).join('')||'<div class="empty">No activity yet.</div>')+'</div>';
    if(r.innerHTML!==html)r.innerHTML=html;
  }catch(e){
    if(!silent)r.innerHTML='<div class="card notice">'+esc(e.message)+'</div>';
  }finally{
    window.b4LogsLoadBusy=false;
  }
}
async function loadDevelopers(){
  const r=$('#adminRoot');
  if(!r)return;
  r.innerHTML='<div class="card notice">Loading developers…</div>';
  api('/api/admin/developers').then(d=>{
    S.developers=d.developers||[];
    r.innerHTML=`<div class="head"><div><h3>Developers</h3><p class="muted">Title, name, photo, profile link and custom information.</p></div><button class="btn primary" onclick="developerEdit()">＋ Add developer</button></div>
      <div class="grid developers-grid">${S.developers.map(x=>`<article class="card developer-card"><img class="avatar xl" src="${esc(x.avatar_url||BROKEN_IMAGE_FALLBACK)}"><div class="developer-info">${x.title?`<span class="developer-title">${esc(x.title)}</span>`:''}${x.title2?`<span class="developer-title">${esc(x.title2)}</span>`:''}<h3>${esc(x.name)}</h3>${x.link_url?`<a class="btn ghost developer-link" href="${esc(x.link_url)}" target="_blank" rel="noopener">Open link ↗</a>`:''}<div class="actions-row"><button class="btn ghost" onclick="developerEdit(${x.id})">Edit</button><button class="btn danger" onclick="developerDelete(${x.id})">Delete</button></div></div></article>`).join('')||'<div class="card empty">No developers yet.</div>'}</div>`;
  }).catch(e=>r.innerHTML='<div class="card notice">'+esc(e.message)+'</div>')
}
function developerEdit(id){
  const x=(S.developers||[]).find(d=>Number(d.id)===Number(id))||{};
  modal('<div class="modalhead"><h2>'+(id?'Edit':'Add')+' developer</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveDeveloper(event,'+(id||'null')+')"><label>Title / Role<input id="devTitle" value="'+esc(x.title||'')+'" placeholder="Main Dev"></label><label>Title / Role 2<input id="devTitle2" value="'+esc(x.title2||'')+'" placeholder="Frontend Developer"></label><label>Name<input id="devName" value="'+esc(x.name||'')+'" placeholder="KAREEM" required></label><label>Profile / Discord / GitHub link<input id="devLink" type="url" value="'+esc(x.link_url||'')+'" placeholder="https://..."></label><label>Photo<input id="devAvatar" type="file" accept="image/*"></label><button class="btn primary">Save developer</button></form>')
}
async function saveDeveloper(e,id){
  e.preventDefault();
  try{
    const d=await api(id?'/api/admin/developers/'+id:'/api/admin/developers',{method:id?'PATCH':'POST',body:JSON.stringify({title:$('#devTitle').value.trim(),title2:$('#devTitle2').value.trim(),name:$('#devName').value.trim(),linkUrl:$('#devLink').value.trim()})});
    const f=$('#devAvatar').files?.[0];
    if(f){const compressed=await compressAvatarFile(f);const fd=new FormData();fd.append('file',compressed);const rr=await fetch(API+'/api/admin/developers/'+(id||d.id)+'/avatar',{method:'POST',credentials:'include',body:fd});if(!rr.ok)throw Error('Developer image upload failed')}
    close();loadDevelopers()
  }catch(e){toast(e.message)}
}
async function developerDelete(id){if(await confirmAction('Delete developer?')){await api('/api/admin/developers/'+id,{method:'DELETE'});loadDevelopers()}}
function studentEdit(id){const x=(S.students||[]).find(s=>Number(s.id)===Number(id))||{};modal('<div class="modalhead"><h2>'+ (id?'Edit student':'Add student')+'</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveStudent(event,'+(id||'null')+')"><input id="sc" value="'+esc(x.student_code||'')+'" placeholder="Student code" required><input id="so" value="'+esc(x.official_name||'')+'" placeholder="Official name" required><input id="sd" value="'+esc(x.display_name||'')+'" placeholder="Display name" required><input id="sa" type="file" accept="image/*"><button class="btn primary">Save</button></form>')}
async function saveStudent(e,id){e.preventDefault();try{let d;if(id)d=await api('/api/admin/students/'+id,{method:'PATCH',body:JSON.stringify({studentCode:$('#sc').value,officialName:$('#so').value,displayName:$('#sd').value})});else d=await api('/api/admin/students',{method:'POST',body:JSON.stringify({studentCode:$('#sc').value,officialName:$('#so').value,displayName:$('#sd').value})});const f=$('#sa').files[0];if(f){const compressed=await compressAvatarFile(f);const fd=new FormData();fd.append('file',compressed);const r=await fetch(API+'/api/admin/students/'+(id||d.id)+'/avatar',{method:'POST',credentials:'include',body:fd});if(!r.ok)throw Error('Student avatar upload failed')}close();await loadData();render()}catch(x){toast(x.message)}}
function teacherEdit(id){const x=(S.teachers||[]).find(s=>Number(s.id)===Number(id))||{};modal('<div class="modalhead"><h2>'+ (id?'Edit teacher':'Add teacher')+'</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveTeacher(event,'+(id||'null')+')"><input id="tc" value="'+esc(x.teacher_code||'')+'" placeholder="Teacher code" required><input id="to" value="'+esc(x.official_name||'')+'" placeholder="Official name" required><input id="td" value="'+esc(x.display_name||'')+'" placeholder="Display name" required><input id="ta" type="file" accept="image/*"><button class="btn primary">Save</button></form>')}
async function saveTeacher(e,id){e.preventDefault();try{let d;if(id)d=await api('/api/admin/teachers/'+id,{method:'PATCH',body:JSON.stringify({teacherCode:$('#tc').value,officialName:$('#to').value,displayName:$('#td').value})});else d=await api('/api/admin/teachers',{method:'POST',body:JSON.stringify({teacherCode:$('#tc').value,officialName:$('#to').value,displayName:$('#td').value})});const f=$('#ta').files[0];if(f){const compressed=await compressAvatarFile(f);const fd=new FormData();fd.append('file',compressed);const r=await fetch(API+'/api/admin/teachers/'+(id||d.id)+'/avatar',{method:'POST',credentials:'include',body:fd});if(!r.ok)throw Error('Teacher avatar upload failed')}close();await loadData();render()}catch(x){toast(x.message)}}
async function studentDelete(id){if(!await confirmAction('Delete student?'))return;try{await api('/api/admin/students/'+id,{method:'DELETE'});await loadData();render()}catch(e){toast(e.message)}}
async function teacherDelete(id){if(!await confirmAction('Delete teacher?'))return;await api('/api/admin/teachers/'+id,{method:'DELETE'});await loadData();render()}
function subjectEdit(id){const x=S.subjects.find(s=>Number(s.id)===Number(id))||{};modal('<div class="modalhead"><h2>Subject</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveSubject(event,'+(id||'null')+')"><input id="sn" value="'+esc(x.name||'')+'" placeholder="Subject name" required><input id="st" value="'+esc(x.teacher_name||'')+'" placeholder="Teacher"><button class="btn primary">Save</button></form>')}
async function saveSubject(e,id){e.preventDefault();try{await api(id?'/api/admin/subjects/'+id:'/api/admin/subjects',{method:id?'PATCH':'POST',body:JSON.stringify({name:$('#sn').value,teacherName:$('#st').value})});close();await loadData();render()}catch(x){toast(x.message)}}
async function subjectDelete(id){if(await confirmAction('Delete subject?')){await api('/api/admin/subjects/'+id,{method:'DELETE'});await loadData();render()}}
function scheduleEdit(){let rows=S.schedule.length?S.schedule:[{day_name:'Sunday'},{day_name:'Monday'},{day_name:'Tuesday'},{day_name:'Wednesday'},{day_name:'Thursday'}];modal('<div class="modalhead"><h2>Schedule</h2><button class="close" onclick="b4Close()">×</button></div><form class="form schedule-editor" onsubmit="saveSchedule(event)">'+rows.map((r,i)=>'<div class="schedule-row"><input id="d'+i+'" aria-label="Day" placeholder="Day" value="'+esc(r.day_name||'')+'">'+Array.from({length:8},(_,n)=>'<input id="p'+(n+1)+i+'" aria-label="Period '+(n+1)+'" placeholder="P'+(n+1)+' subject | teacher" value="'+esc(r['p'+(n+1)]||'')+'">').join('')+'</div>').join('')+'<small class="muted">اكتب كل خانة بالشكل: اسم المادة | اسم المدرس. فترات الراحة ثابتة.</small><button class="btn primary">Save schedule</button></form>')}
async function saveSchedule(e){e.preventDefault();const rows=[...document.querySelectorAll('.schedule-row')].map((r,i)=>{const row={day_name:$('#d'+i).value};for(let n=1;n<=8;n++)row['p'+n]=$('#p'+n+i).value;return row});try{await api('/api/admin/schedule',{method:'PUT',body:JSON.stringify({schedule:rows})});close();await loadData();render()}catch(x){toast(x.message)}}

async function resourceEdit(id){
  const x=S.resources.find(a=>Number(a.id)===Number(id))||{};
  modal('<div class="modalhead"><h2>'+(id?'Edit resource':'New resource')+'</h2><button class="close" onclick="b4Close()">×</button></div>'+
    '<form class="form" onsubmit="saveResource(event,'+(id||'null')+')">'+
    '<label>Title<input id="rt" value="'+esc(x.title||'')+'" placeholder="Resource title" required></label>'+
    '<label>Subject<select id="rs">'+S.subjects.map(s=>'<option value="'+s.id+'" '+(Number(s.id)===Number(x.subject_id)?'selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select></label>'+
    '<label>Description<textarea id="rd" rows="3">'+esc(x.description||'')+'</textarea></label>'+
    '<label>Link (optional)<input id="ru" value="'+esc(x.url||'')+'" placeholder="https://..."></label>'+
    '<label>PDF (optional)<input id="rf" type="file" accept="application/pdf"><small class="muted">PDF files up to 20 MB.</small></label>'+
    (x.filename?'<div class="notice">Current PDF: '+esc(x.filename)+'</div>':'')+
    '<button class="btn primary">'+(id?'Save changes':'Publish resource')+'</button></form>');
}
async function saveResource(e,id){
  e.preventDefault();
  const file=$('#rf')?.files?.[0];
  if(file){
    if(file.type!=='application/pdf')return toast('Please select a PDF file');
    if(file.size>20*1024*1024)return toast('PDF is too large — maximum size is 20 MB');
  }
  try{
    const title=String($('#rt')?.value||'').trim();
    const description=String($('#rd')?.value||'').trim();
    const subjectId=Number($('#rs')?.value)||null;
    const url=String($('#ru')?.value||'').trim();
    if(!title)return toast('Resource title is required');
    if(url&&!/^https?:\/\//i.test(url))return toast('Link must start with http:// or https://');

    if(!id){
      // New resources (link, note, PDF, or link + PDF) use one optional-file request.
      // This avoids sending a link/note through the PDF-only endpoint.
      const fd=new FormData();
      fd.append('title',title);
      fd.append('description',description);
      fd.append('url',url);
      if(subjectId)fd.append('subjectId',String(subjectId));
      if(file)fd.append('file',file);
      const rr=await fetch(API+'/api/admin/resources/publish',{method:'POST',credentials:'include',body:fd});
      let d={};try{d=await rr.json()}catch{}
      if(!rr.ok)throw Error(d.error||('Could not publish resource ('+rr.status+')'));
    }else{
      const resourceType=file?'FILE':(url?'LINK':'NOTE');
      const d=await api('/api/admin/resources/'+id,{
        method:'PATCH',
        body:JSON.stringify({title,description,url:url||'',subjectId,resourceType})
      });
      if(file){
        const fd=new FormData();
        fd.append('file',file);
        const rr=await fetch(API+'/api/admin/resources/'+id+'/pdf',{method:'POST',credentials:'include',body:fd});
        let out={};try{out=await rr.json()}catch{}
        if(!rr.ok)throw Error(out.error||('PDF upload failed ('+rr.status+')'));
      }
    }
    close();await loadData();render();toast('Resource published ✓');
  }catch(x){toast(x.message||'Resource upload failed')}
}
async function deleteResourceFile(id){if(!await confirmAction('Remove the attached PDF from this resource? The resource itself will remain.'))return;try{await api('/api/admin/resources/'+id+'/file',{method:'DELETE'});await loadData();render();toast('Resource file removed ✓')}catch(e){toast(e.message||'Could not remove resource file')}}
function announcementEdit(id){const x=S.announcements.find(a=>Number(a.id)===Number(id))||{};modal('<div class="modalhead"><h2>Announcement</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveAnnouncement(event,'+(id||'null')+')"><input id="nt" value="'+esc(x.title||'')+'" placeholder="Title" required><input id="nc" value="'+esc(x.category||'General')+'" placeholder="Category"><textarea id="nb" required>'+esc(x.body||'')+'</textarea><button class="btn primary">Publish</button></form>')}
async function saveAnnouncement(e,id){e.preventDefault();try{await api(id?'/api/admin/announcements/'+id:'/api/admin/announcements',{method:id?'PATCH':'POST',body:JSON.stringify({title:$('#nt').value,category:$('#nc').value,body:$('#nb').value})});close();await loadData();render()}catch(x){toast(x.message)}}
let examDraft=[];
let examDraftSaveTimer=null;
let examDraftSavePromise=Promise.resolve();
let examDraftRestoreCache=null;
function currentExamBuilderDraft(){
  if(!$('#et'))return null;
  collectExamQuestions();
  return {title:$('#et')?.value||'',subjectId:$('#es')?.value||'',description:$('#ed')?.value||'',endsAt:$('#een')?.value||'',duration:$('#dur')?.value||'',questions:examDraft,updatedAt:Date.now()};
}
function saveExamBuilderDraft(){
  const draft=currentExamBuilderDraft();
  if(!draft)return Promise.resolve();
  examDraftSavePromise=examDraftSavePromise.catch(()=>{}).then(()=>api('/api/admin/exam-draft',{method:'PUT',body:JSON.stringify({draft})}));
  return examDraftSavePromise;
}
function queueExamBuilderDraftSave(){
  clearTimeout(examDraftSaveTimer);
  examDraftSaveTimer=setTimeout(()=>saveExamBuilderDraft().catch(()=>{}),500);
}
async function restoreExamBuilderDraft(){
  try{
    const data=await api('/api/admin/exam-draft');
    const d=data?.draft;
    if(d&&Array.isArray(d.questions)&&d.questions.length)return d;
    // One-time migration of drafts saved by the previous browser-only version.
    try{
      const legacy=JSON.parse(localStorage.getItem('b4_exam_builder_draft_v1')||'null');
      if(legacy&&Array.isArray(legacy.questions)&&legacy.questions.length){
        await api('/api/admin/exam-draft',{method:'PUT',body:JSON.stringify({draft:legacy})});
        localStorage.removeItem('b4_exam_builder_draft_v1');
        return legacy;
      }
    }catch{}
  }catch(e){console.warn('Could not restore server exam draft:',e.message)}
  return null;
}
async function clearExamBuilderDraft(){
  clearTimeout(examDraftSaveTimer);
  try{await examDraftSavePromise}catch{}
  try{await api('/api/admin/exam-draft',{method:'DELETE'})}catch(e){console.warn('Could not clear server exam draft:',e.message)}
}
function bindExamBuilderDraftAutosave(){
  const form=$('#et')?.closest('form');if(!form)return;
  form.addEventListener('input',queueExamBuilderDraftSave);
  form.addEventListener('change',queueExamBuilderDraftSave);
  form.addEventListener('focusout',queueExamBuilderDraftSave);
}

function examInputDate(v){return v?String(v).replace(' ','T').slice(0,16):''}
function examDraftFromQuestion(q){const type=q?.question_type||'MCQ';const raw=String(q?.correct_answer??'').trim();return {id:Number(q?.id)||null,questionText:q?.question_text||'',questionType:type,options:Array.isArray(q?.options_json)?q.options_json:[],correctAnswer:type==='TRUE_FALSE'?raw.toUpperCase():raw,points:Number(q?.points||1)}}
function examQuestionHTML(q,i){
  const type=q.questionType||'MCQ';
  const options=(q.options||['Option A','Option B']).map(x=>String(x||''));
  const optionFields=type==='MCQ'?'<div class="answer-list">'+[0,1,2,3].map(j=>'<div class="answer-option"><input data-qopt="'+i+'" data-opt="'+j+'" value="'+esc(options[j]||'')+'" placeholder="Option '+String.fromCharCode(65+j)+'"><button type="button" class="btn ghost" onclick="setExamCorrect('+i+','+j+')">'+(String(q.correctAnswer||'')===String(options[j]||'')?'✓ Correct':'Set correct')+'</button></div>').join('')+'</div>':
    type==='TRUE_FALSE'?'<div class="answer-list"><label class="answer-option"><input type="radio" name="correct-'+i+'" value="TRUE" '+(String(q.correctAnswer||'').toUpperCase()==='TRUE'?'checked':'')+' onchange="setExamTrueFalse('+i+',this.value)"> TRUE</label><label class="answer-option"><input type="radio" name="correct-'+i+'" value="FALSE" '+(String(q.correctAnswer||'').toUpperCase()==='FALSE'?'checked':'')+' onchange="setExamTrueFalse('+i+',this.value)"> FALSE</label></div>':
    '<div class="manual-grade-note"><b>Teacher graded</b><span>This question will not be auto-graded.</span></div>';
  return '<article class="card exam-question question-editor" data-qindex="'+i+'"><div class="head"><div><span class="question-number">Question '+(i+1)+'</span><h3>'+esc(q.questionText||'')+'</h3></div><button type="button" class="btn danger" onclick="removeExamQuestion('+i+')">Remove</button></div><label>Question<textarea data-qtext="'+i+'" rows="3" placeholder="Write the question...">'+esc(q.questionText||'')+'</textarea></label><div class="grid c2"><label>Type<select data-qtype="'+i+'" onchange="examTypeChanged('+i+',this.value)"><option value="MCQ" '+(type==='MCQ'?'selected':'')+'>Multiple choice</option><option value="TRUE_FALSE" '+(type==='TRUE_FALSE'?'selected':'')+'>True / False</option><option value="SHORT" '+(type==='SHORT'?'selected':'')+'>Short answer</option><option value="LONG" '+(type==='LONG'?'selected':'')+'>Long answer</option></select></label><label>Points<input type="number" min="0.5" step="0.5" data-qpoints="'+i+'" value="'+Number(q.points||1)+'"></label></div>'+optionFields+'</article>';
}
function renderExamQuestions(){
  const root=$('#examQuestions');
  if(!root)return;
  const questions=examDraft.map(examQuestionHTML).join('');
  root.innerHTML=questions||'<div class="empty">No questions yet. Add one.</div>';
  root.insertAdjacentHTML('beforeend','<div class="exam-add-question-bottom"><button type="button" class="btn ghost exam-add-question-btn" onclick="addExamQuestion()">＋ Add question</button></div>');
}
function addExamQuestion(){collectExamQuestions();examDraft.push({questionText:'',questionType:'MCQ',options:['','','',''],correctAnswer:'',points:1});renderExamQuestions();queueExamBuilderDraftSave()}
function removeExamQuestion(i){collectExamQuestions();if(examDraft.length<=1)return toast('An exam needs at least one question');examDraft.splice(i,1);renderExamQuestions();queueExamBuilderDraftSave()}
function setExamTrueFalse(i,value){
  const answer=String(value||'').trim().toUpperCase();
  if(!['TRUE','FALSE'].includes(answer))return;
  if(!examDraft[i])return;
  examDraft[i].questionType='TRUE_FALSE';
  examDraft[i].correctAnswer=answer;
  queueExamBuilderDraftSave();
}
function setExamCorrect(i,j){
  collectExamQuestions();
  const card=document.querySelector('[data-qindex="'+i+'"]');
  const selected=String(card?.querySelector('[data-qopt="'+i+'"][data-opt="'+j+'"]')?.value||'').trim();
  if(!selected)return toast('Enter the option text before setting it as correct');
  examDraft[i].correctAnswer=selected;
  renderExamQuestions();
  queueExamBuilderDraftSave();
}
function examTypeChanged(i,type){
  collectExamQuestions();
  examDraft[i].questionType=type;
  examDraft[i].correctAnswer=type==='TRUE_FALSE'?'TRUE':'';
  if(type==='MCQ')examDraft[i].options=['','','',''];
  else examDraft[i].options=[];
  renderExamQuestions();
  queueExamBuilderDraftSave();
}
function collectExamQuestions(){
  document.querySelectorAll('[data-qindex]').forEach(card=>{
    const i=Number(card.dataset.qindex);if(!examDraft[i])return;
    examDraft[i].questionText=card.querySelector('[data-qtext]')?.value?.trim()||'';
    examDraft[i].points=Number(card.querySelector('[data-qpoints]')?.value||1);
    const type=card.querySelector('[data-qtype]')?.value||examDraft[i].questionType;examDraft[i].questionType=type;
    if(type==='MCQ'){
      const previousOptions=Array.isArray(examDraft[i].options)?[...examDraft[i].options]:[];
      const previousCorrect=String(examDraft[i].correctAnswer||'').trim();
      const nextOptions=[...card.querySelectorAll('[data-qopt="'+i+'"]')].map(x=>x.value.trim());
      const correctIndex=previousOptions.findIndex(x=>String(x||'').trim()===previousCorrect);
      if(correctIndex>=0&&nextOptions[correctIndex])examDraft[i].correctAnswer=nextOptions[correctIndex];
      examDraft[i].options=nextOptions;
    }else if(type==='TRUE_FALSE'){
      const selected=card.querySelector('input[name="correct-'+i+'"]:checked');
      if(selected)examDraft[i].correctAnswer=String(selected.value).trim().toUpperCase();
      else examDraft[i].correctAnswer=String(examDraft[i].correctAnswer||'').trim().toUpperCase();
    }else{
      examDraft[i].correctAnswer='';
    }
  });
}
async function examEdit(id){
  let x=S.exams.find(a=>Number(a.id)===Number(id))||{}, questions=[];
  if(id){try{const d=await api('/api/exams/'+id+'/edit');x=d.exam;questions=(d.questions||[]).map(examDraftFromQuestion)}catch(e){return toast(e.message)}}
  const savedDraft=!id?await restoreExamBuilderDraft():null;
  if(savedDraft){x={...x,title:savedDraft.title,description:savedDraft.description,subject_id:savedDraft.subjectId,ends_at:savedDraft.endsAt,duration_minutes:savedDraft.duration};questions=savedDraft.questions}
  examDraft=questions.length?questions:[{questionText:'',questionType:'MCQ',options:['','','',''],correctAnswer:'',points:1}];
  modal('<div class="modalhead"><h2>'+(id?'Edit exam':'Create exam')+'</h2><button class="close" onclick="b4Close()">×</button></div><form class="form" onsubmit="saveExam(event,'+(id||'null')+')"><label>Title<input id="et" value="'+esc(x.title||'')+'" required></label><label>Subject<select id="es">'+S.subjects.map(s=>'<option value="'+s.id+'" '+(Number(s.id)===Number(x.subject_id)?'selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select></label><label>Description<textarea id="ed" rows="3">'+esc(x.description||'')+'</textarea></label><label>Deadline<input id="een" type="datetime-local" value="'+examInputDate(x.ends_at)+'"></label><label>Time limit (minutes)<input id="dur" type="number" min="1" value="'+esc(x.duration_minutes||'')+'" placeholder="Optional"></label><div class="head"><h3>Questions</h3><span class="muted">Add questions from the bottom</span></div><div id="examQuestions"></div><button class="btn primary">Save exam</button></form>');
  renderExamQuestions();
  if(!id)bindExamBuilderDraftAutosave();
}
async function saveExam(e,id){
  e.preventDefault();collectExamQuestions();
  const qs=examDraft.map((q,i)=>{
    const card=document.querySelector('[data-qindex="'+i+'"]');
    const type=card?.querySelector('[data-qtype]')?.value||q.questionType;
    const selectedTrueFalse=type==='TRUE_FALSE'?card?.querySelector('input[name="correct-'+i+'"]:checked')?.value:null;
    const correctAnswer=type==='TRUE_FALSE'?String(selectedTrueFalse??q.correctAnswer??'').trim().toUpperCase():(type==='MCQ'?(q.correctAnswer||null):null);
    return {id:q.id||null,questionText:card?.querySelector('[data-qtext]')?.value?.trim()??q.questionText,questionType:type,options:type==='MCQ'?(q.options||[]).filter(v=>String(v||'').trim()):[],correctAnswer,points:Number(card?.querySelector('[data-qpoints]')?.value||q.points||1)};
  }).filter(q=>q.questionText);
  if(!qs.length)return toast('Add at least one question');
  if(qs.some(q=>q.questionType==='MCQ'&&(!q.options||q.options.length<2||!q.correctAnswer)))return toast('Each MCQ needs at least 2 options and a correct answer');
  if(qs.some(q=>q.questionType==='TRUE_FALSE'&&!['TRUE','FALSE'].includes(String(q.correctAnswer||'').trim().toUpperCase())))return toast('Choose TRUE or FALSE for every true/false question');
  const b={title:$('#et').value.trim(),description:$('#ed').value,subjectId:Number($('#es').value)||null,endsAt:$('#een').value||null,durationMinutes:Number($('#dur').value)||null,questions:qs};
  try{
    await api(id?'/api/admin/exams/'+id:'/api/admin/exams',{method:id?'PATCH':'POST',body:JSON.stringify(b)});
    if(!id){
      await clearExamBuilderDraft();
      const key=activeModalDraftKey;
      if(key)modalDrafts.delete(key);
      const form=$('#modal form');if(form)form.dataset.b4SubmitSucceeded='1';
      examDraft=[];
    }
    close();await loadData();render();toast('Exam saved ✓')
  }catch(x){toast(x.message)}
}
async function startExam(id){
  if(!S.me){S.pendingExamId=Number(id);loginModal();return}
  window.examExitAllowed=false;
  S.pendingExamId=Number(id);
  S.view='exam-fullscreen';
  render();
  window.scrollTo({top:0,behavior:'smooth'});
}
async function enterExamFullscreen(){
  const id=Number(S.pendingExamId||0);
  if(!id)return;
  const root=document.documentElement;
  try{
    if(!document.fullscreenElement){
      if(!root.requestFullscreen)throw new Error('Fullscreen is not supported in this browser. Open the exam in Chrome or the installed app.');
      await root.requestFullscreen({navigationUI:'hide'});
    }
  }catch(e){
    toast(e.message||'Please allow Full Screen to start the exam.');
    return;
  }
  const screenWidth=Number(window.screen?.width||0);
  const screenHeight=Number(window.screen?.height||0);
  const width=Number(window.innerWidth||0);
  const height=Number(window.innerHeight||0);
  if((screenWidth&&width<screenWidth*0.78)||(screenHeight&&height<screenHeight*0.68)){
    try{if(document.fullscreenElement)await document.exitFullscreen()}catch{}
    toast('Exit Split Screen / Pop-up View, then press Full Screen again.');
    return;
  }
  window.examExitAllowed=false;
  window.examFullscreenRequired=true;
  captureExamViewport();
  try{
    const d=await api('/api/exams/'+id+'/start',{method:'POST'});
    S.pendingExamId=null;
    S.examRun={id,exam:d.exam,attempt:d.attempt,questions:d.questions||[],answers:d.answers||{}};
    S.view='exam-run';render();window.scrollTo({top:0,behavior:'smooth'});startExamTimer(d.attempt?.deadline,id);
  }catch(e){
    try{if(document.fullscreenElement)await document.exitFullscreen()}catch{}
    if(/already submitted/i.test(e.message)){S.pendingExamId=null;loadStudentExamAnswers(id);return}
    if(e?.data?.examLocked||/Exam Locked/i.test(e.message)){
      S.pendingExamId=null;
      S.examRun={id,locked:true,lockMessage:e.message};
      S.view='exam-locked';
      render();
      return;
    }
    if(e?.data?.examClosed||e?.data?.examInUse||/exam is closed|not open yet|another device/i.test(String(e.message||''))){S.pendingExamId=null;S.examRun={id,lockMessage:e.message};S.view='exam-unavailable';render();return}
    toast(e.message);
  }
}
async function copyExamLink(id){
   const url=location.origin+'/?view=exams&id='+encodeURIComponent(Number(id));
   try{await navigator.clipboard.writeText(url);toast('Exam link copied ✓')}catch{modal('<div class="modalhead"><h2>Exam Link</h2><button class="close" onclick="b4Close()">×</button></div><p class="muted">Copy this link and send it to your students.</p><input id="examShareLink" readonly value="'+esc(url)+'"><button class="btn primary" onclick="document.getElementById(\'examShareLink\').select();document.execCommand(\'copy\');toast(\'Link copied ✓\')">Copy Link</button>')}
}
function examFullscreenV(){
  const id=Number(S.pendingExamId||0);
  return title('Prepare Exam','Enter Full Screen before starting your attempt.')+
    '<div class="exam-fullscreen-card"><div class="exam-lock-icon">⛶</div><span class="eyebrow">EXAM CENTER</span><h2>Ready to start?</h2><p class="muted">Press the button below to show the exam in Full Screen. Close any floating windows and leave Split Screen before continuing.</p><div class="exam-fullscreen-actions"><button class="btn primary" onclick="enterExamFullscreen()">⛶ Full Screen &amp; Start Exam</button><button class="btn ghost" onclick="S.pendingExamId=null;go(\'exams\')">Cancel</button></div></div>';
}
function examRunV(){
  const r=S.examRun||{};
  const questions=r.questions||[];
  const cards=questions.map((q,i)=>{
    const type=q.question_type||'MCQ';
    const opts=q.options_json||[];
    let body='';
    const savedAnswer=String((r.answers||{})[String(q.id)]??'');
    if(type==='MCQ'){
      body=`<div class="exam-choice-list">${opts.map((o,j)=>`<label class="exam-choice"><input type="radio" name="q${q.id}" value="${esc(o)}" ${savedAnswer===String(o)?'checked':''} onchange="queueExamAnswerSave(${Number(r.id)})"><span class="choice-letter">${String.fromCharCode(65+j)}</span><span>${esc(o)}</span></label>`).join('')}</div>`;
    }else if(type==='TRUE_FALSE'){
      body=`<div class="exam-choice-list tf-list"><label class="exam-choice true"><input type="radio" name="q${q.id}" value="TRUE" ${savedAnswer==='TRUE'?'checked':''} onchange="queueExamAnswerSave(${Number(r.id)})"><span class="choice-icon">✓</span><span>True</span></label><label class="exam-choice false"><input type="radio" name="q${q.id}" value="FALSE" ${savedAnswer==='FALSE'?'checked':''} onchange="queueExamAnswerSave(${Number(r.id)})"><span class="choice-icon">✕</span><span>False</span></label></div>`;
    }else if(type==='LONG'){
      const hasPhoto=(r.imageQuestionIds||[]).map(String).includes(String(q.id));
      const photoUrl=API+'/api/exams/'+Number(r.id)+'/questions/'+Number(q.id)+'/image';
      body=`<div class="exam-photo-answer"><span class="exam-photo-label">Your handwritten answer</span><p class="muted">Write your answer on paper, then take a clear photo.</p><input id="examLongPhoto${q.id}" class="exam-photo-input" type="file" accept="image/*" capture="environment" onpointerdown="beginExamCameraCapture()" ontouchstart="beginExamCameraCapture()" onclick="beginExamCameraCapture()" onchange="uploadLongAnswerPhoto(event,${Number(r.id)},${Number(q.id)})" oncancel="cancelExamCameraCapture()"><label class="btn primary exam-photo-button" for="examLongPhoto${q.id}" onpointerdown="beginExamCameraCapture()" ontouchstart="beginExamCameraCapture()" onclick="beginExamCameraCapture()">📷 ${hasPhoto?'Retake answer photo':'Open camera & take photo'}</label><div id="examLongPhotoStatus${q.id}" class="muted exam-photo-status">${hasPhoto?'Photo saved ✓':'No photo uploaded yet'}</div><img id="examLongPhotoPreview${q.id}" class="exam-photo-preview" ${hasPhoto?'src="'+photoUrl+'"':'hidden'} alt="Your answer photo"></div>`;
    }else{
      body=`<label class="exam-answer-box"><span>Your answer</span><textarea name="q${q.id}" rows="4" oninput="queueExamAnswerSave(${Number(r.id)})" placeholder="Write your short answer here…">${esc(savedAnswer)}</textarea></label>`;
    }
    return `<article class="exam-run-question"><div class="exam-question-top"><span class="question-number">Question ${i+1}</span><span class="badge">${esc(type==='TRUE_FALSE'?'TRUE / FALSE':type)}</span></div><h3>${esc(q.question_text)}</h3>${body}</article>`;
  }).join('');
  return title('Take Exam',esc(r.exam?.title||'Exam'),'')+
    `<div class="exam-page-shell"><div class="exam-run-hero"><div><span class="eyebrow">EXAM CENTER</span><h2>${esc(r.exam?.title||'Exam')}</h2><p>${esc(r.exam?.description||'Answer each question carefully. MCQ and True/False are auto-graded. Short and Long answers are reviewed by the teacher.')}</p></div><div id="examTimer" class="exam-timer">Loading…</div></div><form class="exam-page-form" id="examRunForm" onsubmit="submitExam(event,${Number(r.id)})">${cards}<div class="exam-submit-row"><p class="muted">Your answers are saved when you submit the exam. Short and Long answers will be reviewed by the teacher.</p><button id="examSubmitBtn" class="btn primary">Submit Exam</button></div></form></div>`;
}
function startExamTimer(deadline,id){
  clearInterval(window.examTimer);clearInterval(window.examAnswersTimer);
  const box=$('#examTimer');
  const raw=deadline?new Date(deadline).getTime():NaN;
  const duration=Number(S.examRun?.exam?.duration_minutes||0);
  const started=Number(S.examRun?.attempt?.started_at?new Date(S.examRun.attempt.started_at).getTime():NaN);
  const end=Number.isFinite(raw)?raw:(duration>0&&Number.isFinite(started)?started+duration*60000:null);
  const tick=()=>{
    if(!box)return clearInterval(window.examTimer);
    if(!end){box.textContent='No time limit';return}
    const left=Math.max(0,end-Date.now()),sec=Math.floor(left/1000),m=Math.floor(sec/60),s=sec%60;
    box.textContent='Time remaining • '+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
    box.classList.toggle('warn',left<=60000&&left>15000);
    box.classList.toggle('danger',left<=15000);
    if(left<=0){
      clearInterval(window.examTimer);
      toast('Time is over — submitting exam');
      const form=$('#examRunForm');
      if(form)submitExam({preventDefault:()=>{}},id,true);
    }
  };
  tick();
  window.examTimer=setInterval(tick,1000);
}
function cancelExamCameraCapture(){
  finishExamCameraCapture(false);
}
async function compressExamPhoto(file){
  const bitmap=await createImageBitmap(file);
  let maxSide=1600,quality=0.72,blob=null;
  for(let attempt=0;attempt<3;attempt++){
    const scale=Math.min(1,maxSide/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    canvas.getContext('2d',{alpha:false}).drawImage(bitmap,0,0,canvas.width,canvas.height);
    blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
    if(blob&&blob.size<=1800*1024)break;
    maxSide=attempt===0?1440:1200;quality=attempt===0?0.64:0.56;
  }
  bitmap.close?.();
  if(!blob||blob.size>2*1024*1024)throw new Error('Photo is still too large. Try taking it again in better lighting.');
  return new File([blob],'exam-answer.jpg',{type:'image/jpeg',lastModified:Date.now()});
}
async function uploadLongAnswerPhoto(event,examId,questionId){
  const input=event.target,file=input.files?.[0];
  finishExamCameraCapture(!!file);
  if(!file)return;
  const status=$('#examLongPhotoStatus'+questionId),preview=$('#examLongPhotoPreview'+questionId);
  if(status)status.textContent='Compressing photo…';
  try{
    const compressed=await compressExamPhoto(file);
    const fd=new FormData();fd.append('image',compressed);
    const response=await fetch(API+'/api/exams/'+examId+'/questions/'+questionId+'/image',{method:'POST',credentials:'include',body:fd});
    let data={};try{data=await response.json()}catch{}
    if(!response.ok)throw new Error(data.error||'Photo upload failed');
    const ids=new Set((S.examRun?.imageQuestionIds||[]).map(String));ids.add(String(questionId));
    S.examRun.imageQuestionIds=[...ids];
    if(preview){preview.src=API+'/api/exams/'+examId+'/questions/'+questionId+'/image?t='+Date.now();preview.hidden=false}
    if(status)status.textContent='Photo saved ✓ ('+Math.max(1,Math.round(data.sizeBytes/1024))+' KB)';
    const label=document.querySelector('label[for="examLongPhoto'+questionId+'"]');if(label)label.textContent='📷 Retake answer photo';
  }catch(e){if(status)status.textContent=e.message;toast(e.message)}
  finally{input.value=''}
}
let examSaveTimer=null;
let examSaveInFlight=false;
let examSavePending=null;
function collectExamAnswers(){
  const form=$('#examRunForm'),answers={};
  if(!form)return answers;
  form.querySelectorAll('[name^="q"]').forEach(x=>{
    if(x.type==='radio'){if(x.checked)answers[x.name.slice(1)]=x.value;}
    else if(x.tagName==='TEXTAREA')answers[x.name.slice(1)]=x.value;
  });
  return answers;
}
let lastExamScreenshotReportAt=0,lastExamCopyWarningAt=0;
async function reportExamScreenshotAttempt(){
  const id=Number(S.examRun?.id||0);if(!id||S.view!=='exam-run'||window.examExitAllowed)return;
  const now=Date.now();if(now-lastExamScreenshotReportAt<1800)return;lastExamScreenshotReportAt=now;
  try{
    const response=await fetch(API+'/api/exams/'+id+'/security-event',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({eventType:'SCREENSHOT_ATTEMPT',source:'PRINT_SCREEN_KEY'})});
    if(!response.ok)throw new Error('HTTP '+response.status);
    toast(S.lang==='ar'?'تم رصد محاولة Screenshot وتسجيلها':'Screenshot attempt detected and recorded');
  }catch(e){console.warn('Could not record screenshot attempt:',e?.message||e);}
}
function isExamContentTarget(target){return S.view==='exam-run'&&!!target&&!!target.closest?.('#examRunForm');}
function installExamContentProtection(){
  if(window.b4ExamContentProtectionInstalled)return;window.b4ExamContentProtectionInstalled=true;
  document.addEventListener('contextmenu',e=>{if(isExamContentTarget(e.target)){e.preventDefault();e.stopPropagation();}},true);
  document.addEventListener('copy',e=>{if(!isExamContentTarget(e.target))return;e.preventDefault();const n=Date.now();if(n-lastExamCopyWarningAt>1800){lastExamCopyWarningAt=n;toast(S.lang==='ar'?'النسخ غير متاح أثناء الامتحان':'Copying is disabled during the exam');}},true);
  document.addEventListener('cut',e=>{if(isExamContentTarget(e.target)){e.preventDefault();e.stopPropagation();}},true);
  document.addEventListener('selectstart',e=>{if(isExamContentTarget(e.target)&&!e.target.closest('input,textarea,[contenteditable="true"]'))e.preventDefault();},true);
  document.addEventListener('dragstart',e=>{if(isExamContentTarget(e.target)){e.preventDefault();e.stopPropagation();}},true);
  document.addEventListener('keydown',e=>{
    if(S.view!=='exam-run')return;
    if(e.key==='PrintScreen'){
      e.preventDefault();
      lockActiveExam('SCREENSHOT_KEY_DETECTED');
      showExamLockedIfNeeded();
      return;
    }
    if((e.ctrlKey||e.metaKey)&&['c','x'].includes(String(e.key||'').toLowerCase())){
      const anchor=window.getSelection?.()?.anchorNode?.parentElement||null;
      if(isExamContentTarget(e.target)||isExamContentTarget(anchor)){e.preventDefault();e.stopPropagation();const n=Date.now();if(n-lastExamCopyWarningAt>1800){lastExamCopyWarningAt=n;toast(S.lang==='ar'?'النسخ غير متاح أثناء الامتحان':'Copying is disabled during the exam');}}
    }
  },true);
  // Browsers do not expose reliable OS-level screenshot, screen-recording, or screen-sharing events.
}

async function saveExamAnswers(id,keepalive=false){
  const answers=collectExamAnswers();
  examSavePending={id,answers};
  if(examSaveInFlight)return;
  examSaveInFlight=true;
  try{
    while(examSavePending){
      const current=examSavePending;examSavePending=null;
      await api('/api/exams/'+current.id+'/save',{method:'PUT',body:JSON.stringify({answers:current.answers}),keepalive});
    }
  }catch(e){if(!keepalive)console.warn('Exam autosave failed:',e.message);}
  finally{examSaveInFlight=false;}
}
function queueExamAnswerSave(id){
  clearTimeout(examSaveTimer);
  examSaveTimer=setTimeout(()=>saveExamAnswers(id),350);
}
async function submitExam(e,id,auto=false){
  if(window.examSubmitInProgress)return;
  window.examSubmitInProgress=true;
  e.preventDefault?.();window.examExitAllowed=true;clearInterval(window.examTimer);
  clearTimeout(examSaveTimer);
  const answers=collectExamAnswers();
  const submitBtn=$('#examSubmitBtn');if(submitBtn)submitBtn.disabled=true;
  try{
    await saveExamAnswers(id);
    const d=await api('/api/exams/'+id+'/submit',{method:'POST',body:JSON.stringify({answers})});
    S.examRun=null;
    if(auto){
      toast('Time is up — your exam was submitted.');
      await loadStudentExamAnswers(id);
    }else{
      let resultPercent=Number(d.percent||0),correctQuestions=null,totalQuestions=null;
      try{
        const review=await api('/api/exams/'+id+'/answers?_='+Date.now(),{cache:'no-store'});
        const stats=examCompletionStats(review.questions||[]);
        resultPercent=stats.overallPercent;
        correctQuestions=stats.correct;
        totalQuestions=stats.total;
      }catch(e){console.warn('Could not load correct-answer result percentage:',e.message);}
      S.examResult={...d,percent:resultPercent,correctQuestions,totalQuestions,examId:id,auto:false};
      S.view='exam-result';render();window.scrollTo({top:0,behavior:'smooth'});
    }
  }catch(x){
    if(/already submitted|no longer editable|time is over|submitted automatically|exam is closed/i.test(String(x?.message||''))){S.examRun=null;await loadStudentExamAnswers(id);return}
    if(/exam is locked/i.test(x.message)){S.examRun={id,locked:true,lockMessage:x.message};S.view='exam-locked';render();window.scrollTo({top:0,behavior:'smooth'});return}
    toast(x.message);
    if(submitBtn)submitBtn.disabled=false;
  }finally{
    window.examSubmitInProgress=false;
  }
}
function examUnavailableV(){
  const r=S.examRun||{};
  const message=r.lockMessage||'This exam is closed or already active on another device.';
  const isDevice= /another device/i.test(message);
  return title(isDevice?'Exam Already Open':'Exam Closed',isDevice?'This attempt is active on another device.':'This exam cannot be opened right now.',`<button class="btn ghost" onclick="go('exams')">← Back to Exams</button>`)+
  '<div class="exam-locked-page"><div class="exam-locked-card"><div class="exam-lock-icon">🔒</div><span class="eyebrow">EXAM UNAVAILABLE</span><h2>'+ (isDevice?'Exam Already Open':'Exam Closed') +'</h2><p class="muted">'+esc(message)+'</p><div class="exam-locked-note">You cannot start or submit this exam while it is closed. If you believe this is a mistake, contact your Teacher.</div><button class="btn primary" onclick="go(\'exams\')">Back to Exams</button></div></div>';
}
function examLockedV(){
  const r=S.examRun||{};
  return title('Exam Locked','Your exam was locked because you left the exam screen.',`<button class="btn ghost" onclick="go('exams')">← Back to Exams</button>`)+
  '<div class="exam-locked-page"><div class="exam-locked-card"><div class="exam-lock-icon">🔒</div><span class="eyebrow">EXAM LOCKED</span><h2>Exam Locked</h2><p class="muted">'+esc(r.lockMessage||'Leaving the exam screen was detected. Please contact your Teacher to unlock this attempt.')+'</p><div class="exam-locked-note">Your answers were not deleted. A Teacher can unlock this attempt from Submissions.</div><button class="btn primary" onclick="go(\'exams\')">Back to Exams</button></div></div>';
}
async function loadStudentExamAnswers(id){
  try{const d=await api('/api/exams/'+id+'/answers?_='+Date.now(),{cache:'no-store'});S.examAnswers={...d,examId:id};S.view='exam-answers';render();window.scrollTo({top:0,behavior:'smooth'});}catch(e){toast(e.message)}
}
function examAnswersLoop(id){
  clearInterval(window.examAnswersTimer);
  if(!S.me||S.view!=='exam-answers'||!id)return;
  const sync=async()=>{
    try{
      const d=await api('/api/exams/'+id+'/answers?_='+Date.now(),{cache:'no-store'});
      const before=JSON.stringify(S.examAnswers?.questions||[]);
      const after=JSON.stringify(d.questions||[]);
      if(before!==after||Number(S.examAnswers?.score)!==Number(d.score)){
        S.examAnswers={...d,examId:id};
        render();
      }
    }catch{}
  };
  let missingAttemptNotified=false;
  const check=async()=>{
    try{
      await sync();
    }catch{}
  };
  // The answers endpoint returns 404 when this student has no submitted attempt.
  // Stop polling in that case instead of spamming the console every 3 seconds.
  const originalApi=api;
  window.examAnswersTimer=null;
}
function examResultV(){
  const r=S.examResult||{};
  return title('Exam Result','Your submission has been recorded.','<button class="btn ghost" onclick="go(\'exams\')">← Back to Exams</button>')+
  '<div class="exam-result-page"><div class="score-wrap"><div class="score-ring" style="--score:'+Number(r.percent||0)+'"><svg viewBox="0 0 120 120"><circle class="score-bg" cx="60" cy="60" r="50"></circle><circle class="score-value" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="'+Number(r.percent||0)+' 100"></circle></svg><div class="score-number">'+Number(r.percent||0)+'%<small>'+(r.correctQuestions!==null&&r.correctQuestions!==undefined?r.correctQuestions+' / '+r.totalQuestions+' correct':'Overall correct answers')+'</small></div></div><h2>Submitted successfully</h2><p class="muted">'+(r.auto?'Auto-submitted because the time limit ended.':'Your exam has been submitted.')+'</p><div class="exam-result-actions"><button class="btn primary" onclick="loadStudentExamAnswers('+Number(r.examId)+')">View Answers</button><button class="btn ghost" onclick="go(\'exams\')">Back to Exams</button></div></div></div>';
}
function examCompletionStats(questions){
  const qs=Array.isArray(questions)?questions:[];
  const answered=q=>String(q?.answer_text??'').trim().length>0||Number(q?.image_size_bytes||0)>0;
  const isObjective=q=>{
    const type=String(q?.question_type||'').trim().toUpperCase().replace(/[\\s-]+/g,'_');
    return type==='MCQ'||type.includes('MULTIPLE_CHOICE')||type==='TRUE_FALSE'||type==='TRUE/FALSE'||type==='TF'||type==='T/F';
  };
  const objective=qs.filter(isObjective);
  const answeredObjective=objective.filter(answered).length;
  const answeredAll=qs.filter(answered).length;
  const correct=qs.filter(q=>q.is_correct===true||Number(q.is_correct)===1).length;
  const objectiveCorrect=objective.filter(q=>q.is_correct===true||Number(q.is_correct)===1).length;
  return {
    correct,total:qs.length,
    objectiveCorrect,objectiveTotal:objective.length,
    objectiveAnswered:answeredObjective,
    objectivePercent:objective.length?Math.round(objectiveCorrect/objective.length*100):0,
    answeredAll,totalAll:qs.length,
    overallPercent:qs.length?Math.round(correct/qs.length*100):0
  };
}
function examAnswersV(){
  const r=S.examAnswers||{},qs=r.questions||[],stats=examCompletionStats(qs);
  return title('View Answers','Review what you submitted and what was marked correct or incorrect.',`<button class="btn ghost" onclick="go('exams')">← Back</button>`)+
  '<div class="exam-answers-summary"><div><b>'+stats.overallPercent+'%</b><span>Overall correct answers ('+stats.correct+' / '+stats.total+')</span></div><div><b>'+Number(r.percent||0)+'%</b><span>Points Score ('+Number(r.score||r.attempt?.score||0)+' / '+Number(r.total||0)+' points)</span></div><div><b>'+stats.correct+' / '+stats.total+'</b><span>Correct questions</span></div><div><b>'+stats.objectivePercent+'%</b><span>MCQ & T/F completion ('+stats.objectiveCorrect+' / '+stats.objectiveTotal+')</span></div></div>'+
  '<div class="exam-answer-review-list">'+qs.map((q,i)=>{
    const type=q.question_type==='TRUE_FALSE'?'TRUE/FALSE':(q.question_type||'MCQ');
    const manual=q.question_type==='SHORT'||q.question_type==='LONG';
    const pending=Number(q.graded)!==1;
    const state=pending?'pending':(q.is_correct?'correct':'incorrect');
    const status=pending?(manual?'Pending teacher review':'Not graded'):(q.is_correct?'✓ Correct':'✕ Incorrect');
    const answerToShow=manual?(pending?'Not graded yet':(q.teacher_correct_answer||'Correct — no correction needed')):(q.correct_answer||q.auto_correct_answer||'Correct answer was not saved');
    return '<article class="exam-answer-review '+state+'"><div class="head"><div><div class="exam-question-meta"><span class="question-number">Question '+(i+1)+'</span><span class="badge exam-type-badge">'+esc(type)+'</span></div><h3>'+esc(q.question_text)+'</h3></div><span class="answer-status">'+status+'</span></div><div class="answer-review-grid"><div class="answer-review-box"><small>Your answer</small><p>'+esc(q.answer_text||((q.question_type==='LONG'&&Number(q.image_size_bytes)>0)?'Photo answer attached':'No answer'))+'</p>'+(q.question_type==='LONG'&&Number(q.image_size_bytes)>0?'<img class="exam-review-photo" src="'+API+'/api/exams/'+Number(r.examId)+'/questions/'+q.id+'/image" alt="Your submitted answer">':'')+'</div><div class="answer-review-box"><small>'+((!manual)?'Correct answer':'Teacher answer')+'</small><p>'+esc(answerToShow)+'</p></div></div></article>';
  }).join('')+'</div>';
}
function startExamTeacherRefresh(examId,attemptId=null){
  clearInterval(window.examTeacherRefreshTimer);
  window.examTeacherRefreshTimer=null;
}
async function refreshExamReviewLive(){
  const current=S.examReview;if(!current||S.view!=='exam-review')return;
  try{
    if(current.detail){
      const d=await api('/api/admin/exams/'+current.examId+'/submissions/'+current.detail.attempt?.id,{cache:'no-store'});
      if(JSON.stringify(d)!==JSON.stringify(S.examReview?.detail)){
        S.examReview={examId:current.examId,detail:d};
        const root=$('#content');if(root)morphHtml(root,examReviewV());
      }
    }else{
      const d=await api('/api/admin/exams/'+current.examId+'/submissions',{cache:'no-store'});
      const next=d.submissions||[];
      if(JSON.stringify(next)!==JSON.stringify(S.examReview?.submissions||[])){
        S.examReview={examId:current.examId,submissions:next};
        const root=$('#content');if(root)morphHtml(root,examReviewV());
      }
    }
  }catch(e){console.warn('Live exam review update failed:',e.message)}
}
async function refreshExamAnswersLive(){
  const id=Number(S.examAnswers?.examId);if(!id||S.view!=='exam-answers')return;
  try{
    const d=await api('/api/exams/'+id+'/answers',{cache:'no-store'});
    const before=JSON.stringify(S.examAnswers?.questions||[]);
    const after=JSON.stringify(d.questions||[]);
    if(before!==after||Number(S.examAnswers?.score)!==Number(d.score)){
      S.examAnswers={...d,examId:id};
      const root=$('#content');if(root)morphHtml(root,examAnswersV());
    }
  }catch(e){console.warn('Live exam answers update failed:',e.message)}
}
async function submissions(id){try{clearInterval(window.examTeacherRefreshTimer);const d=await api('/api/admin/exams/'+id+'/submissions');S.examReview={examId:id,submissions:d.submissions||[]};S.view='exam-review';render();startExamTeacherRefresh(id);}catch(e){toast(e.message)}}
async function openExamSubmission(examId,attemptId){try{clearInterval(window.examTeacherRefreshTimer);const d=await api('/api/admin/exams/'+examId+'/submissions/'+attemptId);S.examReview={examId,detail:d};S.view='exam-review';render();startExamTeacherRefresh(examId,attemptId);}catch(e){toast(e.message)}}
function unlockExamAttempt(examId,attemptId){
  if(!confirm('Unlock this exam attempt for the student?'))return;
  api('/api/admin/exams/'+examId+'/submissions/'+attemptId+'/unlock',{method:'POST'}).then(()=>{toast('Exam unlocked');openExamSubmission(examId,attemptId)}).catch(e=>toast(e.message));
}
function examGradeModal(examId,attemptId,qid){
  const q=(S.examReview?.detail?.questions||[]).find(x=>Number(x.id)===Number(qid)); if(!q)return toast('Question not found');
  modal('<div class="exam-grade-modal"><div class="modalhead"><div><span class="eyebrow">MANUAL GRADING</span><h2>Grade Answer</h2></div><button class="close" onclick="b4Close()">×</button></div><p class="muted">Choose whether the student answer is correct. If it is incorrect, enter the correct answer so the student can see it.</p><div class="grade-answer-preview"><small>Student answer</small><div>'+esc(q.answer_text||'No answer')+'</div></div><div class="grade-actions"><button class="btn grade-correct" onclick="gradeExamAnswer('+examId+','+attemptId+','+q.id+',true)">✓ Correct</button><button class="btn grade-wrong" onclick="examWrongAnswerModal('+examId+','+attemptId+','+q.id+')">✕ Incorrect</button></div></div>');
}
function examWrongAnswerModal(examId,attemptId,qid){
  modal('<div class="exam-grade-modal"><div class="modalhead"><div><span class="eyebrow">MANUAL GRADING</span><h2>Correct Answer</h2></div><button class="close" onclick="b4Close()">×</button></div><p class="muted">Write the correct answer. This will be shown to the student.</p><form class="form" onsubmit="submitWrongGrade(event,'+examId+','+attemptId+','+qid+')"><textarea id="gradeCorrectAnswer" rows="6" required placeholder="Write the correct answer…"></textarea><button class="btn grade-wrong" type="submit">Save as Incorrect</button></form></div>');
}
async function gradeExamAnswer(examId,attemptId,qid,correct,correctAnswer=''){
  try{await api('/api/admin/exams/'+examId+'/submissions/'+attemptId+'/questions/'+qid,{method:'PATCH',body:JSON.stringify({correct,correctAnswer})});b4Close();const d=await api('/api/admin/exams/'+examId+'/submissions/'+attemptId);S.examReview={examId,detail:d};render();toast(correct?'Answer marked correct ✓':'Answer marked incorrect ✓')}catch(e){toast(e.message)}
}
async function submitWrongGrade(e,examId,attemptId,qid){e.preventDefault();const answer=$('#gradeCorrectAnswer')?.value.trim()||'';if(!answer)return toast('Write the correct answer');await gradeExamAnswer(examId,attemptId,qid,false,answer)}
async function unlockExamSubmission(examId,attemptId){
  if(!await confirmAction('Unlock this exam for the student? The student will receive a fresh attempt timer.'))return;
  try{
    await api('/api/admin/exams/'+examId+'/submissions/'+attemptId+'/unlock',{method:'POST',body:JSON.stringify({})});
    toast('Exam unlocked ✓');
    const d=await api('/api/admin/exams/'+examId+'/submissions/'+attemptId);
    S.examReview={examId,detail:d};
    render();
  }catch(e){toast(e.message)}
}
function examReviewV(){
  const r=S.examReview||{};
  if(r.detail){
    const d=r.detail,examId=Number(r.examId||0),attemptId=Number(d.attempt?.id||0);
    const securityEventNames={SCREENSHOT_ATTEMPT:'Screenshot attempt',SCREENSHOT_KEY_DETECTED:'Screenshot shortcut detected',APP_SWITCH_OR_CAPTURE:'Exam tab/browser hidden (exact cause unavailable)',FULLSCREEN_EXIT:'Full Screen exited',WINDOW_RESIZED:'Window size changed',PAGE_CLOSED_OR_RELOADED:'Exam page closed or reloaded',LEFT_EXAM:'Left exam screen'};
    const securityEventsHTML=(d.securityEvents||[]).length?'<div class="card exam-security-log"><div class="head"><h3>Exam Security Log</h3><span class="badge">'+(d.securityEvents||[]).length+' events</span></div>'+d.securityEvents.map(ev=>'<div class="item"><div class="grow"><b>'+esc(securityEventNames[ev.event_type]||ev.event_type||'Security event')+'</b><small class="muted">'+esc(ev.source||'Automatic detection')+' • '+esc(examSecurityTime(ev.created_at))+'</small></div><span class="badge screenshot-warning">Recorded</span></div>').join('')+'</div>':'<div class="card exam-security-log"><div class="head"><h3>Exam Security Log</h3></div><p class="muted">No security events were recorded for this attempt.</p></div>';
    const reviewStats=examCompletionStats(d.questions);
    return title('Submission review','Answers submitted by '+esc(d.attempt?.display_name||'Student'),`<button class="btn ghost" onclick="go('exams')">← Back</button>`+(d.attempt?.status==='LOCKED'?'<button class="btn primary" onclick="unlockExamSubmission('+examId+','+attemptId+')">🔓 Unlock</button>':'')+(Number(S.me?.is_super_admin)===1?'<button class="btn danger" onclick="deleteExamSubmission('+examId+','+attemptId+')">Delete Submission</button>':''))+
    '<div class="grid c4 review-summary"><div class="card"><small>Student</small><b>'+esc(d.attempt?.display_name||'—')+'</b>'+(Number(d.attempt?.screenshot_attempts||0)>0?'<span class="badge screenshot-warning">⚠ Screenshot attempts: '+Number(d.attempt.screenshot_attempts)+'</span>':'')+'</div><div class="card"><small>Overall correct answers</small><b>'+reviewStats.overallPercent+'%</b><small>'+reviewStats.correct+' / '+reviewStats.total+' correct</small></div><div class="card"><small>Points Score</small><b>'+Number(d.percent||0)+'%</b><small>'+Number(d.attempt?.score||0)+' / '+Number(d.total||0)+' points</small></div><div class="card"><small>Correct Questions</small><b>'+reviewStats.correct+' / '+reviewStats.total+'</b></div><div class="card"><small>MCQ & T/F completion</small><b>'+reviewStats.objectivePercent+'%</b><small>'+reviewStats.objectiveCorrect+' / '+reviewStats.objectiveTotal+' correct</small></div></div>'+
    securityEventsHTML+
    '<div class="grid review-questions">'+(d.questions||[]).map((q,i)=>{
      const manual=q.question_type==='SHORT'||q.question_type==='LONG';
      const pending=q.is_correct===null||q.is_correct===undefined;
      const type=q.question_type==='TRUE_FALSE'?'TRUE/FALSE':(q.question_type||'MCQ');
      const answer=manual?(pending?'Awaiting teacher grading':(q.teacher_correct_answer||'Correct — no correction needed')):(q.correct_answer||q.auto_correct_answer||'Correct answer was not saved');
      const result=pending?'• Awaiting teacher grading':(q.is_correct?'✓ Correct':'✕ Incorrect')+' • '+Number(q.points_awarded||0)+' / '+Number(q.points||0);
      return '<article class="card review-question"><div class="head"><div class="exam-question-meta"><span class="question-number">Question '+(i+1)+'</span><span class="badge exam-type-badge">'+esc(type)+'</span></div></div><h3>'+esc(q.question_text)+'</h3><div class="answer-block"><small>Student answer</small><p>'+esc(q.answer_text||((q.question_type==='LONG'&&Number(q.image_size_bytes)>0)?'Photo answer attached':'No answer'))+'</p>'+(q.question_type==='LONG'&&Number(q.image_size_bytes)>0?'<div class="exam-review-photo-wrap"><a class="exam-review-photo-open" href="'+API+'/api/admin/exams/'+examId+'/submissions/'+attemptId+'/questions/'+q.id+'/image" target="_blank" rel="noopener">↗ Open full image</a><a class="exam-review-photo-link" href="'+API+'/api/admin/exams/'+examId+'/submissions/'+attemptId+'/questions/'+q.id+'/image" target="_blank" rel="noopener" aria-label="Open student answer image"><img class="exam-review-photo" src="'+API+'/api/admin/exams/'+examId+'/submissions/'+attemptId+'/questions/'+q.id+'/image" alt="Student handwritten answer" loading="lazy" decoding="async"></a></div>':'')+'</div><div class="answer-block"><small>Correct answer</small><p>'+esc(answer)+'</p></div>'+ (manual?'<div class="manual-grade-panel"><div class="answer-result '+(pending?'not-graded':(q.is_correct?'correct':'incorrect'))+'">'+result+'</div><button class="btn primary" onclick="examGradeModal('+examId+','+attemptId+','+q.id+')">Grade Answer</button></div>':'<div class="answer-result '+(q.is_correct?'correct':'incorrect')+'">'+(q.is_correct?'✓ Correct':'✕ Incorrect')+' • '+Number(q.points_awarded||0)+' / '+Number(q.points||0)+'</div>')+'</article>';
    }).join('')+'</div>';;
  }
  return title('Exam submissions','Choose a student to review their full answers.',`<button class="btn ghost" onclick="go('exams')">← Back</button>`)+
  '<div class="grid review-submissions">'+(r.submissions||[]).map(x=>'<article class="card review-student"><button class="review-student-main" onclick="openExamSubmission('+r.examId+','+x.id+')"><div><b>'+esc(x.display_name)+'</b><small>'+esc(x.status||'')+'</small>'+(Number(x.screenshot_attempts||0)>0?'<span class="badge screenshot-warning">⚠ Screenshot attempts: '+Number(x.screenshot_attempts)+'</span>':'')+(Number(x.security_event_count||0)>0?'<span class="badge screenshot-warning">⚠ Security events: '+Number(x.security_event_count)+'</span>':'')+'</div><span class="badge">'+Number(x.correct_percent||0)+'%</span></button>'+(x.status==='LOCKED'?'<button class="btn primary review-unlock" onclick="unlockExamSubmission('+r.examId+','+x.id+')">🔓 Unlock</button>':'')+(Number(S.me?.is_super_admin)===1?'<button class="btn danger" onclick="deleteExamSubmission('+r.examId+','+x.id+')">Delete Submission</button>':'')+'</article>').join('')||'<div class="card empty">No submissions yet.</div>'+'</div>';
}

async function deleteExamSubmission(examId,attemptId){
  if(Number(S.me?.is_super_admin)!==1)return toast('Only Super Admin can delete submissions');
  if(!await confirmAction('Permanently delete this student submission and its saved answers? This cannot be undone.'))return;
  try{
    await api('/api/admin/exams/'+examId+'/submissions/'+attemptId,{method:'DELETE'});
    toast('Submission deleted ✓');
    const d=await api('/api/admin/exams/'+examId+'/submissions?_='+Date.now(),{cache:'no-store'});
    S.examReview={examId,submissions:d.submissions||[]};
    render();
    startExamTeacherRefresh(examId);
  }catch(e){toast(e.message)}
}

async function delAPI(path,msg){if(!await confirmAction('Are you sure?'))return;try{await api(path,{method:'DELETE'});await loadData();render();toast(msg+' ✓')}catch(e){toast(e.message)}}
let pendingSearchPerson=null;
function searchBind(){
  const input=$('#search'),box=$('#searchResults'),wrap=input?.closest('.search');
  if(!input||!box||!wrap)return;
  input.placeholder=t('search');
  let timer=0,controller=null,requestId=0,activeIndex=-1;
  let clear=wrap.querySelector('#searchClear');
  if(!clear){
    clear=document.createElement('button');clear.type='button';clear.id='searchClear';clear.className='search-clear';clear.setAttribute('aria-label','Clear search');clear.title='Clear search';clear.textContent='×';
    input.insertAdjacentElement('afterend',clear);
  }
  const hide=()=>{box.hidden=true;box.innerHTML='';activeIndex=-1;input.removeAttribute('aria-activedescendant');input.setAttribute('aria-expanded','false');};
  const showMessage=message=>{box.innerHTML='';const row=document.createElement('div');row.className='search-empty';row.textContent=message;box.append(row);box.hidden=false;input.setAttribute('aria-expanded','true');activeIndex=-1;};
  const activate=index=>{
    const rows=[...box.querySelectorAll('.search-result')];
    if(!rows.length){activeIndex=-1;return;}
    activeIndex=Math.max(0,Math.min(index,rows.length-1));
    rows.forEach((row,i)=>{row.classList.toggle('is-active',i===activeIndex);row.setAttribute('aria-selected',i===activeIndex?'true':'false');});
    rows[activeIndex].scrollIntoView({block:'nearest'});
    input.setAttribute('aria-activedescendant',rows[activeIndex].id);
  };
  const renderResults=items=>{
    box.innerHTML='';activeIndex=-1;
    if(!items.length){showMessage(S.lang==='ar'?'مفيش نتائج مطابقة. جرّب كلمة تانية.':'No matches found. Try another keyword.');return;}
    const head=document.createElement('div');head.className='search-results-head';
    const count=document.createElement('span');count.textContent=S.lang==='ar'?`تم العثور على ${items.length} نتيجة`:` ${items.length} results found`;
    const hint=document.createElement('small');hint.textContent=S.lang==='ar'?'↑ ↓ للتنقل · Enter للفتح':'↑ ↓ to navigate · Enter to open';
    head.append(count,hint);box.append(head);
    items.forEach((item,index)=>{
      const button=document.createElement('button');button.type='button';button.className='search-result';button.id='searchOption'+index;button.setAttribute('role','option');button.setAttribute('aria-selected','false');
      button.dataset.view=item.view||'';button.dataset.kind=item.kind||'';button.dataset.id=item.id||'';
      const copy=document.createElement('span');copy.className='search-result-copy';
      const title=document.createElement('strong');title.textContent=item.title||'';
      const sub=document.createElement('small');sub.textContent=item.subtitle||'';
      copy.append(title,sub);
      const tag=document.createElement('span');tag.className='search-result-tag';tag.textContent=item.label||'';
      button.append(copy,tag);box.append(button);
    });
    box.hidden=false;input.setAttribute('aria-expanded','true');
  };
  const runSearch=()=>{
    clearTimeout(timer);if(controller){controller.abort();controller=null;}
    const query=input.value.trim();clear.hidden=!query;
    if(query.length<2){hide();return;}
    showMessage(S.lang==='ar'?'جاري البحث…':'Searching…');
    timer=setTimeout(async()=>{
      const current=++requestId;controller=new AbortController();
      try{
        const data=await api('/api/search?q='+encodeURIComponent(query),{signal:controller.signal,cache:'no-store'});
        if(current!==requestId||input.value.trim()!==query)return;
        renderResults(data.results||[]);
      }catch(error){
        if(error.name==='AbortError')return;
        if(current===requestId)showMessage(S.lang==='ar'?'تعذر إتمام البحث. حاول مرة أخرى.':'Search is temporarily unavailable. Try again.');
      }
    },350);
  };
  input.addEventListener('input',runSearch);
  clear.addEventListener('click',()=>{input.value='';input.focus();clear.hidden=true;hide();});
  input.addEventListener('focus',()=>{clear.hidden=!input.value;});
  input.addEventListener('keydown',event=>{
    if(event.key==='Escape'){hide();input.blur();return;}
    if(box.hidden)return;
    if(event.key==='ArrowDown'){event.preventDefault();activate(activeIndex+1);}
    else if(event.key==='ArrowUp'){event.preventDefault();activate(activeIndex<0?box.querySelectorAll('.search-result').length-1:activeIndex-1);}
    else if(event.key==='Enter'){
      const rows=box.querySelectorAll('.search-result');const target=rows[activeIndex]||rows[0];
      if(target){event.preventDefault();target.click();}
    }
  });
  box.addEventListener('mousemove',event=>{const row=event.target.closest('.search-result');if(row)activate([...box.querySelectorAll('.search-result')].indexOf(row));});
  box.addEventListener('click',event=>{
    const button=event.target.closest('.search-result');if(!button)return;
    const view=button.dataset.view,kind=button.dataset.kind,id=Number(button.dataset.id);
    hide();input.blur();
    if(kind==='student'||kind==='teacher')pendingSearchPerson={kind,id,view};
    if(view)go(view);
    if(kind==='assignment'&&id)setTimeout(()=>openAssignment(id),80);
    else if(kind==='exam'&&id)setTimeout(()=>startExam(id),80);
  });
  document.addEventListener('click',event=>{if(!event.target.closest('.search'))hide();});
  clear.hidden=!input.value;
}
function applyTheme(){render()}
function toggleTheme(){S.theme=S.theme==='dark'?'light':'dark';localStorage.b4Theme=S.theme;if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.startViewTransition(()=>applyTheme())}else applyTheme()}
function setLang(lang){S.lang=lang==='ar'?'ar':'en';localStorage.b4Lang=S.lang;document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='ar'?'rtl':'ltr';if($('#lang span'))$('#lang span').textContent=S.lang==='ar'?'EN':'عربي';if($('#install span'))$('#install span').textContent=S.lang==='ar'?'تثبيت التطبيق':'Install App';render();if(S.lang==='ar')requestAnimationFrame(()=>applyArabicUiTranslations());}
function toggleLang(){setLang(S.lang==='ar'?'en':'ar')}
function commandCenter(){modal('<div class="modalhead"><div><span class="eyebrow">B4</span><h2>More</h2></div><button class="close" onclick="b4Close()">×</button></div><div class="more-menu"><button class="more-option" onclick="b4Close();go(\'students\')"><span class="more-icon">♙</span><span><b>Students</b><small>Class members</small></span><i>›</i></button><button class="more-option" onclick="b4Close();go(\'subjects\')"><span class="more-icon">▣</span><span><b>Subjects</b><small>Lessons and materials</small></span><i>›</i></button><button class="more-option" onclick="b4Close();go(\'schedule\')"><span class="more-icon">◫</span><span><b>Schedule</b><small>Class timetable</small></span><i>›</i></button><button class="more-option" onclick="b4Close();go(\'settings\')"><span class="more-icon">⚙</span><span><b>Settings</b><small>Account and preferences</small></span><i>›</i></button><button class="more-option" onclick="b4Close();go(\'developers\')"><span class="more-icon">⌘</span><span><b>Developers</b><small>B4 development team</small></span><i>›</i></button></div>')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)go(b.dataset.v)});
function setupMobileDockAutoHide(){
  let lastY=window.scrollY||0;
  let ticking=false;
  const update=()=>{
    ticking=false;
    if(window.innerWidth>800)return;
    const dock=document.querySelector('.mobile-dock');
    if(!dock)return;
    const side=document.querySelector('#side');
    if(side?.classList.contains('open')){
      dock.classList.add('dock-hidden');
      lastY=window.scrollY||0;
      return;
    }
    const y=window.scrollY||0;
    const nearTop=y<40;
    const nearBottom=(window.innerHeight+y)>=document.documentElement.scrollHeight-80;
    if(nearTop || nearBottom || y<lastY) dock.classList.remove('dock-hidden');
    else if(y>lastY+8) dock.classList.add('dock-hidden');
    lastY=y;
  };
  window.addEventListener('scroll',()=>{
    if(!ticking){ticking=true;requestAnimationFrame(update)}
  },{passive:true});
  window.addEventListener('resize',update);
  update();
}
function cancelReply(){window.replyTo=null;const i=$('#chatInput');if(i){i.value='';i.placeholder='Write a message...'}close()}
window.addEventListener('beforeunload',()=>clearInterval(window.examTimer));
startSiteLockWatcher();
document.addEventListener('DOMContentLoaded',async()=>{
const params=new URLSearchParams(location.search);const accountLinkToken=params.get('account-link');if(accountLinkToken){const clean=new URL(location.href);clean.searchParams.delete('account-link');history.replaceState(history.state||{},'',clean.pathname+clean.search+clean.hash);try{await api('/api/auth/account-link/'+encodeURIComponent(accountLinkToken),{method:'POST'});toast('Account access granted ✓')}catch(e){toast(e.message||'This account link is invalid, expired, or already used')}}const route=b4ReadRoute(location.pathname);const requestedView=params.get('view')||route.view;const requestedId=Number(params.get('id')||route.id||0);const requestedExamId=Number(params.get('exam')||route.examId||((requestedView==='exams')?requestedId:0)||0);if(requestedExamId){const cleanUrl=new URL(location.href);cleanUrl.searchParams.delete('exam');cleanUrl.searchParams.delete('view');cleanUrl.searchParams.delete('id');history.replaceState(history.state||{},'',cleanUrl.pathname+cleanUrl.search+cleanUrl.hash)}const restoredView=window.b4RestoreView?.();if(['dashboard','students','teachers','subjects','subject','schedule','assignments','resources','exams','announcements','chat','ai','teacherChat','admin','teacherCenter','settings','reportBug','developers','admin:reports','admin:accounts','admin:permissions','admin:roles','admin:students','admin:teachers','admin:subjects','admin:schedule','admin:keys','admin:badges','admin:admins','admin:logs','admin:site','teacher:exam-logs'].includes(requestedView))S.view=requestedView;else if(restoredView)S.view=restoredView;if(S.view==='subject'&&requestedId)S.subjectId=requestedId;
// Establish the current page as the starting point, then restore prior in-app views on browser Back.
history.replaceState({...(history.state||{}),b4View:S.view},'',location.href);
window.addEventListener('popstate',event=>{
  if($('#back')?.classList.contains('show')){close(true);return}
  const route=b4ReadRoute(location.pathname);
  const target=typeof event.state?.b4View==='string'?event.state.b4View:route.view;
  if(typeof target!=='string')return;
  if(target==='subject'&&route.id)S.subjectId=route.id;
  if(S.view==='exam-run'&&target!=='exam-run'&&isExamCameraCaptureActive()){
    history.pushState({...(history.state||{}),b4View:'exam-run'},'',location.href);
    return;
  }
  if(S.view==='exam-run'&&target!=='exam-run'&&!window.examExitAllowed)lockActiveExam('LEFT_EXAM');
  window.b4HandlingPopState=true;
  try{S.view=target;window.b4SaveView?.(target);render();window.scrollTo({top:0,behavior:'smooth'});}
  finally{window.b4HandlingPopState=false;}
});
setupMobileDockAutoHide();showInitialSkeleton();document.documentElement.dataset.theme=S.theme;document.documentElement.classList.toggle('dark',S.theme==='dark');$('#lang').onclick=toggleLang;$('#install').onclick=installB4;$('#mobile').onclick=()=>$('#side').classList.toggle('open');document.addEventListener('click',e=>{if(window.innerWidth<=800){const side=$('#side');if(side?.classList.contains('open')&&!side.contains(e.target)&&!e.target.closest('#mobile'))side.classList.remove('open')}});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&window.innerWidth<=800)$('#side')?.classList.remove('open')});$('#ai').onclick=aiModal;$('#bell').onclick=openNotifications;$('#mobileAlerts').onclick=openNotifications;$('#profile').onclick=()=>S.me?go('settings'):loginModal();searchBind();await loadMe();if(requestedView&&requestedId&&requestedView==='assignments')setTimeout(()=>openAssignment(requestedId),120);if(requestedExamId)setTimeout(()=>startExam(requestedExamId),120);startAssignmentCountdown()});


/* ===== PREMIUM CUSTOM CURSOR ===== */
(function(){
  if(!window.matchMedia||!window.matchMedia('(pointer:fine)').matches)return;

  const ring=document.createElement('div');
  const dot=document.createElement('div');
  const trail=document.createElement('div');
  ring.className='b4-cursor-ring';
  dot.className='b4-cursor-dot';
  trail.className='b4-cursor-trail';
  document.body.append(ring,trail,dot);

  let x=-100,y=-100,rx=-100,ry=-100,tx=-100,ty=-100;
  let inside=false,raf=0,scrollTimer=0;

  const setPos=(el,px,py)=>{
    el.style.transform=`translate3d(${px}px,${py}px,0)`;
  };

  const frame=()=>{
    rx+=(x-rx)*.28;
    ry+=(y-ry)*.28;
    tx+=(x-tx)*.12;
    ty+=(y-ty)*.12;

    setPos(ring,rx,ry);
    setPos(dot,x,y);
    setPos(trail,tx,ty);
    raf=requestAnimationFrame(frame);
  };

  const isScrollbar=e=>{
    const el=document.elementFromPoint(e.clientX,e.clientY);
    if(!el)return false;
    let n=el;
    while(n&&n!==document.body){
      const r=n.getBoundingClientRect();
      if(n.scrollHeight>n.clientHeight+2 && e.clientX>=r.right-10 && e.clientX<=r.right+2)return true;
      if(n.scrollWidth>n.clientWidth+2 && e.clientY>=r.bottom-10 && e.clientY<=r.bottom+2)return true;
      n=n.parentElement;
    }
    return false;
  };

  const update=e=>{
    x=e.clientX;
    y=e.clientY;
    if(!inside){
      inside=true;
      rx=tx=x;
      ry=ty=y;
      document.body.classList.add('b4-cursor-ready');
    }

    const target=e.target?.closest?.('button,a,[role="button"],input,textarea,select,label,.clickable');
    const overScrollbar=isScrollbar(e);

    /* Native scrollbar cursors cannot always be styled by ::-webkit-scrollbar,
       so keep the document in cursor:none mode while the pointer is over it. */
    document.documentElement.classList.toggle('b4-no-native-cursor',overScrollbar);

    /* Scrollbar behaves like a normal interactive/hover target. */
    document.body.classList.toggle('b4-cursor-hover',!!target||overScrollbar);
  };

  const enter=e=>{
    inside=true;
    x=rx=tx=e.clientX;
    y=ry=ty=e.clientY;
    document.body.classList.remove('b4-cursor-out');
    document.body.classList.add('b4-cursor-ready');
    update(e);
  };

  const leave=e=>{
    inside=false;
    document.documentElement.classList.remove('b4-no-native-cursor');
    document.body.classList.remove('b4-cursor-ready','b4-cursor-hover','b4-cursor-click','b4-cursor-scroll');
    document.body.classList.add('b4-cursor-out');
  };

  document.addEventListener('pointerenter',enter,{passive:true});
  document.addEventListener('pointermove',update,{passive:true});
  document.addEventListener('pointerleave',leave,{passive:true});

  /* Wheel scrolling changes the cursor into a vertical scrolling shape. */
  document.addEventListener('wheel',()=>{
    document.body.classList.add('b4-cursor-scroll');
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(()=>document.body.classList.remove('b4-cursor-scroll'),480);
  },{passive:true});

  document.addEventListener('pointerdown',()=>{
    document.body.classList.add('b4-cursor-click');
    clearTimeout(window.__b4CursorClick);
    window.__b4CursorClick=setTimeout(()=>document.body.classList.remove('b4-cursor-click'),220);
  },{passive:true});

  window.addEventListener('blur',()=>{
    inside=false;
    document.body.classList.remove('b4-cursor-ready','b4-cursor-hover','b4-cursor-click','b4-cursor-scroll');
    document.body.classList.add('b4-cursor-out');
  });

  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      document.documentElement.classList.remove('b4-no-native-cursor');
      document.body.classList.remove('b4-cursor-ready','b4-cursor-hover','b4-cursor-click','b4-cursor-scroll');
      document.body.classList.add('b4-cursor-out');
    }else{
      document.body.classList.add('b4-cursor-out');
    }
  });

  frame();
})();

/* ===== CUSTOM NAV SCROLLBAR ===== */
(function(){
  const init=()=>{
    const nav=document.querySelector('nav#nav');
    if(!nav||nav.dataset.customScrollbar==='1')return;
    nav.dataset.customScrollbar='1';

    const bar=document.createElement('div');
    const thumb=document.createElement('div');
    bar.className='b4-custom-scrollbar';
    thumb.className='b4-custom-scrollbar-thumb';
    bar.appendChild(thumb);
    nav.appendChild(bar);

    let dragging=false,offset=0;

    const update=()=>{
      const max=nav.scrollHeight-nav.clientHeight;
      if(max<=1){bar.classList.remove('visible');return}
      bar.classList.add('visible');
      const h=bar.clientHeight;
      const min=28;
      const th=Math.max(min,(nav.clientHeight/nav.scrollHeight)*h);
      const travel=Math.max(1,h-th);
      const top=(nav.scrollTop/max)*travel;
      thumb.style.height=th+'px';
      thumb.style.transform=`translate3d(0,${top}px,0)`;
    };

    const start=e=>{
      dragging=true;
      const r=thumb.getBoundingClientRect();
      offset=e.clientY-r.top;
      document.body.classList.add('b4-cursor-scrollbar-drag');
      e.preventDefault();
    };

    const move=e=>{
      if(!dragging)return;
      const r=bar.getBoundingClientRect();
      const th=thumb.offsetHeight;
      const travel=Math.max(1,r.height-th);
      const pos=Math.max(0,Math.min(travel,e.clientY-r.top-offset));
      const max=nav.scrollHeight-nav.clientHeight;
      nav.scrollTop=(pos/travel)*max;
    };

    const stop=()=>{
      if(!dragging)return;
      dragging=false;
      document.body.classList.remove('b4-cursor-scrollbar-drag');
    };

    thumb.addEventListener('pointerdown',start);
    document.addEventListener('pointermove',move,{passive:false});
    document.addEventListener('pointerup',stop,{passive:true});
    nav.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update,{passive:true});

    bar.addEventListener('pointerdown',e=>{
      if(e.target===thumb)return;
      const r=bar.getBoundingClientRect();
      const max=nav.scrollHeight-nav.clientHeight;
      nav.scrollTop=Math.max(0,Math.min(max,((e.clientY-r.top)/r.height)*nav.scrollHeight-nav.clientHeight/2));
    });

    update();
    new MutationObserver(update).observe(nav,{childList:true,subtree:true});
  };

  init();
  new MutationObserver(init).observe(document.body,{childList:true,subtree:true});
})();

/* ===== FORCE NATIVE POINTER OFF ===== */
(function(){
  if(!window.matchMedia || !window.matchMedia('(pointer:fine)').matches)return;
  const style=document.createElement('style');
  style.id='b4-force-no-native-pointer';
  style.textContent=`
    html,html *,body,body *{cursor:none!important}
    ::-webkit-scrollbar,::-webkit-scrollbar-thumb,::-webkit-scrollbar-track{cursor:none!important}
  `;
  document.head.appendChild(style);
  document.documentElement.style.cursor='none';
  document.body.style.cursor='none';
})();

/* ===== TRANSPARENT NATIVE POINTER FALLBACK ===== */
(function(){
  if(!window.matchMedia||!window.matchMedia('(pointer:fine)').matches)return;
  const transparentCursor="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1' viewBox='0 0 1 1'%3E%3Crect width='1' height='1' fill='transparent'/%3E%3C/svg%3E\") 0 0, none";
  const apply=()=>{
    document.documentElement.style.setProperty('cursor',transparentCursor,'important');
    document.body.style.setProperty('cursor',transparentCursor,'important');
  };
  apply();
  new MutationObserver(apply).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class']});
})();


/* ===== FINAL CURSOR EDGE FIX ===== */
(function(){
  if(!window.matchMedia || !window.matchMedia('(pointer:fine)').matches)return;

  const setup=()=>{
    const nav=document.querySelector('nav#nav');
    if(!nav || nav.dataset.edgeDragFix==='1')return;
    nav.dataset.edgeDragFix='1';

    let dragging=false;
    let startY=0;
    let startScroll=0;

    const isRightEdge=e=>{
      const r=nav.getBoundingClientRect();
      return e.clientX>=r.right-18 && e.clientX<=r.right+2 &&
             e.clientY>=r.top && e.clientY<=r.bottom;
    };

    nav.addEventListener('pointerdown',e=>{
      if(!isRightEdge(e))return;
      dragging=true;
      startY=e.clientY;
      startScroll=nav.scrollTop;
      nav.setPointerCapture?.(e.pointerId);
      document.body.classList.add('b4-cursor-scrollbar-drag');
      e.preventDefault();
    },{passive:false});

    nav.addEventListener('pointermove',e=>{
      if(!dragging)return;
      const max=Math.max(0,nav.scrollHeight-nav.clientHeight);
      const track=Math.max(1,nav.clientHeight);
      nav.scrollTop=Math.max(0,Math.min(max,startScroll+((e.clientY-startY)/track)*nav.scrollHeight));
      e.preventDefault();
    },{passive:false});

    const stop=()=>{
      if(!dragging)return;
      dragging=false;
      document.body.classList.remove('b4-cursor-scrollbar-drag');
    };
    nav.addEventListener('pointerup',stop,{passive:true});
    nav.addEventListener('pointercancel',stop,{passive:true});
    window.addEventListener('blur',stop,{passive:true});
  };

  setup();
  new MutationObserver(setup).observe(document.body,{childList:true,subtree:true});
})();


/* ===== HARD TRANSPARENT POINTER FIX V2 ===== */
(function(){
  if(!window.matchMedia || !window.matchMedia('(pointer:fine)').matches)return;
  const transparent='url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=") 0 0, auto';
  const force=()=>{
    document.documentElement.style.setProperty('cursor',transparent,'important');
    document.body.style.setProperty('cursor',transparent,'important');
  };
  force();
  window.addEventListener('pageshow',force,{passive:true});
  window.addEventListener('focus',force,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)force()},{passive:true});
})();


/* ===== B4 FULL CUSTOM PICKERS: CALENDAR, TIME, SELECTS ===== */
(function(){
  const $one=(root,sel)=>root.querySelector(sel);
  const pad=n=>String(n).padStart(2,'0');
  // Preserve uncommitted edits when the picker or its parent form is closed.
  const pickerDrafts=new Map();
  const draftKey=input=>input.id||input.name||input.dataset.b4DraftKey||(input.dataset.b4DraftKey='picker-'+Math.random().toString(36).slice(2));
  const hour12=h=>h%12||12;
  const from12=(h,pm)=>(h%12)+(pm?12:0);
  const isRTL=()=>document.documentElement.dir==='rtl'||document.body.classList.contains('ar');
  const theme=()=>document.documentElement.dataset.theme||document.body.dataset.theme||(document.documentElement.classList.contains('dark')||document.body.classList.contains('dark')?'dark':'light');
  const monthNames=()=>new Intl.DateTimeFormat(S.lang==='ar'?'ar-EG':'en-US',{month:'long'}); 
  const dateLabel=(iso,withTime)=>{
    if(!iso)return S.lang==='ar'?'اختار التاريخ':'Choose date';
    const d=new Date(iso.length===10?iso+'T12:00:00':iso);
    if(Number.isNaN(d.getTime()))return iso;
    const date=new Intl.DateTimeFormat(S.lang==='ar'?'ar-EG':'en-GB',{day:'2-digit',month:'short',year:'numeric'}).format(d);
    return withTime?date+' · '+hour12(d.getHours())+':'+pad(d.getMinutes())+' '+(d.getHours()>=12?'PM':'AM'):date;
  };
  const timeLabel=iso=>{
    if(!iso)return S.lang==='ar'?'اختار الوقت':'Choose time';
    const p=iso.split(':'),h=Number(p[0]||0);return hour12(h)+':'+(p[1]||'00')+' '+(h>=12?'PM':'AM');
  };
  function emit(input){
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function removePopup(){document.querySelectorAll('.b4-picker-popover,.b4-select-menu').forEach(x=>x.remove());document.querySelectorAll('.b4-picker-open,.b4-select-open').forEach(x=>x.classList.remove('b4-picker-open','b4-select-open'));}
  function positionPopup(pop,anchor){
    const r=anchor.getBoundingClientRect(),gap=8;
    pop.style.visibility='hidden';pop.style.removeProperty('display');
    const w=Math.min(Math.max(pop.offsetWidth,260),window.innerWidth-24);
    pop.style.width=w+'px';
    const h=pop.offsetHeight;
    let left=Math.max(12,Math.min(window.innerWidth-w-12,isRTL()?r.right-w:r.left));
    let top=r.bottom+gap;
    if(top+h>window.innerHeight-12&&r.top-h-gap>12)top=r.top-h-gap;
    top=Math.max(12,Math.min(top,window.innerHeight-h-12));
    pop.style.left=left+'px';pop.style.top=top+'px';pop.style.visibility='visible';
  }
  function enhanceDate(input){
    if(input.dataset.b4Picker==='1')return;
    const type=input.type;
    if(!['date','datetime-local','time'].includes(type))return;
    input.dataset.b4Picker='1';input.dataset.b4NativeType=type;
    const wrap=document.createElement('div');wrap.className='b4-date-wrap';wrap.dataset.kind=type;
    input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
    input.classList.add('b4-date-source');
    input.setAttribute('aria-hidden','true');input.tabIndex=-1;
    const button=document.createElement('button');button.type='button';button.className='b4-date-trigger';button.setAttribute('aria-haspopup','dialog');
    button.innerHTML='<span class="b4-date-icon" aria-hidden="true">'+(type==='time'?'◷':'▦')+'</span><span class="b4-date-value"></span><span class="b4-date-chevron">⌄</span>';
    wrap.appendChild(button);
    const valueNode=button.querySelector('.b4-date-value');
    const refresh=()=>{valueNode.textContent=type==='time'?timeLabel(input.value):dateLabel(input.value,type==='datetime-local');button.classList.toggle('is-empty',!input.value);button.setAttribute('aria-label',valueNode.textContent)};
    refresh();
    input.addEventListener('change',refresh);
    const close=()=>{document.querySelectorAll('.b4-picker-popover').forEach(x=>x.remove());button.classList.remove('b4-picker-open')};
    button.addEventListener('click',()=>{
      const existing=document.querySelector('.b4-picker-popover');
      if(existing&&button.classList.contains('b4-picker-open')){close();return}
      removePopup();button.classList.add('b4-picker-open');
      const current=input.value||'',key=draftKey(input),saved=pickerDrafts.get(key);
      let date=current?(type==='time'?new Date():new Date(current.length===10?current+'T12:00:00':current)):new Date();
      if(Number.isNaN(date.getTime()))date=new Date();
      let year=saved?.year??date.getFullYear(),month=saved?.month??date.getMonth(),selectedDate=saved?.selectedDate??(current?(type==='time'?'':current.slice(0,10)):(type==='datetime-local'?date.getFullYear()+'-'+pad(date.getMonth()+1)+'-'+pad(date.getDate()):''));
      let hour=saved?.hour??(current&&type!=='date'?Number((type==='time'?current:current.slice(11,16)).slice(0,2)):date.getHours());
      let minute=saved?.minute??(current&&type!=='date'?Number((type==='time'?current:current.slice(11,16)).slice(3,5)):Math.ceil(date.getMinutes()/5)*5%60);
      const saveDraft=()=>pickerDrafts.set(key,{year,month,selectedDate,hour,minute});
      const pop=document.createElement('div');pop.className='b4-picker-popover';pop.setAttribute('role','dialog');pop.setAttribute('aria-label',type==='time'?'Time picker':'Date and time picker');pop.addEventListener('click',e=>e.stopPropagation());
      const render=()=>{
        const first=new Date(year,month,1),start=first.getDay(),days=new Date(year,month+1,0).getDate();
        const week=S.lang==='ar'?['ح','ن','ث','ر','خ','ج','س']:['Su','Mo','Tu','We','Th','Fr','Sa'];
        const title=new Intl.DateTimeFormat(S.lang==='ar'?'ar-EG':'en-US',{month:'long',year:'numeric'}).format(first);
        const calendar=type==='time'?'':('<div class="b4-cal-head"><button type="button" class="b4-cal-nav year-nav" data-year="-1" aria-label="Previous year">«</button><button type="button" class="b4-cal-nav" data-month="-1" aria-label="Previous month"><span aria-hidden="true">‹</span></button><b>'+title+'</b><button type="button" class="b4-cal-nav" data-month="1" aria-label="Next month"><span aria-hidden="true">›</span></button><button type="button" class="b4-cal-nav year-nav" data-year="1" aria-label="Next year">»</button></div><div class="b4-cal-week">'+week.map(x=>'<span>'+x+'</span>').join('')+'</div><div class="b4-cal-days">'+Array.from({length:42},(_,i)=>{const day=i-start+1;if(day<1||day>days)return '<span class="b4-cal-blank"></span>';const iso=year+'-'+pad(month+1)+'-'+pad(day);return '<button type="button" class="b4-cal-day'+(iso===selectedDate?' selected':'')+(iso===new Date().getFullYear()+'-'+pad(new Date().getMonth()+1)+'-'+pad(new Date().getDate())?' today':'')+'" data-day="'+iso+'">'+day+'</button>'}).join('')+'</div>');
        const time=(type==='date'?'':'<div class="b4-time-block"><div class="b4-time-title">'+(S.lang==='ar'?'الوقت':'Time')+'</div><div class="b4-time-controls"><div class="b4-time-unit"><button type="button" data-time="hour" data-step="1" aria-label="Increase hour"><span aria-hidden="true">▲</span></button><input aria-label="Hour" class="b4-time-hour" type="number" min="1" max="12" value="'+pad(hour12(hour))+'"><button type="button" data-time="hour" data-step="-1" aria-label="Decrease hour"><span aria-hidden="true">▼</span></button></div><span class="b4-time-colon">:</span><div class="b4-time-unit"><button type="button" data-time="minute" data-step="5" aria-label="Increase minute"><span aria-hidden="true">▲</span></button><input aria-label="Minute" class="b4-time-minute" type="number" min="0" max="59" step="1" value="'+pad(minute)+'"><button type="button" data-time="minute" data-step="-5" aria-label="Decrease minute"><span aria-hidden="true">▼</span></button></div><button type="button" class="b4-time-ampm" aria-label="Toggle AM or PM">'+(hour>=12?'PM':'AM')+'</button></div></div>');
        pop.innerHTML=calendar+time+'<div class="b4-picker-actions"><button type="button" class="b4-picker-clear">'+(S.lang==='ar'?'مسح':'Clear')+'</button><span></span><button type="button" class="b4-picker-today">'+(S.lang==='ar'?'الآن':'Now')+'</button><button type="button" class="b4-picker-done">'+(S.lang==='ar'?'تم':'Done')+'</button></div>';
        pop.querySelectorAll('[data-month]').forEach(b=>b.addEventListener('click',()=>{month+=Number(b.dataset.month);if(month<0){month=11;year--}if(month>11){month=0;year++}saveDraft();render()}));
        pop.querySelectorAll('[data-year]').forEach(b=>b.addEventListener('click',()=>{year+=Number(b.dataset.year);saveDraft();render()}));
        pop.querySelectorAll('[data-day]').forEach(b=>b.addEventListener('click',()=>{selectedDate=b.dataset.day;saveDraft();if(type==='date'){input.value=selectedDate;pickerDrafts.delete(key);emit(input);close()}else{pop.querySelectorAll('[data-day]').forEach(x=>x.classList.toggle('selected',x===b))}}));
        pop.querySelectorAll('[data-time]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.time,step=Number(b.dataset.step);if(k==='hour')hour=(hour+step+24)%24;else minute=(minute+step+60)%60;saveDraft();render()}));
        pop.querySelector('.b4-time-hour')?.addEventListener('change',e=>{const v=Math.max(1,Math.min(12,Number(e.target.value)||12));hour=from12(v,hour>=12);e.target.value=pad(v);saveDraft()});
        pop.querySelector('.b4-time-minute')?.addEventListener('change',e=>{minute=Math.max(0,Math.min(59,Number(e.target.value)||0));e.target.value=pad(minute);saveDraft()});
        pop.querySelector('.b4-time-ampm')?.addEventListener('click',()=>{hour=(hour+12)%24;saveDraft();render()});
        pop.querySelector('.b4-picker-clear').addEventListener('click',()=>{input.value='';pickerDrafts.delete(key);emit(input);close()});
        pop.querySelector('.b4-picker-today').addEventListener('click',()=>{const now=new Date();year=now.getFullYear();month=now.getMonth();selectedDate=year+'-'+pad(month+1)+'-'+pad(now.getDate());hour=now.getHours();minute=now.getMinutes();saveDraft();if(type==='date'){input.value=selectedDate;pickerDrafts.delete(key);emit(input);close()}else{render()}});
        pop.querySelector('.b4-picker-done').addEventListener('click',()=>{
          if(type==='time')input.value=pad(hour)+':'+pad(minute);
          else if(type==='datetime-local')input.value=(selectedDate||year+'-'+pad(month+1)+'-'+pad(date.getDate()))+'T'+pad(hour)+':'+pad(minute);
          pickerDrafts.delete(key);emit(input);close();
        });
      };
      document.body.appendChild(pop);render();positionPopup(pop,button);
    });
    input.addEventListener('input',refresh);
  }
  function enhanceNumberInput(input){
    if(input.dataset.b4Number==='1'||input.type!=='number')return;
    input.dataset.b4Number='1';
    const wrap=document.createElement('div');wrap.className='b4-number-wrap';
    input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);input.classList.add('b4-number-source');
    const controls=document.createElement('span');controls.className='b4-number-controls';
    controls.innerHTML='<button type="button" class="b4-number-step" data-step="1" aria-label="Increase value"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 12 5-5 5 5"/></svg></button><button type="button" class="b4-number-step" data-step="-1" aria-label="Decrease value"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></button>';
    wrap.appendChild(controls);
    controls.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();if(input.disabled||input.readOnly)return;
      const step=Number(input.step)>0?Number(input.step):1;
      const min=input.min!==''?Number(input.min):-Infinity,max=input.max!==''?Number(input.max):Infinity;
      let value=input.value===''?(btn.dataset.step==='1'?(Number.isFinite(min)?min:0):(Number.isFinite(max)?max:0)):Number(input.value);
      value=Math.max(min,Math.min(max,value+Number(btn.dataset.step)*step));
      const decimals=(String(input.step).split('.')[1]||'').length;
      input.value=String(Number(value.toFixed(Math.min(8,decimals+2))));
      emit(input);sync();
    }));
    const sync=()=>{controls.querySelectorAll('button').forEach(b=>b.disabled=input.disabled||input.readOnly||(b.dataset.step==='-1'&&input.value!==''&&Number(input.value)<=Number(input.min||-Infinity))||(b.dataset.step==='1'&&input.value!==''&&Number(input.value)>=Number(input.max||Infinity)))};
    input.addEventListener('input',sync);input.addEventListener('change',sync);sync();
  }
  function enhanceSelect(select){
    if(select.dataset.b4Select==='1'||select.multiple||select.size>1)return;
    select.dataset.b4Select='1';
    const wrap=document.createElement('div');wrap.className='b4-select-wrap';
    select.parentNode.insertBefore(wrap,select);wrap.appendChild(select);select.classList.add('b4-select-source');
    const button=document.createElement('button');button.type='button';button.className='b4-select-trigger';button.setAttribute('aria-haspopup','listbox');
    button.innerHTML='<span class="b4-select-label"></span><span class="b4-select-chevron">⌄</span>';wrap.appendChild(button);
    const label=button.querySelector('.b4-select-label');
    const refresh=()=>{const o=select.options[select.selectedIndex];label.textContent=o?o.textContent.trim():(S.lang==='ar'?'اختار':'Choose');button.classList.toggle('is-empty',!select.value);button.disabled=select.disabled;wrap.hidden=select.hidden;};
    refresh();select.addEventListener('change',refresh);
    button.addEventListener('click',()=>{
      const old=document.querySelector('.b4-select-menu');if(old&&button.classList.contains('b4-select-open')){removePopup();return}
      removePopup();
      const menu=document.createElement('div');menu.className='b4-select-menu';menu.setAttribute('role','listbox');menu.addEventListener('click',e=>e.stopPropagation());
      const build=()=>{
        menu.innerHTML='';
        Array.from(select.options).forEach((o,i)=>{
          if(o.hidden)return;
          const opt=document.createElement('button');opt.type='button';opt.className='b4-select-option'+(o.selected?' selected':'')+(o.disabled?' disabled':'');opt.textContent=o.textContent.trim();opt.disabled=o.disabled;opt.setAttribute('role','option');opt.setAttribute('aria-selected',o.selected?'true':'false');
          opt.addEventListener('click',()=>{select.selectedIndex=i;emit(select);removePopup();button.focus()});menu.appendChild(opt);
        });
      };
      build();document.body.appendChild(menu);menu.classList.add('b4-select-menu');positionPopup(menu,button);button.classList.add('b4-select-open');
      menu.addEventListener('keydown',e=>{if(e.key==='Escape'){removePopup();button.focus()}});
    });
  }
  function enhanceAll(root=document){
    root.querySelectorAll?.('input[type="date"],input[type="datetime-local"],input[type="time"]').forEach(enhanceDate);
    root.querySelectorAll?.('select').forEach(enhanceSelect);
    root.querySelectorAll?.('input[type="number"]').forEach(enhanceNumberInput);
  }
  document.addEventListener('click',e=>{
    if(!e.target.closest('.b4-picker-popover,.b4-date-wrap,.b4-select-menu,.b4-select-wrap'))removePopup();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')removePopup()});
  window.addEventListener('resize',()=>{document.querySelectorAll('.b4-picker-popover,.b4-select-menu').forEach(pop=>{const anchor=document.querySelector('.b4-picker-open,.b4-select-open');if(anchor)positionPopup(pop,anchor)})});
  window.addEventListener('scroll',()=>{document.querySelectorAll('.b4-picker-popover,.b4-select-menu').forEach(pop=>{const anchor=document.querySelector('.b4-picker-open,.b4-select-open');if(anchor)positionPopup(pop,anchor)})},{passive:true,capture:true});
  enhanceAll();
  new MutationObserver(records=>records.forEach(r=>{if(r.type==='attributes'&&r.target.matches?.('select[data-b4-select="1"]')){const w=r.target.closest('.b4-select-wrap');if(w){w.hidden=r.target.hidden;const b=w.querySelector('.b4-select-trigger');if(b)b.disabled=r.target.disabled;}return}r.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches?.('input[type="date"],input[type="datetime-local"],input[type="time"],input[type="number"],select'))enhanceAll(n.parentNode||document);else enhanceAll(n)}})})).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled']});
  window.B4RefreshCustomControls=enhanceAll;
  new MutationObserver(()=>applySuperAdminCrown()).observe(document.body,{childList:true,subtree:true,characterData:true});
})();

// Persist the current B4 view and scroll position through a refresh in the same tab.
(function(){
  const viewKey='b4:current-view';
  const scrollKey='b4:scroll:'+location.pathname+location.search;
  const valid=new Set(['dashboard','students','teachers','subjects','subject','schedule','assignments','resources','exams','announcements','chat','teacherChat','admin','teacherCenter','settings','reportBug','developers','admin:reports','admin:accounts','admin:permissions','admin:roles','admin:students','admin:teachers','admin:subjects','admin:schedule','admin:keys','admin:badges','admin:admins','admin:logs','teacher:exam-logs','admin:site']);
  window.b4RestoreView=()=>{try{const saved=sessionStorage.getItem(viewKey);if(saved&&valid.has(saved))return saved}catch(_){}return null};
  window.b4SaveView=view=>{try{if(valid.has(view))sessionStorage.setItem(viewKey,view)}catch(_){}};
  let savedY=null;try{const y=sessionStorage.getItem(scrollKey);if(y!==null)savedY=Number(y)}catch(_){}
  const save=()=>{try{sessionStorage.setItem(scrollKey,String(window.scrollY||window.pageYOffset||0))}catch(_){}};
  window.addEventListener('scroll',save,{passive:true});
  window.addEventListener('pagehide',save);
  window.addEventListener('load',()=>{if(savedY!==null&&Number.isFinite(savedY)){const restore=()=>window.scrollTo(0,savedY);requestAnimationFrame(()=>requestAnimationFrame(restore));setTimeout(restore,180)}},{once:true});
})();


// Public Super Admin identity lets guests and every signed-in account render the same crown.
(async function loadPublicSuperAdminIdentity(){
  try{
    const response=await fetch('/api/public/super-admin',{credentials:'same-origin',cache:'no-store'});
    if(!response.ok)return;
    const data=await response.json();
    window.B4_PUBLIC_SUPER_ADMIN=data.user||null;
    applySuperAdminCrown();
  }catch(error){console.warn('Could not load public Super Admin identity:',error.message)}
})();
