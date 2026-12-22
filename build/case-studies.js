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

   روابط داخل النصّ: [نصّ](rw:<slug>) لصفحة في قسم الفدية، و[نصّ](hub) للمحور.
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

const cases = [
  {
    slug: "rox-ransomware-43000-files",
    service: "ransomware",
    /* اللقطات بترتيب ظهورها في الصفحة. w/h أبعاد المشتقّ الأعرض (848) — تُكتب
       في <img> فلا تزيح الصورة شيئًا حين تصل (CLS = 0). */
    images: {
      decryptor: { file: "rox-decryptor", w: 848, h: 480 },
      recycle: { file: "rox-recycle-bin", w: 848, h: 480 },
      count: { file: "rox-file-count", w: 848, h: 480 },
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
        decryptor: {
          alt: "نافذة أداة فك التشفير تعرض الإصدار 0 والامتداد .rox، وقيم المفاتيح محجوبة",
          caption: "أداة فك التشفير لحظة التعرّف على الفيروس: الإصدار 0، الامتداد \u200E.rox. حجبنا قيم المفاتيح عمدًا.",
        },
        recycle: {
          alt: "قائمة ملفات PDF تنتهي بالامتداد .rox داخل سلة المحذوفات على القرص C",
          caption: "حتى سلة المحذوفات ‎C:\\$Recycle.Bin‎ لم تسلم: ملفات PDF مشفّرة بالامتداد \u200E.rox.",
        },
        count: {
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
        decryptor: {
          alt: "Decryptor console showing Version 0 and the .rox extension, with the key values redacted",
          caption: "The decryptor identifying the variant: Version 0, extension .rox. Key values redacted on purpose.",
        },
        recycle: {
          alt: "A list of PDF files ending in .rox inside the Recycle Bin on drive C:",
          caption: "Not even the Recycle Bin (C:\\$Recycle.Bin) was spared: PDF files encrypted with the .rox extension.",
        },
        count: {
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
