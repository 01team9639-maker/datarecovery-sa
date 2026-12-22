"use strict";
/* ==========================================================================
   صفحات الفدية P03–P07 — المحتوى الموسَّع (البند 8 من خطة 2026-12-22).

   نصوص ransomware-section.js منقولة حرفيًّا من الملحق B فلا تُمسّ؛ ما أُضيف بعدها
   هنا وحده، فيبقى الفصل بين كلام العميل وما أضفناه ظاهرًا لمن يراجع.

   ⚠️ كل ما هنا إرشاد تقني عام: ماذا يحفظ القارئ، وماذا يتجنّب، وما الذي يؤثر في
   النتيجة. لا وصف لطريقة عمل المختبر، ولا مدة، ولا نسبة، ولا وعد. ينتظر مراجعة
   الفني؛ وخطوات العمل الفعلية تُضاف حين يعطيها.
   أسماء المنصّات غير مذكورة عمدًا: يحكمها ransomwarePlatformsConfirmed.
   ========================================================================== */

module.exports = {
  ar: {
    headings: {
      factors: "ما الذي يؤثر في النتيجة؟",
      prepare: "قبل أن تتواصل",
      prepareNote: "خطوات بسيطة تحافظ على فرصة الاستعادة، وتجعل التقييم الأول أدقّ.",
      keep: "احتفظ بهذه",
      avoid: "تجنّب هذه",
    },
    pages: {
      "encrypted-files": {
        factors: [
          { t: "نوع الفيروس وإصداره", b: "بعض الإصدارات فيها ثغرة معروفة أو لها أداة فك تشفير منشورة، وبعضها لا حلّ تقنيًّا له من دون المفتاح." },
          { t: "طريقة التشفير", b: "بعض البرامج تشفّر جزءًا من الملف الكبير فقط، فقد يبقى فيه ما يمكن استخراجه. وبعضها يشفّر الملف كاملًا." },
          { t: "ما حدث بعد الهجوم", b: "كل كتابة جديدة على القرص قد تقلّل ما يُعثر عليه من نسخ محذوفة أو مؤقتة." },
          { t: "المصادر الأخرى", b: "نسخة من الملف في البريد أو السحابة أو جهاز زميل قد تُغني عن فك تشفيره." },
        ],
        keep: [
          "رسالة الفدية كما هي، بملفها أو بصورة للشاشة.",
          "عينات قليلة من الملفات المشفّرة بأسمائها الجديدة، ومعها نسخة سليمة من أحدها إن وجدتها في مكان آخر.",
          "الجهاز على حاله بعد فصله عن الشبكة.",
          "وقت ملاحظة المشكلة وما سبقها: برنامج ثُبّت، أو مرفق فُتح، أو اتصال عن بُعد.",
        ],
        avoid: [
          "إعادة تسمية الملفات أو حذف الامتداد المضاف: لا يفك التشفير، ويصعّب تمييز الملفات لاحقًا.",
          "تشغيل أداة فك تشفير على الملفات الأصلية: الأداة غير المطابقة قد تتلف الملف.",
          "تهيئة القرص أو إعادة تثبيت النظام قبل التقييم.",
          "حذف الملفات المشفّرة لتوفير المساحة: قد يظهر لاحقًا حلّ يحتاجها.",
        ],
        faq: [
          { q: "هل يزول التشفير إذا حُذف الفيروس؟", a: "لا. إزالة البرنامج توقف استمرار الضرر، لكنها لا تعيد الملفات التي شُفّرت. استعادتها خطوة منفصلة." },
          { q: "هل أدفع الفدية؟", a: "لا تدفع قبل التقييم. الدفع لا يضمن وصول مفتاح يعمل، وقد تظهر خيارات أخرى بعد فحص العينة." },
        ],
      },
      "servers-nas": {
        factors: [
          { t: "اللقطات (Snapshots)", b: "قد تحفظ إصدارات سابقة من الملفات إن كانت مفعّلة ولم تُحذف أثناء الهجوم." },
          { t: "مصدر التشفير", b: "إن بدأ من جهاز موظف فقد يقتصر الضرر على المشاركات التي يصل إليها. وإن بدأ من الخادم نفسه فالنطاق أوسع عادةً." },
          { t: "حالة الأقراص", b: "قرص ضعيف أو مفقود من المصفوفة مع التشفير مشكلتان معًا، ويُنظر في سلامة التخزين قبل الملفات." },
          { t: "سرعة العزل", b: "ما لم يصل إليه التشفير قبل فصل الشبكة قد يبقى سليمًا، ويسهّل إعادة العمل على مراحل." },
        ],
        keep: [
          "ترتيب الأقراص: رقّم كل قرص بموضعه قبل إخراج أي منها.",
          "إعدادات المصفوفة إن كانت معروفة: المستوى، وعدد الأقراص، وطراز الجهاز أو وحدة التحكم.",
          "سجلات النظام كما هي، وصورة لحالة المصفوفة من لوحة الإدارة.",
          "قائمة بالمشاركات المتأثرة والسليمة، ومن كانت لديه صلاحية الكتابة عليها.",
        ],
        avoid: [
          "إعادة بناء المصفوفة: تكتب على الأقراص، وخطأ في الترتيب قد يتلف بيانات كانت مقروءة.",
          "إعادة جهاز NAS إلى إعدادات المصنع: قد تمسح بنية التخزين واللقطات معًا.",
          "ترك المزامنة تعمل مع السحابة أو جهاز آخر: قد تستبدل الملفات السليمة بالمشفّرة.",
          "إعادة وصل الخادم بالشبكة قبل معرفة مصدر الإصابة.",
        ],
        faq: [
          { q: "هل نطفئ الخادم فور اكتشاف الهجوم؟", a: "اعزله عن الشبكة أولًا، ثم قرّر مع مسؤول التقنية. الإطفاء يوقف تشفيرًا ما زال جاريًا، لكنه يمحو ما في الذاكرة من آثار قد تفيد التحليل." },
          { q: "هل تحمي RAID من الفدية؟", a: "لا. تحمي RAID من تعطل قرص، لكنها تكتب الملف المشفّر على الأقراص كما تكتب أي ملف آخر. النسخة المنفصلة عن الشبكة شيء مختلف." },
        ],
      },
      databases: {
        factors: [
          { t: "حجم الجزء المشفّر", b: "في الملفات الكبيرة تشفّر بعض البرامج أجزاء متفرقة فقط، فقد تبقى صفحات كثيرة من القاعدة مقروءة." },
          { t: "سجل العمليات", b: "بقاء السجل سليمًا قد يساعد على الوصول إلى حالة أقرب إلى وقت الحادث." },
          { t: "حالة القاعدة وقت الهجوم", b: "إن توقفت الخدمة فجأة أثناء الكتابة فقد تكون الملفات غير متسقة، إضافةً إلى التشفير." },
          { t: "معرفة بنية الجداول", b: "وصف الجداول أو نسخة قديمة من القاعدة يسهّلان ترتيب البيانات المستخرجة والتحقق منها." },
        ],
        keep: [
          "ملفات القاعدة كلها، البيانات والسجلات معًا، لا ملف البيانات وحده.",
          "نسخة من المجلد المتأثر قبل أي محاولة إرفاق أو إصلاح.",
          "النسخ المجدولة وملفات التصدير القديمة، حتى الجزئي منها.",
          "اسم التطبيق وإصداره، وآخر وقت كانت فيه البيانات صحيحة.",
        ],
        avoid: [
          "إرفاق القاعدة المتضررة بخادم العمل للتجربة: قد تبدأ الخدمة عملية استرداد تغيّر الملفات.",
          "أوامر الإصلاح التي تقبل فقد البيانات قبل أخذ نسخة: قد تحذف الصفحات التالفة بدل استعادتها.",
          "إنشاء قاعدة جديدة بالاسم نفسه في المجلد نفسه.",
          "إدخال بيانات جديدة بلا توثيق أثناء التوقف: يصعب دمجها لاحقًا.",
        ],
        faq: [
          { q: "هل يمكن استخراج جداول محددة من دون القاعدة كاملة؟", a: "قد يكون ممكنًا إذا بقيت صفحات الجدول مقروءة. يوضح الفحص ما يمكن استخراجه، وما ينقصه من سجلات." },
          { q: "هل نستمر بالعمل على قاعدة جديدة أثناء الفحص؟", a: "نعم، إن كانت على بيئة منفصلة وموثوقة. سجّل كل ما يُدخل خلال هذه الفترة حتى يمكن دمجه مع البيانات المستعادة." },
        ],
      },
      "virtual-machines": {
        factors: [
          { t: "مكان التشفير", b: "تشفير ملفات الأقراص الافتراضية على المضيف يختلف عن تشفير الملفات داخل جهاز واحد، ولكل منهما مسار فحص." },
          { t: "طريقة التشفير", b: "ملفات الأقراص كبيرة، وبعض البرامج تشفّر أجزاء منها فقط. قد تبقى داخلها ملفات يمكن استخراجها وإن لم يُقلع الجهاز." },
          { t: "اللقطات وسلسلة القرص", b: "القرص المرتبط بلقطات موزّع على أكثر من ملف، وفقد حلقة منها يؤثر في ما بعدها." },
          { t: "النسخ خارج التخزين المتأثر", b: "نسخة محفوظة في مكان آخر قد تختصر كثيرًا من العمل، حتى لو كانت لجهاز واحد." },
        ],
        keep: [
          "ملفات الأقراص والإعداد واللقطات في مكانها وبأسمائها الحالية.",
          "قائمة بالأجهزة الافتراضية ومواقع تخزينها، ولو كُتبت من الذاكرة.",
          "سجلات المضيف ومنصة الإدارة قبل أن تحلّ محلها سجلات أحدث.",
          "مكان ظهور رسالة الفدية: على المضيف، أم داخل جهاز افتراضي.",
        ],
        avoid: [
          "دمج اللقطات أو حذفها لتوفير مساحة: تغيير يصعب التراجع عنه.",
          "إعادة تثبيت المضيف على وحدة التخزين نفسها.",
          "تشغيل جهاز متأثر للتجربة: الإقلاع يكتب داخل القرص الافتراضي.",
          "إنشاء أجهزة جديدة على مساحة التخزين المتضررة.",
        ],
        faq: [
          { q: "تشفّر جهاز افتراضي واحد فقط، هل البقية سليمة؟", a: "لا يُفترض ذلك. اعزل الشبكة وراجع المضيف وحسابات الإدارة، فقد يكون المهاجم وصل إليها قبل أن يبدأ التشفير." },
          { q: "هل نرسل وحدة التخزين كاملة؟", a: "تواصل أولًا. قد تكفي ملفات أقراص محددة، وقد يلزم التخزين نفسه إذا كان متضررًا أو حُذفت منه ملفات." },
        ],
      },
      backups: {
        factors: [
          { t: "نوع النسخة", b: "النسخة الكاملة مستقلة. أما التزايدية فتعتمد على ما قبلها، وحلقة تالفة واحدة قد توقف ما بعدها." },
          { t: "مكان الحفظ", b: "النسخة المحفوظة على الجهاز نفسه أو على شبكة يصل إليها معرّضة للتشفير معه." },
          { t: "وقت دخول المهاجم", b: "قد يسبق الدخول التشفير بأيام. عندها تكون ملفات آخر نسخة سليمة، لكنها تحمل معها وسيلة الدخول نفسها." },
          { t: "حالة وسيط الحفظ", b: "قرص خارجي متعطل قد يحتاج إلى استعادة بياناته أولًا، قبل النظر في النسخة التي عليه." },
        ],
        keep: [
          "كل النسخ مهما كانت قديمة أو جزئية، مفصولة عن الشبكة.",
          "إعدادات برنامج النسخ وفهرسه. وإن كانت النسخ محمية بكلمة مرور فاحتفظ بها عندك ولا ترسلها عبر النموذج.",
          "رسائل النجاح والفشل الأخيرة من برنامج النسخ: تكشف متى توقفت النسخ فعلًا.",
          "وسائط النسخ القديمة، مثل قرص خارجي أو جهاز خرج من الخدمة.",
        ],
        avoid: [
          "الاستعادة فوق البيانات المتضررة مباشرة: استعد إلى وسيط آخر.",
          "توصيل قرص النسخ بجهاز لم تتأكد من سلامته.",
          "ترك مهمة النسخ التلقائي تعمل: قد تحلّ ملفات مشفّرة محل آخر نسخة سليمة.",
          "حذف سلسلة النسخ لأن آخرها معطوب: ما قبله قد يكون سليمًا.",
        ],
        faq: [
          { q: "النسخة نفسها مشفّرة، هل انتهى الأمر؟", a: "ليس بالضرورة. تُفحص مثل أي ملف مشفّر، ويُبحث معها عن نسخ أقدم أو محذوفة أو محفوظة على وسيط آخر." },
          { q: "كيف نتأكد أن النسخة سليمة؟", a: "استعد عينة منها إلى جهاز معزول، وافتح ملفات من أنواع مختلفة، وقارن تواريخها بآخر عمل معروف. ظهور اسم النسخة في البرنامج لا يكفي." },
        ],
      },
    },
  },
  en: {
    headings: {
      factors: "What affects the result?",
      prepare: "Before you get in touch",
      prepareNote: "Simple steps that protect the chance of recovery and make the first assessment more accurate.",
      keep: "Keep these",
      avoid: "Avoid these",
    },
    pages: {
      "encrypted-files": {
        factors: [
          { t: "The ransomware and its version", b: "Some versions have a known flaw or a published decryption tool. Others have no technical solution without the key." },
          { t: "How it encrypts", b: "Some programs encrypt only part of a large file, so there may be something left to extract. Others encrypt the whole file." },
          { t: "What happened afterwards", b: "Every new write to the disk can reduce what is found of deleted or temporary copies." },
          { t: "Other sources", b: "A copy of the file in an email, the cloud or a colleague's computer may remove the need to decrypt it." },
        ],
        keep: [
          "The ransom note as it is, as a file or a photo of the screen.",
          "A few encrypted files with their new names, plus a healthy copy of one of them if you can find it elsewhere.",
          "The device as it is, once disconnected from the network.",
          "When you noticed the problem and what came before it: a program installed, an attachment opened, a remote connection.",
        ],
        avoid: [
          "Renaming files or removing the added extension: it does not decrypt them, and makes them harder to identify later.",
          "Running a decryption tool on the original files: one that does not match can damage them.",
          "Formatting the disk or reinstalling the system before the assessment.",
          "Deleting encrypted files to free up space: a solution that needs them may appear later.",
        ],
        faq: [
          { q: "Does removing the ransomware remove the encryption?", a: "No. Removing the program stops further damage, but it does not bring back files that were already encrypted. Recovering them is a separate step." },
          { q: "Should I pay the ransom?", a: "Do not pay before an assessment. Payment does not guarantee a key that works, and other options may appear once a sample is examined." },
        ],
      },
      "servers-nas": {
        factors: [
          { t: "Snapshots", b: "They may hold earlier versions of the files, if they were enabled and not deleted during the attack." },
          { t: "Where the encryption started", b: "If it started on an employee's computer, the damage may be limited to the shares that computer could reach. If it started on the server itself, the extent is usually wider." },
          { t: "The state of the disks", b: "A weak or missing disk in the array on top of encryption is two problems at once, and the health of the storage is considered before the files." },
          { t: "How quickly it was isolated", b: "Whatever the encryption had not reached before the network was disconnected may still be intact, which helps work resume in stages." },
        ],
        keep: [
          "The disk order: number each disk by its slot before removing any of them.",
          "The array settings if known: level, number of disks, and the unit or controller model.",
          "System logs as they are, and a photo of the array status from the management panel.",
          "A list of affected and healthy shares, and who had write access to them.",
        ],
        avoid: [
          "Rebuilding the array: it writes to the disks, and a mistake in the order can damage data that was readable.",
          "Resetting the NAS to factory settings: it may erase the storage structure and the snapshots together.",
          "Leaving sync running to the cloud or another device: it may replace healthy files with encrypted ones.",
          "Reconnecting the server to the network before the source of the infection is known.",
        ],
        faq: [
          { q: "Should we shut the server down as soon as we discover the attack?", a: "Isolate it from the network first, then decide with your IT lead. Shutting down stops encryption that is still running, but it also erases traces in memory that may help the analysis." },
          { q: "Does RAID protect against ransomware?", a: "No. RAID protects against a failed disk, but it writes an encrypted file to the disks just as it writes any other. A backup kept off the network is a different thing." },
        ],
      },
      databases: {
        factors: [
          { t: "How much was encrypted", b: "In large files, some programs encrypt only scattered parts, so many pages of the database may still be readable." },
          { t: "The transaction log", b: "An intact log may help reach a state closer to the time of the incident." },
          { t: "The database at the time of the attack", b: "If the service stopped suddenly while writing, the files may be inconsistent as well as encrypted." },
          { t: "Knowing the table structure", b: "A description of the tables or an old copy of the database makes extracted data easier to order and verify." },
        ],
        keep: [
          "All the database files, data and logs together, not the data file alone.",
          "A copy of the affected folder before any attempt to attach or repair.",
          "Scheduled backups and old export files, even partial ones.",
          "The application's name and version, and the last time the data was correct.",
        ],
        avoid: [
          "Attaching the damaged database to a working server as a test: the service may start a recovery process that changes the files.",
          "Repair commands that accept data loss before taking a copy: they may delete damaged pages instead of recovering them.",
          "Creating a new database with the same name in the same folder.",
          "Entering new data without a record during the outage: it is hard to merge later.",
        ],
        faq: [
          { q: "Can specific tables be extracted without the whole database?", a: "It may be possible if the table's pages are still readable. The examination shows what can be extracted and which records are missing." },
          { q: "Can we keep working on a new database during the examination?", a: "Yes, if it is on a separate, trusted environment. Record everything entered during this period so it can be merged with the recovered data." },
        ],
      },
      "virtual-machines": {
        factors: [
          { t: "Where the encryption happened", b: "Encrypting virtual disk files on the host is different from encrypting files inside one machine, and each has its own examination route." },
          { t: "How it encrypts", b: "Virtual disk files are large, and some programs encrypt only parts of them. Files inside may still be extractable even if the machine will not boot." },
          { t: "Snapshots and the disk chain", b: "A disk with snapshots is spread across several files, and losing one link affects those after it." },
          { t: "Backups outside the affected storage", b: "A copy kept elsewhere can save much of the work, even if it covers a single machine." },
        ],
        keep: [
          "Disk, configuration and snapshot files in place, with their current names.",
          "A list of the virtual machines and where they are stored, even if written from memory.",
          "Host and management platform logs, before newer ones replace them.",
          "Where the ransom note appeared: on the host, or inside a virtual machine.",
        ],
        avoid: [
          "Merging or deleting snapshots to free up space: the change is hard to undo.",
          "Reinstalling the host on the same storage volume.",
          "Starting an affected machine as a test: booting writes inside the virtual disk.",
          "Creating new machines on the damaged storage.",
        ],
        faq: [
          { q: "Only one virtual machine was encrypted. Are the others safe?", a: "Do not assume so. Isolate the network and check the host and the admin accounts, as the attacker may have reached them before the encryption began." },
          { q: "Do we send the whole storage unit?", a: "Get in touch first. Specific disk files may be enough, or the storage itself may be needed if it is damaged or files were deleted from it." },
        ],
      },
      backups: {
        factors: [
          { t: "The type of backup", b: "A full backup stands alone. An incremental one depends on those before it, and a single damaged link can stop the ones after it." },
          { t: "Where it was kept", b: "A backup on the same device, or on a network it can reach, is exposed to the same encryption." },
          { t: "When the attacker got in", b: "Entry can come days before the encryption. The files in the latest backup may then be healthy while still carrying the same way in." },
          { t: "The state of the storage medium", b: "A faulty external drive may need its own data recovered first, before the backup on it is considered." },
        ],
        keep: [
          "Every backup, however old or partial, disconnected from the network.",
          "The backup software's settings and catalogue. If the backups have a password, keep it with you and do not send it through the form.",
          "The latest success and failure messages from the backup software: they show when backups really stopped.",
          "Old backup media, such as an external drive or a retired device.",
        ],
        avoid: [
          "Restoring directly over the damaged data: restore to another medium.",
          "Connecting the backup drive to a device you have not confirmed is clean.",
          "Leaving the automatic backup job running: encrypted files may replace the last healthy copy.",
          "Deleting the backup chain because the latest link is damaged: earlier ones may be healthy.",
        ],
        faq: [
          { q: "The backup itself is encrypted. Is it over?", a: "Not necessarily. It is examined like any other encrypted file, alongside a search for older, deleted or separately stored copies." },
          { q: "How do we make sure a backup is healthy?", a: "Restore a sample to an isolated device, open files of different types, and compare their dates with the last known work. Seeing the backup's name in the software is not enough." },
        ],
      },
    },
  },
};
