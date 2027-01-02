/* ==========================================================================
   دراسات الحالة الموثّقة — صفحة المحور /case-studies/ وصفحات الحالات تحتها.

   الفرق بين هذا الملف وbuild/ransomware-cases.js هو الفرق كله:
     - ransomware-cases.js: ستّ حالات توضيحية مركّبة، بلا عميل حقيقي، موسومة
       بذلك في الصفحة والبطاقة والمخطّط.
     - هذا الملف: عمل حقيقي نفّذه الفريق، بنصّ العميل وأرقامه ولقطاته
       (مستند «Case Study - Data Recovery»، ديسمبر 2026).
   المحور يعرض المجموعتين في قسمين منفصلين بعنوانين مختلفين، فلا تُقرأ حالة
   مركّبة على أنها «من مشاريع عملائنا» — وهو عنوان الصفحة.

   ⚠️ لا يُضاف هنا رقم أو مدة أو اسم أو نتيجة ليست في مادة العميل. كل رقم في
   هذا الملف مأخوذ من المستند أو مقروء في لقطاته (43,380 objects · Version: 0 ·
   Extension: .rox · AES). وما لا يقطع به المستند يبقى غير مقطوع به هنا:
   مدخل الفيروس «برنامج مقرصن أو RDP» احتمالان، لا تشخيص.

   اللقطات بمواضعها في الصفحة: hero (إلزامية، وهي صورة البطاقة أيضًا)،
   وchallenge وpath وoutcome اختيارية. w/h أبعاد المشتقّ الأعرض (848) — تُكتب في
   <img> فلا تزيح الصورة شيئًا حين تصل (CLS = 0).

   روابط داخل النصّ: [نصّ](rw:<slug>) لصفحة في قسم الفدية، و[نصّ](blog:<slug>)
   لمقال في المدونة بلغة الصفحة، و[نصّ](hub) للمحور.
   يحلّها caseRich() في generate.js لكل لغة، واختبار «every internal link
   resolves» يُفشل البناء إن انكسر أحدها.

   ‎U+200E قبل ‎.rox في النصّ العربي مقصود: النقطة محرف محايد، وبعد كلمة عربية
   تأخذ اتجاه السطر فتُعرض «rox.». العلامة غير المرئية تُبقيها ‎.rox.
   ========================================================================== */
"use strict";

const hub = {
  ar: {
    metaTitle: "دراسات حالة استعادة البيانات في السعودية | من الصفر إلى الواحد",
    metaDesc: "حالات استعادة بيانات موثّقة من مختبرنا في الرياض: ما تأثّر، وما جُرّب قبل الوصول إلينا، ومسار العمل، وما استُعيد فعلًا — مع أمثلة توضيحية حسب القطاع.",
    crumb: "دراسات الحالة",
    eyebrow: "دراسات الحالة",
    title: "دراسات حالة استعادة البيانات",
    lead: "تعرّف على أبرز مشاريع استعادة البيانات لعملائنا في السعودية: ماذا حدث، وماذا جُرّب قبل الوصول إلينا، وكيف عملنا، وما الذي عاد فعلًا.",
    statsLabel: "الخبرة ونسب النجاح",
    firstStepsBtn: "ماذا أفعل الآن؟",
    portalLink: "كل دراسات الحالة، ومنها حالات موثّقة من عملائنا",
    all: "كل دراسات الحالة",
    /* مدخل الرئيسية */
    home: {
      eyebrow: "دراسات الحالة",
      title: "شاهد كيف عملنا على حالة حقيقية",
      note: "ماذا حدث، وماذا جُرّب قبل الوصول إلينا، وكيف عملنا، وما الذي عاد فعلًا.",
    },
    /* مدخل صفحات قسم الفدية وقائمته */
    callout: "حالة موثّقة من ملفاتنا",
    documented: {
      eyebrow: "حالات موثّقة",
      title: "من ملفات عملائنا",
      note: "عمل حقيقي نفّذه فريقنا، يُنشر بلا اسم العميل ولا ما يدلّ عليه، وبالأرقام كما سُجّلت أثناء العمل.",
      badge: "حالة موثّقة",
      more: "اقرأ دراسة الحالة",
    },
    illustrative: {
      eyebrow: "سيناريوهات توضيحية",
      title: "كيف يختلف المسار بين القطاعات",
      note: "أمثلة مركّبة تشرح الأولويات والقرارات في كل قطاع — ليست قصص عملاء بأعينهم، ولا وعدًا بنتيجة مماثلة.",
      badge: "مثال توضيحي",
    },
    clients: {
      eyebrow: "من وثقوا بنا",
      title: "عملاء سبق أن تعاونّا معهم في استعادة البيانات",
    },
  },
  en: {
    metaTitle: "Data Recovery Case Studies in Saudi Arabia | Zero 2 One",
    metaDesc: "Documented data recovery cases from our Riyadh lab: what was affected, what was tried first, how we worked and what came back, plus illustrative cases by sector.",
    crumb: "Case studies",
    eyebrow: "Case studies",
    title: "Data Recovery Case Studies",
    lead: "A look at notable data recovery projects for our clients in Saudi Arabia: what happened, what was tried before it reached us, how we worked, and what actually came back.",
    statsLabel: "Experience and success rates",
    firstStepsBtn: "What do I do now?",
    portalLink: "All case studies, including documented client cases",
    all: "All case studies",
    home: {
      eyebrow: "Case studies",
      title: "See how we worked on a real case",
      note: "What happened, what was tried before it reached us, how we worked, and what actually came back.",
    },
    callout: "A documented case from our files",
    documented: {
      eyebrow: "Documented cases",
      title: "From our case files",
      note: "Real work by our team, published without the client's name or anything that identifies them, with the figures as they were recorded during the work.",
      badge: "Documented case",
      more: "Read the case study",
    },
    illustrative: {
      eyebrow: "Illustrative scenarios",
      title: "How the route differs by sector",
      note: "Composite examples explaining the priorities and decisions in each sector — not any one client's story, and no promise of a similar result.",
      badge: "Illustrative example",
    },
    clients: {
      eyebrow: "Who trusted us",
      title: "Clients we have worked with on data recovery",
    },
  },
};

/* الأحدث أولًا في المحور. والرئيسية وقائمة قسم الفدية تعرضان الحالة الموسومة
   featured: true، لا الأولى. */
