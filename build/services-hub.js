"use strict";
/* ==========================================================================
   صفحة الخدمات /services/ و/en/services/ (البند 7 من خطة 2026-12-22).

   كان العنوان العربي تحويلًا إلى /#services والإنكليزي 403. الصفحة تجيب سؤالًا لا
   تجيبه الرئيسية: «لا أعرف نوع عطلي، أي خدمة تخصّني؟» — فتبدأ مما يراه الزائر
   (match) لا من أسماء الأجهزة. أوصاف الخدمات تُقرأ من home.services.rows فلا
   تتناقض قائمتان، وservicesHubPage يُفشل البناء إن نقصت خدمة من match.
   ========================================================================== */
module.exports = {
  ar: {
    metaTitle: "خدمات استعادة البيانات في الرياض | من الصفر إلى الواحد",
    metaDesc: "ثماني خدمات لاستعادة البيانات من الأقراص وSSD وRAID والهواتف وكاميرات المراقبة وبعد الفدية. ابدأ مما تراه على جهازك واعرف الخدمة المناسبة.",
    crumb: "الخدمات",
    title: "خدمات استعادة البيانات",
    lead: "لا يلزمك أن تعرف نوع العطل. ابحث عن أقرب وصف لما يحدث، وافتح صفحته: ستجد ما تتوقف عنه الآن، وكيف نفحص الحالة.",
    match: {
      eyebrow: "ابدأ مما تراه",
      title: "ما الذي يحدث لجهازك؟",
      note: "إن انطبق أكثر من وصف، فاختر ما حدث أولًا واذكر الباقي عند التواصل.",
      items: {
        ransomware: "ملفاتي لا تفتح، وتغيّر امتدادها، وظهرت رسالة تطلب فدية",
        hdd: "القرص الصلب يصدر صوتًا، أو سقط، أو لا يظهر في الجهاز",
        "ssd-nvme": "قرص SSD اختفى فجأة، أو صار يظهر بحجم خاطئ",
        "raid-servers": "الخادم أو NAS توقف، أو خرج قرص من المصفوفة",
        cctv: "تسجيلات الكاميرات محذوفة، أو جهاز التسجيل لا يعرضها",
        "after-format": "حذفت ملفات، أو هيّأت القرص، أو أعدت تثبيت النظام",
        phones: "الهاتف وقع أو تبلّل أو لا يعمل، وفيه صور لا نسخة منها",
        "memory-cards": "بطاقة الذاكرة أو وحدة USB تطلب التهيئة أو لا تُقرأ",
      },
    },
    all: { eyebrow: "كل الخدمات", title: "ماذا تجد في كل خدمة؟" },
    faq: {
      eyebrow: "قبل أن تختار",
      title: "أسئلة عن اختيار الخدمة",
      items: [
        { q: "لا أجد وصفًا يشبه حالتي، ماذا أفعل؟", a: "أرسل ما حدث بكلماتك: نوع الجهاز، ومتى بدأت المشكلة، وما جُرّب بعدها. نحدّد نحن المسار المناسب." },
        { q: "ماذا لو اخترت الخدمة الخطأ؟", a: "لا يؤثر ذلك في حالتك. الفحص هو ما يحدّد نوع العطل وطريقة العمل، لا اسم الصفحة التي تواصلت منها." },
        { q: "هل الفحص مجاني؟", a: "نعم، الفحص والتشخيص مجانيان وبلا التزام. تعرف حالة جهازك والخيارات المتاحة، ثم تقرّر." },
      ],
    },
    cta: { title: "لم تحدّد الخدمة بعد؟", body: "صف لنا ما حدث، ونعطيك أول خطوة صحيحة. وحتى ذلك الحين، أوقف استخدام الجهاز." },
  },
  en: {
    metaTitle: "Data Recovery Services in Riyadh | Zero 2 One",
    metaDesc: "Eight data recovery services: hard drives, SSDs, RAID, phones, CCTV, memory cards, deleted files and ransomware. Start from what you see and find the right one.",
    crumb: "Services",
    title: "Data Recovery Services",
    lead: "You don't need to know what the fault is. Find the closest description of what is happening and open its page: it tells you what to stop doing now, and how we examine the case.",
    match: {
      eyebrow: "Start from what you see",
      title: "What is happening to your device?",
      note: "If more than one description fits, choose what happened first and mention the rest when you get in touch.",
      items: {
        ransomware: "My files won't open, their extension changed, and a ransom message appeared",
        hdd: "The hard drive makes a noise, was dropped, or doesn't show up",
        "ssd-nvme": "An SSD disappeared suddenly, or now shows the wrong size",
        "raid-servers": "The server or NAS stopped, or a disk dropped out of the array",
        cctv: "Camera footage was deleted, or the recorder won't show it",
        "after-format": "I deleted files, formatted the disk, or reinstalled the system",
        phones: "The phone was dropped, got wet or won't turn on, and its photos have no backup",
        "memory-cards": "A memory card or USB drive asks to be formatted, or can't be read",
      },
    },
    all: { eyebrow: "All services", title: "What does each service cover?" },
    faq: {
      eyebrow: "Before you choose",
      title: "Questions about choosing a service",
      items: [
        { q: "Nothing here matches my case. What do I do?", a: "Send us what happened in your own words: the type of device, when the problem started, and what was tried afterwards. We work out the right route." },
        { q: "What if I choose the wrong service?", a: "It makes no difference to your case. The examination determines the fault and the method, not the page you contacted us from." },
        { q: "Is the inspection free?", a: "Yes, inspection and diagnosis are free with no obligation. You learn the state of your device and the options available, then decide." },
      ],
    },
    cta: { title: "Still not sure which service?", body: "Tell us what happened and we'll give you the first correct step. Until then, stop using the device." },
  },
};