const cases = [
  {
    /* مصدرها تبويب «‎.XXX» في مستند العميل (2 يناير 2027). النصّ كما ورد فيه بلغتيه
       بقرار صاحب الموقع، ومنه أن محاولات العميل منسوبة إليه في العربية، وإلى
       «كثير من الضحايا» في الإنكليزية.
       الرابط وأسماء الصور بلا xxx عمدًا: مرشّحات الشبكات في الشركات تحجب
       عناوين تحمل هذه الكلمة، وقارئ هذه الصفحة يفتحها من شبكة شركته غالبًا.
       رقم قاعدة بيانات SMACC في اللقطة الأولى محجوب: معرّف يخصّ العميل. */
    slug: "ransomware-101000-encrypted-files",
    service: "ransomware",
    images: {
      hero: { file: "shared-drive-encrypted-files", w: 848, h: 523 },
      path: { file: "shared-drive-decryptor", w: 848, h: 480 },
    },
    ar: {
      tag: "هجمات الفدية",
      chips: ["\u200E.XXX", "SMACC", "Outlook PST"],
      cardTitle: "فك تشفير فيروس الفدية \u200E.XXX بعد إصابة أكثر من 101,000 ملف",
      cardBody: "جهاز واحد يحمل ملفات الشركة المشتركة ونسخ أجهزة موظفيها، فأصاب الهجوم بيانات أكثر من موظف وقسم دفعة واحدة. فككنا التشفير بالمفتاح الخاص بالجهاز المصاب.",
      cardFacts: [
        { v: "101,373", l: "ملفًا مشفّرًا" },
        { v: "0", l: "ملف مفقود" },
      ],
      title: "فك تشفير فيروس الفدية \u200E.XXX بعد إصابة أكثر من 101,000 ملف",
      metaTitle: "فك تشفير فدية \u200E.XXX لأكثر من 101,000 ملف | دراسة حالة",
      metaDesc: "دراسة حالة موثّقة: فدية \u200E.XXX شفّرت 101,373 ملفًا، منها بريد Outlook وقواعد بيانات SMACC ونسخ أجهزة الموظفين. فككنا تشفيرها كلها دون فقد أي ملف.",
      hook: "دراسة حالة موثّقة · هجمات الفدية",
      lead: "أصاب فيروس فدية جهازًا تحفظ عليه شركة ملفاتها المشتركة ونسخ أجهزة موظفيها، وبلغ عدد الملفات التي حملت الامتداد \u200E.XXX عند بدء المتابعة 101,373 ملفًا. فككنا تشفيرها بالمفتاح الخاص بالجهاز المصاب، دون فقد أي ملف منها.",
      figures: {
        hero: {
          alt: "قائمة ملفات تنتهي أسماؤها بالامتداد .XXX، منها backup.pst وملف LDF لبرنامج SMACC رقمه محجوب ومقاطع MP4 وAVI",
          caption: "ملفات تحمل الامتداد \u200E.XXX بعد الهجوم: أرشيف بريد وقاعدة بيانات SMACC ومقاطع فيديو. حجبنا رقم قاعدة البيانات عمدًا.",
        },
        path: {
          alt: "نافذة أوامر تعرض أداة فك التشفير تعمل من المجلد C:\\restore، وتحتها سطران لملفين تعذّرت قراءة بدايتهما",
          caption: "أداة فك التشفير تعمل من مجلد مستقل على القرص C، وقد سجّلت ملفين تعذّرت قراءة بدايتهما.",
        },
      },
      evidenceLabel: "لقطة من العمل",
      challenge: {
        title: "ما تأثّر والعقبات",
        facts: [
          { v: "101,373", l: "ملفًا مشفّرًا عند بدء المتابعة" },
          { v: "\u200E.XXX", l: "الامتداد المضاف إلى الملفات" },
          { v: "D:", l: "قرص الملفات المشتركة ونسخ أجهزة الموظفين" },
          { v: "PST", l: "أرشيفات بريد Outlook ضمن الملفات المشفّرة" },
        ],
        intro: "أصاب [فيروس فدية](blog:ransomware-in-riyadh) جهازًا تحفظ عليه الشركة ملفاتها المشتركة ونسخ أجهزة موظفيها، وأضاف الامتداد \u200E.XXX إلى الملفات. أظهر العدّاد في البداية 101,373 ملفًا مشفّرًا، منها:",
        items: [
          "أرشيفات بريد Outlook بصيغة PST.",
          "ملفات [قواعد بيانات](rw:databases) برنامج SMACC المحاسبي بصيغة LDF.",
          "نسخ احتياطية مضغوطة بصيغتي ZIP وRAR.",
          "تسجيلات اجتماعات ومقاطع فيديو بصيغتي MP4 وAVI.",
        ],
        obstacleLabel: "أصعب عقبة",
        obstacle: "كانت الملفات المشتركة و[النسخ الاحتياطية](rw:backups) لأجهزة الموظفين على القرص D نفسه، فأصاب الهجوم بيانات أكثر من موظف وقسم دفعة واحدة.",
      },
      tried: {
        title: "ماذا جرّب العميل قبل الوصول إلينا",
        lead: "عندما بدأنا العمل كانت الملفات المشفّرة لا تزال بالامتداد \u200E.XXX في مجلداتها الأصلية، ولم تكن قد حُذفت. وهذا ما أبقى فك التشفير ممكنًا.",
        body: "قام العميل بحذف الامتداد المضاف يدويًّا أو تشغيل برامج استعادة مجانية:",
        items: [
          "تغيير الاسم لا يفك التشفير.",
          "برامج الاستعادة تكتب بيانات جديدة فوق الملفات.",
        ],
      },
      attack: {
        title: "كيف وصل هجوم فيروس الفدية",
        intro: "لم تتأكّد نقطة الدخول في هذه الحالة.",
        usual: "تصل فيروسات الفدية عادةً عبر برنامج مقرصن، أو مرفق بريد إلكتروني، أو اتصال سطح مكتب بعيد (RDP) مكشوف أو بكلمة مرور ضعيفة. لذلك يجب فحص هذه المنافذ الثلاثة وإغلاقها قبل إعادة الجهاز إلى العمل.",
        body: "ألحق الفيروس بكل ملف الامتداد \u200E.XXX بعد امتداده الأصلي، فأصبح ملف البريد backup.pst مثلًا backup.pst.XXX، ولم يعد Outlook قادرًا على فتحه. ووصل التشفير إلى المجلدات المشتركة ونسخ أجهزة الموظفين وملفات SMACC.",
      },
      path: {
        title: "مسار العمل",
        steps: [
          { t: "الفحص والحصر", b: "بحثنا عن كل ملف يحمل الامتداد \u200E.XXX وحدّدنا أنواع الملفات والمجلدات المصابة." },
          { t: "تجهيز أداة فك التشفير", b: "شغّلنا الأداة من مجلد مستقل على القرص C، بعيدًا عن البيانات المصابة على القرص D." },
          { t: "فك التشفير بالمفتاح الخاص بالجهاز", b: "استخدمت الأداة ملف المفتاح الخاص بالجهاز المصاب (host private key) لفك تشفير ملفاته." },
          { t: "المتابعة بالعدّاد", b: "راقبنا عدد الملفات المشفّرة وهو ينخفض لحظة بلحظة أثناء عمل الأداة." },
          { t: "رصد الملفات التالفة", b: "سجّلت الأداة الملفات التي تعذّرت قراءة بدايتها، وظهر منها ملفان أثناء التصوير، وأكملت العمل على بقية الملفات دون توقّف." },
        ],
      },
      outcome: {
        title: "النتيجة: ما استُعيد",
        counterLabel: "عدد الملفات المشفّرة أثناء العمل",
        counter: [
          { v: "101,373", l: "عند بدء المتابعة" },
          { v: "101,170", l: "بعد نحو 20 ثانية" },
          { v: "0", l: "بعد اكتمال العمل" },
        ],
        paras: [
          "انخفض عدد الملفات المشفّرة من 101,373 إلى 101,170 خلال نحو 20 ثانية، أي أكثر من 200 ملف. ويعود كل ملف يُفكّ تشفيره إلى امتداده الأصلي.",
          "أما الملفات التي تعذّرت قراءة بدايتها فتحتاج إلى فحص منفصل، لأن تلفها يمنع الأداة من معالجتها بالطريقة المعتادة.",
        ],
        highlight: "وبعد اكتمال العمل فككنا تشفير جميع الملفات دون فقد أي ملف منها.",
      },
      prevent: {
        title: "ما كان سيغيّر النتيجة",
        items: [
          { t: "عدم حذف الملفات المشفّرة أو إعادة تهيئة القرص", b: "لو حُذفت الملفات لما بقي شيء لفك تشفيره." },
          { t: "التواصل المبكر مع متخصّص", b: "كل محاولة عشوائية لإصلاح الملفات قد تتلفها نهائيًّا." },
        ],
        readMore: "اقرأ أيضًا: [الخطوات الأولى بعد هجوم الفدية](rw:first-steps) · [ما هو فيروس الفدية وما هي أنواعه؟](blog:ransomware-in-riyadh)",
      },
      cta: {
        title: "هل تشفّرت ملفاتك بالامتداد \u200E.XXX أو أي امتداد غريب؟",
        body: "اعزل الجهاز عن الشبكة، ولا تحذف الملفات المشفّرة ولا رسالة الفدية. ثم أرسل لنا امتداد الملفات ونوع البيانات الأهم لديك، وسيفحص فريق من الصفر إلى الواحد حالتك ويوضح لك خيارات الاستعادة قبل بدء العمل.",
        btn: "ابدأ تقييم حالتك الآن",
        whatsapp: "تواصل معنا عبر واتساب",
      },
    },
    en: {
      tag: "Ransomware attacks",
      chips: [".XXX", "SMACC", "Outlook PST"],
      cardTitle: "Decrypting .XXX ransomware after 101,000+ files were encrypted",
      cardBody: "One computer held the company's shared files and its employees' laptop backups, so the attack reached several employees and departments at once. We decrypted the files with the infected machine's own key.",
      cardFacts: [
        { v: "101,373", l: "files encrypted" },
        { v: "0", l: "files lost" },
      ],
      title: ".XXX Ransomware Decryption After 101,000+ Files Were Encrypted",
      metaTitle: "Case Study: .XXX Ransomware Decryption of 101,000+ Files",
      metaDesc: "A documented case: .XXX ransomware encrypted 101,373 files, including Outlook archives, SMACC databases and laptop backups. We decrypted them all, none lost.",
      hook: "Documented case study · Ransomware",
      lead: "Ransomware hit a computer that held a company's shared files and copies of its employees' laptops. When we started tracking, 101,373 files carried the .XXX extension. We decrypted them with the infected machine's own key, without losing a single one.",
      figures: {
        hero: {
          alt: "File list with names ending in .XXX, including backup.pst, a SMACC LDF file with its number redacted, and MP4 and AVI videos",
          caption: "Files after the attack: an email archive, a SMACC database and videos, all ending in .XXX. Database number redacted on purpose.",
        },
        path: {
          alt: "Command window showing the decryptor running from C:\\restore, with two lines for files whose headers could not be read",
          caption: "The decryptor running from a separate folder on drive C:, with two files logged for unreadable headers.",
        },
      },
      evidenceLabel: "From the job",
      challenge: {
        title: "The Challenge",
        facts: [
          { v: "101,373", l: "files encrypted when tracking started" },
          { v: ".XXX", l: "extension added to the files" },
          { v: "D:", l: "drive with the shared files and laptop backups" },
          { v: "PST", l: "Outlook email archives among the encrypted files" },
        ],
        intro: "Ransomware hit a computer that held a company's shared files and copies of its employees' laptops, and added the .XXX extension to the files. When we started tracking, the counter showed 101,373 encrypted files, including:",
        items: [
          "Outlook email archives (PST).",
          "[Database files](rw:databases) (LDF) from the SMACC accounting program.",
          "Compressed backups (ZIP and RAR).",
          "Meeting recordings and videos (MP4 and AVI).",
        ],
        obstacleLabel: "The hardest part",
        obstacle: "The shared folders and the employee laptop backups sat on the same drive (D:). One attack reached the data of several employees and departments at once.",
      },
      tried: {
        title: "The First Engagement",
        lead: "When we started work, the [encrypted files](rw:encrypted-files) were still in their original folders with the .XXX extension and had not been deleted. That kept decryption possible.",
        body: "Many victims first try removing the added extension by hand or running free recovery tools:",
        items: [
          "Renaming a file doesn't decrypt it.",
          "Recovery tools can write new data over the files.",
        ],
      },
      attack: {
        title: "The Ransomware Attack",
        intro: "The entry point was not confirmed in this case.",
        usual: "[Ransomware](rw:) usually gets in through cracked software, an email attachment, or a Remote Desktop (RDP) connection that is exposed or has a weak password. All three should be checked and closed before the machine goes back to work.",
        body: "The ransomware added .XXX after each file's original extension. An email archive named backup.pst, for example, became backup.pst.XXX and Outlook could no longer open it. The encryption reached the shared folders, the employee laptop backups and the SMACC files.",
      },
      path: {
        title: "The Recovery Response",
        steps: [
          { t: "Assessment", b: "We searched for every file with the .XXX extension and identified the affected file types and folders." },
          { t: "Decryptor setup", b: "We ran the tool from a separate folder on drive C:, away from the affected data on drive D:." },
          { t: "Decryption with the machine's own key", b: "The tool used the infected machine's key file (host private key) to decrypt its files." },
          { t: "Live tracking", b: "We watched the count of encrypted files fall as the tool worked." },
          { t: "Logging damaged files", b: "The tool logged any file whose header it could not read. Two appeared during filming, and it carried on with the rest without stopping." },
        ],
      },
      outcome: {
        title: "The Outcome",
        counterLabel: "Encrypted file count during the work",
        counter: [
          { v: "101,373", l: "when tracking started" },
          { v: "101,170", l: "about 20 seconds later" },
          { v: "0", l: "when the work was complete" },
        ],
        paras: [
          "The number of encrypted files fell from 101,373 to 101,170 in about 20 seconds, which is more than 200 files. Each decrypted file returns to its original extension.",
          "Files with unreadable headers needed a separate examination, because the damage stops the tool from processing them in the normal way.",
        ],
        highlight: "By the end of the work, we had decrypted all the files without losing a single one.",
      },
      prevent: {
        title: "What Would Have Changed the Outcome",
        items: [
          { t: "Keeping the encrypted files and not formatting the drive", b: "If the files had been deleted, there would have been nothing left to decrypt." },
          { t: "Contacting a specialist early", b: "Every trial-and-error fix risks damaging the files for good." },
        ],
        readMore: "Read also: [First steps after a ransomware attack](rw:first-steps)",
      },
      cta: {
        title: "Are Your Files Locked With .XXX or Another Strange Extension?",
        body: "Disconnect the machine from the network, and keep the encrypted files and the ransom note. Then send us the file extension and the data that matters most to you. The Zero 2 One data recovery team will assess your case and explain your recovery options before any work begins.",
        btn: "Start your case assessment",
        whatsapp: "Message us on WhatsApp",
      },
    },
  },
  {
    /* مصدرها تبويب «‎.lockbit» في مستند العميل (30 ديسمبر 2026). النصّ كما ورد فيه بلغتيه
       بقرار صاحب الموقع، ومنه أن «فنّي صيانة» في النصّ الإنكليزي وحده.
       مصدر أداة فك التشفير خانة فارغة في المستند («أضف مصدر الأداة…»)، فلا
       تقول الصفحة إن الأداة من تطوير الفريق ولا من غيره.
       أرقام قواعد البيانات في لقطة SQL Server محجوبة: معرّفات تخصّ العميل. */
    slug: "lockbit-ransomware-smacc-database",
    service: "ransomware",
    featured: true,
    images: {
      hero: { file: "lockbit-encrypted-backups", w: 848, h: 530 },
      path: { file: "lockbit-sql-data-folder", w: 848, h: 892 },
      outcome: { file: "lockbit-restored-backups", w: 848, h: 530 },
    },
    ar: {
      tag: "هجمات الفدية",
      chips: ["\u200E.lockbit", "SMACC", "SQL Server"],
      cardTitle: "فك تشفير فيروس الفدية \u200E.lockbit واستعادة قواعد بيانات برنامج SMACC المحاسبي",
      cardBody: "نسخ احتياطية يومية منذ أبريل 2022 تشفّرت لأنها كانت على الجهاز نفسه. فككنا تشفيرها، وفُتحت قواعد البيانات في SMACC بعد يومي عمل.",
      cardFacts: [
        { v: "400,000", l: "ملف مستعاد تقريبًا" },
        { v: "0", l: "فدية مدفوعة" },
      ],
      title: "فك تشفير فيروس الفدية \u200E.lockbit واستعادة قواعد بيانات برنامج SMACC المحاسبي",
      metaTitle: "فك تشفير \u200E.lockbit واستعادة قواعد بيانات SMACC | دراسة حالة",
      metaDesc: "دراسة حالة موثّقة: فدية \u200E.lockbit شفّرت النسخ الاحتياطية لبرنامج SMACC المحاسبي منذ 2022. استعدنا نحو 400,000 ملف في يومي عمل، دون دفع الفدية.",
      hook: "دراسة حالة موثّقة · هجمات الفدية",
      lead: "في 24 ديسمبر 2026 شفّر فيروس الفدية \u200E.lockbit جهاز عميل، ومعه النسخ الاحتياطية اليومية لبرنامج SMACC المحاسبي، لأنها كانت محفوظة على الجهاز نفسه. خلال يومي عمل استعدنا نحو 400,000 ملف، وفُتحت قواعد البيانات في البرنامج، دون دفع الفدية.",
      figures: {
        hero: {
          alt: "نتائج بحث تعرض نسخًا احتياطية تنتهي أسماؤها بـ .bak.lockbit في مجلد SMACC6 BACKUP على القرص D",
          caption: "النسخ الاحتياطية بعد الهجوم: ألحق الفيروس \u200E.lockbit بكل ملف \u200E.bak في مجلد SMACC6 BACKUP على القرص D.",
        },
        path: {
          alt: "مجلد بيانات SQL Server وفيه ملفات MDF وLDF لبرنامج SMACC، وأرقام قواعد البيانات محجوبة",
          caption: "مجلد بيانات SQL Server أثناء المراجعة: ملفات MDF وLDF الخاصة ببرنامج SMACC. حجبنا أرقام قواعد البيانات عمدًا.",
        },
        outcome: {
          alt: "مجلد النسخ الاحتياطية بعد فك التشفير: ملفات بامتداد .bak معدّلة في 29 ديسمبر 2026",
          caption: "المجلد نفسه في 29 ديسمبر 2026: عادت النسخ إلى الامتداد \u200E.bak واحدة تلو الأخرى.",
        },
      },
      evidenceLabel: "لقطة من العمل",
      challenge: {
        title: "ما تأثّر والعقبات",
        facts: [
          { v: "\u200E.lockbit", l: "الامتداد المضاف إلى الملفات" },
          { v: "24/12", l: "تاريخ التشفير، عام 2026" },
          { v: "2022", l: "أقدم النسخ المتأثّرة: من أبريل" },
          { v: "D:", l: "قرص النسخ الاحتياطية، في الجهاز نفسه" },
        ],
        intro: "تعرّض جهاز العميل لهجوم فيروس فدية شفّر ملفاته وألحق بها الامتداد \u200E.lockbit، وترك رسالة فدية باسم LOCKBIT-README على سطح المكتب وفي القرص D. وعند الفحص وجدنا أن الضرر طال:",
        items: [
          "النسخ الاحتياطية اليومية (BAK) لقواعد بيانات برنامج SMACC المحاسبي، وحجم كثير منها بين 200 و310 ميجابايت.",
          "النسخ الاحتياطية لقاعدة بيانات تشغيل البرنامج (SmaccLauncherDB).",
          "نسخًا تمتد من أبريل 2022 حتى 23 ديسمبر 2026، أي بيانات محاسبية تراكمت على مدى سنوات.",
        ],
        obstacleLabel: "أصعب عقبة",
        obstacle: "كانت النسخ الاحتياطية محفوظة في مجلد SMACC6 BACKUP على القرص D في الجهاز نفسه، فوصل إليها التشفير، ولم يعد بالإمكان الرجوع إليها قبل فك تشفيرها.",
      },
      tried: {
        title: "ماذا جرّب العميل قبل الوصول إلينا",
        items: [
          "برامج استعادة مجانية.",
          "إعادة تثبيت النظام.",
          "التواصل مع المهاجمين.",
        ],
        note: "إن كنت في الموقف نفسه الآن، فاقرأ [ما تفعله في الساعات الأولى](rw:first-steps) قبل أي محاولة: كل تجربة على الملفات المشفّرة قد تُضيّق ما يمكن استعادته.",
      },
      attack: {
        title: "كيف وصل فيروس الفدية",
        intro: "عبر اتصال سطح مكتب بعيد (RDP) غير محمي.",
        body: "وقع التشفير في 24 ديسمبر 2026. ألحق الفيروس بكل ملف الامتداد \u200E.lockbit، فتحوّل اسم النسخة الاحتياطية من \u200E.bak إلى \u200E.bak.lockbit، ولم يعد SQL Server قادرًا على قراءتها.",
      },
      path: {
        title: "مسار العمل",
        steps: [
          { t: "الفحص والحصر", b: "بحثنا عن كل ملف يحمل الامتداد \u200E.lockbit على الجهاز، وحدّدنا أماكن النسخ الاحتياطية المشفّرة." },
          { t: "تحديد نوع الفيروس", b: "اعتمدنا على امتداد الملفات ورسالة الفدية LOCKBIT-README." },
          { t: "فك تشفير ملفات LockBit", b: "شغّلنا أداة فك التشفير الخاصة بهذه الحالة على النسخ الاحتياطية." },
          { t: "الاستعادة ملفًا بعد ملف", b: "سجّلت الأداة اسم كل نسخة مستعادة وحجمها، وكان عدد الملفات المشفّرة ينقص مع كل نسخة." },
          { t: "المراجعة", b: "فتحنا مجلد النسخ الاحتياطية وتأكّدنا من عودة الملفات إلى الامتداد \u200E.bak، وراجعنا مجلد بيانات SQL Server الذي يضم ملفات MDF وLDF الخاصة بالبرنامج." },
        ],
      },
      outcome: {
        title: "النتيجة: ما استُعيد",
        facts: [
          { v: "400,000", l: "ملف مستعاد تقريبًا" },
          { v: "2", l: "يوما عمل، المدة الكلية" },
          { v: "23/12", l: "نسخة مستعادة من اليوم السابق للتشفير" },
          { v: "0", l: "فدية مدفوعة" },
        ],
        paras: [
          "استعادت الأداة النسخ الاحتياطية لقواعد بيانات SMACC واحدة تلو الأخرى، بمعدل نسخة حجمها نحو 200 ميجابايت كل بضع ثوانٍ. ومن الملفات المستعادة نسخة بتاريخ 23 ديسمبر 2026، أي اليوم السابق للتشفير.",
          "عند تصوير العمل في 29 ديسمبر كانت الأداة لا تزال تعمل على الملفات المتبقية، ومنها نسخ SmaccLauncherDB. وحين اكتمل العمل بلغ عدد الملفات المستعادة نحو 400,000 ملف، وفُتحت قواعد البيانات في SMACC.",
          "لمن توقّف نظامه المحاسبي بعد هجوم: [استعادة قواعد البيانات بعد هجمات الفدية](rw:databases).",
        ],
        highlight: "لم يحتج العميل إلى دفع الفدية.",
      },
      prevent: {
        title: "ما كان سيغيّر النتيجة",
        intro: "كان العميل يحتفظ بنسخ يومية منتظمة، لكنها كانت في متناول الفيروس. هذه الخطوات تحمي النسخ، وتحفظ فرصة الاستعادة إن وقع الهجوم:",
        items: [
          { t: "نسخة احتياطية منفصلة عن الجهاز", b: "نسخة واحدة على قرص غير متصل، أو على سحابة تحفظ الإصدارات السابقة، كانت ستتيح استعادة قواعد البيانات دون فك تشفير. انظر [تقييم النسخ الاحتياطية بعد الفدية](rw:backups)." },
          { t: "عزل مجلد النسخ الاحتياطي", b: "حصر صلاحية الكتابة على المجلد في حساب خدمة النسخ الاحتياطي يصعّب على الفيروس الوصول إليه." },
          { t: "عدم حذف الملفات المشفّرة أو تهيئة القرص", b: "لو حُذفت الملفات لما بقي شيء لفك تشفيره." },
          { t: "التواصل المبكر مع متخصّص", b: "كل محاولة عشوائية لإصلاح الملفات قد تتلفها نهائيًّا." },
        ],
        readMore: "اقرأ أيضًا: [ما هو فيروس الفدية وما هي أنواعه؟](blog:ransomware-in-riyadh)",
      },
    },
    en: {
      tag: "Ransomware attacks",
      chips: [".lockbit", "SMACC", "SQL Server"],
      cardTitle: "Decrypting .lockbit ransomware and recovering SMACC accounting databases",
      cardBody: "Daily backups going back to April 2022 were encrypted because they sat on the same machine. We decrypted them, and the databases opened in SMACC after 2 working days.",
      cardFacts: [
        { v: "400,000", l: "files restored (approx.)" },
        { v: "0", l: "ransom paid" },
      ],
      title: ".lockbit Ransomware Decryption and SMACC Accounting Database Recovery",
      metaTitle: "Case Study: .lockbit Decryption and SMACC Database Recovery",
      metaDesc: "A documented case: .lockbit ransomware encrypted years of SMACC accounting backups. About 400,000 files restored in 2 working days, with no ransom paid.",
      hook: "Documented case study · Ransomware",
      lead: "On 24 December 2026, .lockbit ransomware encrypted a client's computer along with the daily backups of its SMACC accounting software, which were kept on the same machine. Within 2 working days we restored about 400,000 files and the databases opened in SMACC, without paying the ransom.",
      figures: {
        hero: {
          alt: "Search results listing backup files ending in .bak.lockbit in the SMACC6 BACKUP folder on drive D:",
          caption: "The backups after the attack: .lockbit added to every .bak file in the SMACC6 BACKUP folder on drive D:.",
        },
        path: {
          alt: "SQL Server data folder with SMACC's MDF and LDF files, the database numbers redacted",
          caption: "The SQL Server data folder during the review, with SMACC's MDF and LDF files. Database numbers redacted on purpose.",
        },
        outcome: {
          alt: "The backup folder after decryption: files ending in .bak, modified on 29 December 2026",
          caption: "The same folder on 29 December 2026: the backups returning to .bak one after another.",
        },
      },
      evidenceLabel: "From the job",
      challenge: {
        title: "The Challenge",
        facts: [
          { v: ".lockbit", l: "extension added to the files" },
          { v: "24 Dec", l: "date of encryption, 2026" },
          { v: "2022", l: "oldest affected copies, from April" },
          { v: "D:", l: "backup drive, in the same machine" },
        ],
        intro: "The client's computer was hit by [LockBit ransomware](blog:lockbit-ransomware) that encrypted its files and added the .lockbit extension. It left a ransom note named LOCKBIT-README on the desktop and on drive D:. Our scan found that the damage covered:",
        items: [
          "Daily BAK backups of the client's SMACC accounting databases, many of them between 200 and 310 MB each.",
          "Backups of the program's launcher database (SmaccLauncherDB).",
          "Copies dating from April 2022 up to 23 December 2026, so years of accounting data were at stake.",
        ],
        obstacleLabel: "The hardest part",
        obstacle: "The backups sat in the SMACC6 BACKUP folder on drive D: of the same machine, so the ransomware reached them too. None of the encrypted copies could be used until they were decrypted.",
      },
      tried: {
        title: "The First Engagement",
        lead: "What the client tried before reaching us:",
        items: [
          "Free recovery tools.",
          "Reinstalling Windows.",
          "Contacting the attackers.",
          "A local technician.",
        ],
        note: "If you are in the same position now, read [what to do in the first hours](rw:first-steps) before trying anything: every attempt on encrypted files can narrow what can be recovered.",
      },
      attack: {
        title: "The Ransomware Attack",
        intro: "It came in through an exposed RDP connection.",
        body: "The modified date on the encrypted files points to 24 December 2026. The ransomware added .lockbit to each file, so a backup ending in .bak became .bak.lockbit and SQL Server could no longer read it.",
      },
      path: {
        title: "The Recovery Response",
        steps: [
          { t: "Assessment", b: "We searched the machine for every file with the .lockbit extension and located the encrypted backups." },
          { t: "Ransomware identification", b: "We relied on the file extension and the LOCKBIT-README ransom note." },
          { t: "LockBit file decryption", b: "We ran the decryptor for this case on the backup files." },
          { t: "File-by-file restore", b: "The tool logged the name and size of each restored backup, and the count of encrypted files dropped with each one." },
          { t: "Review", b: "We opened the backup folder and confirmed the files were back to .bak. We also reviewed the SQL Server data folder that holds the program's MDF and LDF files." },
        ],
      },
      outcome: {
        title: "The Outcome",
        facts: [
          { v: "400,000", l: "files restored (approx.)" },
          { v: "2", l: "working days in total" },
          { v: "23 Dec", l: "a restored copy from the day before the encryption" },
          { v: "0", l: "ransom paid" },
        ],
        paras: [
          "The decryptor restored the SMACC database backups one after another, at a rate of one backup of about 200 MB every few seconds. The restored files include a copy dated 23 December 2026, the day before the encryption.",
          "When we filmed the job on 29 December, the tool was still working through the remaining files, including the SmaccLauncherDB backups. By the end, about 400,000 files had been restored and all the databases opened in SMACC.",
          "If an attack has stopped your accounting system: [database recovery after ransomware](rw:databases).",
        ],
        highlight: "The client didn't pay the ransom.",
      },
      prevent: {
        title: "What Would Have Changed the Outcome",
        intro: "The client had regular daily backups, but they were within the ransomware's reach. These steps protect the backups, and keep recovery possible if an attack happens:",
        items: [
          { t: "A backup kept off the machine", b: "One copy on a disconnected drive, or in cloud storage that keeps older versions, would have allowed a database restore with no decryption. See [assessing backups after ransomware](rw:backups)." },
          { t: "A locked-down backup folder", b: "Limiting write access to the backup service account makes the folder harder for ransomware to reach." },
          { t: "Keeping the encrypted files and not formatting the drive", b: "If the files had been deleted, there would have been nothing left to decrypt." },
          { t: "Contacting a specialist early", b: "Every trial-and-error fix risks damaging the files for good." },
        ],
        readMore: "Read more: [Hit by a Ransomware Attack? See How It Works and How to Recover Your Data](blog:ransomware-in-riyadh)",
      },
    },
  },
  {
    slug: "rox-ransomware-43000-files",
    service: "ransomware",
    images: {
      hero: { file: "rox-decryptor", w: 848, h: 480 },
      challenge: { file: "rox-recycle-bin", w: 848, h: 480 },
      path: { file: "rox-file-count", w: 848, h: 480 },
    },
    ar: {
      tag: "هجمات الفدية",
      chips: ["\u200E.rox", "AES", "Windows"],
      cardTitle: "استعادة بيانات أكثر من 43,000 ملف شفّرها فيروس الفدية \u200E.rox",
      cardBody: "43,380 ملفًا مشفّرًا على قرصين، ومعها النسخة الاحتياطية وسلة المحذوفات. فككنا التشفير بأداة طوّرها فريقنا لهذا الإصدار.",
      cardFacts: [
        { v: "43,380", l: "ملفًا مشفّرًا" },
        { v: "0", l: "فدية مدفوعة" },
      ],
      title: "استعادة بيانات أكثر من 43,000 ملف شفّرها فيروس الفدية \u200E.rox",
      metaTitle: "استعادة 43,000 ملف شفّرتها فدية \u200E.rox | دراسة حالة",
      metaDesc: "دراسة حالة موثّقة: فدية شفّرت 43,380 ملفًا بالامتداد \u200E.rox، منها قواعد DBF ونسخ احتياطية وسلة المحذوفات. فككنا التشفير بأداة طوّرها فريقنا دون دفع الفدية.",
      hook: "دراسة حالة موثّقة · هجمات الفدية",
      lead: "جهاز عميل في السعودية تعرّض لهجوم فيروس فدية شفّر 43,380 ملفًا على القرصين C وD، وألحق بكلٍّ منها الامتداد \u200E.rox، ولم يستثنِ النسخة الاحتياطية ولا سلة المحذوفات. هذه قصة استعادتها ملفًا بعد ملف، دون دفع الفدية.",
      figures: {
        hero: {
          alt: "نافذة أداة فك التشفير تعرض الإصدار 0 والامتداد .rox، وقيم المفاتيح محجوبة",
          caption: "أداة فك التشفير لحظة التعرّف على الفيروس: الإصدار 0، الامتداد \u200E.rox. حجبنا قيم المفاتيح عمدًا.",
        },
        challenge: {
          alt: "قائمة ملفات PDF تنتهي بالامتداد .rox داخل سلة المحذوفات على القرص C",
          caption: "حتى سلة المحذوفات ‎C:\\$Recycle.Bin‎ لم تسلم: ملفات PDF مشفّرة بالامتداد \u200E.rox.",
        },
        path: {
          alt: "نافذة البحث تعرض 43,380 عنصرًا مشفّرًا آخرها ملف قاعدة بيانات DBF",
          caption: "نافذة الحصر قبل بدء فك التشفير: 43,380 عنصرًا مشفّرًا، بينها قواعد بيانات DBF.",
        },
      },
      evidenceLabel: "لقطة من العمل",
      challenge: {
        title: "ما تأثّر والعقبات",
        facts: [
          { v: "43,380", l: "ملفًا مشفّرًا عند الفحص" },
          { v: "2", l: "قرصان متأثّران: C وD" },
          { v: "\u200E.rox", l: "امتداد الفيروس، الإصدار 0" },
          { v: "AES", l: "خوارزمية التشفير" },
        ],
        intro: "تعرّض جهاز عميل في السعودية لهجوم فيروس فدية شفّر ملفاته وألحق بها الامتداد \u200E.rox، ووصلتنا الحالة لنعمل على [استعادة البيانات بعد هجوم فيروس الفدية](rw:). عند فحص القرصين C وD وجدنا 43,380 ملفًا مشفّرًا، منها:",
        items: [
          "مستندات PDF، وهي أغلب الملفات.",
          "قواعد بيانات DBF التي تعتمد عليها أنظمة المحاسبة والمخزون.",
          "ملفات نسخ احتياطي BAK: النسخة الاحتياطية المحفوظة على الجهاز نفسه تشفّرت هي أيضًا.",
          "صور JPG وPNG، وملفات HTML، وملفات الاسترداد التلقائي لبرنامج Word ‏(ASD).",
        ],
        obstacleLabel: "أصعب عقبة",
        obstacle: "طال التشفير سلة المحذوفات ‎(C:\\$Recycle.Bin)‎ أيضًا، فلم يبقَ للعميل أي نسخة سليمة يرجع إليها.",
      },
      tried: {
        title: "ماذا جرّب العميل قبل الوصول إلينا",
        items: [
          "برامج استعادة مجانية.",
          "إعادة تثبيت النظام.",
          "التواصل مع المهاجمين.",
          "الاستعانة بفنّي صيانة.",
        ],
        note: "إن كنت في الموقف نفسه الآن، فاقرأ [ما تفعله في الساعات الأولى](rw:first-steps) قبل أي محاولة: كل تجربة على الملفات المشفّرة قد تُضيّق ما يمكن استعادته.",
      },
      attack: {
        title: "كيف وصل فيروس الفدية",
        intro: "مدخلان محتملان:",
        vectors: [
          { t: "برنامج مقرصن", b: "نسخة غير أصلية من برنامج تحمل الفيروس معها وتعمل بصلاحيات من ثبّتها." },
          { t: "اتصال سطح مكتب بعيد (RDP) غير محمي", b: "منفذ وصول عن بُعد مفتوح على الإنترنت بلا حماية كافية." },
        ],
        body: "بعد أن دخل الفيروس شفّر الملفات بخوارزمية AES، وأعاد تسميتها، وألحق بكل ملف الامتداد \u200E.rox، ولم يستثنِ ملفات النسخ الاحتياطي ولا سلة المحذوفات.",
      },
      path: {
        title: "مسار العمل",
        steps: [
          { t: "الفحص والحصر", b: "حصرنا كل الملفات المشفّرة على القرصين، وعددها 43,380 ملفًا يحمل الامتداد \u200E.rox، وصنّفناها حسب نوعها." },
          { t: "تحديد نسخة الفيروس", b: "تأكّدنا أن الإصدار من عائلة \u200E.rox ‏(Version 0)، وأن التشفير بخوارزمية AES." },
          { t: "فك التشفير بأداة طوّرها فريقنا", b: "لم نعتمد على أدوات جاهزة: شغّلنا أداة فك تشفير بناها فريقنا خصيصًا لهذا الإصدار، وأدخلنا مفتاح فك التشفير المطابق." },
          { t: "الاستعادة ملفًا بعد ملف", b: "مع كل ملف يُفكّ تشفيره ينقص عدد الملفات المشفّرة واحدًا، وتابعنا العدّاد حتى آخر ملف." },
        ],
      },
      outcome: {
        title: "النتيجة: ما استُعيد",
        counterLabel: "عدد الملفات المشفّرة أثناء العمل",
        counter: [
          { v: "43,380", l: "قبل تشغيل الأداة" },
          { v: "43,355", l: "بعد ثوانٍ من التشغيل" },
          { v: "0", l: "بعد فك تشفير آخر ملف" },
        ],
        paras: [
          "بدأ عدد الملفات المشفّرة ينخفض فور تشغيل أداة فك التشفير التي طوّرها فريقنا في من الصفر إلى الواحد لاستعادة البيانات في السعودية: من 43,380 إلى 43,355 خلال ثوانٍ، واستمر في النزول حتى فُكّ تشفير آخر ملف.",
          "عادت الملفات إلى صيغها الأصلية، ومنها قواعد بيانات DBF ومستندات PDF والصور. ولمن يواجه الموقف نفسه: [استعادة الملفات المشفّرة بعد هجمات الفدية](rw:encrypted-files).",
        ],
        highlight: "لم يحتج العميل إلى دفع الفدية.",
      },
      prevent: {
        title: "ما كان سيغيّر النتيجة",
        intro: "انتهت هذه الحالة بفك التشفير، لكن الطريق إليه لم يكن ليلزم لو توفّر واحد من هذه:",
        items: [
          { t: "نسخة احتياطية منفصلة عن الجهاز", b: "لو وُجدت نسخة على قرص خارجي غير متصل أو على السحابة لاستُعيدت الملفات دون الحاجة إلى فك التشفير؛ فملفات BAK المحفوظة على الجهاز نفسه تشفّرت مع غيرها. انظر [تقييم النسخ الاحتياطية بعد الفدية](rw:backups)." },
          { t: "تفعيل Controlled Folder Access في Windows", b: "ميزة مدمجة تمنع البرامج غير الموثوقة من تعديل المجلدات المحمية." },
          { t: "عدم حذف الملفات المشفّرة أو تهيئة القرص", b: "لو حُذفت الملفات لما بقي شيء لفك تشفيره." },
          { t: "التواصل المبكر مع متخصّص", b: "كل محاولة عشوائية لإصلاح الملفات قد تتلفها نهائيًّا." },
        ],
      },
    },
    en: {
      tag: "Ransomware attacks",
      chips: [".rox", "AES", "Windows"],
      cardTitle: "Recovering 43,000+ files encrypted by the .rox ransomware",
      cardBody: "43,380 encrypted files across two drives, the backup and the Recycle Bin with them. We decrypted them with a tool our team built for this variant.",
      cardFacts: [
        { v: "43,380", l: "files encrypted" },
        { v: "0", l: "ransom paid" },
      ],
      title: "Recovering 43,000+ Files Encrypted by the .rox Ransomware",
      metaTitle: "Case Study: 43,000+ Files Recovered from .rox Ransomware",
      metaDesc: "A documented case: ransomware encrypted 43,380 files with the .rox extension, DBF databases, backups and Recycle Bin included. We decrypted them with our own tool.",
      hook: "Documented case study · Ransomware",
      lead: "A client's computer in Saudi Arabia was hit by ransomware that encrypted 43,380 files across drives C: and D:, appended .rox to every one, and spared neither the backup nor the Recycle Bin. This is how they came back, file by file, without paying the ransom.",
      figures: {
        hero: {
          alt: "Decryptor console showing Version 0 and the .rox extension, with the key values redacted",
          caption: "The decryptor identifying the variant: Version 0, extension .rox. Key values redacted on purpose.",
        },
        challenge: {
          alt: "A list of PDF files ending in .rox inside the Recycle Bin on drive C:",
          caption: "Not even the Recycle Bin (C:\\$Recycle.Bin) was spared: PDF files encrypted with the .rox extension.",
        },
        path: {
          alt: "Search window showing 43,380 encrypted items, the last a DBF database file",
          caption: "The inventory before decryption began: 43,380 encrypted items, DBF databases among them.",
        },
      },
      evidenceLabel: "From the job",
      challenge: {
        title: "The Challenge",
        facts: [
          { v: "43,380", l: "files encrypted at assessment" },
          { v: "2", l: "drives affected: C: and D:" },
          { v: ".rox", l: "ransomware extension, Version 0" },
          { v: "AES", l: "encryption algorithm" },
        ],
        intro: "The client's computer was hit by ransomware that encrypted its files and appended the .rox extension, and the case came to us for [data recovery after a ransomware attack](rw:). A scan of drives C: and D: found 43,380 encrypted files:",
        items: [
          "PDF documents, which made up most of the files.",
          "DBF database files, the kind accounting and inventory systems rely on.",
          "BAK backup files. The backups were stored on the same machine, so they were encrypted too.",
          "Images (JPG, PNG), HTML files and Word autorecovery files (ASD).",
        ],
        obstacleLabel: "The hardest part",
        obstacle: "The ransomware had also encrypted the Recycle Bin (C:\\$Recycle.Bin), which left the client with no clean copy of anything.",
      },
      tried: {
        title: "The First Engagement",
        lead: "What the client tried before reaching us:",
        items: [
          "Free recovery tools.",
          "Reinstalling Windows.",
          "Contacting the attackers.",
          "A local repair technician.",
        ],
        note: "If you are in the same position now, read [what to do in the first hours](rw:first-steps) before trying anything: every attempt on encrypted files can narrow what can be recovered.",
      },
      attack: {
        title: "The Ransomware Attack",
        intro: "Two possible entry points:",
        vectors: [
          { t: "Cracked software", b: "A non-genuine copy of a program that carries the ransomware in with it and runs with the installer's privileges." },
          { t: "An exposed RDP connection", b: "A remote desktop port open to the internet without adequate protection." },
        ],
        body: "Once inside, the ransomware encrypted the files with AES, renamed them and appended .rox to each one. It spared neither the backup files nor the Recycle Bin.",
      },
      path: {
        title: "The Recovery Response",
        steps: [
          { t: "Assessment", b: "We found and counted every encrypted file across both drives — 43,380 files with the .rox extension — and grouped them by type." },
          { t: "Variant identification", b: "We confirmed the infection was the .rox family (Version 0) with AES encryption." },
          { t: "Decryption with our own tool", b: "We didn't rely on an off-the-shelf tool. We ran a decryptor our team built for this variant and entered the matching decryption key." },
          { t: "File-by-file restore", b: "The count of encrypted files dropped by one with each file decrypted, and we tracked it down to the last one." },
        ],
      },
      outcome: {
        title: "The Outcome",
        counterLabel: "Encrypted files during the job",
        counter: [
          { v: "43,380", l: "before the decryptor ran" },
          { v: "43,355", l: "seconds after it started" },
          { v: "0", l: "after the last file was decrypted" },
        ],
        paras: [
          "The number of encrypted files started falling as soon as our in-house decryptor ran — from 43,380 to 43,355 within seconds — and kept falling until the last file was decrypted.",
          "The files went back to their original formats, including the DBF databases, PDF documents and images. If you are facing the same thing: [recovering encrypted files after ransomware attacks](rw:encrypted-files).",
        ],
        highlight: "The client did not need to pay the ransom.",
      },
      prevent: {
        title: "What Would Have Changed the Outcome",
        intro: "This case ended in decryption, but decryption would not have been needed at all with any one of these:",
        items: [
          { t: "An offline or cloud backup", b: "With a copy on a disconnected external drive or in the cloud, the files could have been restored without decryption. The on-device BAK files were encrypted along with everything else. See [assessing backups after ransomware](rw:backups)." },
          { t: "Controlled Folder Access in Windows", b: "A built-in feature that stops untrusted programs from changing protected folders." },
          { t: "Keeping the encrypted files and not formatting the drive", b: "If the files had been deleted, there would have been nothing left to decrypt." },
          { t: "Contacting a specialist early", b: "Every trial-and-error fix risks damaging the files for good." },
        ],
      },
    },
  },
];

module.exports = { hub, cases };
