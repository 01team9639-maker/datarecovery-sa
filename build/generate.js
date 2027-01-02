/* ==========================================================================
   Static site generator — من الصفر إلى الواحد
   Renders standalone HTML files for AR + EN:
     /ar/index.html, /en/index.html          (homepage)
     /{lang}/services/{slug}.html             (6 service pages each)
     /index.html                              (language redirect)
     /sitemap.xml, /robots.txt
   Run: node build/generate.js
   ========================================================================== */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const services = require("./services");
const depth = require("./depth");
const about = require("./about");
const faqContent = require("./faq-page");
const ransomwareCases = require("./ransomware-cases");
// الحالات الموثّقة (عمل حقيقي) منفصلة عن التوضيحية أعلاه — انظر رأس الملف.
const { hub: csHub, cases: csCases } = require("./case-studies");
const csFeatured = csCases.find((c) => c.featured) || csCases[0];
const rwText = require("./ransomware-section");
const rwDepth = require("./ransomware-depth");
const svcHub = require("./services-hub");
const ransomwareAssessmentPhp = require("./ransomware-assessment-php");
const trustLogos = require("./trust-logos");
// Display order lives in site.js next to the content, not in the data files, so
// reordering a nav never means editing a content module. Anything not named in
// the order list sorts to the end rather than silently jumping to the front.
const orderBy = (list, order) => {
  const rank = (s) => { const i = order.indexOf(s); return i === -1 ? order.length : i; };
  return [...list].sort((a, b) => rank(a.slug) - rank(b.slug));
};
const cities = orderBy(require("./cities"), config0().cityOrder);
/* The articles section is switched off at the source rather than deleted: the
   owner retired it on 2026-08-25 now that /blog/ exists. Everything downstream
   is already gated on `posts.length` — the index and article pages, the sitemap
   entries, the llms.txt listing and the footer link all disappear with it, and
   `build/articles.js` keeps the five pieces intact for migration to the blog.
   Note the blog is not a copy of them: it carries two different posts. */
const posts = config0().articles === false
  ? []
  : orderBy(require("./articles"), config0().articlesOrder);
function config0() { return require("./site").config; }
const { config, claims, ui, home, contact, privacy, socialProof } = require("./site");

const ROOT = path.join(__dirname, "..");
const BASE = config.baseUrl;
// Images can be served from a CDN by setting config.cdn; otherwise from BASE.
const IMG = config.cdn || BASE;
const LANGS = ["ar", "en"];

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/* ---------- Cache busting ----------
   CSS/JS are served with a one-day cache, so without this a returning visitor
   keeps the old stylesheet after a deploy and the page renders half-styled.
   Appending a content hash makes every change a new URL, fetched immediately,
   while unchanged files keep their hash (and stay cached, and stay
   deterministic for the idempotence test). */
// Build the minified stylesheets before anything hashes them, so an edit to
// the authored CSS can never ship as a stale `.min.css`.
require("./minify-css").buildMinifiedCss(ROOT);

const _assetHashes = new Map();
function asset(rel) {
  if (!_assetHashes.has(rel)) {
    let tag = "";
    try {
      tag = crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, rel))).digest("hex").slice(0, 8);
    } catch (e) { /* not generated yet — ship the bare path rather than a wrong hash */ }
    _assetHashes.set(rel, tag);
  }
  const tag = _assetHashes.get(rel);
  return `/${rel}${tag ? `?v=${tag}` : ""}`;
}

const wa = () => `https://wa.me/${config.whatsapp}`;

/* Floating WhatsApp button — the brand mark supplied by the client, with the
   stylesheet classes flattened to fill attributes (no <style> in our HTML). */
const whatsappGlyph = `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path fill="#25D366" d="M17,0C8.7,0,2,6.7,2,15c0,3.4,1.1,6.6,3.2,9.2l-2.1,6.4c-0.1,0.4,0,0.8,0.3,1.1C3.5,31.9,3.8,32,4,32 c0.1,0,0.3,0,0.4-0.1l6.9-3.1C13.1,29.6,15,30,17,30c8.3,0,15-6.7,15-15S25.3,0,17,0z"/><path fill="#ffffff" d="M25.7,20.5c-0.4,1.2-1.9,2.2-3.2,2.4C22.2,23,21.9,23,21.5,23c-0.8,0-2-0.2-4.1-1.1c-2.4-1-4.8-3.1-6.7-5.8 L10.7,16C10.1,15.1,9,13.4,9,11.6c0-2.2,1.1-3.3,1.5-3.8c0.5-0.5,1.2-0.8,2-0.8c0.2,0,0.3,0,0.5,0c0.7,0,1.2,0.2,1.7,1.2l0.4,0.8 c0.3,0.8,0.7,1.7,0.8,1.8c0.3,0.6,0.3,1.1,0,1.6c-0.1,0.3-0.3,0.5-0.5,0.7c-0.1,0.2-0.2,0.3-0.3,0.3c-0.1,0.1-0.1,0.1-0.2,0.2 c0.3,0.5,0.9,1.4,1.7,2.1c1.2,1.1,2.1,1.4,2.6,1.6l0,0c0.2-0.2,0.4-0.6,0.7-0.9l0.1-0.2c0.5-0.7,1.3-0.9,2.1-0.6 c0.4,0.2,2.6,1.2,2.6,1.2l0.2,0.1c0.3,0.2,0.7,0.3,0.9,0.7C26.2,18.5,25.9,19.8,25.7,20.5z"/></svg>`;
function whatsappFab(lang) {
  const label = lang === "ar" ? "تواصل معنا عبر واتساب" : "Chat with us on WhatsApp";
  return `
  <a class="wa-fab" href="${wa()}" target="_blank" rel="noopener" aria-label="${esc(label)}">${whatsappGlyph}</a>`;
}
const ltr = (s) => `<span dir="ltr">${esc(s)}</span>`;
// Forward arrow points toward the reading direction: left in RTL, right in LTR.
const fwd = (lang) => (lang === "ar" ? "←" : "→");

/* ---------- inline SVG icons (monochrome, currentColor) ---------- */
const icons = {
  arrowUR: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>`,
  location: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.12.9.33 1.78.62 2.6a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.5-1.06a2 2 0 0 1 2.1-.45c.82.29 1.7.5 2.6.62A2 2 0 0 1 22 16.9z"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.5A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.16l-.3-.18-2.9.9.93-2.82-.2-.31A8.2 8.2 0 1 1 12 20.2zm4.6-6.14c-.25-.13-1.48-.73-1.71-.82-.23-.08-.4-.12-.56.13-.17.25-.64.81-.79.98-.14.16-.29.18-.54.06-.25-.13-1.06-.39-2.02-1.25-.75-.66-1.25-1.48-1.4-1.73-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.43 1.03 2.6.13.17 1.78 2.72 4.3 3.81.6.26 1.07.42 1.44.54.6.19 1.15.16 1.58.1.48-.07 1.48-.6 1.69-1.19.21-.58.21-1.08.15-1.19-.06-.11-.23-.17-.48-.29z"/></svg>`,
  email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>`,
  social: {
    // Same mark as the contact rows above — the footer reads `icons.social`,
    // a separate map, so a social entry whose icon lives only in `icons`
    // renders the string "undefined" beside its name.
    whatsapp: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.5A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.16l-.3-.18-2.9.9.93-2.82-.2-.31A8.2 8.2 0 1 1 12 20.2zm4.6-6.14c-.25-.13-1.48-.73-1.71-.82-.23-.08-.4-.12-.56.13-.17.25-.64.81-.79.98-.14.16-.29.18-.54.06-.25-.13-1.06-.39-2.02-1.25-.75-.66-1.25-1.48-1.4-1.73-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.43 1.03 2.6.13.17 1.78 2.72 4.3 3.81.6.26 1.07.42 1.44.54.6.19 1.15.16 1.58.1.48-.07 1.48-.6 1.69-1.19.21-.58.21-1.08.15-1.19-.06-.11-.23-.17-.48-.29z"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none"/></svg>`,
    x: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2H21.5l-7.5 8.57L23 22h-6.75l-5.29-6.92L4.9 22H1.64l8.02-9.17L1 2h6.92l4.78 6.32L18.244 2zm-1.18 18h1.83L7.03 3.9H5.06L17.064 20z"/></svg>`,
    tiktok: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 3c.3 2.1 1.5 3.5 3.5 3.72v2.55c-1.2.06-2.4-.22-3.5-.83v5.72c0 3.5-2.6 5.84-5.85 5.84A5.6 5.6 0 0 1 5 14.35c0-3.23 2.94-5.63 6.3-5v2.72c-.4-.12-.8-.18-1.2-.18-1.5 0-2.72 1.2-2.72 2.66 0 1.5 1.2 2.7 2.7 2.7 1.6 0 2.82-1.24 2.82-2.98V3h1.6z"/></svg>`,
    facebook: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.9 3.77-3.9 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>`,
    youtube: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.77-1.78C19.3 5.1 12 5.1 12 5.1s-7.3 0-8.83.42A2.5 2.5 0 0 0 1.4 7.3C1 8.8 1 12 1 12s0 3.2.4 4.7a2.5 2.5 0 0 0 1.77 1.78C4.7 18.9 12 18.9 12 18.9s7.3 0 8.83-.42a2.5 2.5 0 0 0 1.77-1.78C23 15.2 23 12 23 12zM9.75 15V9l5.2 3-5.2 3z"/></svg>`,
    linkedin: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.76-2.05C20.4 8.65 22 10.6 22 14v7h-4v-6.2c0-1.48-.03-3.38-2.06-3.38-2.06 0-2.38 1.6-2.38 3.27V21H9z"/></svg>`
  }
};

/* Arabic is the primary market, so it owns the site root and carries no prefix;
   every other language is served under /<lang>/. Both keep distinct URLs, which
   is what hreflang and per-language indexing require. */
const DEFAULT_LANG = "ar";
const langPrefix = (lang) => (lang === DEFAULT_LANG ? "" : `/${lang}`);
// Where a page is written on disk (mirrors the URL, minus the leading slash).
const outPath = (lang, rel) => (lang === DEFAULT_LANG ? rel : `${lang}/${rel}`);

const homeUrl = (lang) => `${langPrefix(lang)}/`;
const svcUrl = (lang, slug) => `${langPrefix(lang)}/services/${slug}.html`;
const contactUrl = (lang) => `${langPrefix(lang)}/contact.html`;
const privacyUrl = (lang) => `${langPrefix(lang)}/privacy.html`;
const aboutUrl = (lang) => `${langPrefix(lang)}/about.html`;
const faqUrl = (lang) => `${langPrefix(lang)}/faq.html`;
const absHome = (lang) => BASE + homeUrl(lang);
const absSvc = (lang, slug) => BASE + svcUrl(lang, slug);
const absContact = (lang) => BASE + contactUrl(lang);
const absPrivacy = (lang) => BASE + privacyUrl(lang);
const absAbout = (lang) => BASE + aboutUrl(lang);
const absFaq = (lang) => BASE + faqUrl(lang);
const cityUrl = (lang, slug) => `${langPrefix(lang)}/cities/${slug}.html`;
const articlesUrl = (lang) => `${langPrefix(lang)}/articles/`;
/* The Hugo blog owns /blog/ and nests English at /blog/en/ — not /en/blog/,
   which would need a deploy scope touching the domain root. It therefore does
   not go through langPrefix() like every other section here. */
const blogUrl = (lang) => (lang === "en" ? "/blog/en/" : "/blog/");
/* Illustrative case pages hang off the service they belong to, so the URL says
   what they are before the page loads, and a future service can add its own set
   without a second top-level directory. */
const caseUrl = (lang, slug) => `${langPrefix(lang)}/services/ransomware/cases/${slug}.html`;
const absCase = (lang, slug) => BASE + caseUrl(lang, slug);
/* دراسات الحالة: محور على /case-studies/ والحالات الموثّقة مجلدات تحته،
   بنمط قسم الفدية نفسه. الحالات التوضيحية تبقى في عناوينها أعلاه: نقلها
   يعني تحويلات جديدة والتحويلات مجمّدة بانتظار قرار SEO. */
const csUrl = (lang, slug = "") => `${langPrefix(lang)}/case-studies/${slug ? slug + "/" : ""}`;
const absCs = (lang, slug = "") => BASE + csUrl(lang, slug);
const svcHubUrl = (lang) => `${langPrefix(lang)}/services/`;
const absSvcHub = (lang) => BASE + svcHubUrl(lang);
const postUrl = (lang, slug) => `${langPrefix(lang)}/articles/${slug}.html`;
const absCity = (lang, slug) => BASE + cityUrl(lang, slug);
const absArticles = (lang) => BASE + articlesUrl(lang);
const absPost = (lang, slug) => BASE + postUrl(lang, slug);

/* ---------- JSON-LD schema ---------- */
function localBusiness(lang) {
  const t = ui[lang];
  return {
    "@type": "LocalBusiness",
    "@id": BASE + "/#business",
    name: t.brand,
    // The business traded as Osool before rebranding to Zero 2 One, and the social
    // profiles in `sameAs` still carry the old name. Declaring the former name as
    // alternateName is what tells search engines these are ONE entity — without it
    // the old and new names compete as two businesses on the same domain, which is
    // the identity split the site audit flagged as its top-priority problem.
    alternateName: config.alternateNames,
    url: absHome(lang),
    description: home[lang].metaDesc,
    telephone: config.phoneDisplay,
    email: config.email,
    image: `${IMG}/assets/img/og.png`,
    logo: `${IMG}/assets/img/logo-mark.png`,
    address: {
      "@type": "PostalAddress",
      streetAddress: config.address[lang].street,
      addressLocality: config.address[lang].city,
      addressCountry: "SA"
    },
    hasMap: config.mapsUrl,
    geo: { "@type": "GeoCoordinates", latitude: config.geo.lat, longitude: config.geo.lng },
    areaServed: { "@type": "Country", name: "SA" },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "10:00", closes: "22:00"
    },
    // sameAs ties the business entity to its social profiles (GEO / knowledge graph).
    sameAs: config.socials.filter((s) => s.profile !== false).map((s) => s.url),
    inLanguage: lang
  };
}
/* Every page carries a WebPage node with explicit dates — search and answer
   engines use them as the freshness signal (nothing else on the page dates it). */
function webPage(lang, url, name, desc) {
  return {
    "@type": "WebPage",
    "@id": url + "#webpage",
    url,
    name,
    description: desc,
    inLanguage: lang,
    isPartOf: { "@id": BASE + "/#website" },
    about: { "@id": BASE + "/#business" },
    datePublished: config.contentPublished,
    dateModified: config.contentUpdated
  };
}

function faqPage(items) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a }
    }))
  };
}
function serviceSchema(lang, s) {
  const c = s[lang];
  return {
    "@type": "Service",
    name: c.title,
    serviceType: c.title,
    description: c.metaDesc,
    provider: { "@id": BASE + "/#business" },
    areaServed: { "@type": "Country", name: "SA" },
    url: absSvc(lang, s.slug),
    inLanguage: lang
  };
}
function breadcrumb(lang, s) {
  const t = ui[lang];
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: absHome(lang) },
      { "@type": "ListItem", position: 2, name: t.breadcrumbServices, item: absSvcHub(lang) },
      { "@type": "ListItem", position: 3, name: s[lang].title, item: absSvc(lang, s.slug) }
    ]
  };
}
const jsonForInlineScript = (value) => JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (char) => ({
  "<": "\\u003C",
  ">": "\\u003E",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029"
})[char]);
const jsonLd = (obj) =>
  `<script type="application/ld+json">${jsonForInlineScript({ "@context": "https://schema.org", ...obj })}</script>`;

/* ---------- Analytics loader (first-party external file, CSP-safe) ----------
   The Google Tag Manager bootstrap can't be inlined (strict no-inline-script
   CSP + tests), so it ships as a same-origin file that injects gtm.js.
   GA4 (G-N9DWW17NX7) is added as a tag *inside* the GTM container. */
/* ---------- الموافقة (Consent Mode v2) ----------
   يُحمَّل متزامنًا وقبل أي أداة قياس. الترتيب ليس تفضيلًا: Google Consent Mode
   يشترط وصول الحالة الافتراضية إلى dataLayer قبل إقلاع الحاوية، وإلا احتُسبت
   الزيارة على الوضع الممنوح ضمنًا وضاع معنى الرفض.

   الافتراضي رفضٌ لكل شيء عدا security_storage — وهو ما يحتاجه رمز CSRF وحدّ
   المعدّل في النموذج، ولا علاقة له بالتتبّع. وهذا ما تفرضه اللائحة السعودية
   لحماية البيانات الشخصية كما تفرضه GDPR: الصمت ليس موافقة.

   وبلا سكربت مضمّن: سياسة الأمان هنا بلا unsafe-inline، فالنسخة المضمّنة التي
   توزّعها جوجل تُحجب صامتة. */
function consentJs() {
  return `"use strict";
(function (w, d) {
  var KEY = "z2o:consent";
  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }
  w.gtag = w.gtag || gtag;

  var DENIED = {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    functionality_storage: "denied",
    personalization_storage: "denied",
    security_storage: "granted"
  };

  /* القبول يرفع analytics_storage وحده — لأن الشريط يطلب القياس وحده.

     الأذونات الأخرى تبقى على حالها لا مجاملةً بل مطابقةً للاستخدام الفعلي:
     ad_storage و ad_user_data و ad_personalization مرفوضة لأن الزائر وافق
     على قياس أداء الموقع لا على بناء جمهور إعلاني منه؛ و
     functionality_storage و personalization_storage مرفوضة لأن الموقع لا
     يستعملهما أصلًا — تخزينه الوحيدان هما اختيار الموافقة نفسه وعلامة
     الشاشة الافتتاحية، وكلاهما ضروري لا تخصيصي، ويغطّيهما
     security_storage الممنوح ابتداءً.

     رفعُ إذن لا نستعمله يوسّع الموافقة إلى ما لم يُطلَب ويجعل وصف «قياس
     فقط» كاذبًا. */
  function granted() {
    var o = {};
    for (var k in DENIED) o[k] = DENIED[k];
    o.analytics_storage = "granted";
    return o;
  }

  var saved = null;
  try { saved = w.localStorage.getItem(KEY); } catch (e) { /* وضع خاص */ }

  // الحالة الافتراضية تُرسَل دائمًا أولًا، ثم يرفعها التحديث إن سبقت الموافقة.
  gtag("consent", "default", DENIED);
  if (saved === "granted") gtag("consent", "update", granted());

  w.z2oConsent = {
    key: KEY,
    state: saved,
    grant: function () {
      try { w.localStorage.setItem(KEY, "granted"); } catch (e) {}
      this.state = "granted";
      gtag("consent", "update", granted());
      w.dataLayer.push({ event: "consent_granted" });
      w.dispatchEvent(new Event("z2o:consent-granted"));
    },
    deny: function () {
      try { w.localStorage.setItem(KEY, "denied"); } catch (e) {}
      this.state = "denied";
      gtag("consent", "update", DENIED);
      w.dataLayer.push({ event: "consent_denied" });
    },
    /* سحب الموافقة بعد منحها: الحالة تُخفَّض في الذاكرة والتخزين معًا، لكن
       الحاوية تكون قد أقلعت وكوكيز الطرف الأول كُتبت. فالسحب يمسح ما نملك
       مسحه ثم يُعيد التحميل — وهي الطريقة الوحيدة الموثوقة لإيقاف ما يعمل
       أصلًا، والوعد بالإيقاف بلا تنفيذه أسوأ من عدم عرضه. */
    withdraw: function () {
      try { w.localStorage.setItem(KEY, "denied"); } catch (e) {}
      this.state = "denied";
      gtag("consent", "update", DENIED);
      var names = d.cookie.split(";");
      for (var n = 0; n < names.length; n++) {
        var name = names[n].split("=")[0].trim();
        if (!/^_ga|^_gid|^_gcl|^_clck|^_clsk|^MUID/.test(name)) continue;
        var host = w.location.hostname;
        d.cookie = name + "=; Max-Age=0; path=/";
        d.cookie = name + "=; Max-Age=0; path=/; domain=" + host;
        d.cookie = name + "=; Max-Age=0; path=/; domain=." + host;
      }
      w.location.reload();
    },
    /* يُستدعى من رابط «إعدادات الخصوصية» في الفوتر. فتح الإعدادات لا يمحو
       الاختيار السابق: من رفض ثم فتح الإعدادات ليقرأ وأغلقها بلا اختيار
       يبقى رافضًا، لا يعود الشريط يلاحقه في كل صفحة. الاختيار يتغيّر حين
       يضغط زرًّا، لا حين ينظر. */
    reopen: function () {
      w.dispatchEvent(new Event("z2o:consent-reopen"));
    }
  };
})(window, document);
`;
}

/* ---------- شريط الموافقة ----------
   يُحمَّل مؤجَّلًا: لا علاقة له بإقلاع القياس — ذاك يتولاه consent.js متزامنًا —
   وإنما بعرض الخيار للزائر. فتأجيله لا يؤخّر شيئًا ولا يزاحم LCP.

   ولا يدفع المحتوى: position:fixed خارج تدفّق الصفحة، فلا يضيف بكسلًا واحدًا
   إلى CLS الذي أصلحناه للتوّ. */
function consentBannerJs() {
  return `"use strict";
(function (w, d) {
  var c = w.z2oConsent;
  if (!c) return;

  var ar = d.documentElement.lang !== "en";
  var T = ar ? {
    body: "نستعمل ملفات تعريف الارتباط لقياس أداء الموقع وتحسينه. لا نجمع اسمك ولا رقمك ولا تفاصيل حالتك لأغراض القياس.",
    accept: "أوافق", reject: "أرفض", more: "سياسة الخصوصية",
    href: "/privacy.html", label: "إشعار ملفات تعريف الارتباط",
    settings: "إعدادات الخصوصية", withdraw: "سحب الموافقة على القياس"
  } : {
    body: "We use cookies to measure and improve site performance. We never collect your name, phone or case details for measurement.",
    accept: "Accept", reject: "Reject", more: "Privacy policy",
    href: "/en/privacy.html", label: "Cookie notice",
    settings: "Privacy settings", withdraw: "Withdraw measurement consent"
  };

  /* شريط غير حاجز، لا نافذة حوار. جرّبتُ النافذة (2026-09-16) فظهر عيبها
     على الإنتاج في 2026-09-17: من يفتح سياسة الخصوصية من الشريط يصل إلى
     صفحة يظهر فيها الشريط نفسه ويحبس التركيز من جديد — اثنتا عشرة ضغطة Tab
     تدور بين الأزرار الثلاثة ولا تبلغ سطرًا من السياسة. أي لا يمكن قراءة ما
     يُطلَب القبول به قبل القبول.

     فالشريط منطقة (region) مسمّاة: لا يسرق التركيز ولا يحبسه. وموضعه أول
     الصفحة في ترتيب المستند وإن ظهر أسفل الشاشة، فيبلغه مستعمل لوحة المفاتيح
     وقارئ الشاشة قبل أي شيء آخر — بثلاث ضغطات يتجاوزه — وهو ترتيب شريط
     الموافقة في نظام تصميم GOV.UK. */
  var box = d.createElement("section");
  box.className = "consent";
  box.setAttribute("aria-label", T.label);

  var p = d.createElement("p");
  p.className = "consent__text";
  p.appendChild(d.createTextNode(T.body + " "));
  var a = d.createElement("a");
  a.href = T.href; a.textContent = T.more;
  p.appendChild(a);

  var row = d.createElement("div");
  row.className = "consent__actions";

  function button(text, cls, fn) {
    var b = d.createElement("button");
    b.type = "button";
    b.className = "consent__btn " + cls;
    b.textContent = text;
    b.addEventListener("click", function () {
      fn();
      hide();
      var l = d.querySelector("[data-consent-settings]");
      if (l) l.textContent = c.state === "granted" ? T.withdraw : T.settings;
    });
    return b;
  }

  row.appendChild(button(T.reject, "consent__btn--ghost", function () { c.deny(); }));
  row.appendChild(button(T.accept, "consent__btn--solid", function () { c.grant(); }));

  box.appendChild(p);
  box.appendChild(row);

  /* التركيز:
     - الظهور التلقائي لا ينقل التركيز: الزائر لم يطلب شيئًا بعد.
     - الفتح من رابط الفوتر ينقله إلى الشريط نفسه — طلبٌ صريح، ومن طلبه
       يُنتظَر أن يجد ما فتحه. الشريط كلّه لا زرّ بعينه، فلا يُدفَع إلى قبول
       أو رفض بمجرد Enter.
     - Escape والتركيز داخل الشريط يُغلقه بلا اختيار: الحالة لا تتغيّر، فالقياس
       يبقى محجوبًا ما لم يُقبَل، ورابط الفوتر يعيد فتحه، ويظهر في الصفحة
       التالية ما دام لا اختيار محفوظ. Escape خارج الشريط لا يخصّه (الدرج
       في main.js يستعمله).
     - عند الإغلاق يعود التركيز إلى من فتحه. وإن ظهر تلقائيًّا وأُغلق بلوحة
       المفاتيح ينتقل إلى أول عنصر بعده في الصفحة — حيث كان سيصل Tab التالي.
       وبالفأرة لا يُنقَل التركيز: نقله يُظهر رابط «تخطَّ إلى المحتوى» لمن لم
       يستعمل لوحة المفاتيح أصلًا. */
  var opener = null;
  var viaKeyboard = false;
  d.addEventListener("keydown", function () { viaKeyboard = true; }, true);
  d.addEventListener("pointerdown", function () { viaKeyboard = false; }, true);

  box.addEventListener("keydown", function (e) {
    if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); hide(); }
  });

  function show(fromUser) {
    if (box.parentNode) return;
    d.body.insertBefore(box, d.body.firstChild);
    if (fromUser) {
      opener = d.activeElement && d.activeElement !== d.body ? d.activeElement : null;
      box.setAttribute("tabindex", "-1");
      box.focus();
    }
  }

  function nextFocusable() {
    var all = d.querySelectorAll("a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex='-1'])");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (box.contains(el) || el.offsetParent === null) continue;
      return el;
    }
    return null;
  }

  function hide() {
    if (!box.parentNode) return;
    var hadFocus = box.contains(d.activeElement);
    box.remove();
    box.removeAttribute("tabindex");
    if (hadFocus) {
      var target = opener && d.contains(opener) ? opener : (viaKeyboard ? nextFocusable() : null);
      if (target && target.focus) target.focus();
    }
    opener = null;
  }

  // يُفتح عند أول زيارة، ويُعاد فتحه من رابط «إعدادات الخصوصية» في الفوتر.
  if (!c.state) show(false);
  w.addEventListener("z2o:consent-reopen", function () { show(true); });

  // رابط الفوتر: يُعرَض دائمًا، ونصّه يتبع الحالة — من وافق يرى «سحب
  // الموافقة»، ومن رفض أو لم يختر يرى «إعدادات الخصوصية».
  var link = d.querySelector("[data-consent-settings]");
  if (link) {
    var label = function () {
      link.textContent = c.state === "granted" ? T.withdraw : T.settings;
    };
    label();
    link.addEventListener("click", function (e) {
      e.preventDefault();
      if (c.state === "granted") { c.withdraw(); return; }
      c.reopen();
    });
  }

  box.__hide = hide;
})(window, document);
`;
}

function analyticsJs() {
  return `"use strict";
// Google Tag Manager loader — generated from config.gtm (${config.gtm}).
// Injects the container via createElement + insertBefore only, with no dynamic
// markup or code sinks, so it stays CSP- and audit-clean. GA4 is configured as
// a tag inside the GTM container.
// الحاوية لا تُحمَّل قبل الموافقة. Consent Mode وحده يمنع التخزين لكنه يُبقي
// الطلبات ذاهبة إلى جوجل، وسياسة الخصوصية هنا تعد بأن أدوات القياس «لا يعمل
// أيٌّ منها قبل موافقتك» — فالوعد يُنفَّذ بالحجب لا بالتخفيف. وإن وافق الزائر
// أثناء الجلسة تُحمَّل عند الحدث بلا إعادة تحميل الصفحة.
function boot(w, d, s, l, i) {
  if (d.getElementById("gtm-tag")) return;
  w[l] = w[l] || [];
  w[l].push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
  var f = d.getElementsByTagName(s)[0];
  var j = d.createElement(s);
  var dl = l !== "dataLayer" ? "&l=" + l : "";
  j.async = true;
  j.id = "gtm-tag";
  j.src = "https://www.googletagmanager.com/gtm.js?id=" + i + dl;
  f.parentNode.insertBefore(j, f);
}
var GTM_ID = ${JSON.stringify(config.gtm)};
if (window.z2oConsent && window.z2oConsent.state === "granted") {
  boot(window, document, "script", "dataLayer", GTM_ID);
} else {
  window.addEventListener("z2o:consent-granted", function () {
    boot(window, document, "script", "dataLayer", GTM_ID);
  });
}
`;
}

function clarityJs() {
  return `"use strict";
// Microsoft Clarity loader — generated from config.clarity (${config.clarity}).
// Microsoft ships this as an inline <script>. The site's CSP has no
// 'unsafe-inline', so pasted inline it would be blocked outright and record
// nothing — which is exactly how the blog ran without analytics for weeks.
// Same code, hoisted to a first-party file: createElement + insertBefore only,
// no dynamic markup and no code sinks.
// Clarity يسجّل جلسة الزائر وحركة مؤشّره، فلا يُحمَّل قبل موافقته. وإن وافق
// لاحقًا في الجلسة نفسها يُحمَّل عند الحدث بلا إعادة تحميل الصفحة.
function load(c, l, a, r, i, t, y) {
  if (l.getElementById("clarity-tag")) return;
  c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
  t = l.createElement(r); t.async = 1; t.id = "clarity-tag";
  t.src = "https://www.clarity.ms/tag/" + i;
  y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
}
var ID = ${JSON.stringify(config.clarity)};
if (window.z2oConsent && window.z2oConsent.state === "granted") {
  load(window, document, "clarity", "script", ID);
} else {
  window.addEventListener("z2o:consent-granted", function () {
    load(window, document, "clarity", "script", ID);
  });
}
`;
}

/* ---------- <head> + document shell ---------- */
function docStart({ lang, title, desc, canonical, altAr, altEn, schemas, noindex }) {
  const t = ui[lang];
  const dir = t.dir;
  const graph = jsonLd({ "@graph": schemas });
  const svcItems = config.serviceOrder
    .map((slug) => `<span class="preloader__svc-item">${esc(t.serviceNames[slug])}</span>`)
    .join("\n        ");
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="${asset("assets/js/bootstrap.js")}"></script>${config.gtm || config.clarity ? `\n  <script src="${asset("assets/js/consent.js")}"></script>` : ""}${config.gtm ? `\n  <link rel="preconnect" href="https://www.googletagmanager.com" crossorigin>\n  <script src="${asset("assets/js/analytics.js")}" async></script>` : ""}${config.clarity ? `\n  <script src="${asset("assets/js/clarity.js")}" async></script>` : ""}${config.gtm || config.clarity ? `\n  <script src="${asset("assets/js/consent-banner.js")}" defer></script>` : ""}
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#011e22">
  <meta name="color-scheme" content="dark light">${noindex ? `\n  <meta name="robots" content="noindex, follow">` : ""}
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="ar" href="${altAr}">
  <link rel="alternate" hreflang="en" href="${altEn}">
  <!-- x-default يشير إلى النسخة العربية من هذه الصفحة، لا إلى الصفحة الرئيسية.
       المجموعة يجب أن تكون متبادلة: صفحة HDD تشير إلى الرئيسية كافتراضي بينما
       الرئيسية لا تعرف مجموعة HDD إطلاقًا — ومجموعة غير متبادلة تُهمَل. -->
  <link rel="alternate" hreflang="x-default" href="${altAr}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${lang === "ar" ? "ar_AR" : "en_US"}">
  <meta property="og:site_name" content="${esc(t.brand)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${IMG}/assets/img/og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(lang === "ar" ? "شعار من الصفر إلى الواحد لاستعادة البيانات" : "Zero 2 One Data Recovery logo")}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${IMG}/assets/img/og.png">${config.cdn ? `\n  <link rel="preconnect" href="${config.cdn}" crossorigin>` : ""}
  <link rel="preload" href="/assets/fonts/alexandria-arabic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/alexandria-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${asset("assets/css/main.min.css")}">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
  <link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  ${graph}
</head>
<body>${/* إطار <noscript> لـGTM محذوف عمدًا. بوّابة الموافقة كلها JavaScript،
     فمن يزور بلا JavaScript لا يرى الشريط ولا يملك وسيلة للقبول — ومع ذلك
     كان الإطار يُرسل طلبًا إلى googletagmanager.com يحمل عنوانه ومَرجِعه.
     أُثبت بمتصفّح حقيقي وJavaScript مطفأ في 2026-09-16.
     ونصّ الخصوصية يقول: «لا يعمل أيٌّ من هذه الثلاثة قبل موافقتك». الإطار
     كان يكذّبه. وفائدته صفر: حاوية بلا JavaScript لا تُشغّل وسمًا. */""}
  <div class="preloader" id="preloader" aria-hidden="true">
    <div class="preloader__inner">
      <span class="preloader__wm">
        <span class="preloader__l">zero2one</span>
        <span class="preloader__b">data recovery</span>
      </span>
      <span class="preloader__svc">
        ${svcItems}
      </span>
    </div>
  </div>
  <a class="skip-link" href="#main">${esc(t.skip)}</a>`;
}

/* ---------- Header / Footer (shared) ---------- */
function logo(lang) {
  // Brand mark (extracted + optimised from the supplied artwork) + wordmark.
  // The lockup is aria-hidden because the surrounding link already carries the
  // brand name, so the alt text is there for crawlers rather than screen readers.
  const alt = lang === "ar"
    ? "شعار من الصفر إلى الواحد لاستعادة البيانات في الرياض"
    : "Zero 2 One Data Recovery logo — data recovery in Riyadh";
  return `<span class="logo" aria-hidden="true">
      <img class="logo__mark" src="/assets/img/logo-mark.png" alt="${esc(alt)}" width="92" height="120" decoding="async">
      <span class="logo__wm"><b>Zero&nbsp;2&nbsp;One</b> <i>DATA&nbsp;RECOVERY</i></span>
    </span>`;
}

/* ---- قسم هجمات الفدية: الروابط والمعرّفات ------------------------------
   الرموز P01–P08 من خطة القسم (الملحق B-4) وهي نفسها content_id في القياس. */
const RW_PAGES = [
  { slug: "", id: "P01", key: "portal" },
  { slug: "first-steps", id: "P02", key: "first-steps" },
  { slug: "encrypted-files", id: "P03", key: "encrypted-files", service: "files" },
  { slug: "servers-nas", id: "P04", key: "servers-nas", service: "servers_nas" },
  { slug: "databases", id: "P05", key: "databases", service: "database" },
  { slug: "virtual-machines", id: "P06", key: "virtual-machines", service: "virtual_machine" },
  { slug: "backups", id: "P07", key: "backups", service: "backup" },
  { slug: "assessment", id: "P08", key: "assessment" }
];
const rwOn = () => config0().ransomwareSection === true;
const rwUrl = (lang, slug = "") => `${langPrefix(lang)}/ransomware/${slug ? slug + "/" : ""}`;
const absRw = (lang, slug = "") => BASE + rwUrl(lang, slug);
// رابط أي خدمة: الفدية تذهب إلى البوابة متى فُعّل القسم، وإلا إلى صفحتها القديمة.
const serviceHref = (lang, slug) => (slug === "ransomware" && rwOn() ? rwUrl(lang) : svcUrl(lang, slug));

const navChevron = `<svg class="nav__chev" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* قائمة منسدلة بنمط disclosure (W3C APG): اسم القسم رابط حقيقي، وبجانبه زرّ
   مستقل يفتح اللوحة. اللوحة hidden فلا تدخل روابطها ترتيب Tab ولا شجرة الوصول
   وهي مغلقة. لا role=menu: هذه روابط موقع لا قائمة أوامر تطبيق.
   الزرّ بلا صنف .btn عمدًا: مستمع القياس يلتقط .btn بوصفه service_cta_click،
   وفتح قائمة ليس طلب خدمة. */
function disclosureItem(where, kind, href, label, toggleLabel, panel) {
  const id = `${where}-menu-${kind}`;
  const li = where === "nav" ? "nav__item nav__item--menu" : "drawer__item drawer__item--menu";
  const box = where === "nav" ? `nav-menu nav-menu--${kind}` : `drawer-sub drawer-sub--${kind}`;
  return `
          <li class="${li}" data-disclosure="${kind}">
            <div class="${where}__row"><a href="${href}">${esc(label)}</a><button class="${where}__toggle" type="button" aria-expanded="false" aria-controls="${id}" aria-label="${esc(toggleLabel)}">${navChevron}</button></div>
            <div class="${box}" id="${id}" hidden>${panel}</div>
          </li>`;
}

function servicesMenuPanel(lang, where) {
  const t = ui[lang], m = t.servicesMenu;
  const items = config.serviceOrder.map((slug) => {
    const s = services.find((x) => x.slug === slug) || {};
    const meta = where === "nav" && s.tags ? `<span class="nav-menu__meta" dir="ltr">${esc(s.tags)}</span>` : "";
    const inner = where === "nav" ? `<span class="nav-menu__name">${esc(m.labels[slug])}</span>${meta}` : esc(m.labels[slug]);
    return `<li><a class="${where === "nav" ? "nav-menu__link" : ""}" href="${serviceHref(lang, slug)}">${inner}</a></li>`;
  }).join("");
  const all = `<a class="${where === "nav" ? "nav-menu__all" : "drawer-sub__all"}" href="${svcHubUrl(lang)}">${esc(m.all)} <span aria-hidden="true">${fwd(lang)}</span></a>`;
  return `<ul class="${where === "nav" ? "nav-menu__grid" : "drawer-sub__list"}">${items}</ul>${all}`;
}

function rwMenuPanel(lang, where) {
  const m = ui[lang].rwMenu;
  const link = (p) => `<li><a class="${where === "nav" ? "nav-menu__link" : ""}" href="${rwUrl(lang, p.slug)}"${p.service ? ` data-rw-service="${p.id}"` : ""}>${where === "nav" ? `<span class="nav-menu__name">${esc(rwLabel(lang, p.key))}</span>` : esc(rwLabel(lang, p.key))}</a></li>`;
  const start = RW_PAGES.filter((p) => ["P01", "P02", "P08"].includes(p.id));
  const data = RW_PAGES.filter((p) => p.service);
  const g1 = `${where}-rw-start`, g2 = `${where}-rw-data`;
  const grp = where === "nav" ? "nav-menu__group" : "drawer-sub__group";
  /* الحالة الموثّقة تحت «ابدأ هنا»: من يفتح هذه القائمة هو قارئها الأول. */
  const proof = [csFeatured].filter((c) => c && c.service === "ransomware").map((c) => {
    const name = esc(csHub[lang].callout);
    return `<li><a class="${where === "nav" ? "nav-menu__link" : ""}" href="${csUrl(lang, c.slug)}">${where === "nav" ? `<span class="nav-menu__name">${name}</span>` : name}</a></li>`;
  }).join("");
  const col = (gid, title, list, extra = "") => `<div class="${where === "nav" ? "nav-menu__col" : "drawer-sub__col"}"><p class="${grp}" id="${gid}">${esc(title)}</p><ul class="${where === "nav" ? "nav-menu__list" : "drawer-sub__list"}" aria-labelledby="${gid}">${list.map(link).join("")}${extra}</ul></div>`;
  const alert = `<div class="${where === "nav" ? "nav-menu__alert" : "drawer-sub__alert"}"><p class="${where === "nav" ? "nav-menu__alert-title" : "drawer-sub__alert-title"}">${esc(m.alertTitle)}</p><p>${esc(m.alertBody)}</p><a href="${rwUrl(lang, "first-steps")}">${esc(m.alertLink)} <span aria-hidden="true">${fwd(lang)}</span></a></div>`;
  return `<div class="${where === "nav" ? "nav-menu__cols" : "drawer-sub__cols"}">${col(g1, m.groupStart, start, proof)}${col(g2, m.groupData, data)}${alert}</div>`;
}

function header(lang, ctx = {}) {
  const t = ui[lang];
  const o = t.otherLang;
  const menuLabel = lang === "ar" ? "القائمة" : "Menu";
  const closeLabel = lang === "ar" ? "إغلاق القائمة" : "Close menu";
  /* الاسم المتاح يبدأ بالنصّ المرئي حرفيًّا — شرط WCAG 2.5.3 «التسمية في
     الاسم». من يتحكّم بالصوت يقول «اضغط Zero 2 One» فيجب أن يجدها أول
     الاسم. وكان الترتيب معكوسًا فرصده تدقيق الإتاحة. */
  const brandLabel = lang === "ar" ? "Zero 2 One DATA RECOVERY — من الصفر إلى الواحد" : "Zero 2 One DATA RECOVERY";
  const item = (href, label, attrs = "") => `
          <li><a href="${href}"${attrs}>${esc(label)}</a></li>`;
  // data-home-link lets main.js scroll straight to the hero when we are already
  // on the homepage, instead of triggering a full reload.
  const homeItem = item(`${homeUrl(lang)}#hero`, t.nav.home, " data-home-link");
  const aboutItem = item(aboutUrl(lang), t.nav.about);
  const processItem = item(`${homeUrl(lang)}#process`, t.nav.process);
  const faqItem = item(faqUrl(lang), t.nav.faq);
  const contactItem = item(contactUrl(lang), t.nav.contact);
  // Not conditional on posts.length like the old articles link: /blog/ is built
  // by a separate pipeline this generator cannot see, so gating on local state
  // would drop the link whenever the two repositories are checked out apart.
  const blogItem = item(blogUrl(lang), t.blogLabel);
  const casesItem = item(csUrl(lang), csHub[lang].crumb);
  const servicesMenu = (where) => disclosureItem(where, "services", svcHubUrl(lang), t.nav.services, t.servicesMenu.toggle, servicesMenuPanel(lang, where));
  const rwMenu = (where) => rwOn() ? disclosureItem(where, "ransomware", rwUrl(lang), t.nav.ransomware, t.rwMenu.toggle, rwMenuPanel(lang, where)) : "";

  // الشريط العلوي (الملحق B-5): الخدمات، هجمات الفدية، آلية العمل، من نحن،
  // المدونة. الأسئلة الشائعة تنتقل إلى الفوتر والدرج متى ظهر قسم الفدية،
  // تخفيفًا لازدحام الشريط؛ وتبقى في الشريط إن لم يُفعَّل القسم.
  // دراسات الحالة بعد الفدية مباشرة، بطلب العميل تحسين الوصول إليها (2026-12-22).
  // «آلية العمل» تختفي من الشريط تحت 1180 بكسل (nav__item--wide): ستة بنود لا
  // يتّسع لها الشريط هناك دون أن تنكسر أسطرًا، وهي مرساة تبقى في الدرج والفوتر.
  const processNav = processItem.replace("<li>", '<li class="nav__item--wide">');
  const links = servicesMenu("nav") + rwMenu("nav") + casesItem + processNav + aboutItem + blogItem + (rwOn() ? "" : faqItem);

  // Drawer order is the client's, given on 2026-08-18:
  //   home · about · services · blog · FAQ · contact · then the remainder.
  // Ransomware attacks, then case studies, sit directly after services, as in
  // the top bar.
  //
  // The city pages hang off the drawer rather than the footer: the footer's
  // quick-links row was removed by the client earlier, and these pages still
  // need a real internal link on every page — a sitemap entry alone makes them
  // crawlable but passes them no internal link equity.
  const cityLinks = cities.length ? `
          <li class="drawer__group">${esc(t.citiesLabel)}</li>
          <li class="drawer__cities">` + cities
    .map((c) => `<a class="drawer__city" href="${cityUrl(lang, c.slug)}">${esc(c[lang].city)}</a>`).join("") + `</li>` : "";
  const drawerLinks = homeItem + aboutItem + servicesMenu("drawer") + rwMenu("drawer") + casesItem + blogItem
    + faqItem + contactItem + processItem + cityLinks;
  // داخل قسم الفدية يذهب «تقييم الحالة» إلى نموذج تقييم الفدية؛ وفي بقية الموقع
  // يبقى مسار التواصل العام (قرار فض التعارض في التكليف الموحّد، القسم 3).
  const ctaHref = ctx.section === "ransomware" && rwOn() ? rwUrl(lang, "assessment") : contactUrl(lang);
  return `
  <header class="site-header" id="top">
    <div class="container header__inner">
      <a class="brand" href="${homeUrl(lang)}" aria-label="${esc(brandLabel)}">${logo(lang)}</a>
      <nav class="nav" aria-label="${esc(menuLabel)}">
        <ul class="nav__list">${links}
        </ul>
      </nav>
      <a class="btn btn--accent header__cta" href="${ctaHref}">${esc(t.evalBtn)}</a>
    </div>
  </header>
  <button class="menu-fab on-dark" type="button" aria-label="${esc(menuLabel)}" aria-expanded="false" aria-controls="site-drawer">
    <span class="menu-fab__lines"><span></span><span></span><span></span></span>
  </button>
  <div class="drawer-scrim" data-drawer-close></div>
  <aside class="drawer" id="site-drawer" aria-label="${esc(menuLabel)}" aria-hidden="true" data-cta-location="drawer">
    <div class="drawer__head">
      <span class="drawer__brand">${esc(t.brand)}</span>
      <button class="drawer__close" type="button" aria-label="${esc(closeLabel)}" data-drawer-close>
        <span></span><span></span>
      </button>
    </div>
    <nav class="drawer__nav" aria-label="${esc(menuLabel)}">
      <ul>${drawerLinks}
      </ul>
    </nav>
    <div class="drawer__foot">
      <a class="lang-switch" href="__LANGSWITCH__" hreflang="${o}" lang="${o}">${esc(t.other)}</a>
    </div>
  </aside>${whatsappFab(lang)}`;
}

function footer(lang, minimal) {
  const t = ui[lang];
  const f = t.footer;
  const socials = config.socials
    .map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener" aria-label="${esc(s.name)}">
            <span class="social-ic">${icons.social[s.icon]}</span><span class="social-name">${esc(s.name)}</span>
          </a></li>`)
    .join("\n          ");

  /* روابط سريعة. حُذف هذا الصف سابقًا بطلب العميل، وأعاد طلبه في 2026-08-19
     — هذه المرة أزرارًا بنمط صفّ التواصل الذي فوقه مباشرة، فيقرأ الاثنان
     كعائلة واحدة. والترتيب يتبع الدرج فلا تتناقض قائمتان.

     و/articles/ هنا ولا مكان آخر: رابط الدرج استُبدل بالمدونة، فبقيت تلك
     الصفحات موصولة ببعضها وبخريطة الموقع وحدها — تُزحف ولا يصلها وزن رابط
     داخلي واحد. */
  /* الخدمات الثماني بأسمائها القصيرة، بترتيب config.serviceOrder نفسه الذي
     تعرضه الصفحة الرئيسية — فلا تتناقض قائمتان. وهذا يمنح كل صفحة خدمة
     رابطًا داخليًّا من كل صفحة في الموقع، لا من الرئيسية وحدها. */
  const serviceLinks = config.serviceOrder
    .map((slug) => `<li><a class="footer-pill" href="${serviceHref(lang, slug)}">${esc(shortName(lang, { slug }))}</a></li>`)
    .join("\n          ");

  const quickLinks = [
    [`${homeUrl(lang)}#hero`, t.nav.home],
    [aboutUrl(lang), t.nav.about],
    [svcHubUrl(lang), t.nav.services],
    ...(rwOn() ? [[rwUrl(lang), t.nav.ransomware]] : []),
    [csUrl(lang), csHub[lang].crumb],
    [blogUrl(lang), t.blogLabel],
    [faqUrl(lang), t.nav.faq],
    [contactUrl(lang), t.nav.contact],
    [`${homeUrl(lang)}#process`, t.nav.process],
    ...(posts.length ? [[articlesUrl(lang), t.articlesLabel]] : []),
    ...cities.map((c) => [cityUrl(lang, c.slug), c[lang].city]),
  ]
    .map(([href, label]) => `<li><a class="footer-pill" href="${href}">${esc(label)}</a></li>`)
    .join("\n          ");

  const metaBlocks = `
        <div class="footer__meta">
          <div class="footer__meta-block">
            <h3 class="footer__col-title">${esc(f.version)}</h3>
            <p>${esc(f.edition)} · ${esc(t.brand)}</p>
            <p>${esc(f.rights)}.</p>
          </div>
          <div class="footer__meta-block">
            <h3 class="footer__col-title">${esc(f.localTime)}</h3>
            <p><span id="localTime" data-tz="${config.timezone}" dir="ltr">—</span></p>
          </div>
        </div>`;

  const legal = `
      <div class="footer__legal">
        <span>© <span dir="ltr">2026</span> ${esc(t.brand)} · ${esc(f.rights)}</span>
        <a href="${privacyUrl(lang)}" class="footer__legal-link">${esc(f.privacy)}</a>${config.gtm || config.clarity ? `
        <!-- رابط دائم لتغيير الاختيار أو سحبه. href إلى سياسة الخصوصية لا "#":
             من يفتحه بلا JavaScript يصل إلى صفحة تشرح الأدوات، ومن يفتحه
             والسكربت يعمل يُعترض الضغط ويُفتح الشريط. ونصّه يكتبه
             consent-banner.js بحسب الحالة، فلا يَعِد بسحب موافقة لم تُمنَح. -->
        <a href="${privacyUrl(lang)}" class="footer__legal-link" data-consent-settings>${lang === "en" ? "Privacy settings" : "إعدادات الخصوصية"}</a>` : ""}
      </div>`;

  if (minimal) {
    return `
  <footer class="footer footer--minimal section--footer" aria-label="${esc(t.brand)}">
    <div class="container">
      <p class="footer__brand">${esc(t.brand)}</p>
      <div class="footer__divider" role="presentation"></div>
      <div class="footer__bottom">${metaBlocks}
      </div>${legal}
    </div>
  </footer>`;
  }

  return `
  <footer class="footer section--footer" aria-labelledby="footer-brand">
    <div class="container">
      <div class="footer__cta">
        <span class="footer__cta-icon">${icons.arrowUR}</span>
        <p class="footer__cta-eyebrow">${esc(f.ctaEyebrow)}</p>
        <h2 class="footer__cta-title" id="footer-brand">${esc(f.ctaTitle)}</h2>
        <a class="btn btn--accent footer__cta-btn" href="${contactUrl(lang)}">${esc(f.ctaBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
      </div>

      <p class="footer__brand">${esc(t.brand)}</p>
      <div class="footer__divider" role="presentation"></div>

      <div class="footer__contacts">
        <a class="footer-pill" href="${config.mapsUrl}" target="_blank" rel="noopener">
          <span class="footer-pill__ic">${icons.location}</span><span>${esc(f.location)} · ${esc(f.addressLine)}</span>
        </a>
        <a class="footer-pill" href="tel:${config.phoneHref}">
          <span class="footer-pill__ic">${icons.phone}</span><span dir="ltr">${esc(config.phoneDisplay)}</span>
        </a>
        <a class="footer-pill" href="${wa()}" target="_blank" rel="noopener">
          <span class="footer-pill__ic">${icons.whatsapp}</span><span>${esc(f.whatsapp)}</span>
        </a>
        <a class="footer-pill" href="mailto:${config.email}">
          <span class="footer-pill__ic">${icons.email}</span><span dir="ltr">${esc(config.email)}</span>
        </a>
      </div>

      <nav class="footer__quick" aria-label="${esc(f.services)}">
        <h3 class="footer__col-title">${esc(f.services)}</h3>
        <ul>
          ${serviceLinks}
        </ul>
      </nav>

      <nav class="footer__quick" aria-label="${esc(f.quick)}">
        <h3 class="footer__col-title">${esc(f.quick)}</h3>
        <ul>
          ${quickLinks}
        </ul>
      </nav>

      <div class="footer__divider footer__divider--thin" role="presentation"></div>

      <div class="footer__bottom">${metaBlocks}
        <div class="footer__socials">
          <h3 class="footer__col-title">${esc(f.socials)}</h3>
          <ul>
          ${socials}
          </ul>
        </div>
      </div>${legal}
    </div>
  </footer>`;
}

function docEnd(extraScripts = []) {
  const extra = extraScripts
    .map((rel) => `\n  <script src="${asset(rel)}" defer></script>`)
    .join("");
  /* events.js قبل main.js: يُعرّف window.z2oTrack الذي يستدعيه معالج النموذج
     في main.js عند نجاح الإرسال. وكلاهما defer فيُنفَّذان بترتيب ورودهما. */
  return `
  ${config.gtm ? `<script src="${asset("assets/js/events.js")}" defer></script>\n  ` : ""}<script src="${asset("assets/js/main.js")}" defer></script>
  <script src="${asset("assets/js/anim.js")}" defer></script>${extra}
</body>
</html>`;
}

/* ---------- Data-core visual ---------- */
function dataCore(dark) {
  return `<div class="data-core${dark ? " data-core--dark" : ""}" aria-hidden="true">
        <span class="data-core__ring"></span><span class="data-core__ring"></span>
        <span class="data-core__ring"></span><span class="data-core__ring"></span>
        <span class="data-core__dot"></span>
      </div>`;
}

/* ==========================================================================
   Photography helper.
   The site currently ships zero raster images — every graphic is CSS — which is
   a large part of why it holds 100/100 on desktop. The moment real lab photos
   land that stops being free, so images go through this one helper: WebP, an
   explicit intrinsic size (no layout shift), lazy loading below the fold, and a
   2-width srcset. Source art should be exported at 1600px wide; the 800px
   variant is expected alongside it as <name>-800.webp.
   ========================================================================== */
function photo({ dir, file, alt, w = 1600, h = 1067, sizes = "(max-width: 720px) 100vw, 50vw", eager = false }) {
  const base = `assets/img/${dir}/${file}`;
  return `<img src="${asset(`${base}.webp`)}" srcset="${asset(`${base}-800.webp`)} 800w, ${asset(`${base}.webp`)} 1600w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}

/* ==========================================================================
   Trust sections.
   Both audits named the missing human element as the site's weakest point. The
   confidentiality block ships now because it states a policy the business has
   confirmed. The three below it render ONLY when `socialProof` in site.js holds
   real data — the markup is finished and waiting, but nothing is invented, so
   the site never shows an empty testimonial rail or a fabricated review.
   ========================================================================== */
function confidentialityBlock(lang) {
  const t = ui[lang];
  return `
        <aside class="assure">
          <p class="assure__title">${esc(t.confidentialTitle)}</p>
          <p class="assure__body">${esc(t.confidentialBody)}</p>
          <p class="assure__tag">${esc(t.freeCheck)}</p>
        </aside>`;
}

function testimonialsSection(lang) {
  const list = socialProof.testimonials;
  if (!list.length) return "";
  const s = {
    ar: { eyebrow: "آراء العملاء", title: "ماذا يقول من سلّمونا أجهزتهم", translated: "مترجم عن الإنجليزية", allTranslated: "الآراء مترجمة عن الإنجليزية.", former: "«أصول» في بعض الآراء هو اسمنا السابق.", rating: (n) => `التقييم ${n} من 5`, more: "كل المراجعات على خرائط Google" },
    en: { eyebrow: "Testimonials", title: "What customers who trusted us say", translated: "Translated from Arabic", allTranslated: "Translated from Arabic.", former: "“Osool” in some reviews is our former name.", rating: (n) => `Rated ${n} out of 5`, more: "All reviews on Google Maps" }
  }[lang];
  /* الترجمة تُعلَن: الرأي كلام صاحبه، وما ليس بلغته كلامُنا عنه. تُكتب مرة تحت
     العنوان إن كانت الآراء كلّها مترجمة، وإلا فعند كل رأي مترجم وحده. */
  const isTranslated = (x) => Boolean(x.original) && x.original !== lang;
  const all = list.every(isTranslated);
  const note = [all ? s.allTranslated : "", list.some((x) => /أصول|Osool/.test(x[lang]?.quote || "")) ? s.former : ""].filter(Boolean).join(" ");
  const card = (x, i) => {
    const d = x[lang];
    if (!d || !d.quote || !d.name) throw new Error(`site.js testimonials[${i}] needs quote and name in "${lang}"`);
    const translated = !all && isTranslated(x) ? `<span class="tst__meta">${esc(s.translated)}</span>` : "";
    const source = x.source ? (x.source.url
      ? `<a class="tst__meta" href="${esc(x.source.url)}" target="_blank" rel="noopener nofollow">${esc(x.source[lang])}</a>`
      : `<span class="tst__meta">${esc(x.source[lang])}</span>`) : "";
    const stars = x.stars ? `<p class="tst__stars" role="img" aria-label="${esc(s.rating(x.stars))}">${"★".repeat(x.stars)}</p>` : "";
    /* شكل بطاقة المراجعة المعروف (طلب العميل، 30 ديسمبر 2026): صاحب الرأي أولًا
       بدائرة فيها أول حرف من اسمه، ثم النجوم، ثم كلامه. الحرف زخرفة تكرّر الاسم
       فيُخفى عن قارئ الشاشة. لا تاريخ ولا عدد مراجعات: ليسا في مادة العميل. */
    return `<li class="tst__item">
            <div class="tst__who"><span class="tst__avatar" aria-hidden="true">${esc([...d.name][0].toUpperCase())}</span><p class="tst__id"><span class="tst__name"><bdi>${esc(d.name)}</bdi></span>${d.role ? `<span class="tst__role">${esc(d.role)}</span>` : ""}${source}${translated}</p></div>
            <div class="tst__rating">${stars}${d.topic ? `<h3 class="tst__topic">${esc(d.topic)}</h3>` : ""}</div>
            <blockquote class="tst__quote"><p>${esc(d.quote)}</p></blockquote>
          </li>`;
  };
  return `
    <section class="section section--dark" id="testimonials" aria-labelledby="tst-title"${rail(lang, "reviews")}>
      <div class="container">
        ${sectionHead(s.eyebrow, "tst-title", s.title, note, "")}
        <ul class="tst tst--${Math.min(list.length, 3)}">
          ${list.map(card).join("\n          ")}
        </ul>
        <p class="tst__more"><a class="link-arrow" href="${config.mapsUrl}" target="_blank" rel="noopener">${esc(s.more)} <span aria-hidden="true">${fwd(lang)}</span></a></p>
      </div>
    </section>
`;
}

function clientLogosSection(lang) {
  const list = socialProof.clientLogos;
  if (!list.length) return "";
  const label = lang === "ar" ? "جهات وشركات تعاملنا معها" : "Organisations we have worked with";
  return `

    <section class="section section--dark logos" aria-label="${esc(label)}">
      <div class="container">
        <p class="logos__label">${esc(label)}</p>
        <ul class="logos__row">
          ${list.map((c) => `<li class="logos__item"><img src="${asset(`assets/img/clients/${c.file}.webp`)}" width="160" height="60" alt="${esc(c.name)}" loading="lazy" decoding="async"></li>`).join("\n          ")}
        </ul>
      </div>
    </section>`;
}

function labPhotosSection(lang) {
  const list = socialProof.labPhotos;
  if (!list.length) return "";
  const eyebrow = lang === "ar" ? "داخل المختبر" : "Inside the lab";
  const title = lang === "ar" ? "المكان الذي يُفحص فيه جهازك." : "Where your device is inspected.";
  return `

    <section class="section section--light" id="lab" aria-labelledby="lab-title">
      <div class="container">
        ${sectionHead(eyebrow, "lab-title", title, "", "")}
        <ul class="lab">
          ${list.map((p) => `<li class="lab__item">${photo({ dir: "lab", file: p.file, alt: p[lang].alt })}</li>`).join("\n          ")}
        </ul>
      </div>
    </section>`;
}

/* آراء العملاء خرجت من هذه المجموعة: مكانها الآن مع الأدلة (بعد دراسة الحالة
   وقبل جدار العملاء) لا بعد الأسئلة الشائعة، وتظهر في محور دراسات الحالة أيضًا. */
const trustSections = (lang) => clientLogosSection(lang) + labPhotosSection(lang);

/* ---------- Homepage ---------- */
function homePage(lang) {
  const t = ui[lang];
  const h = home[lang];
  const schemas = [
    localBusiness(lang),
    { "@type": "WebSite", "@id": BASE + "/#website", url: absHome(lang), name: t.brand, inLanguage: lang },
    webPage(lang, absHome(lang), h.metaTitle, h.metaDesc),
    faqPage(h.faq.items)
  ];
  let html = docStart({
    lang, title: h.metaTitle, desc: h.metaDesc,
    canonical: absHome(lang), altAr: absHome("ar"), altEn: absHome("en"), schemas
  });
  html += header(lang);
  html += `
  <main id="main">
    <section class="hero hero--bleed section--accent" id="hero" aria-labelledby="hero-title">
      <div class="container hero__inner">
        <div class="hero__copy">
          <p class="eyebrow">${esc(h.hero.eyebrow)}</p>
          <h1 class="hero__title" id="hero-title">${esc(h.hero.title)}</h1>
          ${h.hero.tagline ? `<p class="hero__tagline">${esc(h.hero.tagline)}</p>` : ""}
          <p class="hero__lead">${esc(h.hero.lead)}</p>
          <div class="hero__actions">
            <a class="btn btn--accent" href="${contactUrl(lang)}">${esc(t.nav.contact)} <span aria-hidden="true">${fwd(lang)}</span></a>
            <a class="link-arrow" href="${wa()}" rel="noopener">${esc(t.whatsappBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
          </div>
          <p class="reassure">${esc(t.reassure)}</p>
        </div>
        <div class="hero__visual hero__visual--photo">${homePhoto(lang, "hero", { eager: true, bleed: true })}</div>
      </div>
      <div class="container">
        <div class="trust">
          <p class="trust__intro">${esc(h.trustIntro)}</p>
          <dl class="trust__metrics">
            ${h.metrics.map((m) => `<div class="metric"><dt class="metric__value" dir="ltr">${esc(m.v)}</dt><dd class="metric__label">${esc(m.l)}</dd></div>`).join("\n            ")}
          </dl>
        </div>
      </div>
      <div class="ticker" role="note">
        <div class="ticker__track"><span>${esc(h.ticker)}</span><span aria-hidden="true">${esc(h.ticker)}</span></div>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="problem-title"${rail(lang, "problem")}>
      <div class="container">
        ${sectionHead(h.problem.eyebrow, "problem-title", h.problem.title, h.problem.noteStrong, h.problem.note)}
        <ul class="cases">
          ${h.problem.cases.map((c, i) => `<li class="case-card"><span class="case-card__num" dir="ltr">${pad(i + 1)}</span><h3 class="case-card__title">${esc(c.t)}</h3><p class="case-card__text">${esc(c.b)}</p></li>`).join("\n          ")}
        </ul>
        <p class="section-foot">${esc(h.problem.foot)}</p>
      </div>
    </section>

    <section class="section section--dark" id="services" aria-labelledby="services-title"${rail(lang, "services")}>
      <div class="container">
        ${sectionHead(h.services.eyebrow, "services-title", h.services.title, h.services.noteStrong, h.services.note)}
        <ul class="services">
          ${serviceRows(lang, h.services.rows)}
        </ul>
        <div class="services-foot">
          <span class="services-foot__tag">${esc(h.services.footTag)}</span>
          <p class="services-foot__text">${esc(h.services.footText)}</p>
        </div>
      </div>
    </section>

    <section class="section section--light" id="process" aria-labelledby="process-title"${rail(lang, "process")}>
      <div class="container">
        ${sectionHead(h.process.eyebrow, "process-title", h.process.title, h.process.noteStrong, "")}
        <ol class="steps">
          ${h.process.steps.map((s, i) => `<li class="step"><span class="step__num">${pad(i + 1)}</span><span class="step__mark" aria-hidden="true"></span><h3 class="step__title">${esc(s.t)}</h3><p class="step__text">${esc(s.b)}</p></li>`).join("\n          ")}
        </ol>
        <div class="stop">
          <p class="stop__title">${esc(h.process.stopTitle)}</p>
          <ol class="stop__rules">
            ${h.process.stopRules.map((r, i) => `<li><span dir="ltr">${pad(i + 1)}</span> ${esc(r)}</li>`).join("\n            ")}
          </ol>
          <div class="stop__action">
            <p class="stop__label">${esc(h.process.stopLabel)}</p>
            <a class="btn btn--dark" href="${contactUrl(lang)}">${esc(h.process.stopBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--dark" id="about" aria-labelledby="about-title"${rail(lang, "about")}>
      <div class="container experience__inner">
        <div class="experience__copy">
          <p class="eyebrow eyebrow--accent">${esc(about[lang].home.eyebrow)}</p>
          <h2 class="section-title" id="about-title">${esc(about[lang].home.title)}</h2>
          <p class="experience__lead">${esc(about[lang].home.paras[0])}</p>
          <p class="experience__tags">${esc(about[lang].home.trust)}</p>
          <div class="brand-story">
            <h3 class="brand-story__title">${esc(h.experience.storyTitle)}</h3>
            <p class="brand-story__body">${esc(about[lang].home.paras[1])}</p>
          </div>
          <p class="section-foot"><a class="btn btn--ghost" href="${aboutUrl(lang)}">${esc(about[lang].home.cta)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a></p>
        </div>
        ${metricsGrid(lang)}
      </div>
    </section>

${homeCases(lang)}${testimonialsSection(lang)}${trustWall(lang)}
    <section class="section section--light" id="faq" aria-labelledby="faq-title"${rail(lang, "faq")}>
      <div class="container">
        ${sectionHead(h.faq.eyebrow, "faq-title", h.faq.title, h.faq.noteStrong, "")}
        <div class="faq">
          <aside class="faq__aside">
            <p class="note-strong">${esc(h.faq.asideStrong)}</p>
            <p class="note">${esc(h.faq.asideNote)}</p>
          </aside>
          <div class="faq__rows">
            ${h.faq.items.map((f, i) => faqRow(f, i)).join("\n            ")}
          </div>
        </div>
      </div>
    </section>

${trustSections(lang)}

    <section class="section contact section--accent" id="contact" aria-labelledby="contact-title"${rail(lang, "contact")}>
      <div class="container contact__inner">
        <div class="contact__copy">
          <p class="eyebrow">${esc(h.contact.eyebrow)}</p>
          <h2 class="contact__title" id="contact-title">${esc(h.contact.title)}</h2>
          <p class="contact__lead">${esc(h.contact.lead)}</p>
          <a class="btn btn--dark" href="${wa()}" rel="noopener">${esc(t.whatsappBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
          <p class="reassure">${esc(t.reassure)}</p>
        </div>
        <div class="contact__visual">${homePhoto(lang, "urgency", { eager: false })}</div>
        ${confidentialityBlock(lang)}
      </div>
    </section>
  </main>`;
  html += footer(lang);
  html += docEnd();
  return html;
}

/* ---------- Service page ---------- */
/* Extra, expertise-based FAQs appended per service (on top of the Figma ones). */
const svcExtraFaqs = {
  "hdd": {
    ar: [
      { q: "هل تبديل اللوحة الإلكترونية يكفي؟", a: "ليس دائمًا. قد تكون اللوحة سليمة والمشكلة داخلية، كما أن بعض الأقراص تحتاج نقل معلومات معايرة مرتبطة بالقرص الأصلي. التبديل العشوائي قد يضيف عطلًا جديدًا." },
      { q: "هل أضع القرص الصلب في المجمّد؟", a: "لا. الرطوبة والتكاثف قد يسبّبان ضررًا إضافيًّا، وهذه الطريقة ليست مسار استعادة آمنًا." },
      { q: "هل أشغّل CHKDSK أو إصلاح الأخطاء؟", a: "إذا كانت البيانات مهمّة، لا تبدأ الإصلاح قبل أخذ نسخة. أدوات الإصلاح مصمّمة لجعل نظام الملفات قابلًا للاستخدام، وقد تحذف أو تعدّل سجلّات نحتاجها للاستعادة." },
      { q: "هل تعود أسماء الملفات والمجلدات؟", a: "قد تعود البنية كاملة إذا كانت بيانات نظام الملفات سليمة. وإذا تضرّرت، قد تُستعاد الملفات بحسب نوعها من دون أسمائها الأصلية أو ترتيب مجلداتها." },
      { q: "هل يمكن استعادة قرص صلب مشفّر؟", a: "يمكن تقييمه، لكن فتح البيانات يحتاج كلمة المرور أو مفتاح الاسترداد الصحيح. إصلاح العطل المادي لا يُلغي التشفير." },
      { q: "هل أستعيد الملفات إلى القرص الصلب نفسه؟", a: "لا يُنصح بالكتابة على المصدر المتضرّر. تُسلَّم البيانات على وسيط منفصل بعد التحقّق من عيّنة موثّقة." },
      { q: "كم تستغرق عملية استرجاع بيانات القرص الصلب؟", a: "تختلف حسب نوع العطل وحجم القرص؛ الحالات المنطقية قد تنتهي خلال يوم إلى يومين، بينما تحتاج الأعطال الميكانيكية وقتاً أطول. نعطيك مدة تقديرية واضحة بعد التشخيص." },
      { q: "هل يمكن استرجاع بيانات قرص صلب تعرّض للماء أو الحريق؟", a: "في كثير من الحالات نعم، بشرط عدم تشغيله أو محاولة تجفيفه بنفسك. أبقِه كما هو وسلّمه للفحص بأسرع وقت." },
      { q: "هل تحافظون على سرية الملفات المستعادة؟", a: "نعم، نتعامل مع كل حالة بسرية كاملة ونسلّم البيانات على وسيط منفصل، مع إمكانية توقيع اتفاقية سرية عند الحاجة." }
    ],
    en: [
      { q: "Is swapping the circuit board enough?", a: "Not always. The board may be healthy while the problem is internal, and some drives need calibration data tied to the original drive. Swapping at random can add a new fault." },
      { q: "Should I put the drive in the freezer?", a: "No. Moisture and condensation can cause further damage, and this is not a safe recovery route." },
      { q: "Should I run CHKDSK or error repair?", a: "If the data matters, do not start repairs before an image is taken. Repair tools are built to make a file system usable, and they may delete or alter records we need for recovery." },
      { q: "Do file and folder names come back?", a: "The structure may return intact if the file-system metadata survived. If it was damaged, files may be recovered by type without their original names or folder order." },
      { q: "Can an encrypted drive be recovered?", a: "It can be assessed, but opening the data needs the correct password or recovery key. Fixing a physical fault does not remove the encryption." },
      { q: "Should I recover the files back to the same drive?", a: "Writing to a damaged source is not advisable. Data is delivered on a separate medium after a documented sample is verified." },
      { q: "How long does hard drive recovery take, and what determines the external hdd recovery cost?", a: "It depends on the fault type and disk size; logical cases can finish within a day or two, while mechanical faults take longer. Our diagnostic assessment determines both the timeframe and the external hdd recovery cost estimate before any work begins." },
      { q: "Can data be recovered from a water- or fire-damaged drive?", a: "In many cases yes—provided you don't power it on or try to dry it yourself. Leave it as is and bring it in for inspection quickly." },
      { q: "Do you keep the recovered files confidential?", a: "Yes. Every case is handled with full confidentiality and delivered on a separate medium, with an NDA available on request." }
    ]
  },
  "ssd-nvme": {
    ar: [
      { q: "هل كل قرص M.2 هو NVMe؟", a: "لا. M.2 شكل مادي، وقد يكون القرص SATA أو NVMe. الطراز الكامل هو ما يحدّد النوع." },
      { q: "هل TRIM يعني أن الاستعادة مستحيلة دائمًا؟", a: "لا يمكن الحكم من اسم الميزة وحده. يعتمد الأمر على النظام، وطريقة الحذف أو التهيئة، ووصول الأمر إلى القرص، وما حدث بعده. لكنه يقلّل الفرص بصورة كبيرة." },
      { q: "هل يمكن استخدام علبة USB لفحص NVMe؟", a: "يمكن للمحوّل المناسب أن يساعد في حالة قرص سليم، لكنه ليس علاجًا لقرص يسخن أو ينفصل أو لا يظهر. واختيار علبة غير متوافقة قد يعطي تشخيصًا مضلّلًا." },
      { q: "هل تحديث Firmware قد يعيد القرص؟", a: "قد يصلح التحديث مشكلة تشغيل عامة، لكنه ليس خطوة آمنة عندما تكون البيانات في الأولوية. بعض الأدوات تعيد تهيئة القرص أو تغيّر حالته." },
      { q: "هل يمكن استعادة SSD بعد Secure Erase؟", a: "عادةً تكون الفرص شديدة الانخفاض لأن العملية مصمّمة لإزالة إمكانية الوصول إلى البيانات. يلزم معرفة الأداة المستخدمة وما حدث بعدها قبل أي حكم." },
      { q: "هل تعود أسماء الملفات والمجلدات؟", a: "تعتمد على سلامة نظام الملفات والبيانات الوصفية. قد تعود البنية كاملة أو تعود الملفات بحسب نوعها من دون أسمائها الأصلية." },
      { q: "القرص يسخن بسرعة، ماذا أفعل؟", a: "أوقف تشغيله ولا تكرّر تجربته في أكثر من جهاز. الحرارة المتكرّرة قد تزيد حالة القرص سوءًا قبل أخذ أي نسخة." },
      { q: "هل تُكتب البيانات المستعادة على القرص نفسه؟", a: "لا. تُحفظ على وسيط آخر حتى لا تتغيّر حالة المصدر أو تُستبدل بيانات لم تُستعد بعد." },
      { q: "هل تمنع ميزة TRIM استرجاع بيانات SSD؟", a: "TRIM قد تقلّل فرص الاستعادة لأنها تمسح الخلايا المحذوفة، لذلك السرعة في التوقف عن الاستخدام عامل حاسم في النتيجة." },
      { q: "هل يمكن استرجاع بيانات SSD مشفّر (BitLocker أو FileVault)؟", a: "ممكن إذا توفّر مفتاح فك التشفير أو كلمة المرور؛ بدونها تبقى البيانات مشفّرة حتى لو استُعيدت فيزيائياً." },
      { q: "قرص NVMe لا يظهر في BIOS، هل من فائدة؟", a: "نعم، قد يكون العطل في وحدة التحكم أو الـFirmware؛ نفحص القرص على مستوى أعمق من نظام التشغيل لتحديد الإمكانية." }
    ],
    en: [
      { q: "Is every M.2 drive an NVMe?", a: "No. M.2 is a physical form factor, and the drive may be SATA or NVMe. The full model number determines which." },
      { q: "Does TRIM always make recovery impossible?", a: "You cannot judge from the feature's name alone. It depends on the system, how the deletion or format happened, whether the command reached the drive, and what followed. It does reduce the odds considerably." },
      { q: "Can a USB enclosure be used to check an NVMe?", a: "A suitable adapter can help with a healthy drive, but it is no remedy for one that overheats, disconnects, or does not appear. An incompatible enclosure can also give a misleading diagnosis." },
      { q: "Could a firmware update bring the drive back?", a: "An update may fix a general operating problem, but it is not a safe step when the data is the priority. Some tools reinitialise the drive or change its state." },
      { q: "Can an SSD be recovered after a secure erase?", a: "The odds are usually very low, because the operation is designed to remove access to the data. The tool used and what happened afterwards must be known before any judgement." },
      { q: "Do file and folder names come back?", a: "It depends on the integrity of the file system and its metadata. The structure may return intact, or files may return by type without their original names." },
      { q: "The drive heats up quickly — what should I do?", a: "Stop powering it and do not keep trying it in different machines. Repeated heating can worsen the drive's condition before any image is taken." },
      { q: "Is the recovered data written back to the same drive?", a: "No. It is saved to another medium so the source's state does not change and data not yet recovered is not overwritten." },
      { q: "Does TRIM prevent SSD data recovery?", a: "TRIM can lower the odds because it wipes deleted cells, so how quickly you stop using the drive is a decisive factor in the outcome." },
      { q: "Can data be recovered from an encrypted SSD (BitLocker or FileVault)?", a: "Yes, if the decryption key or password is available; without it the data stays encrypted even after a physical recovery." },
      { q: "The NVMe isn't detected in BIOS — is it still worth it?", a: "Yes. The fault may be in the controller or firmware; we inspect the drive below the operating-system level to assess the possibility." }
    ]
  },
  "raid-servers": {
    ar: [
      { q: "النظام ما زال يعمل لكنه Degraded، هل أتركه؟", a: "كل كتابة جديدة وقراءة مكثّفة تزيد الضغط. نسّق حفظ الحالة وإيقافًا آمنًا بحسب أهمّية الخدمة، ولا تبدأ Rebuild تلقائيًّا قبل تقييم الأقراص." },
      { q: "هل Hot Spare يعني أن البيانات آمنة؟", a: "لا. هو قرص احتياطي يدخل في إعادة البناء، وليس نسخة احتياطية مستقلّة. قد يفشل Rebuild أو تُنقَل إليه بيانات تالفة." },
      { q: "هل يمكن الاستعادة إذا فقدنا ترتيب الأقراص؟", a: "قد يمكن استنتاج الترتيب من البيانات، لكن ذلك يزيد التعقيد. أرسل جميع الأقراص والصور والسجلّات ولا تجرّب ترتيبات عشوائية." },
      { q: "هل يمكن إرسال الأقراص التي عليها Failed فقط؟", a: "لا. البيانات موزّعة بين المجموعة، ونحتاج غالبًا كل الأقراص — إضافة إلى أي قرص أُزيل أو استُبدل أثناء الحادث." },
      { q: "هل يمكن إعادة الملفات إلى الخادم نفسه؟", a: "الأفضل التسليم إلى تخزين منفصل أو بيئة نظيفة. الكتابة على المصفوفة الأصلية قبل التحقّق قد تضيّع فرصة الرجوع." },
      { q: "هل يمكن بدء التقييم عن بُعد؟", a: "يمكن جمع الصور والسجلّات والمعلومات عن بُعد، لكن فحص الأقراص وأخذ نسخ منها قد يتطلّب استلام الوسائط أو وصولًا منظّمًا إلى البيئة." },
      { q: "كم يستغرق العمل؟", a: "يعتمد على عدد الأقراص وسعتها وحالتها وسرعة القراءة وبنية الخدمات. نعطي التقدير بعد فحص المجموعة، لا من مستوى RAID وحده." },
      { q: "هل استعادة RAID تعيد قاعدة البيانات سليمة؟", a: "ليس بالضرورة. إعادة بناء التخزين خطوة، واتّساق قاعدة البيانات خطوة أخرى تحتاج فحص الملفات والسجلّات أو نسخة التطبيق." },
      { q: "ما مستويات RAID التي تتعاملون معها؟", a: "نتعامل مع RAID 0 و1 و5 و6 و10 وأنظمة NAS وSAN، مع إعادة بناء منطقي للمصفوفة دون الكتابة على الأقراص الأصلية." },
      { q: "هل أرسل كل الأقراص أم قرصاً واحداً؟", a: "أرسل كل أقراص المصفوفة مع ترقيمها بترتيبها الأصلي؛ استعادة RAID تحتاج قراءة الأقراص مجتمعة لفهم توزيع البيانات." },
      { q: "هل يمكن الاستعادة والخادم ما زال يعمل؟", a: "أوقف الخادم فوراً؛ الاستمرار في التشغيل أو إعادة البناء التلقائي قد يضاعف الضرر. نعمل على نسخ من الأقراص لا على الأصل." }
    ],
    en: [
      { q: "The system still runs but is degraded — should I leave it?", a: "Every new write and heavy read adds strain. Coordinate preserving the state and a safe shutdown according to how critical the service is, and do not start a rebuild automatically before the disks are assessed." },
      { q: "Does a hot spare mean the data is safe?", a: "No. It is a standby disk that joins a rebuild, not an independent backup. The rebuild may fail, or corrupted data may be written onto it." },
      { q: "Can recovery work if we lost the disk order?", a: "The order may be deducible from the data, but it adds complexity. Send every disk, the photographs and the logs, and do not try random orders." },
      { q: "Can we send only the disks marked failed?", a: "No. Data is distributed across the set, and we usually need every disk — plus any that was removed or replaced during the incident." },
      { q: "Can the files be returned to the same server?", a: "Handover to separate storage or a clean environment is better. Writing to the original array before verification can cost you the chance to go back." },
      { q: "Can the assessment start remotely?", a: "Photographs, logs and information can be gathered remotely, but examining the disks and imaging them may require receiving the media or structured access to the environment." },
      { q: "How long does the work take?", a: "It depends on the number of disks, their capacity and condition, read speed, and the structure of the services. We give an estimate after examining the set, not from the RAID level alone." },
      { q: "Does recovering the RAID return the database intact?", a: "Not necessarily. Rebuilding the storage is one step; database consistency is another that needs the data files and logs, or an application copy, to be examined." },
      { q: "Which RAID levels do you handle?", a: "RAID 0, 1, 5, 6 and raid 10 data recovery, plus NAS, SAN and database server recovery systems — rebuilt logically without writing to the original disks." },
      { q: "Should I send all disks or just one?", a: "Send every disk in the array, labelled in its original order; RAID recovery needs the disks read together to understand how data is distributed." },
      { q: "Can you recover while the server is still running?", a: "Stop the server immediately — continuing to run it or letting it auto-rebuild can multiply the damage. We work on images of the disks, never the originals." }
    ]
  },
  "cctv": {
    ar: [
      { q: "هل يمكن استعادة تسجيل أقدم من مدة الاحتفاظ؟", a: "إذا كان الجهاز قد كتب فوقه بالكامل فلن يعود من المساحة المستبدلة. قد توجد أجزاء أو فجوات بحسب نمط التسجيل، ويحدّد الفحص ما بقي فعليًّا." },
      { q: "هل مشاهدة أو تصدير مقطع تكتب على القرص الصلب؟", a: "يعتمد على الجهاز، لكن استمرار التسجيل هو الخطر الأكبر. الأفضل إيقافه وعدم تنفيذ عمليات غير ضرورية على النسخة الوحيدة." },
      { q: "هل يمكن استعادة الصوت مع الفيديو؟", a: "إذا كانت القناة تسجّل صوتًا وكانت بياناته موجودة، فقد يُستخرج معه. بعض الأنظمة تسجّل الصوت بصورة منفصلة أو لا تسجّله أصلًا." },
      { q: "هل يمكن الاستعادة من NVR يعمل على RAID؟", a: "يمكن تقييمه، لكنه يحتاج جميع الأقراص وترتيبها وإعداد RAID، وتُعامَل الحالة أيضًا كاستعادة مصفوفة." },
      { q: "هل يمكن استعادة تسجيل من بطاقة داخل الكاميرا؟", a: "نعم، حسب حالة البطاقة والكتابة عليها. أخرج البطاقة ولا تعدها إلى الكاميرا ولا تلتقط تسجيلات جديدة." },
      { q: "هل يمكن الاعتماد على التاريخ الظاهر في المقطع؟", a: "هو مؤشّر مهمّ لكنه قد يتأثّر بإعدادات الساعة والمنطقة الزمنية. في الحالات الحسّاسة يجب توثيق طريقة استخراج المقطع وأي فرق زمني معروف." },
      { q: "هل الملف المستخرج مقبول أمام المحكمة؟", a: "القبول قرار للجهة المختصّة، ولا يمكن ضمانه من صفحة خدمة. إذا كان الغرض قانونيًّا فأخبرنا قبل الاستلام لتحديد متطلّبات التوثيق والنسخ وسلسلة الحيازة." },
      { q: "القرص الصلب في جهاز DVR يصدر صوتًا، ماذا أفعل؟", a: "أوقف التشغيل. تتحوّل الحالة إلى استعادة قرص متضرّر، وتكرار التشغيل يجمع التسجيل المستمرّ والقراءة غير المستقرّة على المصدر نفسه." },
      { q: "كم مدة بقاء التسجيلات قبل أن تُستبدل؟", a: "تعتمد على سعة القرص وعدد الكاميرات وجودة التسجيل؛ لذلك أوقف الجهاز فوراً لأن كل تسجيل جديد قد يكتب فوق المطلوب." },
      { q: "هل يمكن استرجاع تسجيلات من قرص DVR بعد التهيئة؟", a: "في حالات كثيرة نعم، طالما لم يُسجَّل فوقها؛ نفحص نظام الملفات الخاص بالجهاز لاستخراج المقاطع." },
      { q: "هل تدعمون أنظمة Hikvision وDahua؟", a: "نعم، ونتعامل مع أنظمة التسجيل الشائعة الأخرى؛ نحلّل صيغة التخزين الخاصة بكل جهاز قبل الاستخراج." }
    ],
    en: [
      { q: "Can footage older than the retention period be recovered?", a: "If the device has fully overwritten it, nothing returns from the replaced space. Fragments or gaps may exist depending on the recording mode, and examination establishes what actually survived." },
      { q: "Does viewing or exporting a clip write to the disk?", a: "It depends on the device, but continued recording is the greater risk. It is better to stop it and avoid unnecessary operations on your only copy." },
      { q: "Can audio be recovered along with the video?", a: "If the channel recorded audio and its data survives, it may be extracted with the video. Some systems record audio separately, or not at all." },
      { q: "Can an NVR running on RAID be recovered?", a: "It can be assessed, but it needs every disk, their order, and the RAID configuration, and the case is also handled as an array recovery." },
      { q: "Can footage be recovered from a card inside the camera?", a: "Yes, depending on the card's condition and what has been written to it. Remove the card, do not return it to the camera, and do not record anything new." },
      { q: "Can the date shown in the clip be relied on?", a: "It is an important indicator but can be affected by clock settings and timezone. In sensitive cases the extraction method and any known time difference must be documented." },
      { q: "Is the extracted file admissible in court?", a: "Admissibility is for the relevant authority to decide and cannot be guaranteed from a service page. If the purpose is legal, tell us before handover so documentation, copying and chain-of-custody requirements can be set." },
      { q: "The DVR disk is making a noise — what should I do?", a: "Stop powering it. The case becomes a damaged-disk recovery, and repeated power-ups combine continuous recording with unstable reading on the same source." },
      { q: "How long before recordings get overwritten?", a: "It depends on disk capacity, number of cameras and recording quality — so power the unit off immediately, since every new recording can overwrite what you need." },
      { q: "Can footage be recovered from a formatted DVR drive?", a: "In many cases yes, as long as it wasn't recorded over; we inspect the device's proprietary file system to extract the clips." },
      { q: "Do you support Hikvision and Dahua systems?", a: "Yes, along with other common recorder brands; we analyse each device's storage format before extraction." }
    ]
  },
  "after-format": {
    ar: [
      { q: "هل تعود أسماء الملفات والمجلدات بعد التهيئة؟", a: "قد تعود إذا بقيت بيانات نظام الملفات. وإذا استُبدلت، قد يُستعاد المحتوى بحسب نوع الملف من دون الاسم أو المسار الأصلي." },
      { q: "هل يمكن الاستعادة بعد تثبيت Windows جديد؟", a: "قد يمكن استعادة ما لم يُكتب فوقه. لكن التحديثات والتنزيلات والاستخدام الجديد تقلّل المساحة القديمة المتاحة، وتختلف النتيجة من مجلد إلى آخر." },
      { q: "هل التهيئة مرّتين أسوأ من مرّة؟", a: "العدد وحده ليس المعيار؛ الأهمّ نوع كل عملية وما كُتب بعدها. لا تكرّرها ولا تنشئ أقسامًا جديدة." },
      { q: "هل يمكن استعادة مجلد محدّد فقط؟", a: "يمكن ترتيب الأولوية، لكن العثور على المجلد يعتمد على بقاء بنية نظام الملفات. أحيانًا يحتاج الأمر فحص المساحة كلها للعثور على ملفاته." },
      { q: "هل يمكن استعادة قرص BitLocker بعد التهيئة؟", a: "قد توجد بقايا من الحاوية المشفّرة، لكن فتحها يحتاج مفتاح الاسترداد وسلامة البنية اللازمة للتشفير. لا يمكن العثور على ملفات خام." },
      { q: "هل أنقل القرص إلى جهاز آخر لأفحصه؟", a: "إذا كان مستقرًّا قد يتعرّف عليه الجهاز الآخر، لكنه قد يعرض تهيئة أو يبدأ عمليات تلقائية. عندما تكون البيانات مهمّة، الأفضل منع الكتابة وأخذ نسخة بطريقة مناسبة." },
      { q: "هل يختلف الاسترجاع بعد التهيئة السريعة عن الكاملة؟", a: "التهيئة السريعة تترك البيانات قابلة للاستعادة غالباً، أما التهيئة الكاملة فتقلّل الفرص كثيراً لأنها تكتب على القرص بالكامل." },
      { q: "أجريت تهيئة للقرص وثبّتُّ نظامًا جديدًا؛ هل ما زالت استعادة البيانات ممكنة؟", a: "قد يبقى جزء كبير من البيانات قابلاً للاستعادة إذا لم تُكتب ملفات كثيرة بعد ذلك؛ توقّف عن استخدام القرص وسلّمه للفحص." },
      { q: "وحدة USB أو بطاقة تطلب التهيئة عند التوصيل، ماذا أفعل؟", a: "لا تُجرِ لها تهيئة؛ غالباً يكون العطل في نظام الملفات ويمكن استخراج البيانات قبل أي إصلاح." }
    ],
    en: [
      { q: "Do file and folder names come back after a format?", a: "They may, if the file-system metadata survived. If it was overwritten, content may be recovered by file type without the original name or path." },
      { q: "Can data be recovered after installing a fresh Windows?", a: "Whatever was not overwritten may be recoverable. Updates, downloads and new use reduce the old space available, and the outcome varies from folder to folder." },
      { q: "Is formatting twice worse than once?", a: "The count alone is not the measure; what matters is the type of each operation and what was written afterwards. Do not repeat it and do not create new partitions." },
      { q: "Can only one specific folder be recovered?", a: "Priority can be set, but finding the folder depends on the file-system structure surviving. Sometimes the whole space must be examined to locate its files." },
      { q: "Can a BitLocker drive be recovered after a format?", a: "Remnants of the encrypted container may exist, but opening it needs the recovery key and enough structural integrity for the encryption. Raw files cannot simply be found." },
      { q: "Should I move the disk to another machine to check it?", a: "If it is stable another machine may recognise it, but it may also offer to format it or start automatic operations. When the data matters, it is better to prevent writing and take an image properly." },
      { q: "Is recovery after a quick format different from a full format?", a: "A quick format usually leaves data recoverable, while a full format greatly lowers the odds because it writes across the whole disk." },
      { q: "I formatted and installed a new OS — any hope?", a: "A large part of the data may still be recoverable if not much has been written since; stop using the disk and bring it in for inspection." },
      { q: "A USB or card asks to be formatted on connection — what do I do?", a: "Don't format it; the fault is usually in the file system and the data can often be extracted before any repair." }
    ]
  },
  "ransomware": {
    ar: [
      { q: "هل يمكن فك تشفير الفدية دائماً؟", a: "لا. تعتمد الإمكانية على العائلة والإصدار وطريقة إدارة المفاتيح ووجود أداة موثوقة أو نسخة قابلة للاستعادة. يبدأ العمل بالتحديد والاختبار، لا بالوعد." },
      { q: "ماذا أفعل إذا دفعت الفدية بالفعل؟", a: "لا تحذف المراسلات أو ملفات الأداة أو معلومات الدفع. لا تشغّل أي أداة على المصدر مباشرة، اختبرها على نسخة وفي بيئة معزولة، واستمرّ في احتواء الاختراق وفحص الحسابات والأنظمة." },
      { q: "كيف أحمي بياناتي من الفدية مستقبلاً؟", a: "نسخ احتياطية منفصلة وغير متصلة تُختبر دوريًا، ومصادقة متعدّدة العوامل، وتحديثات منتظمة، وتقييد الوصول البعيد، وتقسيم الشبكة، ومراقبة محاولات الدخول وحذف النسخ." },
      { q: "هل حذف الفيروس أو تثبيت مضاد فيروسات يعيد الملفات؟", a: "غالبًا لا. قد يُزيل البرنامج الخبيث، لكنه لا يعكس التشفير الذي تمّ بالفعل. وقد يؤدّي التثبيت على القرص نفسه إلى الكتابة فوق بيانات قابلة للاستعادة." },
      { q: "هل تغيير امتداد الملف يعيده إلى طبيعته؟", a: "لا. الامتداد جزء من اسم الملف وليس مفتاح فكّ التشفير. احتفظ بالاسم والامتداد كما هما." },
      { q: "ماذا أرسل للتقييم الأولي؟", a: "رسالة الفدية، والامتداد، وعيّنة صغيرة غير حسّاسة، ونوع الأجهزة، ووقت الحادث، وعدد الأنظمة المتأثّرة. وإذا توفّرت نسخة أصلية مطابقة للعيّنة فأرسلها بعد الاتفاق على القناة." },
      { q: "هل يمكن التقييم عن بُعد؟", a: "يمكن بدء الفرز عن بُعد في حالات كثيرة، لكن بعض الحالات تتطلّب استلام وسيط التخزين أو نسخة منه أو وصولًا مضبوطًا إلى بيئة الشركة. يُحدَّد ذلك بعد المعلومات الأوّلية." },
      { q: "كم يستغرق التقييم والاستعادة؟", a: "يختلف حسب عدد الأنظمة وحجم البيانات ونوع التشفير وسلامة التخزين ومسار الاستعادة. نعطي تقديرًا بعد الفحص الأوّلي، مع ترتيب الأنظمة الحرجة في حالات الشركات." },
      { q: "كم تبلغ التكلفة؟", a: "تعتمد على نطاق الأجهزة، ونوع التخزين، وحجم العمل، والحاجة إلى فحص بنية معقّدة، ومسار الاستعادة. لا يمكن تسعير الحالة بدقّة من الامتداد وحده." },
      { q: "هل تضمنون الاستعادة الكاملة؟", a: "لا نقدّم ضمانًا قبل الفحص. نوضّح نطاق الاختبار، والملفات التي نجحت، والنتيجة المتوقّعة قبل تنفيذ الاستعادة الكاملة." },
      { q: "هل يمكن استعادة أسماء الملفات والمجلدات؟", a: "يعتمد على وضع التشفير وسلامة نظام الملفات والنسخ المتاحة. أحيانًا تُستعاد البنية كاملة، وأحيانًا تُستعاد الملفات بأسماء أو مسارات جزئية." },
      { q: "ماذا لو كانت النسخ الاحتياطية مشفّرة أيضًا؟", a: "يتم فحص النسخ غير المتصلة، والإصدارات السابقة، واللقطات، وسجلّات النسخ، ووسائط التخزين القديمة. ولا تُعاد النسخ إلى الشبكة المصابة قبل الاحتواء." },
      { q: "هل يمكن استعادة VMware أو Hyper‑V؟", a: "قد توجد خيارات عبر النسخ أو اللقطات أو ملفات الآلات الافتراضية أو استخراج بيانات جزئية. يعتمد ذلك على المنصّة وحالة ملفاتها ومستوى التشفير." },
      { q: "هل يمكن استعادة قواعد البيانات؟", a: "قد يكون ذلك ممكنًا من نسخة احتياطية، أو سجل معاملات، أو ملف قاعدة سليم جزئيًا، أو استخراج منطقي. يُفحص التشفير أولًا ثم سلامة القاعدة الداخلية." },
      { q: "هل أستطيع فتح الملف المشفّر للتجربة؟", a: "تجنّب التجارب على المصدر. بعض التطبيقات قد تعدّل الملف أو تنشئ بيانات جديدة على القرص. اعمل على نسخة وبعد إرشاد فنّي." },
      { q: "لم أجد رسالة فدية، هل يمكن تحديد الإصابة؟", a: "قد تساعد الامتدادات والعيّنات والسجلات وتوقيت الحادث والعمليات المشبوهة، لكن غياب الرسالة قد يجعل التحديد أصعب." },
      { q: "هل الملفات المشفّرة تنقل العدوى؟", a: "الملف المشفّر نفسه ليس بالضرورة البرنامج الخبيث، لكن البيئة التي أُخذ منها قد تحتوي على ملفات تنفيذية أو سكربتات ضارّة. لا تنقل محتوياتها إلى جهاز عمل متصل من دون فحص." },
      { q: "هل يمكن أن يعود الهجوم بعد الاستعادة؟", a: "نعم، إذا بقي الحساب المخترق أو نقطة الدخول أو أداة وصول للمهاجم. يجب احتواء الحادث وتنظيف أو إعادة بناء البيئة وتغيير بيانات الاعتماد قبل العودة الكاملة." },
      { q: "ماذا لو ادّعى المهاجم أنه سرق بياناتنا؟", a: "تعامل مع الادعاء كحادث أمني منفصل عن استعادة الملفات: احفظ السجلّات، وحدّد الأنظمة والبيانات المتأثّرة، وأشرِك الأمن السيبراني والشؤون القانونية والجهات المختصة." },
      { q: "هل أدوات فكّ التشفير المجانية آمنة؟", a: "قد توجد أدوات موثوقة لبعض العائلات من جهات معروفة، لكن يجب مطابقة العائلة والإصدار وقراءة التعليمات والاختبار على نسخة. تجنّب الروابط والإعلانات المجهولة." },
      { q: "هل أحتفظ بالملفات المشفّرة إذا لم يوجد حلّ الآن؟", a: "نعم. احتفظ بنسخة غير معدّلة مع رسالة الفدية ومعلومات الحالة. قد يظهر حلّ موثوق لبعض العائلات لاحقًا، من دون ضمان." },
      { q: "هل تتمّ الاستعادة إلى الجهاز نفسه؟", a: "الأفضل عادةً الاستعادة إلى وسيط أو بيئة نظيفة بعد احتواء الاختراق. الكتابة إلى المصدر المتضرّر قد تُقلّل فرص الاستعادة أو تعيد تعريض البيانات للخطر." },
      { q: "ماذا لو كان القرص تالفًا إضافة إلى التشفير؟", a: "تُعالَج سلامة وسيط التخزين أولًا وتُنشأ منه نسخة مناسبة متى أمكن، ثم يُحلَّل التشفير على النسخة. تشغيل القرص المتدهور بلا خطة قد يزيد الضرر." },
      { q: "توقّف الجهاز أثناء التشفير، هل هذا جيّد؟", a: "قد يعني بقاء جزء من البيانات غير متأثّر، لكنه قد يترك ملفات مشفّرة جزئيًا أو بنية غير متسقة. لا تعد التشغيل المتكرّر، واعزل الجهاز واطلب تقييمًا." },
      { q: "هل تتأثّر OneDrive أو Google Drive أو الخدمات السحابية؟", a: "قد تزامن الخدمة الملفات المشفّرة أو المحذوفة. أوقف المزامنة من الأجهزة المشتبه بها وافحص سجل الإصدارات وخيارات الاستعادة قبل استئنافها." },
      { q: "هل يجب الإبلاغ عن الحادث؟", a: "قد توجد التزامات نظامية أو تعاقدية تختلف حسب نوع الجهة والبيانات والعملاء. نسّق مع مسؤول الأمن السيبراني والمستشار القانوني والجهات المختصة لتحديد المطلوب لحالتك." },
      { q: "ما الفرق بين BitLocker وفيروس الفدية؟", a: "BitLocker ميزة تشفير شرعية لحماية الأقراص. قد يستخدم مهاجم أدوات شرعية أو يغيّر مفاتيحها، لكن فقدان مفتاح BitLocker وحده لا يثبت وجود فدية. التشخيص يعتمد على سياق الحادث والسجلّات والرسائل." },
      { q: "هل استرجاع الملفات يعني أن الشبكة أصبحت آمنة؟", a: "لا. استرجاع البيانات واستجابة الحادث مساران مترابطان لكنهما مختلفان. يجب إزالة وصول المهاجم ومعالجة نقطة الدخول وتغيير بيانات الاعتماد والتحقّق قبل استئناف التشغيل الطبيعي." }
    ],
    en: [
      { q: "Can ransomware always be decrypted?", a: "No. It depends on the family and build, how keys were handled, and whether a trustworthy tool or a restorable copy exists. Work starts with identification and testing, not with a promise." },
      { q: "What should I do if I already paid?", a: "Do not delete the correspondence, the tool files, or the payment details. Do not run any tool directly on the source — test it on a copy in an isolated environment — and continue containing the breach and checking accounts and systems." },
      { q: "How do I protect my data from ransomware in future?", a: "Separate, offline backups tested regularly, multi-factor authentication, a clear patching programme, restricted remote access, network segmentation, and monitoring of sign-ins and backup deletions." },
      { q: "Does removing the virus or installing antivirus bring files back?", a: "Usually not. It may remove the malware, but it does not reverse encryption that has already happened. Installing onto the affected disk can also overwrite recoverable data." },
      { q: "Does renaming the file extension restore it?", a: "No. The extension is part of the file name, not the decryption key. Keep the name and extension exactly as they are." },
      { q: "What should I send for the initial assessment?", a: "The ransom note, the extension, a small non-sensitive sample, the device types, the time of the incident, and how many systems are affected. If you have an original copy matching the sample, send it once the channel is agreed." },
      { q: "Can the assessment be done remotely?", a: "Triage can often start remotely, but some cases require receiving the storage medium or an image of it, or controlled access to the company environment. That is decided after the initial details." },
      { q: "How long do assessment and recovery take?", a: "It varies with the number of systems, data volume, encryption type, storage health, and the recovery path. We give an estimate after the initial inspection, prioritising critical systems in company cases." },
      { q: "How much does it cost?", a: "It depends on the scope of devices, storage type, volume of work, whether a complex structure must be examined, and the recovery path. A case cannot be priced accurately from the extension alone." },
      { q: "Do you guarantee full recovery?", a: "We do not give a guarantee before inspection. We set out the scope of testing, which files succeeded, and the expected outcome before carrying out a full recovery." },
      { q: "Can file and folder names be recovered?", a: "It depends on the encryption mode, file-system integrity, and available copies. Sometimes the structure is recovered intact; sometimes files come back with partial names or paths." },
      { q: "What if the backups are encrypted too?", a: "We examine offline copies, previous versions, snapshots, backup logs, and older storage media. Backups are not reconnected to the infected network before containment." },
      { q: "Can VMware or Hyper-V be recovered?", a: "There may be options through backups, snapshots, virtual machine files, or partial data extraction. It depends on the platform, the state of its files, and the level of encryption." },
      { q: "Can databases be recovered?", a: "It may be possible from a backup, a transaction log, a partially intact database file, or a logical extraction. Encryption is examined first, then the internal integrity of the database." },
      { q: "Can I open an encrypted file just to test it?", a: "Avoid testing on the source. Some applications modify the file or write new data to the disk. Work on a copy, and after technical guidance." },
      { q: "I found no ransom note — can the infection still be identified?", a: "Extensions, samples, logs, incident timing, and suspicious processes can all help, but the absence of a note can make identification harder." },
      { q: "Do encrypted files spread the infection?", a: "The encrypted file itself is not necessarily the malware, but the environment it came from may contain executables or harmful scripts. Do not move its contents to a connected work machine without inspection." },
      { q: "Can the attack come back after recovery?", a: "Yes, if the compromised account, the entry point, or an attacker access tool remains. The incident must be contained and the environment cleaned or rebuilt, and credentials changed, before a full return." },
      { q: "What if the attacker claims to have stolen our data?", a: "Treat the claim as a security incident separate from file recovery: preserve the logs, identify the affected systems and data, and involve cyber security, legal counsel, and the relevant authorities." },
      { q: "Are free decryption tools safe?", a: "Trustworthy tools exist for some families from known organisations, but the family and build must match, the instructions must be read, and testing must happen on a copy. Avoid unknown links and adverts." },
      { q: "Should I keep the encrypted files if there is no solution now?", a: "Yes. Keep an unmodified copy along with the ransom note and the case details. A trustworthy tool may appear later for some families, though it cannot be promised." },
      { q: "Is recovery done onto the same device?", a: "Usually it is better to recover onto a clean medium or environment after the breach is contained. Writing to a damaged source can reduce the chance of recovery or put the data back at risk." },
      { q: "What if the disk is failing as well as encrypted?", a: "Storage health is addressed first and a suitable image is taken where possible, then the encryption is analysed on that copy. Running a degrading disk without a plan can increase the damage." },
      { q: "The machine stopped mid-encryption — is that good?", a: "It may mean part of the data is untouched, but it can also leave partially encrypted files or an inconsistent structure. Do not keep power-cycling it; isolate the machine and ask for an assessment." },
      { q: "Are OneDrive, Google Drive or cloud services affected?", a: "The service may sync the encrypted or deleted files. Pause syncing from the suspected devices and check version history and restore options before resuming." },
      { q: "Should the incident be reported?", a: "There may be regulatory or contractual obligations that differ by organisation type, data, and customers. Coordinate with your cyber security lead, legal counsel, and the relevant authorities to determine what applies." },
      { q: "What is the difference between BitLocker and ransomware?", a: "BitLocker is a legitimate disk-encryption feature. An attacker may misuse legitimate tools or change their keys, but losing a BitLocker key alone does not prove ransomware. Diagnosis rests on the incident context, the logs, and the messages." },
      { q: "Does recovering the files mean the network is safe?", a: "No. Data recovery and incident response are related but different tracks. Attacker access must be removed, the entry point addressed, credentials changed, and verification done before normal operation resumes." }
    ]
  },
  "phones": {
    ar: [
      { q: "هل يمكن تجاوز رمز القفل؟", a: "لا ينبغي تقديم وعد بذلك. التشفير في الأجهزة الحديثة يعتمد على العتاد والرمز، ويُطلب في الغالب إدخاله عندما يصبح الجهاز قابلًا للإقلاع." },
      { q: "هل Chip-off يعيد بيانات أي هاتف؟", a: "لا. في كثير من الأجهزة الحديثة تكون البيانات مشفّرة ومرتبطة باللوحة والمعالج، فقراءة الذاكرة منفردة قد تعطي بيانات غير قابلة للفهم." },
      { q: "هل يمكن استرجاع WhatsApp أو تطبيقات المحادثة؟", a: "تُراجَع حالة الجهاز والنسخة المحلّية والنسخة السحابية وطريقة تشفير التطبيق. لا يمكن ضمان محادثات غير موجودة أو مفاتيح فُقدت." },
      { q: "هل أزيل البطارية المنتفخة بنفسي؟", a: "لا تثقبها ولا تشحن الجهاز. البطارية المنتفخة خطر سلامة، ويجب إبقاء الجهاز بعيدًا عن الحرارة وتسليمه بطريقة آمنة." },
      { q: "هل يمكن التقييم عن بُعد؟", a: "يمكن فرز الحالة من الصور والطراز والأعراض، لكن فحص اللوحة والذاكرة يتطلّب استلام الجهاز." },
      { q: "هل تحتاجون كلمة مرور iCloud أو Google؟", a: "لا ترسل كلمات المرور في التواصل الأوّلي. إذا احتجنا وصولًا إلى نسخة يملكها العميل، نحدّد طريقة آمنة تبقى العملية تحت سيطرتك." },
      { q: "هل يمكن استعادة بيانات جوال مقفل برمز؟", a: "يعتمد ذلك على النظام وإصداره وطريقة القفل. التشفير في الأجهزة الحديثة مرتبط بالرمز نفسه، لذلك نوضح لك حدود الممكن بعد فحص الجهاز، ولا نعد بنتيجة قبل ذلك." },
      { q: "هل تحتاجون حساب iCloud أو Google الخاص بي؟", a: "لا نطلب كلمات المرور في مرحلة الفحص. إذا كانت الاستعادة تتطلب إثبات ملكية الجهاز أو فك القفل، نوضح ذلك لك مسبقاً وتبقى بياناتك تحت سيطرتك." },
      { q: "هل تتلف عملية الاستعادة الجهاز؟", a: "بعض الحالات تتطلب فتح الجهاز أو العمل على اللوحة مباشرة، وهذا قد يؤثر على صلاحيته للاستخدام لاحقاً. نخبرك بذلك قبل البدء لأن الهدف هو البيانات لا إصلاح الجهاز." }
    ],
    en: [
      { q: "Can the lock code be bypassed?", a: "No such promise should be made. Encryption on modern devices depends on the hardware and the code, and entering it is usually required once the device can boot." },
      { q: "Does chip-off recover data from any phone?", a: "No. On many modern devices the data is encrypted and tied to the board and processor, so reading the memory on its own can produce data that cannot be interpreted." },
      { q: "Can WhatsApp or other chat apps be recovered?", a: "The device's state, the local backup, the cloud copy and the app's encryption are all reviewed. Chats that do not exist, or keys that are lost, cannot be guaranteed." },
      { q: "Should I remove a swollen battery myself?", a: "Do not puncture it and do not charge the device. A swollen battery is a safety hazard; keep the device away from heat and hand it over safely." },
      { q: "Can the assessment be done remotely?", a: "The case can be triaged from photographs, the model and the symptoms, but examining the board and memory requires receiving the device." },
      { q: "Do you need my iCloud or Google password?", a: "Do not send passwords in first contact. If we need access to a backup you own, we agree a safe method that keeps the process under your control." },
      { q: "Can data be recovered from a phone locked with a passcode?", a: "It depends on the system, its version and the lock method. Encryption on modern devices is tied to the passcode itself, so we explain the limits after inspecting the device and never promise a result before that." },
      { q: "Do you need my iCloud or Google account?", a: "We don't ask for passwords at the inspection stage. If recovery requires proof of ownership or unlocking, we tell you up front and your data stays under your control." },
      { q: "Does the recovery process damage the device?", a: "Some cases require opening the device or working directly on the board, which can affect whether it stays usable afterwards. We tell you before starting, because the goal is the data, not repairing the phone." }
    ]
  },
  "memory-cards": {
    ar: [
      { q: "هل يمكن استرجاع صور RAW من الكاميرات الاحترافية؟", a: "قد يمكن إذا بقيت البيانات، لكن يجب التحقّق من سلامة كل ملف لأن الصور الكبيرة قد تكون مجزّأة أو مكتوبة جزئيًّا." },
      { q: "البطاقة أصبحت Read Only، ماذا أفعل؟", a: "لا تحاول إجبار الكتابة أو التهيئة. قد يكون وضع الحماية علامة على مشكلة داخلية، لكنه أحيانًا فرصة لأخذ نسخة قبل أن تتوقّف البطاقة." },
      { q: "هل CFexpress تُعامَل كبطاقة SD؟", a: "لا دائمًا. كثير من بطاقات CFexpress تعتمد تقنية قريبة من NVMe، فتختلف طريقة التقييم عن SD التقليدية." },
      { q: "هل يمكن استعادة فيديو 4K متقطّع أو غير قابل للفتح؟", a: "قد يحتاج الفيديو إلى تجميع أجزائه وإعادة بناء الفهرس، والنتيجة تعتمد على الكتابة فوق البيانات وسلامة المقاطع الداخلية." },
      { q: "هل أستخدم أداة الشركة لإصلاح وحدة USB؟", a: "لا عندما تكون البيانات مهمّة. بعض أدوات المصنع تعيد تهيئة وحدة التحكّم وتزيل الوصول إلى المحتوى القديم." },
      { q: "وحدة USB تظهر بسعة أكبر أو أصغر من المكتوب، هل هو عطل؟", a: "قد يكون هناك خلل في وحدة التحكّم أو وسيط غير أصلي أو إعداد داخلي تالف. لا تهيّئه، وأرسل صورة الطراز والسعة التي تظهر في النظام." },
      { q: "هل تعود أسماء الصور وترتيب المجلدات؟", a: "قد تعود إذا بقي نظام الملفات. وعند التلف الشديد قد تعود الصور والفيديوهات بأسماء جديدة ومن دون ترتيبها الأصلي." },
      { q: "بطاقة SD لا تظهر إطلاقاً، هل من فائدة؟", a: "قد يكون العطل في وحدة التحكم أو في الوصلات الداخلية. في هذه الحالات تُقرأ شريحة الذاكرة نفسها، والنتيجة تعتمد على حالة الشريحة ونوع البطاقة." },
      { q: "كم تستغرق استعادة بطاقة ذاكرة أو وحدة USB؟", a: "الحالات المنطقية قد تنتهي خلال يوم إلى يومين، أما الوسائط المدمجة أو التالفة كهربائياً فتحتاج وقتاً أطول. نعطيك مدة تقديرية بعد الفحص." },
      { q: "صوّرت على البطاقة بعد الحذف، هل ضاعت الملفات؟", a: "ليس بالضرورة، لكن كل ملف جديد قد يكتب فوق مساحة ملف قديم. توقف عن استخدام البطاقة فوراً؛ ما تبقى يحدده الفحص." }
    ],
    en: [
      { q: "Can RAW images from professional cameras be recovered?", a: "They may be, if the data survived, but each file's integrity must be checked because large images can be fragmented or only partially written." },
      { q: "The card has gone read-only — what should I do?", a: "Do not try to force writing or formatting. Protected mode may signal an internal problem, but it is sometimes an opportunity to take an image before the card stops entirely." },
      { q: "Is CFexpress handled like an SD card?", a: "Not always. Many CFexpress cards use technology close to NVMe, so the assessment differs from traditional SD." },
      { q: "Can stuttering or unopenable 4K video be recovered?", a: "The video may need its fragments reassembled and its index rebuilt, and the outcome depends on overwriting and the integrity of the internal segments." },
      { q: "Should I use the manufacturer's tool to repair the flash drive?", a: "Not when the data matters. Some manufacturer tools reinitialise the controller and remove access to the old contents." },
      { q: "The flash drive shows more or less capacity than labelled — is that a fault?", a: "There may be a controller problem, a non-genuine medium, or a corrupted internal configuration. Do not format it, and send a photo of the model and the capacity the system reports." },
      { q: "Do photo names and folder order come back?", a: "They may, if the file system survived. With severe damage, photos and videos may return with new names and without their original ordering." },
      { q: "The SD card doesn't show up at all — is it worth trying?", a: "The fault may be in the controller or the internal connections. In those cases the memory chip itself is read, and the result depends on the chip's condition and the card type." },
      { q: "How long does memory card or flash recovery take?", a: "Logical cases can finish within a day or two, while monolithic media or electrically damaged devices take longer. We give a time estimate after inspection." },
      { q: "I shot new photos on the card after deleting — is it lost?", a: "Not necessarily, but every new file can overwrite the space an old one occupied. Stop using the card immediately; what remains is determined by the inspection." }
    ]
  }
};

function nextServiceOf(slug) {
  const order = config.serviceOrder;
  const i = order.indexOf(slug);
  return order[(i + 1) % order.length];
}

/* ---------- Deep expansion blocks (opt-in, per service) ----------
   A service in build/depth.js may declare `alert` and `expand`. `expand` is an
   ordered list of blocks, each naming one of a small set of shapes below.

   Every shape reuses the site's existing visual vocabulary — .cases, .devices,
   .how, .faq__rows, .warn-box — rather than inventing components. That is the
   whole point: a page three times longer must still read as the same site, and
   a bespoke component per section is how a page starts looking bolted together.

   Tone alternates light/dark automatically so the rhythm holds however many
   blocks a service declares. serviceDepth() ends dark, so this starts light.

   A service with no `expand` renders exactly as before. */
function expansionBlocks(lang, blocks, startLight = true) {
  const t = ui[lang];
  return blocks.map((b, i) => {
    const tone = (startLight ? i % 2 === 0 : i % 2 === 1) ? "light" : "dark";
    const id = `xb-${i + 1}`;
    const head = sectionHead(b.eyebrow || "", id, b.title, b.lead || "", "");
    const warn = b.warn ? `
          <aside class="warn-box">
            <p class="warn-box__label">${esc(b.warn.label || t.dangerLabel)}</p>
            <p class="warn-box__title">${esc(b.warn.t)}</p>
            <p class="warn-box__body">${esc(b.warn.b)}</p>
          </aside>` : "";
    let body = "";

    if (b.kind === "cards") {
      body = `<ul class="cases">
            ${b.items.map((x, n) => `<li class="case-card"><span class="case-card__num" dir="ltr">${pad(n + 1)}</span><h3 class="case-card__title">${esc(x.t)}</h3><p class="case-card__text">${esc(x.b)}</p></li>`).join("\n            ")}
          </ul>`;
    } else if (b.kind === "notes") {
      body = `<ul class="devices">
            ${b.items.map((x) => `<li class="device"><h3 class="device__t">${esc(x.t)}</h3><p class="device__b">${esc(x.b)}</p></li>`).join("\n            ")}
          </ul>`;
    } else if (b.kind === "steps") {
      body = `<ol class="how">
            ${b.items.map((x, n) => `<li class="how__step"><span class="how__n" dir="ltr">${pad(n + 1)}</span><div><h3 class="how__t">${esc(x.t)}</h3><p class="how__b">${esc(x.b)}</p></div></li>`).join("\n            ")}
          </ol>`;
    } else if (b.kind === "accordion") {
      body = `<div class="faq__rows">
            ${b.items.map((x, n) => faqRow({ q: x.t, a: x.b }, n, id)).join("\n            ")}
          </div>`;
    } else if (b.kind === "list") {
      const mod = b.tone === "avoid" ? " checklist--avoid" : "";
      body = `<ul class="checklist${mod}">
            ${b.items.map((x) => `<li class="checklist__item">${esc(x)}</li>`).join("\n            ")}
          </ul>`;
    } else if (b.kind === "cases") {
      /* Reads build/ransomware-cases.js directly rather than repeating the
         titles here. Two lists of the same six cases drift, and the drift shows
         up as a card promising one outcome and a page describing another. */
      body = `<ul class="cases cases--linked">
            ${ransomwareCases.map((c, n) => {
              const cd = c[lang];
              return `<li class="case-card">
              <span class="case-card__num" dir="ltr">${pad(n + 1)}</span>
              <p class="case-card__sector">${esc(cd.sector)}</p>
              <h3 class="case-card__title"><a class="case-card__link" href="${caseUrl(lang, c.slug)}">${esc(cd.cardTitle)}</a></h3>
              <p class="case-card__text">${esc(cd.cardBody)}</p>
              <p class="case-card__result">${esc(cd.cardResult)}</p>
            </li>`;
            }).join("\n            ")}
          </ul>`;
    } else if (b.kind === "prose") {
      body = b.paras.map((x) => `<p class="prose-block__p">${esc(x)}</p>`).join("\n          ");
      if (b.links) {
        body += `\n          <ul class="source-list">
            ${b.links.map((l) => `<li><a href="${l.href}" target="_blank" rel="noopener">${esc(l.t)}</a></li>`).join("\n            ")}
          </ul>`;
      }
      body = `<div class="prose-block">${body}</div>`;
    } else {
      throw new Error(`Unknown expansion block kind: ${b.kind}`);
    }

    return `
      <section class="section section--${tone}" aria-labelledby="${id}">
        <div class="container">
          ${head}
          ${body}${warn}
        </div>
      </section>`;
  }).join("\n");
}

function serviceExpansion(lang, slug) {
  const block = depth[slug];
  if (!block || !block[lang] || !block[lang].expand) return "";
  return expansionBlocks(lang, block[lang].expand);
}

/* The emergency bar sits directly under the hero, not with the other blocks:
   a reader whose files encrypted an hour ago must meet the first instruction
   before scrolling, and burying it eight sections down defeats it. */
function serviceAlert(lang, slug) {
  const block = depth[slug];
  const a = block && block[lang] && block[lang].alert;
  if (!a) return "";
  return `
    <section class="svc-alert" aria-labelledby="alert-title">
      <div class="container svc-alert__inner">
        <div class="svc-alert__copy">
          <h2 class="svc-alert__title" id="alert-title">${esc(a.t)}</h2>
          <p class="svc-alert__body">${esc(a.b)}</p>
        </div>
        <a class="btn btn--dark svc-alert__btn" href="${contactUrl(lang)}">${esc(a.btn)} <span aria-hidden="true">${fwd(lang)}</span></a>
      </div>
    </section>`;
}

/* Depth sections appended to every service page: supported devices, the process
   inside this specific service, and one illustrative case. A slug with no entry
   in build/depth.js renders without them, so adding a service never breaks. */
function serviceDepth(lang, slug) {
  const block = depth[slug];
  if (!block) return "";
  const d = block[lang];
  const t = ui[lang];
  return `
    <section class="section section--light" aria-labelledby="dev-title">
      <div class="container">
        ${sectionHead(t.devicesLabel, "dev-title", d.devicesTitle, d.devicesLead, "")}
        <ul class="devices">
          ${d.devices.map((x) => `<li class="device"><h3 class="device__t">${esc(x.t)}</h3><p class="device__b">${esc(x.b)}</p></li>`).join("\n          ")}
        </ul>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="how-title">
      <div class="container">
        <h2 class="section-title" id="how-title">${esc(d.stepsTitle)}</h2>
        <ol class="how">
          ${d.steps.map((x, i) => `<li class="how__step"><span class="how__n" dir="ltr">${pad(i + 1)}</span><div><h3 class="how__t">${esc(x.t)}</h3><p class="how__b">${esc(x.b)}</p></div></li>`).join("\n          ")}
        </ol>
        <aside class="mini-case">
          <p class="mini-case__label">${esc(t.caseLabel)}</p>
          <h3 class="mini-case__title">${esc(d.caseTitle)}</h3>
          <p class="mini-case__body">${esc(d.caseBody)}</p>
          <p class="mini-case__result"><span class="mini-case__result-k">${esc(t.caseResultLabel)}</span> ${esc(d.caseResult)}</p>
        </aside>
      </div>
    </section>`;
}

/* An illustrative case page. Every one of them says so — in the eyebrow, in the
   card that links here, and in the meta description — because the value of these
   pages depends on the reader knowing exactly what they are reading.
   The `notRecovered` block is not a disclaimer bolted on the end; it is the
   reason the page is worth publishing at all. */
function ransomwareCasePage(lang, c) {
  const t = ui[lang];
  const d = c[lang];
  const svc = services.find((x) => x.slug === "ransomware");
  /* كائنات لا نصوص: docStart يضعها في @graph ويسلسلها بنفسه. تمرير ناتج
     jsonLd() هنا كان يضع نصًّا داخل الرسم البياني فيخرج @graph فارغًا —
     مخطّط موجود في الترميز وغير قابل للقراءة. */
  const crumbs = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: absHome(lang) },
      rwOn()
        ? { "@type": "ListItem", position: 2, name: rwText[lang].common.section, item: absRw(lang) }
        : { "@type": "ListItem", position: 2, name: svc[lang].title, item: absSvc(lang, "ransomware") },
      { "@type": "ListItem", position: 3, name: d.title, item: absCase(lang, c.slug) },
    ],
  };
  /* WebPage لا Article: لا مؤلف ولا تاريخ نشر حقيقيان هنا، وArticle بلا
     author يُقرأ كادعاء تأليف. و`about` يربط الصفحة بخدمة الفدية فيفهم
     محرك البحث أنها فرع منها لا صفحة مستقلّة. */
  const page = {
    "@type": "WebPage",
    "@id": absCase(lang, c.slug),
    name: d.title,
    description: d.metaDesc,
    inLanguage: lang,
    isPartOf: { "@id": rwOn() ? absRw(lang) + "#webpage" : absSvc(lang, "ransomware") },
    about: rwOn()
      ? { "@type": "Service", name: rwText[lang].portal.title, url: absRw(lang) }
      : { "@type": "Service", name: svc[lang].title, url: absSvc(lang, "ransomware") },
    publisher: { "@id": `${BASE}/#business` },
  };
  /* داخل قسم الفدية: الوسم «مثال تعليمي مركّب» ظاهر أعلى الصفحة، والدعوة إلى
     نموذج تقييم الفدية لا إلى «التقييم المجاني» — لا «مجاني» في القسم. */
  const rw = rwOn();
  const ctaHref = rw ? rwAssessHref(lang) : contactUrl(lang);
  const ctaLabel = rw ? rwText[lang].portal.primary : t.startFreeBtn;
  const list = (items, cls) => `<ul class="checklist${cls}">
            ${items.map((x) => `<li class="checklist__item">${esc(x)}</li>`).join("\n            ")}
          </ul>`;

  return docStart({
    lang, title: d.metaTitle, desc: d.metaDesc, canonical: absCase(lang, c.slug),
    altAr: absCase("ar", c.slug), altEn: absCase("en", c.slug), schemas: [page, crumbs],
  }) + header(lang, rw ? { section: "ransomware" } : {}) + `
  <main class="main inner-page" id="main">
    <section class="hero svc-hero section--accent" aria-labelledby="case-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="breadcrumb">
          <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
          ${rwOn() ? `<a href="${rwUrl(lang)}">${esc(rwText[lang].common.section)}</a>` : `<a href="${svcUrl(lang, "ransomware")}">${esc(shortName(lang, svc))}</a>`}
        </nav>
      </div>
      <div class="container hero__inner">
        <div class="hero__copy">
          <p class="svc-hook">${esc(rw ? rwText[lang].common.composite : d.hook)}</p>
          <h1 class="hero__title" id="case-title">${esc(d.title)}</h1>
          <p class="case-note">${esc(t.caseDisclaimer)}</p>
          <p class="hero__lead">${esc(d.lead)}</p>
          <div class="hero__actions">
            <a class="btn btn--accent" href="${ctaHref}">${esc(ctaLabel)} <span aria-hidden="true">${fwd(lang)}</span></a>${rw ? `
            <a class="btn btn--ghost" href="${rwUrl(lang, "first-steps")}">${esc(csHub[lang].firstStepsBtn)}</a>` : ""}
          </div>
        </div>
      </div>
    </section>
${caseStats(lang)}
    <section class="section section--light" aria-labelledby="case-sys">
      <div class="container">
        ${sectionHead(d.sector, "case-sys", d.systemsTitle, "", "")}
        ${list(d.systems, "")}
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="case-tried">
      <div class="container">
        <h2 class="section-title" id="case-tried">${esc(d.triedTitle)}</h2>
        ${list(d.tried, " checklist--avoid")}
      </div>
    </section>

    <section class="section section--light" aria-labelledby="case-path">
      <div class="container">
        <h2 class="section-title" id="case-path">${esc(d.pathTitle)}</h2>
        <ol class="how">
          ${d.path.map((x, i) => `<li class="how__step"><span class="how__n" dir="ltr">${pad(i + 1)}</span><div><h3 class="how__t">${esc(x.t)}</h3><p class="how__b">${esc(x.b)}</p></div></li>`).join("\n          ")}
        </ol>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="case-out">
      <div class="container">
        <h2 class="section-title" id="case-out">${esc(d.outcomeTitle)}</h2>
        <h3 class="case-out__h">${esc(d.recoveredLabel)}</h3>
        ${list(d.recovered, "")}
        <h3 class="case-out__h case-out__h--gap">${esc(d.notRecoveredLabel)}</h3>
        ${list(d.notRecovered, " checklist--avoid")}
        <aside class="warn-box case-out__note">
          <p class="warn-box__label">${esc(t.caseResultLabel)}</p>
          <p class="warn-box__body">${esc(d.outcomeNote)}</p>
        </aside>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="case-prev">
      <div class="container">
        <h2 class="section-title" id="case-prev">${esc(d.preventTitle)}</h2>
        ${list(d.prevent, "")}
      </div>
    </section>

${caseFinalCta(lang)}
  </main>` + footer(lang) + docEnd();
}

/* ==========================================================================
   دراسات الحالة — المحور والحالات الموثّقة (build/case-studies.js)

   ترتيب صفحة الحالة من مستند العميل «Case Study - Data Recovery» (قالب Single
   Page): المقدمة بزرّين ← شريط الخبرات ← ما تأثّر والعقبات ← ما جُرّب ← كيف
   وصل الفيروس ← مسار العمل ← النتيجة ← ما كان سيغيّر النتيجة ← الدعوة.
   والمحور من قالب Main Page: المقدمة ← الشريط ← الحالات ← العملاء ← الدعوة.
   ========================================================================== */

/* نصّ الحالة يحمل روابط داخلية بصيغة [نصّ](مرجع): rw:<slug> لصفحة في قسم
   الفدية و blog:<slug> لمقال بلغة الصفحة و hub للمحور. يُهرَّب النصّ أولًا ثم تُبنى الروابط، فلا يمرّ وسم من
   ملف المحتوى كما هو. مرجع مجهول يُفشل البناء بدل أن يُنشر رابطًا مكسورًا. */
function caseRich(lang, s) {
  return esc(s).replace(/\[([^\]]+)\]\(([^)\s]*)\)/g, (_, text, ref) => {
    let href;
    if (ref === "hub") href = csUrl(lang);
    else if (ref.startsWith("rw:")) href = rwOn() ? rwUrl(lang, ref.slice(3)) : svcUrl(lang, "ransomware");
    else if (ref.startsWith("blog:")) href = `${blogUrl(lang)}${ref.slice(5)}/`;
    else throw new Error(`case-studies: unknown link ref "${ref}"`);
    return `<a href="${href}">${text}</a>`;
  });
}

/* لقطة من العمل. بنسبتها الأصلية (لا قصّ: الدليل قد يكون على الطرف) وبعرضين
   فقط، لأن المصدر نفسه 848 بكسل — انظر build/make-case-images.py. */
function caseFigure(lang, c, key, { eager = false } = {}) {
  const img = c.images[key];
  const f = c[lang].figures[key];
  const base = `assets/img/cases/${img.file}`;
  const sizes = "(max-width: 900px) 92vw, 640px";
  const set = (ext) => [480, img.w].map((w) => `${asset(`${base}-${w}.${ext}`)} ${w}w`).join(", ");
  return `<figure class="cs-shot">
          <picture>
            <source type="image/avif" srcset="${set("avif")}" sizes="${sizes}">
            <source type="image/webp" srcset="${set("webp")}" sizes="${sizes}">
            <img class="cs-shot__img" src="${asset(`${base}-${img.w}.webp`)}" width="${img.w}" height="${img.h}"
                 alt="${esc(f.alt)}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>
          </picture>
          <figcaption class="cs-shot__cap"><span class="cs-shot__label">${esc(c[lang].evidenceLabel)}</span> ${esc(f.caption)}</figcaption>
        </figure>`;
}

/* «شريط الخبرات ونسب النجاح» تحت المقدمة. aria-label لا عنوان: الكتلة أرقام
   لا قسم يُقرأ، وعنوان H2 فوقها كان سيضيف إلى مخطط الصفحة سطرًا بلا محتوى. */
function caseStats(lang) {
  return `
    <section class="section section--dark cs-stats" aria-label="${esc(csHub[lang].statsLabel)}">
      <div class="container">
        ${metricsGrid(lang, "metrics-grid--strip")}
      </div>
    </section>
`;
}

/* الدعوة الأخيرة، مشتركة بين المحور وكل الحالات: زرّ التقييم وتحته الملاحظة،
   كما في صورة «دعوة تواصل» في المستند وكما في خاتمة بوابة الفدية. حالة لها
   دعوة بنصّها (cta) تأخذ نصّها وزرّ واتساب تحت الملاحظة. */
function caseFinalCta(lang, id = "casecta-title", own = null) {
  const rw = rwOn();
  const f = rw ? { ...rwText[lang].portal.final, ...own } : own;
  const svc = services.find((x) => x.slug === "ransomware");
  const href = rw ? rwAssessHref(lang) : contactUrl(lang);
  return `
    <section class="section svc-cta" id="contact" aria-labelledby="${id}"${rail(lang, "next")}>
      <div class="container svc-cta__inner">
        <div class="svc-cta__action">
          <a class="btn btn--dark" href="${href}">${esc(f ? f.btn : ui[lang].startFreeBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>${rw ? `
          <p class="rw-small">${esc(f.note)}</p>` : ""}${own ? `
          <a class="btn btn--ghost" href="${wa()}" rel="noopener">${esc(own.whatsapp)}</a>` : ""}
        </div>
        <div>
          <h2 class="svc-cta__title" id="${id}">${esc(f ? f.title : svc[lang].ctaHook)}</h2>
          <p class="svc-cta__body">${esc(f ? f.body : svc[lang].ctaBody)}</p>
        </div>
      </div>
    </section>`;
}

const csCrumbs = (lang, extra) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: ui[lang].breadcrumbHome, item: absHome(lang) },
    { "@type": "ListItem", position: 2, name: csHub[lang].crumb, item: absCs(lang) },
    ...(extra ? [{ "@type": "ListItem", position: 3, name: extra.name, item: extra.item }] : []),
  ],
});

/* البطاقة الموثّقة عريضة بصورة من العمل نفسه؛ التوضيحية بطاقات الموقع
   المعتادة بوسم «مثال توضيحي» فوق القطاع. الفرق مرئي قبل أن يُقرأ.
   يستعملها المحور والرئيسية: بطاقة واحدة، فلا يتناقض نصّان لحالة واحدة. */
function caseFeature(lang, c) {
  const h = csHub[lang];
  const d = c[lang];
  const img = c.images.hero;
  const base = `assets/img/cases/${img.file}`;
  const set = (ext) => [480, img.w].map((w) => `${asset(`${base}-${w}.${ext}`)} ${w}w`).join(", ");
  return `<li class="cs-feature">
            <picture class="cs-feature__media">
              <source type="image/avif" srcset="${set("avif")}" sizes="(max-width: 900px) 92vw, 560px">
              <source type="image/webp" srcset="${set("webp")}" sizes="(max-width: 900px) 92vw, 560px">
              <img src="${asset(`${base}-${img.w}.webp`)}" width="${img.w}" height="${img.h}" alt="" loading="lazy" decoding="async">
            </picture>
            <div class="cs-feature__body">
              <p class="cs-tags"><span class="cs-badge">${esc(h.documented.badge)}</span><span class="cs-chip">${esc(d.tag)}</span>${d.chips.map((x) => `<span class="cs-chip" dir="ltr">${esc(x.replace(/\u200E/g, ""))}</span>`).join("")}</p>
              <h3 class="cs-feature__title"><a class="case-card__link" href="${csUrl(lang, c.slug)}">${esc(d.cardTitle)}</a></h3>
              <p class="cs-feature__text">${esc(d.cardBody)}</p>
              <ul class="cs-feature__facts">
                ${d.cardFacts.map((x) => `<li><span class="cs-feature__v" dir="ltr">${esc(x.v)}</span><span class="cs-feature__l">${esc(x.l)}</span></li>`).join("\n                ")}
              </ul>
              <span class="rw-card__go cs-feature__go" aria-hidden="true">${esc(h.documented.more)} <span>${fwd(lang)}</span></span>
            </div>
          </li>`;
}

/* مدخل الرئيسية: الحالة الموثّقة المختارة (featured) ورابط المحور. الروابط هنا وفي caseCallout
   بلا صنف .btn عمدًا: events.js يعدّ نقرة .btn طلب خدمة (service_cta_click)،
   وقراءة دراسة حالة ليست طلب خدمة. */
function homeCases(lang) {
  if (!csCases.length) return "";
  const h = csHub[lang];
  return `
    <section class="section section--light" id="case-studies" aria-labelledby="home-cs-title"${rail(lang, "cases")}>
      <div class="container">
        ${sectionHead(h.home.eyebrow, "home-cs-title", h.home.title, h.home.note, "")}
        <ul class="cs-featured">
          ${caseFeature(lang, csFeatured)}
        </ul>
        <p class="cs-all"><a href="${csUrl(lang)}">${esc(h.all)} <span aria-hidden="true">${fwd(lang)}</span></a></p>
      </div>
    </section>
`;
}

/* سطر واحد يقود من صفحات قسم الفدية إلى الحالة الموثّقة التي تشبهها. الربط في
   CASE_FOR_PAGE لا في كل صفحة: لا يظهر إلا حيث تمسّ الحالة موضوع الصفحة. */
const CASE_FOR_PAGE = {
  "first-steps": "rox-ransomware-43000-files",
  "encrypted-files": "ransomware-101000-encrypted-files",
  databases: "lockbit-ransomware-smacc-database",
  backups: "lockbit-ransomware-smacc-database",
};
function caseCallout(lang, key) {
  const slug = CASE_FOR_PAGE[key];
  if (!slug) return "";
  const c = csCases.find((x) => x.slug === slug);
  if (!c) throw new Error(`CASE_FOR_PAGE: unknown case "${slug}" for "${key}"`);
  return `
        <aside class="cs-callout" aria-label="${esc(csHub[lang].callout)}">
          <span class="cs-badge">${esc(csHub[lang].documented.badge)}</span>
          <p class="cs-callout__title"><a class="case-card__link" href="${csUrl(lang, c.slug)}">${esc(c[lang].cardTitle)}</a></p>
          <span class="rw-card__go" aria-hidden="true">${esc(csHub[lang].documented.more)} <span>${fwd(lang)}</span></span>
        </aside>`;
}

function caseStudiesHub(lang) {
  const t = ui[lang];
  const h = csHub[lang];
  const rw = rwOn();
  const listed = [
    ...csCases.map((c) => ({ url: absCs(lang, c.slug), name: c[lang].title })),
    ...ransomwareCases.map((c) => ({ url: absCase(lang, c.slug), name: c[lang].title })),
  ];
  const page = {
    "@type": "CollectionPage",
    "@id": absCs(lang) + "#webpage",
    url: absCs(lang),
    name: h.title,
    description: h.metaDesc,
    inLanguage: lang,
    isPartOf: { "@id": BASE + "/#website" },
    publisher: { "@id": `${BASE}/#business` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: listed.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: x.url, name: x.name })),
    },
  };

  const documented = csCases.map((c) => caseFeature(lang, c)).join("\n          ");

  const illustrative = ransomwareCases.map((c) => {
    const d = c[lang];
    return `<li class="case-card">
              <p class="cs-badge cs-badge--ill">${esc(h.illustrative.badge)}</p>
              <p class="case-card__sector">${esc(d.sector)}</p>
              <h3 class="case-card__title"><a class="case-card__link" href="${caseUrl(lang, c.slug)}">${esc(d.cardTitle)}</a></h3>
              <p class="case-card__text">${esc(d.cardBody)}</p>
              <p class="case-card__result">${esc(d.cardResult)}</p>
            </li>`;
  }).join("\n            ");

  return docStart({
    lang, title: h.metaTitle, desc: h.metaDesc, canonical: absCs(lang),
    altAr: absCs("ar"), altEn: absCs("en"), schemas: [page, csCrumbs(lang)],
  }) + header(lang) + `
  <main class="main inner-page cs-page" id="main">
    <section class="hero svc-hero section--accent" aria-labelledby="cs-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="breadcrumb">
          <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
          <span aria-current="page">${esc(h.crumb)}</span>
        </nav>
      </div>
      <div class="container hero__inner cs-hub-hero">
        <div class="hero__copy">
          <p class="svc-hook">${esc(h.eyebrow)}</p>
          <h1 class="hero__title" id="cs-title">${esc(h.title)}</h1>
          <p class="hero__lead">${esc(h.lead)}</p>
        </div>
      </div>
    </section>
${caseStats(lang)}
    <section class="section section--light" aria-labelledby="cs-doc"${rail(lang, "documented")}>
      <div class="container">
        ${sectionHead(h.documented.eyebrow, "cs-doc", h.documented.title, h.documented.note, "")}
        <ul class="cs-featured">
          ${documented}
        </ul>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="cs-ill"${rail(lang, "illustrative")}>
      <div class="container">
        ${sectionHead(h.illustrative.eyebrow, "cs-ill", h.illustrative.title, h.illustrative.note, "")}
        <ul class="cases cases--linked">
            ${illustrative}
        </ul>
      </div>
    </section>
${trustWall(lang, h.clients)}${testimonialsSection(lang)}${caseFinalCta(lang, "cs-final")}
  </main>` + footer(lang) + docEnd();
}

function documentedCasePage(lang, c) {
  const t = ui[lang];
  const h = csHub[lang];
  const d = c[lang];
  const rw = rwOn();
  const url = absCs(lang, c.slug);
  const hero = c.images.hero;
  const page = {
    "@type": "WebPage",
    "@id": url,
    url,
    name: d.title,
    description: d.metaDesc,
    inLanguage: lang,
    isPartOf: { "@id": absCs(lang) + "#webpage" },
    about: rw
      ? { "@type": "Service", name: rwText[lang].portal.title, url: absRw(lang) }
      : { "@type": "Service", name: services.find((x) => x.slug === "ransomware")[lang].title, url: absSvc(lang, "ransomware") },
    primaryImageOfPage: {
      "@type": "ImageObject",
      contentUrl: `${IMG}/assets/img/cases/${hero.file}-${hero.w}.webp`,
      width: hero.w, height: hero.h,
      caption: d.figures.hero.caption.replace(/\u200E/g, ""),
    },
    publisher: { "@id": `${BASE}/#business` },
  };
  const list = (items, mod = "") => `<ul class="checklist${mod}">
          ${items.map((x) => `<li class="checklist__item">${caseRich(lang, x)}</li>`).join("\n          ")}
        </ul>`;
  const facts = (items) => `<ul class="cs-facts">
          ${items.map((x) => `<li class="cs-facts__item"><span class="cs-facts__v" dir="ltr">${esc(x.v.replace(/\u200E/g, ""))}</span><span class="cs-facts__l">${esc(x.l)}</span></li>`).join("\n          ")}
        </ul>`;
  /* النتيجة عدّاد بلحظات متتابعة (counter) أو أرقام مستقلّة (facts): الأسهم بين
     خانات العدّاد تعني «ثم»، فلا تصلح لأرقام لا يتبع بعضها بعضًا. */
  const results = d.outcome.facts ? facts(d.outcome.facts) : `<ol class="cs-counter" aria-label="${esc(d.outcome.counterLabel)}">
          ${d.outcome.counter.map((x, i, all) => `<li class="cs-counter__step${i === all.length - 1 ? " cs-counter__step--done" : ""}"><span class="cs-counter__v" dir="ltr">${esc(x.v)}</span><span class="cs-counter__l">${esc(x.l)}</span></li>`).join("\n          ")}
        </ol>`;
  const told = `${d.outcome.paras.map((x) => `<p class="cs-para">${caseRich(lang, x)}</p>`).join("\n        ")}
        <p class="pullquote cs-highlight">${esc(d.outcome.highlight)}</p>`;
  const notes = (items) => `<ul class="devices">
          ${items.map((x) => `<li class="device"><h3 class="device__t">${esc(x.t)}</h3><p class="device__b">${caseRich(lang, x.b)}</p></li>`).join("\n          ")}
        </ul>`;
  const ctaHref = rw ? rwAssessHref(lang) : contactUrl(lang);
  const ctaLabel = rw ? rwText[lang].portal.primary : t.startFreeBtn;

  return docStart({
    lang, title: d.metaTitle, desc: d.metaDesc, canonical: url,
    altAr: absCs("ar", c.slug), altEn: absCs("en", c.slug),
    schemas: [page, csCrumbs(lang, { name: d.title, item: url })],
  }) + header(lang, rw ? { section: "ransomware" } : {}) + `
  <main class="main inner-page rw-page cs-page" id="main">
    <section class="hero svc-hero section--accent" aria-labelledby="case-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="breadcrumb">
          <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
          <a href="${csUrl(lang)}">${esc(h.crumb)}</a>
        </nav>
      </div>
      <div class="container hero__inner cs-case-hero">
        <div class="hero__copy">
          <p class="svc-hook">${esc(d.hook)}</p>
          <h1 class="hero__title" id="case-title">${esc(d.title)}</h1>
          <p class="hero__lead">${esc(d.lead)}</p>
          <div class="hero__actions">
            <a class="btn btn--dark" href="${ctaHref}">${esc(ctaLabel)} <span aria-hidden="true">${fwd(lang)}</span></a>${rw ? `
            <a class="btn btn--ghost" href="${rwUrl(lang, "first-steps")}">${esc(h.firstStepsBtn)}</a>` : ""}
          </div>
        </div>
        <div class="hero__visual cs-case-hero__visual">
          ${caseFigure(lang, c, "hero", { eager: true })}
        </div>
      </div>
    </section>
${caseStats(lang)}
    <section class="section section--light" aria-labelledby="cs-challenge">
      <div class="container">
        <h2 class="section-title" id="cs-challenge">${esc(d.challenge.title)}</h2>
        ${facts(d.challenge.facts)}
        <div${c.images.challenge ? ' class="cs-split"' : ""}>
          <div class="cs-split__text cs-prose">
            <p>${caseRich(lang, d.challenge.intro)}</p>
            ${list(d.challenge.items)}
            <aside class="warn-box cs-obstacle">
              <p class="warn-box__label">${esc(d.challenge.obstacleLabel)}</p>
              <p class="warn-box__body">${caseRich(lang, d.challenge.obstacle)}</p>
            </aside>
          </div>${c.images.challenge ? `
          ${caseFigure(lang, c, "challenge")}` : ""}
        </div>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="cs-tried">
      <div class="container cs-prose">
        <h2 class="section-title" id="cs-tried">${esc(d.tried.title)}</h2>${d.tried.lead ? `
        <p class="cs-lead">${caseRich(lang, d.tried.lead)}</p>` : ""}${d.tried.body ? `
        <p class="cs-after">${esc(d.tried.body)}</p>` : ""}
        ${list(d.tried.items, " checklist--avoid")}${d.tried.note ? `
        <p class="rw-note">${caseRich(lang, d.tried.note)}</p>` : ""}
      </div>
    </section>

    <section class="section section--light" aria-labelledby="cs-attack">
      <div class="container cs-prose">
        <h2 class="section-title" id="cs-attack">${esc(d.attack.title)}</h2>
        <p class="cs-lead">${esc(d.attack.intro)}</p>
${d.attack.vectors ? `        ${notes(d.attack.vectors)}
` : ""}${d.attack.usual ? `        <p class="cs-after">${caseRich(lang, d.attack.usual)}</p>
` : ""}        <p class="cs-after">${esc(d.attack.body)}</p>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="cs-path">
      <div class="container">
        <h2 class="section-title" id="cs-path">${esc(d.path.title)}</h2>
        <div class="cs-split cs-split--path">
          <ol class="how cs-how">
            ${d.path.steps.map((x, i) => `<li class="how__step"><span class="how__n" dir="ltr">${pad(i + 1)}</span><div><h3 class="how__t">${esc(x.t)}</h3><p class="how__b">${esc(x.b)}</p></div></li>`).join("\n            ")}
          </ol>${c.images.path ? `
          ${caseFigure(lang, c, "path")}` : ""}
        </div>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="cs-outcome">
      <div class="container cs-prose">
        <h2 class="section-title" id="cs-outcome">${esc(d.outcome.title)}</h2>
        ${results}
        ${c.images.outcome ? `<div class="cs-split cs-split--path">
          <div>
        ${told}
          </div>
          ${caseFigure(lang, c, "outcome")}
        </div>` : told}
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="cs-prevent">
      <div class="container cs-prose">
        <h2 class="section-title" id="cs-prevent">${esc(d.prevent.title)}</h2>${d.prevent.intro ? `
        <p class="cs-lead">${esc(d.prevent.intro)}</p>` : ""}
        ${notes(d.prevent.items)}${d.prevent.readMore ? `
        <p class="cs-after">${caseRich(lang, d.prevent.readMore)}</p>` : ""}
        <p class="cs-back"><a href="${csUrl(lang)}">${esc(h.portalLink)} <span aria-hidden="true">${fwd(lang)}</span></a></p>
      </div>
    </section>
${caseFinalCta(lang, undefined, d.cta)}
  </main>` + footer(lang) + docEnd();
}

/* شبكة الخبرة ونسب النجاح — كتلة الرئيسية نفسها، تُعاد في دراسات الحالة
   («شريط الخبرات ونسب النجاح» في مستند الحالات). مصدر واحد للأرقام وتسمياتها:
   home.metrics تأتي من claims في site.js، واختبار «each headline figure carries
   one consistent label» يفشل إن ظهر رقم بتسمية أخرى في أي صفحة.
   `mod` يضيف صنف الشريط الأفقي؛ بلاه تخرج الكتلة بايتًا ببايت كما كانت. */
function metricsGrid(lang, mod = "") {
  const h = home[lang];
  return `<div class="metrics-grid${mod ? " " + mod : ""}">
          <div class="metrics-grid__cell metrics-grid__feature">
            <span class="metrics-grid__feature-eyebrow">${esc(h.experience.rankEyebrow)}</span>
            <div class="metrics-grid__feature-main">
              <span class="metrics-grid__rank" dir="ltr">${esc(h.experience.rankValue)}</span>
              <span class="metrics-grid__feature-text">${esc(h.experience.rankText)}</span>
            </div>
          </div>
          <div class="metrics-grid__cell metrics-grid__cell--top"><span class="metrics-grid__value" dir="ltr">${esc(h.metrics[0].v)}</span><span class="metrics-grid__label">${esc(h.metrics[0].l)}</span></div>
          <div class="metrics-grid__cell metrics-grid__cell--accent"><span class="metrics-grid__value" dir="ltr">${esc(h.metrics[2].v)}</span><span class="metrics-grid__label">${esc(h.metrics[2].l)}</span></div>
          <div class="metrics-grid__cell metrics-grid__cell--cases"><span class="metrics-grid__value" dir="ltr">${esc(h.metrics[1].v)}</span><span class="metrics-grid__label">${esc(h.metrics[1].l)}</span></div>
          <div class="metrics-grid__cell metrics-grid__cell--foot"><span class="metrics-grid__index" dir="ltr">01</span><span class="metrics-grid__principle">${esc(h.experience.principle)}</span></div>
        </div>`;
}

/* ---------- Service hero image ----------
   Replaces the animated data-core circle on service pages with a photograph of
   the medium that service recovers. The circle stays on every other page and
   remains the fallback here: a service with no image renders exactly as before,
   so adding art never breaks a build.

   The markup follows the rules that actually matter for this element, because
   it is the largest thing above the fold and therefore the LCP candidate:
     - AVIF then WebP, with a JPEG-free chain; the source images are ours.
     - srcset at three widths with `sizes`, so a phone never downloads the
       desktop file. This is where most of the weight is saved.
     - explicit width/height, so the layout does not shift while it loads. The
       audit measured CLS at 0 and it must stay there.
     - fetchpriority="high" and no lazy loading: this image is above the fold,
       and `loading="lazy"` on an LCP element delays the very metric it is
       meant to help.
     - a descriptive alt naming the medium, not the file. */
function serviceHero(lang, slug) {
  const alt = ui[lang].serviceImageAlt && ui[lang].serviceImageAlt[slug];
  const base = `assets/img/services/${slug}`;
  /* Gated on the file, not on the alt text. Alt text ships with the code; the
     photographs arrive later. Keying the switch to the alt string would have
     published eight broken images the moment the strings landed. */
  if (!alt || !fs.existsSync(path.join(ROOT, `${base}-800.webp`))) return dataCore(false);
  const set = (ext) => [480, 800, 1200]
    .map((w) => `${asset(`${base}-${w}.${ext}`)} ${w}w`).join(", ");
  return `<picture class="svc-photo">
          <source type="image/avif" srcset="${set("avif")}" sizes="(max-width: 900px) 92vw, 44vw">
          <source type="image/webp" srcset="${set("webp")}" sizes="(max-width: 900px) 92vw, 44vw">
          <img src="${asset(`${base}-800.webp`)}" width="1200" height="1200"
               alt="${esc(alt)}" fetchpriority="high" decoding="async" class="svc-photo__img">
        </picture>`;
}

/* ---------- Home page photographs ----------
   Two images replace the data-core circle on the home page: the hero, and the
   contact band that follows the FAQ. Same contract as serviceHero — AVIF then
   WebP, three widths with `sizes`, explicit dimensions so CLS stays at 0, and
   the circle as the fallback when a file has not landed yet. The circle also
   stays on every other page that uses it (cities, articles, 404).

   The one real difference is priority, and it is not cosmetic. The hero is the
   largest thing above the fold, so it becomes the LCP element the moment it
   ships: it loads eagerly at high priority. The contact image sits three
   screens down and must never compete with it, so it stays lazy. Getting this
   backwards would trade away the metric this site just spent days fixing. */
function homePhoto(lang, slug, { eager, bleed = false }) {
  const alt = ui[lang].homeImageAlt && ui[lang].homeImageAlt[slug];
  const base = `assets/img/home/${slug}`;
  if (!alt || !fs.existsSync(path.join(ROOT, `${base}-800.webp`))) return dataCore(!eager);
  /* `sizes` has to describe the rendered box, not the column. The bleeding hero
     covers half the grid plus the gutter it spills into — about 52vw — so a
     narrower hint would hand phones a file too small for the space and let the
     browser upscale it. */
  const sizes = bleed
    ? "(max-width: 900px) 260px, 52vw"
    : "(max-width: 900px) 92vw, 44vw";
  const set = (ext) => [480, 800, 1200]
    .map((w) => `${asset(`${base}-${w}.${ext}`)} ${w}w`).join(", ");
  return `<picture class="svc-photo${bleed ? " svc-photo--bleed" : ""}">
            <source type="image/avif" srcset="${set("avif")}" sizes="${sizes}">
            <source type="image/webp" srcset="${set("webp")}" sizes="${sizes}">
            <img src="${asset(`${base}-800.webp`)}" width="1200" height="1200"
                 alt="${esc(alt)}" class="svc-photo__img" decoding="async"
                 ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>
          </picture>`;
}

/* ---------- صفحة الخدمات /services/ (build/services-hub.js) ---------- */
function servicesHubPage(lang) {
  const t = ui[lang];
  const d = svcHub[lang];
  const rows = home[lang].services.rows;
  const known = new Set(config.serviceOrder);
  const missing = config.serviceOrder.filter((x) => !d.match.items[x]);
  const extra = Object.keys(d.match.items).filter((x) => !known.has(x));
  if (missing.length || extra.length) throw new Error(`services-hub.js (${lang}): missing ${missing.join(", ") || "—"}; unknown ${extra.join(", ") || "—"}`);
  const schemas = [
    {
      "@type": "CollectionPage", "@id": absSvcHub(lang) + "#webpage", url: absSvcHub(lang),
      name: d.title, description: d.metaDesc, inLanguage: lang,
      isPartOf: { "@id": BASE + "/#website" }, about: { "@id": BASE + "/#business" },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: config.serviceOrder.map((slug, i) => ({
          "@type": "ListItem", position: i + 1, name: rows[slug].t,
          url: slug === "ransomware" && rwOn() ? absRw(lang) : absSvc(lang, slug),
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: absHome(lang) },
        { "@type": "ListItem", position: 2, name: d.crumb, item: absSvcHub(lang) },
      ],
    },
    faqPage(d.faq.items),
  ];
  return docStart({
    lang, title: d.metaTitle, desc: d.metaDesc, canonical: absSvcHub(lang),
    altAr: absSvcHub("ar"), altEn: absSvcHub("en"), schemas,
  }) + header(lang) + `
  <main id="main">
    <section class="hero svc-hero section--accent" aria-labelledby="sh-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="breadcrumb">
          <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
          <span aria-current="page">${esc(d.crumb)}</span>
        </nav>
      </div>
      <div class="container">
        <h1 class="hero__title" id="sh-title">${esc(d.title)}</h1>
        <p class="hero__lead">${esc(d.lead)}</p>
        <p class="reassure">${esc(t.reassure)}</p>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="sh-match">
      <div class="container">
        ${sectionHead(d.match.eyebrow, "sh-match", d.match.title, d.match.note, "")}
        <ul class="svc-match">
          ${config.serviceOrder.map((slug) => `<li class="svc-match__item"><a class="case-card__link" href="${serviceHref(lang, slug)}">${esc(d.match.items[slug])}</a><span class="svc-match__to" aria-hidden="true">${esc(shortName(lang, { slug }))} <span>${fwd(lang)}</span></span></li>`).join("\n          ")}
        </ul>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="sh-all">
      <div class="container">
        ${sectionHead(d.all.eyebrow, "sh-all", d.all.title, "", "")}
        <ul class="services">
          ${serviceRows(lang, rows)}
        </ul>
      </div>
    </section>

    <section class="section section--light" id="faq" aria-labelledby="sh-faq"${rail(lang, "faq")}>
      <div class="container">
        ${sectionHead(d.faq.eyebrow, "sh-faq", d.faq.title, "", "")}
        <div class="faq__rows">
          ${d.faq.items.map((f, i) => faqRow(f, i, "shfaq")).join("\n          ")}
        </div>
      </div>
    </section>

    <section class="section svc-cta" id="contact" aria-labelledby="sh-cta"${rail(lang, "next")}>
      <div class="container svc-cta__inner">
        <div class="svc-cta__action">
          <a class="btn btn--dark" href="${contactUrl(lang)}">${esc(t.sendCaseBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
        </div>
        <div>
          <h2 class="svc-cta__title" id="sh-cta">${esc(d.cta.title)}</h2>
          <p class="svc-cta__body">${esc(d.cta.body)}</p>
        </div>
      </div>
    </section>
  </main>` + footer(lang) + docEnd();
}

function servicePage(lang, s) {
  const t = ui[lang];
  const c = s[lang];
  const allFaqs = c.faqs.concat((svcExtraFaqs[s.slug] || {})[lang] || []);
  const nextSlug = nextServiceOf(s.slug);
  const nextLabel = lang === "ar" ? "الخدمة التالية" : "Next service";
  const schemas = [
    localBusiness(lang),
    webPage(lang, absSvc(lang, s.slug), s[lang].metaTitle, s[lang].metaDesc),
    serviceSchema(lang, s), breadcrumb(lang, s), faqPage(allFaqs)
  ];
  let html = docStart({
    lang, title: c.metaTitle, desc: c.metaDesc,
    canonical: absSvc(lang, s.slug), altAr: absSvc("ar", s.slug), altEn: absSvc("en", s.slug), schemas
  });
  html += header(lang);
  html += `
  <main id="main">
    <section class="hero svc-hero section--accent" aria-labelledby="svc-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="breadcrumb">
          <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
          <a href="${svcHubUrl(lang)}">${esc(t.breadcrumbServices)}</a><span aria-hidden="true">/</span>
          ${esc(shortName(lang, s))}
        </nav>
      </div>
      <div class="container hero__inner">
        <div class="hero__copy">
          <p class="svc-hook">${esc(c.heroHook)}</p>
          <h1 class="hero__title" id="svc-title">${esc(c.title)}</h1>
          <p class="hero__lead">${esc(c.heroIntro)}</p>
          <div class="hero__actions">
            <a class="btn btn--accent" href="${contactUrl(lang)}">${esc(t.startFreeBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
          </div>
        </div>
        ${((h) => `<div class="hero__visual${h.startsWith("<picture") ? " hero__visual--photo" : ""}">${h}</div>`)(serviceHero(lang, s.slug))}
      </div>
      <div class="container">
        <dl class="trust-strip">
          ${t.trust.map((m) => `<div class="metric"><dt class="metric__value" dir="ltr">${esc(m.v)}</dt><dd class="metric__label">${esc(m.l)}</dd></div>`).join("\n          ")}
        </dl>
      </div>
    </section>

    ${serviceAlert(lang, s.slug)}

    <section class="section section--light" aria-labelledby="sym-title">
      <div class="container">
        ${sectionHead(c.symHook, "sym-title", c.symTitle, "", "")}
        <ul class="cases">
          ${c.symptoms.map((sy, i) => `<li class="case-card"><span class="case-card__num" dir="ltr">${pad(i + 1)}</span><h3 class="case-card__title">${esc(sy.t)}</h3><p class="case-card__text">${esc(sy.b)}</p></li>`).join("\n          ")}
        </ul>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="diag-title">
      <div class="container">
        <p class="eyebrow eyebrow--accent">${esc(c.diagHook)}</p>
        <div class="diag">
          <div class="diag__main">
            <h2 class="diag__title" id="diag-title">${esc(c.diagTitle)}</h2>
            <p class="diag__body">${esc(c.diagBody)}</p>
            <div class="diag__steps">
              ${t.steps.map((st, i) => `<div class="step-chip"><span class="step-chip__n" dir="ltr">${pad(i + 1)}</span><p class="step-chip__t">${esc(st)}</p></div>`).join("\n              ")}
            </div>
          </div>
          <aside class="warn-box">
            <p class="warn-box__label">${esc(t.dangerLabel)}</p>
            <p class="warn-box__title">${esc(c.warnTitle)}</p>
            <p class="warn-box__body">${esc(c.warnBody)}</p>
          </aside>
        </div>
      </div>
    </section>

    ${serviceDepth(lang, s.slug)}
    ${serviceExpansion(lang, s.slug)}

    <section class="section section--light" id="faq" aria-labelledby="svcfaq-title"${rail(lang, "faq")}>
      <div class="container">
        ${sectionHead(t.faqSection, "svcfaq-title", c.faqHook, "", "")}
        <div class="faq__rows">
          ${allFaqs.map((f, i) => faqRow(f, i)).join("\n            ")}
        </div>
        <p class="section-foot"><a class="btn btn--ghost" href="${faqUrl(lang)}">${esc(faqContent[lang].seeAll)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a></p>
      </div>
    </section>

    <section class="section svc-cta" id="contact" aria-labelledby="svccta-title"${rail(lang, "next")}>
      <div class="container svc-cta__inner">
        <div class="svc-cta__action">
          <p class="svc-cta__label">${esc(t.dangerLabel === "Do not do this" ? "Next step" : "الخطوة التالية")}</p>
          <a class="btn btn--dark" href="${contactUrl(lang)}">${esc(t.sendCaseBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
        </div>
        <div>
          <h2 class="svc-cta__title" id="svccta-title">${esc(c.ctaHook)}</h2>
          <p class="svc-cta__body">${esc(c.ctaBody)}</p>
        </div>
      </div>
    </section>
  </main>

  <a class="svc-next" href="${serviceHref(lang, nextSlug)}" aria-label="${esc(nextLabel)}: ${esc(shortName(lang, { slug: nextSlug }))}">
    <span class="container svc-next__inner">
      <span class="svc-next__label">${esc(nextLabel)}</span>
      <span class="svc-next__name">${esc(shortName(lang, { slug: nextSlug }))}</span>
      <span class="svc-next__arrow" aria-hidden="true">${fwd(lang)}</span>
    </span>
  </a>`;
  html += footer(lang);
  html += docEnd();
  return html;
}

/* ==========================================================================
   قسم هجمات الفدية — الصفحات الثماني P01–P08 (الملحق B، الأقسام 6–11).

   النصوص كلها في build/ransomware-section.js؛ هنا الترتيب والمكوّنات فقط،
   وكلها من مفردات الموقع القائمة (.cases و.devices و.how و.faq__rows و.svc-alert
   و.svc-cta و.cform) لا مكوّنات جديدة إلا حيث لا مقابل: شريط الجوال، وحقول
   التحقق الشرطي في النموذج.

   ثلاث قواعد تحكم ما يُنشر:
   - لا «مجاني» ولا 99% ولا 24/7 في أي صفحة من القسم. لذلك لا يُعرض شريط
     الأرقام العامّ (t.trust) هنا، وأزرار الحالات تذهب إلى P08 لا إلى «ابدأ
     التقييم المجاني».
   - أسماء المنصّات لا تظهر قبل config.ransomwarePlatformsConfirmed.
   - كل بطاقة مثال تحمل «مثال تعليمي مركّب» ظاهرًا، لا في المخطّط وحده.
   ========================================================================== */
const rwPlatformsOk = () => config0().ransomwarePlatformsConfirmed === true;
const rwPage = (key) => RW_PAGES.find((p) => p.key === key);
const rwKeyUrl = (lang, key) => rwUrl(lang, rwPage(key).slug);

/* تسمية الوجهة في القائمة وفي مسار التنقّل. P06 وحدها تتبدّل بتأكيد المنصّات. */
function rwLabel(lang, key) {
  if (key === "virtual-machines" && !rwPlatformsOk()) return rwText[lang].services["virtual-machines"].crumbNeutral;
  return ui[lang].rwMenu.items[key];
}

/* رابط إلى P08 مع تحديد مسبق غير حسّاس: مفتاح خدمة أو صفة الطلب، لا بيانات. */
function rwAssessHref(lang, params) {
  const q = new URLSearchParams(params || {}).toString();
  return rwUrl(lang, "assessment") + (q ? `?${q}` : "");
}

/* رابط يختار خدمة P03–P07: data-rw-service يحمل الرمز فيُطلق القياس
   ransomware_service_select بدل service_cta_click. */
const rwServiceAttr = (key) => {
  const p = rwPage(key);
  return p && p.service ? ` data-rw-service="${p.id}"` : "";
};

function rwSchemas(lang, key, { name, desc, trail, service }) {
  const url = absRw(lang, rwPage(key).slug);
  /* عقدة المنشأة بلا وصفها العامّ: ذاك يذكر «خبرة أكثر من 25 سنة»، وهو ليس
     دليلًا خاصًّا بالفدية ولا نصًّا ظاهرًا في صفحات القسم (التكليف §9.3). */
  const org = { ...localBusiness(lang) };
  delete org.description;
  const list = [
    org,
    webPage(lang, url, name, desc),
    {
      "@type": "BreadcrumbList",
      itemListElement: trail.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: u }))
    }
  ];
  if (service) {
    list.push({
      "@type": "Service",
      name: service,
      serviceType: service,
      description: desc,
      provider: { "@id": BASE + "/#business" },
      areaServed: { "@type": "Country", name: "SA" },
      url,
      inLanguage: lang
    });
  }
  return list;
}

function rwTrail(lang, key, label) {
  const t = ui[lang];
  const trail = [[t.breadcrumbHome, absHome(lang)], [rwText[lang].common.section, absRw(lang)]];
  if (key !== "portal") trail.push([label, absRw(lang, rwPage(key).slug)]);
  return trail;
}

function rwCrumbsHtml(lang, key, label) {
  const t = ui[lang];
  const section = rwText[lang].common.section;
  const tail = key === "portal"
    ? `<span aria-current="page">${esc(section)}</span>`
    : `<a href="${rwUrl(lang)}">${esc(section)}</a><span aria-hidden="true">/</span>
          <span aria-current="page">${esc(label)}</span>`;
  return `<nav class="breadcrumb" aria-label="breadcrumb">
          <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
          ${tail}
        </nav>`;
}

/* عنوان قسم بلا eyebrow: sectionHead يطبع eyebrow دائمًا، وعنوان فوقه كلمة
   لا تحمل معلومة زخرفةٌ لا بنية. */
function rwHead(id, title, intro) {
  return `<div class="section-head">
          <div class="section-head__main">
            <h2 class="section-title" id="${id}">${esc(title)}</h2>${intro ? `
            <p class="rw-intro">${esc(intro)}</p>` : ""}
          </div>
        </div>`;
}

function rwDoc(lang, key, { title, desc, schemas, label }) {
  const slug = rwPage(key).slug;
  return docStart({
    lang, title, desc,
    canonical: absRw(lang, slug), altAr: absRw("ar", slug), altEn: absRw("en", slug), schemas
  }) + header(lang, { section: "ransomware" });
}

/* شريط الجوال (الملحق B-10): «تقييم الحالة» و«اتصال» فقط، شريط عائم واحد.
   يُخفي زرّ واتساب العائم على الجوال كي لا يجتمع عنصران أسفل الشاشة، ويختفي
   ما دام شريط الموافقة ظاهرًا أو حقل مُركَّزًا (لوحة المفاتيح مفتوحة) — CSS.
   لا يُطبع في P08: الصفحة نفسها هي النموذج، والشريط سيغطي حقوله. */
function rwBar(lang) {
  const c = rwText[lang].common;
  return `
  <nav class="rw-bar" aria-label="${esc(c.bar.label)}" data-cta-location="floating">
    <a class="rw-bar__btn rw-bar__btn--assess" href="${rwUrl(lang, "assessment")}">${esc(c.bar.assess)}</a>
    <a class="rw-bar__btn rw-bar__btn--call" href="tel:${config.phoneHref}">${esc(c.bar.call)}</a>
  </nav>`;
}

function rwFinish(lang, main, { bar = true, scripts = [] } = {}) {
  return main + (bar ? rwBar(lang) : "") + footer(lang) + docEnd(scripts);
}

function rwFaq(items, ns) {
  return `<div class="faq__rows">
            ${items.map((f, i) => faqRow(f, i, ns)).join("\n            ")}
          </div>`;
}

/* ---------- P01: البوابة — الوحدات العشر بالترتيب ---------- */
function rwPortalPage(lang) {
  const t = ui[lang];
  const c = rwText[lang];
  const d = c.portal;
  const schemas = rwSchemas(lang, "portal", {
    name: d.metaTitle, desc: d.metaDesc, trail: rwTrail(lang, "portal"), service: d.title
  });
  const visual = serviceHero(lang, "ransomware");

  const chooseCards = d.choose.cards.map((card) => {
    const href = card.to === "assessment" ? rwAssessHref(lang) : rwKeyUrl(lang, card.to);
    return `<li class="case-card rw-card">
              <h3 class="case-card__title">${esc(card.t)}</h3>
              <p class="case-card__text">${esc(card.b)}</p>
              <a class="case-card__link rw-card__go" href="${href}"${rwServiceAttr(card.to)}>${esc(card.btn)} <span aria-hidden="true">${fwd(lang)}</span></a>
            </li>`;
  }).join("\n            ");

  const featured = d.cases.featured.map((f) => {
    const cs = ransomwareCases.find((x) => x.slug === f.slug);
    if (!cs) throw new Error(`Ransomware portal: unknown case slug "${f.slug}"`);
    const cd = cs[lang];
    return `<li class="case-card rw-card">
              <p class="rw-tag">${esc(c.common.composite)}</p>
              <p class="case-card__sector">${esc(cd.sector)}</p>
              <h3 class="case-card__title">${esc(f.t || cd.cardTitle)}</h3>
              <p class="case-card__text">${esc(f.b || cd.cardBody)}</p>
              <a class="case-card__link rw-card__go" href="${caseUrl(lang, cs.slug)}">${esc(c.common.readExample)} <span aria-hidden="true">${fwd(lang)}</span></a>
            </li>`;
  }).join("\n            ");
  // جديد: الحالات الثلاث الأخرى كانت موصولة من صفحة الخدمة القديمة؛ بلا هذه
  // القائمة تبقى في خريطة الموقع وحدها بعد التحويل.
  const others = ransomwareCases.filter((cs) => !d.cases.featured.some((f) => f.slug === cs.slug));
  const otherList = others.length ? `
        <div class="rw-more">
          <h3 class="rw-more__title">${esc(c.common.moreExamples)}</h3>
          <ul class="rw-more__list">
            ${others.map((cs) => `<li><a href="${caseUrl(lang, cs.slug)}">${esc(cs[lang].cardTitle)}</a> <span class="rw-more__tag">${esc(c.common.composite)}</span></li>`).join("\n            ")}
          </ul>
        </div>` : "";

  const main = `
  <main id="main" class="rw-page">
    <section class="hero svc-hero section--accent" aria-labelledby="rw-title">
      <div class="container">
        ${rwCrumbsHtml(lang, "portal")}
      </div>
      <div class="container hero__inner">
        <div class="hero__copy">
          <p class="svc-hook">${esc(d.eyebrow)}</p>
          <h1 class="hero__title" id="rw-title">${esc(d.title)}</h1>
          <p class="hero__lead">${esc(d.lead)}</p>
          <div class="hero__actions">
            <a class="btn btn--accent" href="${rwAssessHref(lang)}">${esc(d.primary)} <span aria-hidden="true">${fwd(lang)}</span></a>
            <a class="btn btn--ghost" href="${rwUrl(lang, "first-steps")}">${esc(d.secondary)}</a>
          </div>
          <p class="rw-small">${esc(d.small)}</p>
        </div>
        <div class="hero__visual${visual.startsWith("<picture") ? " hero__visual--photo" : ""}">${visual}</div>
      </div>
    </section>

    <section class="svc-alert" aria-labelledby="rw-alert">
      <div class="container svc-alert__inner">
        <div class="svc-alert__copy">
          <h2 class="svc-alert__title" id="rw-alert">${esc(d.alert.title)}</h2>
          <p class="svc-alert__body">${esc(d.alert.body)}</p>
        </div>
        <a class="btn btn--dark svc-alert__btn" href="${rwUrl(lang, "first-steps")}">${esc(d.alert.link)} <span aria-hidden="true">${fwd(lang)}</span></a>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="rw-choose">
      <div class="container">
        ${rwHead("rw-choose", d.choose.title, d.choose.intro)}
        <ul class="cases cases--linked rw-cards">
            ${chooseCards}
        </ul>
        <p class="rw-note">${esc(d.choose.leak)}</p>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="rw-value">
      <div class="container">
        ${rwHead("rw-value", d.value.title, d.value.intro)}
        <ul class="devices rw-grid-2">
          ${d.value.points.map((x) => `<li class="device"><h3 class="device__t">${esc(x.t)}</h3><p class="device__b">${esc(x.b)}</p></li>`).join("\n          ")}
        </ul>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="rw-terms">
      <div class="container">
        ${rwHead("rw-terms", d.terms.title, d.terms.body)}
        <ul class="devices">
          ${d.terms.cards.map((x) => `<li class="device"><h3 class="device__t">${esc(x.t)}</h3><p class="device__b">${esc(x.b)}</p></li>`).join("\n          ")}
        </ul>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="rw-steps">
      <div class="container">
        ${rwHead("rw-steps", d.steps.title, "")}
        <ol class="how">
          ${d.steps.items.map((x, n) => `<li class="how__step"><span class="how__n" dir="ltr">${pad(n + 1)}</span><div><h3 class="how__t">${esc(x.t)}</h3><p class="how__b">${esc(x.b)}</p></div></li>`).join("\n          ")}
        </ol>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="rw-business">
      <div class="container rw-band">
        <div class="rw-band__copy">
          <h2 class="section-title" id="rw-business">${esc(d.business.title)}</h2>
          <p class="rw-intro">${esc(d.business.body)}</p>
        </div>
        <a class="btn btn--dark" href="${rwAssessHref(lang, { customer_type: "business" })}">${esc(d.business.btn)} <span aria-hidden="true">${fwd(lang)}</span></a>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="rw-cases">
      <div class="container">
        ${rwHead("rw-cases", d.cases.title, d.cases.body)}
        <ul class="cases cases--linked rw-cards">
            ${featured}
        </ul>${otherList}
        <p class="section-foot"><a class="btn btn--ghost" href="${csUrl(lang)}">${esc(csHub[lang].portalLink)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a></p>
      </div>
    </section>

    <section class="section section--light" id="faq" aria-labelledby="rw-faq">
      <div class="container">
        ${rwHead("rw-faq", d.faq.title, "")}
        ${rwFaq(d.faq.items, "rwfaq")}
      </div>
    </section>

    <section class="section svc-cta" id="contact" aria-labelledby="rw-final"${rail(lang, "next")}>
      <div class="container svc-cta__inner">
        <div class="svc-cta__action">
          <a class="btn btn--dark" href="${rwAssessHref(lang)}">${esc(d.final.btn)} <span aria-hidden="true">${fwd(lang)}</span></a>
          <p class="rw-small">${esc(d.final.note)}</p>
        </div>
        <div>
          <h2 class="svc-cta__title" id="rw-final">${esc(d.final.title)}</h2>
          <p class="svc-cta__body">${esc(d.final.body)}</p>
        </div>
      </div>
    </section>
  </main>`;
  return rwDoc(lang, "portal", { title: d.metaTitle, desc: d.metaDesc, schemas }) + rwFinish(lang, main);
}

/* ---------- P02: الخطوات الأولية ---------- */
function rwFirstStepsPage(lang) {
  const t = ui[lang];
  const c = rwText[lang];
  const d = c.firstSteps;
  const label = rwLabel(lang, "first-steps");
  const schemas = rwSchemas(lang, "first-steps", { name: d.metaTitle, desc: d.metaDesc, trail: rwTrail(lang, "first-steps", label) });
  const main = `
  <main id="main" class="rw-page">
    <section class="hero svc-hero section--accent" aria-labelledby="rw-title">
      <div class="container">
        ${rwCrumbsHtml(lang, "first-steps", label)}
      </div>
      <div class="container">
        <h1 class="hero__title" id="rw-title">${esc(d.title)}</h1>
        <p class="hero__lead">${esc(d.lead)}</p>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="rw-b1">
      <div class="container rw-guide">
        ${d.blocks.map((b, i) => `<div class="rw-guide__block">
          <h2 class="rw-guide__title" id="rw-b${i + 1}">${esc(b.t)}</h2>
          <p class="rw-guide__body">${esc(b.b)}</p>
        </div>`).join("\n        ")}
        <aside class="warn-box rw-guide__box">
          <p class="warn-box__label">${esc(d.guideLabel)}</p>
          <p class="warn-box__body">${esc(d.guide)}</p>
        </aside>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="rw-prepare">
      <div class="container">
        ${rwHead("rw-prepare", d.prepare.title, "")}
        <ul class="checklist">
          ${d.prepare.items.map((x) => `<li class="checklist__item">${esc(x)}</li>`).join("\n          ")}
        </ul>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="rw-faq">
      <div class="container">
        ${rwHead("rw-faq", t.faqSection, "")}
        ${rwFaq(d.faq, "rwfaq")}${caseCallout(lang, "first-steps")}
      </div>
    </section>

    <section class="section svc-cta" id="contact" aria-labelledby="rw-final"${rail(lang, "next")}>
      <div class="container svc-cta__inner">
        <div class="svc-cta__action">
          <a class="btn btn--dark" href="tel:${config.phoneHref}">${esc(d.final.primary)}</a>
          <p class="rw-small"><span>${esc(c.common.hoursLabel)}:</span> ${esc(t.footer.hoursValue)} · <span dir="ltr">${esc(config.phoneDisplay)}</span></p>
          <a class="btn btn--ghost" href="${rwAssessHref(lang)}">${esc(d.final.secondary)}</a>
        </div>
        <div>
          <h2 class="svc-cta__title" id="rw-final">${esc(d.final.title)}</h2>
        </div>
      </div>
    </section>
  </main>`;
  return rwDoc(lang, "first-steps", { title: d.metaTitle, desc: d.metaDesc, schemas }) + rwFinish(lang, main);
}

/* ---------- P03–P07: قالب الخدمات ----------
   الترتيب الموحّد (الملحق B-8): عنوان ومقدمة، لمن، ما نفحصه، ما نحتاج معرفته،
   كيف تُقيَّم النتيجة، سؤالان متخصصان، رابطا خدمة مرتبطة، ثم زر التقييم. */
function rwServicePage(lang, key) {
  const t = ui[lang];
  const c = rwText[lang];
  const d = c.services[key];
  const p = rwPage(key);
  const neutral = key === "virtual-machines" && !rwPlatformsOk();
  const title = neutral ? d.titleNeutral : d.title;
  const metaTitle = neutral ? d.metaTitleNeutral : d.metaTitle;
  const needs = neutral ? d.needsNeutral : d.needs;
  const label = rwLabel(lang, key);
  const schemas = rwSchemas(lang, key, { name: metaTitle, desc: d.metaDesc, trail: rwTrail(lang, key, label), service: title });
  // المحتوى الموسَّع (build/ransomware-depth.js): يُفشل البناء إن نقصت صفحة أو لغة.
  const dh = rwDepth[lang].headings;
  const dp = rwDepth[lang].pages[key];
  if (!dp) throw new Error(`ransomware-depth.js: no "${key}" page for ${lang}`);
  const checks = (items, avoid) => `<ul class="checklist${avoid ? " checklist--avoid" : ""}">
              ${items.map((x) => `<li class="checklist__item">${esc(x)}</li>`).join("\n              ")}
            </ul>`;
  const tp = c.common.template;
  const fact = (id, h, body) => `<div class="rw-fact">
          <h2 class="rw-fact__title" id="${id}">${esc(h)}</h2>
          <p class="rw-fact__body">${esc(body)}</p>
        </div>`;
  const platforms = d.platforms && rwPlatformsOk() ? `
        <p class="rw-platforms"><strong>${esc(tp.platforms)}:</strong> <bdi>${esc(d.platforms)}</bdi></p>` : "";
  const related = d.related.map((rk) => `<li><a class="rw-related__link" href="${rwKeyUrl(lang, rk)}"${rwServiceAttr(rk)}>${esc(rwLabel(lang, rk))} <span aria-hidden="true">${fwd(lang)}</span></a></li>`).join("\n            ");
  const svcLink = d.serviceLink ? `
          <p class="rw-related__note">${esc(d.serviceLink.text)} <a href="${svcUrl(lang, d.serviceLink.slug)}">${esc(t.servicesMenu.labels[d.serviceLink.slug])}</a></p>` : "";

  const main = `
  <main id="main" class="rw-page">
    <section class="hero svc-hero section--accent" aria-labelledby="rw-title">
      <div class="container">
        ${rwCrumbsHtml(lang, key, label)}
      </div>
      <div class="container">
        <h1 class="hero__title" id="rw-title">${esc(title)}</h1>
        <p class="hero__lead">${esc(d.lead)}</p>
        <div class="hero__actions">
          <a class="btn btn--accent" href="${rwAssessHref(lang, { service: p.service })}">${esc(d.cta)} <span aria-hidden="true">${fwd(lang)}</span></a>
        </div>
      </div>
    </section>

    <section class="section section--light" aria-label="${esc(title)}">
      <div class="container">
        <div class="rw-facts">
        ${fact("rw-who", tp.forWhom, d.forWhom)}
        ${fact("rw-scope", tp.scope, d.scope)}
        ${fact("rw-needs", tp.needs, needs)}
        ${fact("rw-verify", tp.verify, d.verify)}
        </div>${platforms}
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="rw-factors">
      <div class="container">
        ${rwHead("rw-factors", dh.factors, "")}
        <ul class="devices rw-factors">
          ${dp.factors.map((x) => `<li class="device"><h3 class="device__t">${esc(x.t)}</h3><p class="device__b">${esc(x.b)}</p></li>`).join("\n          ")}
        </ul>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="rw-prepare">
      <div class="container">
        ${rwHead("rw-prepare", dh.prepare, dh.prepareNote)}
        <div class="rw-facts rw-prepare">
          <div>
            <h3 class="case-out__h">${esc(dh.keep)}</h3>
            ${checks(dp.keep)}
          </div>
          <div>
            <h3 class="case-out__h">${esc(dh.avoid)}</h3>
            ${checks(dp.avoid, true)}
          </div>
        </div>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="rw-faq">
      <div class="container">
        ${rwHead("rw-faq", tp.faq, "")}
        ${rwFaq(d.faq.concat(dp.faq), "rwfaq")}
      </div>
    </section>

    <section class="section section--light" aria-labelledby="rw-related">
      <div class="container">
        ${rwHead("rw-related", c.common.related, "")}
        <ul class="rw-related">
            ${related}
        </ul>${svcLink}${caseCallout(lang, key)}
      </div>
    </section>

    <div class="section svc-cta rw-next" id="contact">
      <div class="container rw-next__inner">
        <p class="svc-cta__label">${esc(c.common.assessNext)}</p>
        <a class="btn btn--dark" href="${rwAssessHref(lang, { service: p.service })}">${esc(d.cta)} <span aria-hidden="true">${fwd(lang)}</span></a>
      </div>
    </div>
  </main>`;
  return rwDoc(lang, key, { title: metaTitle, desc: d.metaDesc, schemas }) + rwFinish(lang, main);
}

/* ---------- P08: نموذج التقييم ----------
   عقد مستقل عن نموذج التواصل العام (التكليف §10). ثلاث حالات للصفحة:
   - بلا JavaScript: noscript يعرض وسائل التواصل المباشرة. النموذج يحتاج رمزًا
     يصدره الخادم، فلا يُعرض نموذج لا يستطيع الإرسال.
   - JavaScript والخادم غير مهيّأ (لا ملف إعداد خاص خارج جذر الموقع): يُستبدل
     النموذج بكتلة «غير مفعّل حاليًا» مع التواصل المباشر — لا نموذج يوهم باستقبال.
   - الخادم مهيّأ: يُرسل، ولا نجاح إلا بردّ الخادم بعد الحفظ ومعه رقم مرجعي. */
function rwAssessmentPage(lang) {
  const t = ui[lang];
  const c = rwText[lang];
  const d = c.assessment;
  const f = d.fields;
  const label = rwLabel(lang, "assessment");
  const schemas = rwSchemas(lang, "assessment", { name: d.metaTitle, desc: d.metaDesc, trail: rwTrail(lang, "assessment", label) });
  schemas[1] = { ...schemas[1], "@type": "ContactPage" };
  const req = `<span class="req" aria-hidden="true">*</span>`;
  const opt = `<span class="opt">(${esc(d.optional)})</span>`;
  const err = (id) => `<p class="field__err" id="${id}-err" hidden></p>`;
  const help = (id, text) => `<p class="field__help" id="${id}-help">${esc(text)}</p>`;
  const choice = (type, name, id, opts, required) => Object.entries(opts).map(([v, l]) =>
    `<label class="choice"><input type="${type}" name="${name}" value="${v}"${required ? ` data-required="1"` : ""}> <span>${esc(l)}</span></label>`).join("\n              ");
  const direct = `
            <ul class="rw-direct">
              <li><a class="footer-pill" href="tel:${config.phoneHref}"><span class="footer-pill__ic">${icons.phone}</span><span dir="ltr">${esc(config.phoneDisplay)}</span></a></li>
              <li><a class="footer-pill" href="${wa()}" target="_blank" rel="noopener"><span class="footer-pill__ic">${icons.whatsapp}</span><span>${esc(t.footer.whatsapp)}</span></a></li>
              <li><a class="footer-pill" href="mailto:${config.email}"><span class="footer-pill__ic">${icons.email}</span><span dir="ltr">${esc(config.email)}</span></a></li>
              <li><a class="footer-pill" href="${contactUrl(lang)}"><span>${esc(d.contactPage)}</span></a></li>
            </ul>`;
  const unavailable = (attrs) => `<div class="rw-unavail"${attrs}>
            <h2 class="cform__title">${esc(d.unavailableTitle)}</h2>
            <p>${esc(d.unavailableBody)}</p>${direct}
          </div>`;

  const main = `
  <main id="main" class="rw-page">
    <section class="hero svc-hero section--accent" aria-labelledby="rw-title">
      <div class="container">
        ${rwCrumbsHtml(lang, "assessment", label)}
      </div>
      <div class="container">
        <h1 class="hero__title" id="rw-title">${esc(d.title)}</h1>
        <p class="hero__lead">${esc(d.lead)}</p>
      </div>
    </section>

    <section class="section section--light">
      <div class="container contact-grid">
        <div class="rw-form-col">
          <noscript>${unavailable("")}</noscript>
          ${unavailable(` id="rwUnavailable" hidden tabindex="-1"`)}
          <form class="cform rw-form" id="rwAssessForm" action="/ransomware-assessment.php" method="post" novalidate
                data-form-id="ransomware_assessment" data-lang="${lang}"
                data-sending="${esc(d.sending)}" data-error="${esc(d.error)}"
                data-err-required="${esc(d.errRequired)}" data-err-phone="${esc(d.errPhone)}"
                data-err-email="${esc(d.errEmail)}" data-err-length="${esc(d.errLength)}"
                data-errors-summary="${esc(d.errorsSummary)}"
                data-word-required="${esc(d.required)}" data-word-optional="${esc(d.optional)}"
                aria-labelledby="rw-form-title">
            <h2 class="cform__title" id="rw-form-title">${esc(d.formTitle)}</h2>
            <p class="cform__warn">${esc(d.warn)}</p>

            <div class="field">
              <label for="rw-name">${esc(f.name.label)} ${req}</label>
              <input id="rw-name" name="name" type="text" maxlength="100" autocomplete="name" data-required="1" aria-describedby="rw-name-help">
              ${help("rw-name", f.name.help)}
              ${err("rw-name")}
            </div>

            <fieldset class="field field--choices" id="rw-customer" aria-describedby="rw-customer-err">
              <legend>${esc(f.customerType.label)} ${req}</legend>
              <div class="choices">
              ${choice("radio", "customer_type", "rw-customer", f.customerType.opts, true)}
              </div>
              ${err("rw-customer")}
            </fieldset>

            <div class="field" id="rw-company-field" hidden>
              <label for="rw-company">${esc(f.company.label)} ${opt}</label>
              <input id="rw-company" name="company" type="text" maxlength="150" autocomplete="organization">
            </div>

            <fieldset class="field field--choices" id="rw-method" aria-describedby="rw-method-err">
              <legend>${esc(f.contactMethod.label)} ${req}</legend>
              <div class="choices">
              ${choice("radio", "contact_method", "rw-method", f.contactMethod.opts, true)}
              </div>
              ${err("rw-method")}
            </fieldset>

            <fieldset class="field field--phone" id="rw-phone-field">
              <legend id="rw-phone-label">${esc(f.phone.label)} <span class="rw-cond" data-cond="phone"></span></legend>
              <div class="rw-phone" dir="ltr">
                <input id="rw-cc" name="phone_cc" type="text" inputmode="tel" maxlength="5" value="+966" autocomplete="tel-country-code"
                       aria-label="${esc(f.phone.country)}" aria-describedby="rw-phone-help">
                <input id="rw-phone" name="phone" type="tel" inputmode="tel" maxlength="20" autocomplete="tel-national"
                       aria-labelledby="rw-phone-label" aria-describedby="rw-phone-help rw-phone-err">
              </div>
              ${help("rw-phone", f.phone.help)}
              ${err("rw-phone")}
            </fieldset>

            <div class="field" id="rw-email-field">
              <label for="rw-email">${esc(f.email.label)} <span class="rw-cond" data-cond="email"></span></label>
              <input id="rw-email" name="email" type="email" maxlength="254" autocomplete="email" dir="ltr" aria-describedby="rw-email-help rw-email-err">
              ${help("rw-email", f.email.help)}
              ${err("rw-email")}
            </div>

            <fieldset class="field field--choices" id="rw-affected" aria-describedby="rw-affected-err">
              <legend>${esc(f.affected.label)} ${req}</legend>
              <div class="choices choices--grid">
              ${choice("checkbox", "affected[]", "rw-affected", f.affected.opts, true)}
              </div>
              ${err("rw-affected")}
            </fieldset>

            <fieldset class="field field--choices" id="rw-impact" aria-describedby="rw-impact-err">
              <legend>${esc(f.impact.label)} ${req}</legend>
              <div class="choices">
              ${choice("radio", "impact", "rw-impact", f.impact.opts, true)}
              </div>
              ${err("rw-impact")}
            </fieldset>

            <div class="field">
              <label for="rw-desc">${esc(f.description.label)} ${req}</label>
              <textarea id="rw-desc" name="description" rows="5" data-required="1" data-max="1000" aria-describedby="rw-desc-help rw-desc-count rw-desc-err"></textarea>
              <div class="field__meta">
                ${help("rw-desc", f.description.help)}
                <p class="field__count" id="rw-desc-count" dir="ltr"><span data-count>0</span> / 1000</p>
              </div>
              ${err("rw-desc")}
            </div>

            <details class="rw-details">
              <summary>${esc(f.details.label)} ${opt}</summary>
              <div class="cform__row">
                <div class="field">
                  <label for="rw-discovered">${esc(f.details.discovered)}</label>
                  <input id="rw-discovered" name="discovered" type="text" maxlength="100">
                </div>
                <div class="field">
                  <label for="rw-devices">${esc(f.details.devices)}</label>
                  <input id="rw-devices" name="devices" type="text" inputmode="numeric" maxlength="10" dir="ltr">
                </div>
              </div>
              <div class="cform__row">
                <div class="field">
                  <label for="rw-backups">${esc(f.details.backups)}</label>
                  <input id="rw-backups" name="backups" type="text" maxlength="200">
                </div>
                <div class="field">
                  <label for="rw-ext">${esc(f.details.extension)}</label>
                  <input id="rw-ext" name="extension" type="text" maxlength="40" dir="ltr" autocomplete="off">
                </div>
              </div>
            </details>

            <div class="field field--consent">
              <label class="choice choice--consent"><input id="rw-consent" name="privacy_ack" type="checkbox" value="1" data-required="1" aria-describedby="rw-consent-err"> <span>${esc(f.consent.label)} <a href="${privacyUrl(lang)}">${esc(f.consent.link)}</a></span></label>
              ${err("rw-consent")}
            </div>

            <input type="hidden" name="lang" value="${lang}">
            <input type="hidden" name="request_key" value="">
            <input type="hidden" name="token" value="">
            <div class="hp" aria-hidden="true">
              <label for="rw-website">Website</label>
              <input id="rw-website" name="website" type="text" tabindex="-1" autocomplete="off">
            </div>

            <button class="btn btn--accent cform__submit" type="submit"><span class="cform__submit-label">${esc(d.submit)}</span> <span aria-hidden="true">${fwd(lang)}</span></button>

            <div class="cform__status" id="rwStatus" hidden role="status" aria-live="polite" tabindex="-1">
              <strong class="cform__status-title"></strong>
              <span class="cform__status-body"></span>
            </div>
          </form>

          <div class="cform__status rw-success" id="rwSuccess" hidden tabindex="-1">
            <strong class="cform__status-title">${esc(d.success)}</strong>
            <span class="cform__status-body">${esc(d.refLabel)}: <bdi class="rw-ref" dir="ltr"></bdi></span>
          </div>
        </div>

        <aside class="cinfo">
          <h2 class="cinfo__title">${esc(d.direct)}</h2>
          <div class="cinfo__pills">
            <a class="footer-pill" href="${wa()}" target="_blank" rel="noopener">
              <span class="footer-pill__ic">${icons.whatsapp}</span><span>${esc(t.footer.whatsapp)}</span>
            </a>
            <a class="footer-pill" href="tel:${config.phoneHref}">
              <span class="footer-pill__ic">${icons.phone}</span><span dir="ltr">${esc(config.phoneDisplay)}</span>
            </a>
            <a class="footer-pill" href="mailto:${config.email}">
              <span class="footer-pill__ic">${icons.email}</span><span dir="ltr">${esc(config.email)}</span>
            </a>
          </div>
          <p class="cinfo__hours"><strong>${esc(t.footer.hours)}</strong><br>${esc(t.footer.hoursValue)}</p>
        </aside>
      </div>
    </section>
  </main>`;
  return rwDoc(lang, "assessment", { title: d.metaTitle, desc: d.metaDesc, schemas })
    + rwFinish(lang, main, { bar: false, scripts: ["assets/js/rw-assessment.js"] });
}

function rwSectionPage(lang, key) {
  if (key === "portal") return rwPortalPage(lang);
  if (key === "first-steps") return rwFirstStepsPage(lang);
  if (key === "assessment") return rwAssessmentPage(lang);
  return rwServicePage(lang, key);
}

/* ---------- Contact page (front-end only; backend hooks into main.js) ---------- */
function contactPage(lang) {
  const t = ui[lang];
  const c = contact[lang];
  const f = c.fields;
  const schemas = [
    localBusiness(lang),
    { ...webPage(lang, absContact(lang), c.metaTitle, c.metaDesc), "@type": "ContactPage" }
  ];
  // التسمية الظاهرة منفصلة عن القيمة: send.php يتحقّق من القيم، فتحسين
  // صياغة الخيار لا يجوز أن يُسقط طلبات صفحات مخبّأة بالقيمة القديمة.
  const opt = (list, ph, labels) =>
    `<option value="" disabled selected>${esc(ph)}</option>` +
    list.map((o) => `<option value="${esc(o)}">${esc((labels && labels[o]) || o)}</option>`).join("");

  const socials = config.socials
    .map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener" aria-label="${esc(s.name)}">
              <span class="social-ic">${icons.social[s.icon]}</span><span>${esc(s.name)}</span>
            </a></li>`).join("\n            ");

  let html = docStart({
    lang, title: c.metaTitle, desc: c.metaDesc,
    canonical: absContact(lang), altAr: absContact("ar"), altEn: absContact("en"), schemas
  });
  html += header(lang);
  html += `
  <main id="main">
    <section class="hero svc-hero section--accent" aria-labelledby="contact-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="breadcrumb">
          <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
          ${esc(t.nav.contact)}
        </nav>
      </div>
      <div class="container">
        <p class="eyebrow eyebrow--accent">${esc(c.eyebrow)}</p>
        <h1 class="hero__title" id="contact-title">${esc(c.title)}</h1>
        <p class="hero__lead">${esc(c.lead)}</p>
      </div>
    </section>

    <section class="section section--light">
      <div class="container contact-grid">
        <form class="cform" id="caseForm" action="/send.php" method="post" data-form-id="contact"
              data-wa="${config.whatsapp}"
              data-sending="${esc(c.sending)}"
              data-ok-title="${esc(c.successTitle)}"
              data-ok-body="${esc(c.successBody)}"
              data-err-title="${esc(c.errorTitle)}"
              data-err-body="${esc(c.errorBody)}"
              data-msg-required="${esc(c.fieldErrors.required)}"
              data-msg-short="${esc(c.fieldErrors.short)}"
              data-msg-phone="${esc(c.fieldErrors.phone)}"
              data-msg-email="${esc(c.fieldErrors.email)}">
          <h2 class="cform__title">${esc(c.formTitle)}</h2>

          <div class="cform__row">
            <div class="field">
              <label for="cf-name">${esc(f.name.label)} <span class="req">*</span></label>
              <input id="cf-name" name="name" type="text" required minlength="2" maxlength="100" autocomplete="name"
                     placeholder="${esc(f.name.ph)}" data-label="${esc(f.name.label)}">
            </div>
            <div class="field">
              <label for="cf-phone">${esc(f.phone.label)} <span class="req">*</span></label>
              <input id="cf-phone" name="phone" type="tel" required inputmode="tel" maxlength="20"
                     pattern="[0-9٠-٩+\\(\\)\\s\\-]{9,20}" title="${esc(f.phone.ph)}" autocomplete="tel" dir="ltr"
                     placeholder="${esc(f.phone.ph)}" data-label="${esc(f.phone.label)}">
            </div>
          </div>

          <div class="cform__row">
            <div class="field">
              <label for="cf-email">${esc(f.email.label)} <span class="opt">(${esc(c.optional)})</span></label>
              <input id="cf-email" name="email" type="email" maxlength="254" autocomplete="email" dir="ltr"
                     placeholder="${esc(f.email.ph)}" data-label="${esc(f.email.label)}">
            </div>
            <div class="field">
              <label for="cf-urgency">${esc(f.urgency.label)}</label>
              <select id="cf-urgency" name="urgency" data-label="${esc(f.urgency.label)}">
                ${f.urgency.opts.map((o, i) => `<option value="${esc(o)}"${i === 0 ? " selected" : ""}>${esc(o)}</option>`).join("")}
              </select>
            </div>
          </div>

          <div class="cform__row">
            <div class="field">
              <label for="cf-device">${esc(f.device.label)} <span class="req">*</span></label>
              <select id="cf-device" name="device" required data-label="${esc(f.device.label)}">${opt(f.device.opts, f.device.ph, f.device.labels)}</select>
            </div>
            <div class="field">
              <label for="cf-issue">${esc(f.issue.label)} <span class="req">*</span></label>
              <select id="cf-issue" name="issue" required data-label="${esc(f.issue.label)}">${opt(f.issue.opts, f.issue.ph, f.issue.labels)}</select>
            </div>
          </div>

          <fieldset class="field field--radios">
            <legend>${esc(f.tried.label)}</legend>
            <label class="radio"><input type="radio" name="tried" value="${esc(f.tried.yes)}" data-label="${esc(f.tried.label)}"> <span>${esc(f.tried.yes)}</span></label>
            <label class="radio"><input type="radio" name="tried" value="${esc(f.tried.no)}" data-label="${esc(f.tried.label)}" checked> <span>${esc(f.tried.no)}</span></label>
          </fieldset>

          <div class="field">
            <label for="cf-details">${esc(f.details.label)} <span class="req">*</span></label>
            <textarea id="cf-details" name="details" rows="5" required minlength="10" maxlength="5000"
                      placeholder="${esc(f.details.ph)}" data-label="${esc(f.details.label)}"></textarea>
          </div>

          <input type="hidden" name="lang" value="${lang}">
          <!-- honeypot: real users never see or fill this -->
          <div class="hp" aria-hidden="true">
            <label for="cf-website">Website</label>
            <input id="cf-website" name="website" type="text" tabindex="-1" autocomplete="off">
          </div>

          <button class="btn btn--accent cform__submit" type="submit"><span class="cform__submit-label">${esc(c.submit)}</span> <span aria-hidden="true">${fwd(lang)}</span></button>
          <p class="cform__warn">${esc(c.formWarn)}</p>
          <p class="cform__note">${esc(c.formNote)} <a href="${privacyUrl(lang)}">${esc(t.footer.privacy)}</a></p>

          <div class="cform__status" id="formStatus" hidden role="status" aria-live="polite">
            <strong class="cform__status-title"></strong>
            <span class="cform__status-body"></span>
          </div>
        </form>

        <aside class="cinfo">
          <h2 class="cinfo__title">${esc(c.infoTitle)}</h2>
          <div class="cinfo__pills">
            <a class="footer-pill" href="${wa()}" target="_blank" rel="noopener">
              <span class="footer-pill__ic">${icons.whatsapp}</span><span>${esc(t.footer.whatsapp)}</span>
            </a>
            <a class="footer-pill" href="tel:${config.phoneHref}">
              <span class="footer-pill__ic">${icons.phone}</span><span dir="ltr">${esc(config.phoneDisplay)}</span>
            </a>
            <a class="footer-pill" href="mailto:${config.email}">
              <span class="footer-pill__ic">${icons.email}</span><span dir="ltr">${esc(config.email)}</span>
            </a>
            <a class="footer-pill" href="${config.mapsUrl}" target="_blank" rel="noopener">
              <span class="footer-pill__ic">${icons.location}</span><span>${esc(t.footer.addressLine)}</span>
            </a>
          </div>
          <p class="cinfo__hours"><strong>${esc(t.footer.hours)}</strong><br>${esc(t.footer.hoursValue)}</p>
          <p class="cinfo__note">${esc(c.infoNote)}</p>
          <div class="cinfo__socials">
            <h3 class="footer__col-title">${esc(t.footer.socials)}</h3>
            <ul>
            ${socials}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  </main>`;
  html += footer(lang, true); // minimal footer on the contact page
  html += docEnd();
  return html;
}

function privacyPage(lang) {
  const t = ui[lang];
  const p = privacy[lang];
  const schemas = [
    webPage(lang, absPrivacy(lang), p.metaTitle, p.metaDesc)
  ];

  const linkList = (links) =>
    `<ul class="legal-links">
            ${links.map((l) => `<li><a href="${l.url}" target="_blank" rel="noopener">${esc(l.label)} <span aria-hidden="true">${fwd(lang)}</span></a></li>`).join("\n            ")}
          </ul>`;

  const sections = p.sections.map((s) => `
        <section class="legal-block">
          <h2>${esc(s.h)}</h2>
          ${(s.p || []).map((para) => `<p>${esc(para)}</p>`).join("\n          ")}
          ${s.list ? `<ul>${s.list.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>` : ""}
          ${s.links ? linkList(s.links) : ""}
        </section>`).join("\n");

  let html = docStart({
    lang, title: p.metaTitle, desc: p.metaDesc,
    canonical: absPrivacy(lang), altAr: absPrivacy("ar"), altEn: absPrivacy("en"), schemas
  });
  html += header(lang);
  html += `
  <main id="main">
    <section class="hero svc-hero section--accent" aria-labelledby="privacy-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="breadcrumb">
          <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
          ${esc(t.footer.privacy)}
        </nav>
      </div>
      <div class="container">
        <p class="eyebrow eyebrow--accent">${esc(p.eyebrow)}</p>
        <h1 class="hero__title" id="privacy-title">${esc(p.title)}</h1>
        <p class="hero__lead">${esc(p.lead)}</p>
      </div>
    </section>

    <section class="section section--light">
      <div class="container legal-doc">
        <p class="legal-updated">${esc(p.updatedLabel)}: <span dir="ltr">${esc(p.updated)}</span></p>${sections}
        <section class="legal-block legal-contact">
          <h2>${esc(p.contactLabel)}</h2>
          <p>${esc(p.contactText)} <a href="mailto:${config.email}" dir="ltr">${esc(config.email)}</a>.</p>
        </section>
      </div>
    </section>
  </main>`;
  html += footer(lang, true); // minimal footer
  html += docEnd();
  return html;
}

/* ---------- send.php (generated so whitelists match the form exactly) ------ */
function sendPhp() {
  const pstr = (s) => "'" + String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
  const uniq = (a) => Array.from(new Set(a));
  const arr = (vals) => uniq(vals).map(pstr).join(", ");

  const A = contact.ar.fields, E = contact.en.fields;
  const allowedUrgency = arr([...A.urgency.opts, ...E.urgency.opts]);
  const allowedDevice = arr([...A.device.opts, ...E.device.opts]);
  const allowedIssue = arr([...A.issue.opts, ...E.issue.opts]);
  const allowedTried = arr([A.tried.yes, A.tried.no, E.tried.yes, E.tried.no]);
  // "Emergency" is the third urgency level in each language
  const emergency = arr([A.urgency.opts[2], E.urgency.opts[2]]);

  const toEmail = config.email;
  const domain = toEmail.split("@")[1];
  const fromEmail = "noreply@" + domain;
  const baseOrigin = config.baseUrl.replace(/\/+$/, "");
  const allowedOrigins = [baseOrigin];
  try {
    const u = new URL(baseOrigin);
    // Accept the www⇄apex counterpart so a submission from either host is valid.
    const other = u.protocol + "//" + (u.hostname.startsWith("www.") ? u.hostname.slice(4) : "www." + u.hostname);
    if (!allowedOrigins.includes(other)) allowedOrigins.push(other);
  } catch (e) { /* placeholder baseUrl — keep the single origin */ }

  return `<?php
/**
 * send.php — contact-form handler (plain PHP mail(), Hostinger-friendly).
 *
 * ⚠️  GENERATED FILE — produced by build/generate.js from the very same data
 *     that renders the form, so the whitelists can never drift out of sync.
 *     Edit build/site.js (contact.*) and re-run: node build/generate.js
 */
declare(strict_types=1);

/* ----------------------------- configuration ----------------------------- */
$TO_EMAIL     = ${pstr(toEmail)};
$FROM_EMAIL   = ${pstr(fromEmail)};
$FROM_NAME    = 'Zero 2 One Data Recovery';
$ALLOWED_ORIGINS = [${allowedOrigins.map(pstr).join(", ")}];
$IP_COOLDOWN_SECONDS = 30;   // one admitted valid attempt per observed IP
$MAIL_RATE_WINDOWS = [       // fixed-recipient aggregate attempt budgets
    ['seconds' => 60,    'limit' => 5],
    ['seconds' => 3600,  'limit' => 30],
    ['seconds' => 86400, 'limit' => 100],
];
$MAX_POST = 65536;           // hard cap on request body size
const Z2O_RATE_STATE_VERSION = 1;
const Z2O_RATE_STATE_MAX_BYTES = 65536;

/* Allowed values = exactly the <option> / radio values rendered in the form,
   for BOTH the Arabic and English pages. */
$ALLOWED = [
    'urgency' => [${allowedUrgency}],
    'device'  => [${allowedDevice}],
    'issue'   => [${allowedIssue}],
    'tried'   => [${allowedTried}],
];
$EMERGENCY = [${emergency}];   // urgency values that flag the mail as urgent

/* ------------------------------- plumbing -------------------------------- */
header_remove('X-Powered-By');
header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 0');
header('Cross-Origin-Opener-Policy: same-origin');
header('Cross-Origin-Resource-Policy: same-origin');
header('Origin-Agent-Cluster: ?1');
header('X-Permitted-Cross-Domain-Policies: none');
header('Permissions-Policy: accelerometer=(), autoplay=(), camera=(), display-capture=(), document-domain=(), encrypted-media=(), fullscreen=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), publickey-credentials-get=(), screen-wake-lock=(), sync-xhr=(), usb=(), xr-spatial-tracking=()');
header("Content-Security-Policy: default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'");

$LANG = 'ar';

function msg(string $ar, string $en): string {
    global $LANG;
    return $LANG === 'en' ? $en : $ar;
}

/** A JS-disabled browser navigates to send.php directly; give it HTML, not JSON.
 *  Our fetch() sends "application/json"; a plain form navigation sends text/html. */
function client_prefers_html(): bool {
    $accept = strtolower((string) ($_SERVER['HTTP_ACCEPT'] ?? ''));
    return strpos($accept, 'text/html') !== false && strpos($accept, 'application/json') === false;
}

function respond(bool $ok, string $message, int $status = 200): void {
    global $LANG;
    http_response_code($status);
    if (client_prefers_html()) {
        header('Content-Type: text/html; charset=UTF-8');
        header("Content-Security-Policy: default-src 'none'; base-uri 'none'; style-src 'self'; font-src 'self'; img-src 'self' data:; form-action 'none'; frame-ancestors 'none'");
        $dir  = $LANG === 'en' ? 'ltr' : 'rtl';
        $home = $LANG === 'en' ? '/en/' : '/';   // Arabic is served from the site root
        $head = $ok ? ($LANG === 'en' ? 'Thank you' : 'شكراً لك')
                    : ($LANG === 'en' ? 'Something went wrong' : 'حدث خطأ');
        $back = $LANG === 'en' ? 'Back to the site' : 'العودة إلى الموقع';
        $e = static function (string $s): string { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); };
        echo '<!DOCTYPE html><html lang="' . $e($LANG) . '" dir="' . $dir . '"><head>'
            . '<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            . '<meta name="robots" content="noindex"><title>' . $e($head) . '</title>'
            . '<link rel="stylesheet" href="${asset("assets/css/main.min.css")}"></head>'
            . '<body class="section--dark form-fallback"><main class="container">'
            . '<h1 class="section-title">' . $e($head) . '</h1><p class="note">' . $e($message) . '</p>'
            . '<p><a class="btn btn--accent" href="' . $e($home) . '">' . $e($back) . '</a></p>'
            . '</main></body></html>';
        exit;
    }
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode(['success' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

/** Strip anything that could forge extra mail headers. */
function no_header_injection(string $v): string {
    return trim(str_replace(["\\r", "\\n", "\\0", '%0a', '%0d', '%0A', '%0D'], '', $v));
}

/** Drop control characters but keep newlines/tabs (used for the details box). */
function clean_text(string $v): string {
    $v = str_replace("\\0", '', $v);
    $out = preg_replace('/[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F]/u', '', $v);
    return trim($out === null ? $v : $out);
}

function mb_len(string $v): int {
    if (function_exists('mb_strlen')) return mb_strlen($v, 'UTF-8');
    $count = preg_match_all('/./us', $v, $unused);
    return is_int($count) ? $count : strlen($v);
}

function valid_utf8(string $v): bool {
    return function_exists('mb_check_encoding')
        ? mb_check_encoding($v, 'UTF-8')
        : preg_match('//u', $v) === 1;
}

/** Arabic/Persian numerals -> ASCII, so phone numbers typed in Arabic work. */
function ascii_digits(string $v): string {
    $from = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩','۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
    $to   = ['0','1','2','3','4','5','6','7','8','9','0','1','2','3','4','5','6','7','8','9'];
    return str_replace($from, $to, $v);
}

/** RFC 2047 encoded-word for non-ASCII header values (subject, display name). */
function encode_header(string $v): string {
    if (preg_match('/^[\\x20-\\x7E]*$/', $v) === 1) return $v;   // pure ASCII
    if (function_exists('mb_encode_mimeheader')) {
        return mb_encode_mimeheader($v, 'UTF-8', 'B', "\\r\\n");
    }
    return '=?UTF-8?B?' . base64_encode($v) . '?=';
}

/**
 * Display name for From/Reply-To. RFC 5322 says a display-name containing
 * specials (: @ , < > etc.) must be a quoted-string; non-ASCII must be an
 * encoded-word. Getting this wrong yields a malformed header.
 */
function encode_display_name(string $v): string {
    if ($v === '') return '';
    if (preg_match('/^[\\x20-\\x7E]*$/', $v) === 1) {
        return '"' . str_replace(['\\\\', '"'], ['\\\\\\\\', '\\\\"'], $v) . '"';
    }
    return encode_header($v);           // encoded-word is already header-safe
}

function normalize_origin(string $origin): ?string {
    if ($origin === '' || preg_match('/[\\x00-\\x20\\x7F]/', $origin) === 1) return null;
    $parts = parse_url($origin);
    if (!is_array($parts) || isset($parts['user']) || isset($parts['pass'])
        || isset($parts['query']) || isset($parts['fragment'])
        || (isset($parts['path']) && $parts['path'] !== '' && $parts['path'] !== '/')) return null;
    $scheme = strtolower((string) ($parts['scheme'] ?? ''));
    $host = strtolower((string) ($parts['host'] ?? ''));
    if (($scheme !== 'https' && $scheme !== 'http') || $host === '') return null;
    $port = $parts['port'] ?? ($scheme === 'https' ? 443 : 80);
    if (!is_int($port) || $port < 1 || $port > 65535) return null;
    return $scheme . '://' . $host . ':' . $port;
}

function field(array $in, string $key): string {
    return isset($in[$key]) && is_string($in[$key]) ? $in[$key] : '';
}

/**
 * Rate-limit state lives outside the public document root. Deployments that
 * cannot write to the parent directory must set Z2O_RATE_STATE_DIR to an
 * absolute private directory shared by every PHP worker for this site.
 */
function rate_state_directory(string $recipient): string {
    $configured = getenv('Z2O_RATE_STATE_DIR');
    if (is_string($configured) && trim($configured) !== '') {
        $configured = rtrim(trim($configured), '/');
        if ($configured === '' || $configured[0] !== '/' || strpos($configured, "\\0") !== false) {
            throw new RuntimeException('Invalid rate-limit state directory configuration.');
        }
        return $configured;
    }
    $namespace = substr(hash('sha256', __DIR__ . "\\0" . $recipient), 0, 24);
    return dirname(__DIR__) . '/.z2o-rate-' . $namespace;
}

function rate_path_within(string $path, string $root): bool {
    $path = rtrim($path, '/');
    $root = rtrim($root, '/');
    return $path === $root || strpos($path, $root . '/') === 0;
}

/** Reject state paths inside either the application or configured document root. */
function rate_assert_private_location(string $path): void {
    $roots = [realpath(__DIR__)];
    $documentRoot = trim((string) ($_SERVER['DOCUMENT_ROOT'] ?? ''));
    if ($documentRoot !== '') $roots[] = realpath($documentRoot);
    foreach ($roots as $root) {
        if (is_string($root) && $root !== '' && rate_path_within($path, $root)) {
            throw new RuntimeException('Rate-limit state directory must be outside the public document root.');
        }
    }
}

/** Create or verify a private non-symlink state directory. */
function rate_secure_directory(string $directory): string {
    if (is_link($directory)) {
        throw new RuntimeException('Rate-limit state directory must not be a symlink.');
    }
    $probe = $directory;
    while (!file_exists($probe) && dirname($probe) !== $probe) $probe = dirname($probe);
    $probeReal = realpath($probe);
    if (is_string($probeReal)) rate_assert_private_location($probeReal);

    if (!is_dir($directory)) {
        if (file_exists($directory) || (!@mkdir($directory, 0700, true) && !is_dir($directory))) {
            throw new RuntimeException('Rate-limit state directory is unavailable.');
        }
        @chmod($directory, 0700);
    }
    clearstatcache(true, $directory);
    if (is_link($directory) || !is_dir($directory) || !is_writable($directory)) {
        throw new RuntimeException('Rate-limit state directory is not private and writable.');
    }
    $permissions = @fileperms($directory);
    if ($permissions === false || (($permissions & 0077) !== 0)) {
        throw new RuntimeException('Rate-limit state directory permissions are too broad.');
    }
    $real = realpath($directory);
    if ($real === false) {
        throw new RuntimeException('Rate-limit state directory cannot be resolved.');
    }
    rate_assert_private_location($real);
    return $real;
}

/** Load or atomically create the private HMAC key used for IP fingerprints. */
function rate_ip_secret(string $directory): string {
    $secretFile = $directory . '/ip-key.bin';
    if (is_link($secretFile)) {
        throw new RuntimeException('Rate-limit fingerprint key must not be a symlink.');
    }
    if (!file_exists($secretFile)) {
        try {
            $secret = random_bytes(32);
            $temporary = $directory . '/ip-key.' . bin2hex(random_bytes(12)) . '.tmp';
        } catch (Throwable $e) {
            throw new RuntimeException('Rate-limit fingerprint key could not be generated.', 0, $e);
        }
        $handle = @fopen($temporary, 'x+b');
        if ($handle === false) {
            throw new RuntimeException('Rate-limit fingerprint key cannot be created.');
        }
        $closed = false;
        try {
            @chmod($temporary, 0600);
            $offset = 0;
            while ($offset < strlen($secret)) {
                $written = @fwrite($handle, substr($secret, $offset));
                if (!is_int($written) || $written <= 0) {
                    throw new RuntimeException('Rate-limit fingerprint key write failed.');
                }
                $offset += $written;
            }
            if (!@fflush($handle)) {
                throw new RuntimeException('Rate-limit fingerprint key flush failed.');
            }
            if (function_exists('fsync') && !@fsync($handle)) {
                throw new RuntimeException('Rate-limit fingerprint key sync failed.');
            }
            @fclose($handle);
            $closed = true;
            if (!@rename($temporary, $secretFile)) {
                throw new RuntimeException('Rate-limit fingerprint key replacement failed.');
            }
            @chmod($secretFile, 0600);
        } finally {
            if (!$closed && is_resource($handle)) @fclose($handle);
            if (is_file($temporary) && !is_link($temporary)) @unlink($temporary);
        }
    }

    clearstatcache(true, $secretFile);
    $permissions = @fileperms($secretFile);
    $size = @filesize($secretFile);
    if (is_link($secretFile) || !is_file($secretFile) || $size !== 32
        || $permissions === false || (($permissions & 0077) !== 0)) {
        throw new RuntimeException('Rate-limit fingerprint key is unsafe.');
    }
    $secret = @file_get_contents($secretFile, false, null, 0, 33);
    if (!is_string($secret) || strlen($secret) !== 32) {
        throw new RuntimeException('Rate-limit fingerprint key cannot be read safely.');
    }
    return $secret;
}

function rate_empty_state(string $namespace): array {
    return [
        'version' => Z2O_RATE_STATE_VERSION,
        'namespace' => $namespace,
        'attempts' => [],
        'ips' => [],
    ];
}

/** Read and strictly validate the bounded on-disk rate state. */
function rate_read_state(string $stateFile, string $namespace): array {
    if (is_link($stateFile)) {
        throw new RuntimeException('Invalid rate-limit state file.');
    }
    if (!file_exists($stateFile)) return rate_empty_state($namespace);
    if (!is_file($stateFile)) {
        throw new RuntimeException('Invalid rate-limit state file.');
    }
    $size = @filesize($stateFile);
    $permissions = @fileperms($stateFile);
    if ($size === false || $size > Z2O_RATE_STATE_MAX_BYTES
        || $permissions === false || (($permissions & 0077) !== 0)) {
        throw new RuntimeException('Rate-limit state file is invalid or oversized.');
    }
    $raw = @file_get_contents($stateFile, false, null, 0, Z2O_RATE_STATE_MAX_BYTES + 1);
    if (!is_string($raw) || strlen($raw) > Z2O_RATE_STATE_MAX_BYTES) {
        throw new RuntimeException('Rate-limit state file cannot be read safely.');
    }
    try {
        $state = json_decode($raw, true, 32, JSON_THROW_ON_ERROR);
    } catch (Throwable $e) {
        throw new RuntimeException('Rate-limit state file is corrupt.', 0, $e);
    }
    if (!is_array($state)
        || ($state['version'] ?? null) !== Z2O_RATE_STATE_VERSION
        || !hash_equals($namespace, is_string($state['namespace'] ?? null) ? $state['namespace'] : '')
        || !is_array($state['attempts'] ?? null)
        || !is_array($state['ips'] ?? null)
        || count($state['attempts']) > 1000
        || count($state['ips']) > 1000) {
        throw new RuntimeException('Rate-limit state schema is invalid.');
    }
    foreach ($state['attempts'] as $timestamp) {
        if (!is_int($timestamp) || $timestamp < 0) {
            throw new RuntimeException('Rate-limit attempt state is invalid.');
        }
    }
    foreach ($state['ips'] as $key => $timestamp) {
        if (!is_string($key) || preg_match('/^[a-f0-9]{64}$/', $key) !== 1 || !is_int($timestamp) || $timestamp < 0) {
            throw new RuntimeException('Rate-limit IP state is invalid.');
        }
    }
    return $state;
}

/** Atomically replace the state file while the caller holds the global lock. */
function rate_write_state(string $directory, string $stateFile, array $state): void {
    try {
        $json = json_encode($state, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        $suffix = bin2hex(random_bytes(12));
    } catch (Throwable $e) {
        throw new RuntimeException('Rate-limit state could not be encoded.', 0, $e);
    }
    if (!is_string($json) || strlen($json) > Z2O_RATE_STATE_MAX_BYTES) {
        throw new RuntimeException('Rate-limit state exceeds its safety bound.');
    }
    $temporary = $directory . '/state.' . $suffix . '.tmp';
    $handle = @fopen($temporary, 'x+b');
    if ($handle === false) {
        throw new RuntimeException('Rate-limit temporary state file cannot be created.');
    }
    $closed = false;
    try {
        @chmod($temporary, 0600);
        $offset = 0;
        $length = strlen($json);
        while ($offset < $length) {
            $written = @fwrite($handle, substr($json, $offset));
            if (!is_int($written) || $written <= 0) {
                throw new RuntimeException('Rate-limit state write failed.');
            }
            $offset += $written;
        }
        if (!@fflush($handle)) {
            throw new RuntimeException('Rate-limit state flush failed.');
        }
        if (function_exists('fsync') && !@fsync($handle)) {
            throw new RuntimeException('Rate-limit state sync failed.');
        }
        @fclose($handle);
        $closed = true;
        if (!@rename($temporary, $stateFile)) {
            throw new RuntimeException('Rate-limit state replacement failed.');
        }
        @chmod($stateFile, 0600);
        clearstatcache(true, $stateFile);
        $permissions = @fileperms($stateFile);
        if ($permissions === false || (($permissions & 0077) !== 0) || is_link($stateFile)) {
            throw new RuntimeException('Rate-limit state file permissions are unsafe.');
        }
    } finally {
        if (!$closed && is_resource($handle)) @fclose($handle);
        if (is_file($temporary) && !is_link($temporary)) @unlink($temporary);
    }
}

/**
 * Atomically admit one valid mail attempt under the per-IP and shared windows.
 * Admission is persisted before mail() and is intentionally not rolled back if
 * the transport fails, preventing retry storms from bypassing the budget.
 */
function rate_limit_admit(
    string $ip,
    string $recipient,
    string $directory,
    int $now,
    int $ipCooldown,
    array $windows
): array {
    if ($now < 0 || $ipCooldown < 1 || !$windows) {
        throw new RuntimeException('Rate-limit policy is invalid.');
    }
    $maxWindow = 0;
    foreach ($windows as $window) {
        $seconds = $window['seconds'] ?? null;
        $limit = $window['limit'] ?? null;
        if (!is_int($seconds) || !is_int($limit) || $seconds < 1 || $limit < 1) {
            throw new RuntimeException('Rate-limit window is invalid.');
        }
        $maxWindow = max($maxWindow, $seconds);
    }

    $directory = rate_secure_directory($directory);
    $lockFile = $directory . '/state.lock';
    $stateFile = $directory . '/state.json';
    if (is_link($lockFile)) {
        throw new RuntimeException('Rate-limit lock file must not be a symlink.');
    }
    $lock = @fopen($lockFile, 'c+b');
    if ($lock === false) {
        throw new RuntimeException('Rate-limit lock cannot be opened.');
    }
    @chmod($lockFile, 0600);
    clearstatcache(true, $lockFile);
    $lockPermissions = @fileperms($lockFile);
    if (is_link($lockFile) || $lockPermissions === false || (($lockPermissions & 0077) !== 0)) {
        @fclose($lock);
        throw new RuntimeException('Rate-limit lock permissions are unsafe.');
    }
    if (!@flock($lock, LOCK_EX)) {
        @fclose($lock);
        throw new RuntimeException('Rate-limit lock cannot be acquired.');
    }

    try {
        $ipSecret = rate_ip_secret($directory);
        $namespace = hash_hmac('sha256', $recipient, $ipSecret);
        $state = rate_read_state($stateFile, $namespace);
        $oldestAllowed = $now - $maxWindow;
        $attempts = [];
        foreach ($state['attempts'] as $timestamp) {
            if ($timestamp > $oldestAllowed) $attempts[] = $timestamp;
        }
        sort($attempts, SORT_NUMERIC);

        $ips = [];
        foreach ($state['ips'] as $key => $timestamp) {
            if (($now - $timestamp) < $ipCooldown) $ips[$key] = $timestamp;
        }

        $ipKey = hash_hmac('sha256', $ip, $ipSecret);
        $retryAfter = 0;
        $scope = '';
        if (isset($ips[$ipKey])) {
            $retryAfter = max($retryAfter, $ips[$ipKey] + $ipCooldown - $now);
            $scope = 'ip';
        }
        foreach ($windows as $window) {
            $windowAttempts = [];
            $cutoff = $now - $window['seconds'];
            foreach ($attempts as $timestamp) {
                if ($timestamp > $cutoff) $windowAttempts[] = $timestamp;
            }
            if (count($windowAttempts) >= $window['limit']) {
                $wait = $windowAttempts[0] + $window['seconds'] - $now;
                if ($wait > $retryAfter) {
                    $retryAfter = $wait;
                    $scope = 'global';
                }
            }
        }
        if ($retryAfter > 0) {
            return ['allowed' => false, 'retryAfter' => max(1, $retryAfter), 'scope' => $scope];
        }

        $attempts[] = $now;
        $ips[$ipKey] = $now;
        ksort($ips, SORT_STRING);
        $state['attempts'] = $attempts;
        $state['ips'] = $ips;
        rate_write_state($directory, $stateFile, $state);
        return ['allowed' => true, 'retryAfter' => 0, 'scope' => ''];
    } finally {
        @flock($lock, LOCK_UN);
        @fclose($lock);
    }
}

/* Test harnesses can load the real rate-limit functions without handling HTTP. */
if (defined('Z2O_LIBRARY_ONLY') && Z2O_LIBRARY_ONLY === true) return;

/* --------------------------- request gatekeeping -------------------------- */
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(false, msg('طريقة الطلب غير مدعومة.', 'Unsupported request method.'), 405);
}

/* Browser-side CSRF defense; non-browser clients that omit these hints still
   pass through the normal validation, honeypot, and atomic rate budgets. */
$fetchSite = strtolower(trim((string) ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '')));
if ($fetchSite === 'cross-site') {
    respond(false, msg('مصدر الطلب غير مسموح.', 'Cross-site submissions are not allowed.'), 403);
}
$origin = trim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
if ($origin !== '') {
    $allowedOrigins = $ALLOWED_ORIGINS;
    $testOrigin = getenv('Z2O_TEST_ALLOWED_ORIGIN');
    if (PHP_SAPI === 'cli-server' && is_string($testOrigin) && $testOrigin !== '') {
        $allowedOrigins[] = $testOrigin;
    }
    $normalizedOrigin = normalize_origin($origin);
    $originAllowed = false;
    if (is_string($normalizedOrigin)) {
        foreach ($allowedOrigins as $allowedOrigin) {
            $normalizedAllowed = normalize_origin($allowedOrigin);
            if (is_string($normalizedAllowed) && hash_equals($normalizedAllowed, $normalizedOrigin)) {
                $originAllowed = true;
                break;
            }
        }
    }
    if (!$originAllowed) {
        respond(false, msg('مصدر الطلب غير مسموح.', 'Cross-origin submissions are not allowed.'), 403);
    }
}

$len = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($len > $MAX_POST) {
    respond(false, msg('حجم الطلب كبير جدًا.', 'Request body is too large.'), 413);
}

$in = $_POST;
if (!$in) {                                     // allow a bounded JSON body too
    $contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
    $mediaType = trim(explode(';', $contentType, 2)[0]);
    if ($mediaType !== 'application/json') {
        respond(false, msg('نوع البيانات غير مدعوم.', 'Unsupported content type.'), 415);
    }
    $rawResult = @file_get_contents('php://input', false, null, 0, $MAX_POST + 1);
    if (!is_string($rawResult)) {
        respond(false, msg('تعذّرت قراءة الطلب.', 'The request body could not be read.'), 400);
    }
    if (strlen($rawResult) > $MAX_POST) {
        respond(false, msg('حجم الطلب كبير جدًا.', 'Request body is too large.'), 413);
    }
    try {
        $decoded = json_decode($rawResult, true, 16, JSON_THROW_ON_ERROR);
        if (is_array($decoded)) $in = $decoded;
    } catch (Throwable $e) {
        respond(false, msg('صيغة JSON غير صالحة.', 'Invalid JSON body.'), 400);
    }
}
if (!is_array($in) || !$in) {
    respond(false, msg('لم تصل أي بيانات.', 'No data received.'), 400);
}
if (count($in) > 16) {
    respond(false, msg('عدد الحقول غير صالح.', 'Too many request fields.'), 400);
}

/* every value must be valid UTF-8 before we touch it */
foreach ($in as $v) {
    if (!is_string($v)) {
        respond(false, msg('صيغة الحقول غير صالحة.', 'Invalid request field shape.'), 400);
    }
    if (!valid_utf8($v)) {
        respond(false, msg('ترميز البيانات غير صالح.', 'Invalid character encoding.'), 400);
    }
}

$LANG = field($in, 'lang') === 'en' ? 'en' : 'ar';

/* honeypot — bots fill it, humans never see it. Pretend success, send nothing. */
if (trim(field($in, 'website')) !== '') {
    respond(true, msg('تم استلام طلبك.', 'Your request was received.'));
}

$remoteAddress = trim((string) ($_SERVER['REMOTE_ADDR'] ?? ''));
$ip = filter_var($remoteAddress, FILTER_VALIDATE_IP) !== false ? $remoteAddress : 'unknown';

/* ------------------------------- validation ------------------------------- */
$errors = [];

$name = no_header_injection(clean_text(field($in, 'name')));
if (mb_len($name) < 2 || mb_len($name) > 100) {
    $errors[] = msg('الاسم يجب أن يكون بين 2 و100 حرف.', 'Name must be between 2 and 100 characters.');
}

$phoneRaw = ascii_digits(clean_text(field($in, 'phone')));
$phoneNorm = null;
$p = preg_replace('/[^\\d+]/', '', str_replace([' ', '-', '(', ')', '.'], '', $phoneRaw));
if (is_string($p)) {
    if (strpos($p, '00966') === 0)                 $p = '+' . substr($p, 2);
    elseif (strpos($p, '966') === 0)               $p = '+' . $p;
    if (preg_match('/^0(5\\d{8})$/', $p, $m))      $phoneNorm = '+966' . $m[1];
    elseif (preg_match('/^\\+966(5\\d{8})$/', $p, $m)) $phoneNorm = '+966' . $m[1];
}
if ($phoneNorm === null) {
    $errors[] = msg('رقم الجوال غير صحيح. استخدم صيغة 05XXXXXXXX أو +9665XXXXXXXX.',
                    'Invalid mobile number. Use 05XXXXXXXX or +9665XXXXXXXX.');
}

$emailRaw = no_header_injection(clean_text(field($in, 'email')));
$email = null;
if ($emailRaw !== '') {
    if (strlen($emailRaw) > 254 || !filter_var($emailRaw, FILTER_VALIDATE_EMAIL)) {
        $errors[] = msg('صيغة البريد الإلكتروني غير صحيحة.', 'Invalid email address.');
    } else {
        $email = $emailRaw;
    }
}

$details = clean_text(field($in, 'details'));
if (mb_len($details) < 10 || mb_len($details) > 5000) {
    $errors[] = msg('تفاصيل الحالة يجب أن تكون بين 10 و5000 حرف.',
                    'Case details must be between 10 and 5000 characters.');
}

/* strict whitelist — a forged <option> value is rejected, not just "not empty" */
$picked = [];
foreach (['urgency', 'device', 'issue', 'tried'] as $key) {
    $val = clean_text(field($in, $key));
    if (!in_array($val, $ALLOWED[$key], true)) {
        $errors[] = msg('قيمة غير مسموحة في الحقل: ' . $key, 'Invalid value for field: ' . $key);
        $picked[$key] = '';
    } else {
        $picked[$key] = $val;
    }
}

if ($errors) {
    respond(false, implode(' ', $errors), 422);
}

/* Every fully valid attempt consumes both budgets before any mail side effect. */
try {
    $rate = rate_limit_admit(
        $ip,
        $TO_EMAIL,
        rate_state_directory($TO_EMAIL),
        time(),
        $IP_COOLDOWN_SECONDS,
        $MAIL_RATE_WINDOWS
    );
} catch (Throwable $e) {
    error_log('Contact-form rate limiter unavailable: ' . $e->getMessage());
    header('Retry-After: 60');
    respond(false, msg('الخدمة مشغولة مؤقتًا. الرجاء المحاولة لاحقًا أو التواصل عبر واتساب.',
                       'The service is temporarily busy. Please try later or contact us on WhatsApp.'), 503);
}
if (!$rate['allowed']) {
    $wait = (int) $rate['retryAfter'];
    header('Retry-After: ' . $wait);
    respond(false, msg("تم بلوغ حد الإرسال الآمن. الرجاء المحاولة بعد {$wait} ثانية.",
                       "The safe submission limit was reached. Please try again in {$wait}s."), 429);
}

/* --------------------------- compose the email ---------------------------- */
$isEmergency = in_array($picked['urgency'], $EMERGENCY, true);

$labels = $LANG === 'en'
    ? ['name' => 'Name', 'phone' => 'Mobile', 'email' => 'Email', 'urgency' => 'Urgency',
       'device' => 'Device', 'issue' => 'Issue', 'tried' => 'Tried software', 'details' => 'Details',
       'meta' => 'Submission', 'page' => 'Page language', 'time' => 'Time',
       'none' => '(not provided)']
    : ['name' => 'الاسم', 'phone' => 'الجوال', 'email' => 'البريد', 'urgency' => 'الاستعجال',
       'device' => 'نوع الجهاز', 'issue' => 'نوع المشكلة', 'tried' => 'جرّب برامج استرجاع', 'details' => 'التفاصيل',
       'meta' => 'بيانات الإرسال', 'page' => 'لغة الصفحة', 'time' => 'الوقت',
       'none' => '(غير مذكور)'];

$subject = ($isEmergency ? '🚨 ' : '')
    . msg('طلب استعادة بيانات', 'Data recovery request')
    . ' — ' . $picked['device'] . ' — ' . $name;

try {
    $when = (new DateTime('now', new DateTimeZone('Asia/Riyadh')))->format('Y-m-d H:i');
} catch (Throwable $e) {
    $when = gmdate('Y-m-d H:i') . ' UTC';
}

$lines = [
    $labels['name']    . ': ' . $name,
    $labels['phone']   . ': ' . $phoneNorm,
    $labels['email']   . ': ' . ($email ?? $labels['none']),
    $labels['urgency'] . ': ' . $picked['urgency'] . ($isEmergency ? ' 🚨' : ''),
    $labels['device']  . ': ' . $picked['device'],
    $labels['issue']   . ': ' . $picked['issue'],
    $labels['tried']   . ': ' . $picked['tried'],
    '',
    str_repeat('-', 40),
    $labels['details'] . ':',
    $details,
    str_repeat('-', 40),
    '',
    $labels['meta'] . ':',
    '  ' . $labels['page'] . ': ' . $LANG,
    '  ' . $labels['time'] . ': ' . $when . ' (Asia/Riyadh)',
];
$body = chunk_split(base64_encode(implode("\\r\\n", $lines)), 76, "\\r\\n");

$headers = [
    'From: ' . encode_display_name($FROM_NAME) . ' <' . $FROM_EMAIL . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
];
if ($email !== null) {
    // Reply straight to the customer when they gave an address
    array_splice($headers, 1, 0, ['Reply-To: ' . encode_display_name($name) . ' <' . $email . '>']);
}
if ($isEmergency) {
    $headers[] = 'X-Priority: 1 (Highest)';
    $headers[] = 'Importance: High';
}

$headerStr = implode("\\r\\n", $headers);
$encSubject = encode_header($subject);

$sent = @mail($TO_EMAIL, $encSubject, $body, $headerStr, '-f' . $FROM_EMAIL);
if (!$sent) {                                  // some hosts reject the -f switch
    $sent = @mail($TO_EMAIL, $encSubject, $body, $headerStr);
}

if (!$sent) {
    respond(false, msg('تعذّر إرسال الرسالة حاليًا. الرجاء التواصل عبر واتساب.',
                       'The message could not be sent right now. Please reach us on WhatsApp.'), 500);
}

respond(true, msg('تم استلام طلبك. سنعود إليك بأسرع وقت خلال ساعات العمل.',
                  'Your request was received. We will get back to you shortly during working hours.'));
`;
}

/* ---------- small helpers ---------- */
function pad(n) { return String(n).padStart(2, "0"); }
function shortName(lang, s) { return ui[lang].serviceNames[s.slug]; }
/* اسم القسم القصير لمؤشّر جانب الصفحة (main.js) — انظر ui.rail في site.js. */
const rail = (lang, key) => ` data-rail="${esc(ui[lang].rail[key])}"`;

function sectionHead(eyebrow, titleId, title, noteStrong, note) {
  const noteBlock = noteStrong
    ? `<div class="section-head__note"><p class="note-strong">${esc(noteStrong)}</p>${note ? `<p class="note">${esc(note)}</p>` : ""}</div>`
    : "";
  return `<div class="section-head">
          <div class="section-head__main">
            <p class="eyebrow eyebrow--accent">${esc(eyebrow)}</p>
            <h2 class="section-title" id="${titleId}">${esc(title)}</h2>
          </div>
          ${noteBlock}
        </div>`;
}
function faqRow(f, i, ns = "faq") {
  // `ns` يفصل معرّفات كل أكورديون: صفحة فيها أكورديونان بمعرّفات متطابقة
  // تكسر aria-controls وتجعل قارئ الشاشة يفتح الإجابة الخطأ.
  const qId = `${ns}-q-${i + 1}`;
  const aId = `${ns}-a-${i + 1}`;
  // No `hidden` in the static markup: without JS the answers stay readable.
  // main.js collapses them and manages `hidden`/aria once JS is available.
  // The trigger sits inside a heading (WAI-ARIA accordion pattern), which also
  // exposes the questions to search/answer engines scanning the outline.
  return `<div class="faq-row">
              <h3 class="faq-row__h">
              <button class="faq-row__q" type="button" id="${qId}" aria-expanded="false" aria-controls="${aId}">
                <span class="faq-row__num" dir="ltr">${pad(i + 1)}</span>
                <span class="faq-row__text">${esc(f.q)}</span>
                <span class="faq-row__icon" aria-hidden="true"></span>
              </button>
              </h3>
              <div class="faq-row__a" id="${aId}" role="region" aria-labelledby="${qId}"><p>${esc(f.a)}</p></div>
            </div>`;
}
/* The homepage list is rendered from config.serviceOrder, not from the object's
   key order, so it can never disagree with the service pages about sequence.
   Both directions throw, and that is the point: the previous hand-written array
   carried six rows for eight pages, so ssd-nvme.html and after-format.html sat
   on the site with no link from the homepage at all — no error, no output, two
   pages reachable only from the sitemap and the drawer. A row pointing at a
   slug with no page is the same defect facing the other way: a 404 in the most
   prominent list on the site. */
function serviceRows(lang, rows) {
  const slugs = new Set(services.map((service) => service.slug));
  const missing = config.serviceOrder.filter((slug) => !rows[slug]);
  const dangling = Object.keys(rows).filter((slug) => !slugs.has(slug));
  if (missing.length || dangling.length) {
    throw new Error(
      [
        missing.length && `Homepage rows missing for: ${missing.join(", ")}. ` +
          "Add each to home.<lang>.services.rows in build/site.js, or drop it from config.serviceOrder.",
        dangling.length && `Homepage rows point at slugs with no service page: ${dangling.join(", ")}.`,
      ].filter(Boolean).join("\n")
    );
  }
  return config.serviceOrder
    .map((slug, i) => serviceRow(lang, Object.assign({}, rows[slug], { link: slug }), i))
    .join("\n          ");
}

/* .service__body is a <div>, not a <span>: an <h3> may not be a child of a
   <span>, and the W3C validator reported it eight times — once per service
   card. The class carries display:flex either way, so nothing moves. */
/* ---------- Trust wall: four rows drifting in alternating directions ----------
   CSS only. A marquee driven by JavaScript costs a rAF loop for the whole time
   the section is on screen; `transform: translate3d` on an infinite keyframe
   runs on the compositor and costs the main thread nothing — which matters on a
   page whose TBT the audit already flagged.

   Each row prints its logos twice and the animation travels exactly -50%, so
   the second copy lands where the first began and the seam never shows. The
   duplicate carries aria-hidden: a screen reader should hear each name once.

   Alternating direction row to row is the point of the effect — four rows all
   sliding the same way reads as one sheet moving, not as a wall of logos.

   Rows are cut from one ordered list rather than four hand-kept ones, so adding
   a logo never means rebalancing four arrays by hand. */
function trustWall(lang, head) {
  const t = ui[lang];
  /* محور دراسات الحالة يعرض الجدار نفسه بعنوان المستند «عملاء سبق التعاون
     معهم»؛ الملاحظة تبقى واحدة. */
  const tw = { ...t.trustWall, ...(head || {}) };
  const rows = 4;
  const perRow = Math.ceil(trustLogos.length / rows);
  const cells = (items, hidden) => items.map((logo) => `<li class="tw__item">
                <picture>
                  <source srcset="${asset(`assets/img/trust/${logo.slug}.avif`)}" type="image/avif">
                  <img class="tw__logo" src="${asset(`assets/img/trust/${logo.slug}.webp`)}"
                       width="300" height="150" loading="lazy" decoding="async"
                       alt="${hidden ? "" : esc(logo[lang])}">
                </picture>
              </li>`).join("\n              ");

  const lanes = Array.from({ length: rows }, (_, i) => {
    const items = trustLogos.slice(i * perRow, (i + 1) * perRow);
    if (!items.length) return "";
    /* ثلاث نسخ لا اثنتان. نسختان تكفيان فقط إذا كانت النسخة الواحدة أعرض
       من الشاشة؛ عشرة شعارات تبلغ نحو 1800 بكسل وشاشة 1920 أوسع منها، فتصل
       الحركة إلى ‎-50%‎ ويبقى فراغ في اليمين — وهو «نهاية السلسلة» التي
       تُرى. بثلاث نسخ والحركة ‎-33.333%‎ يبقى خلف المرئي نسختان دائمًا. */
    return `
        <div class="tw__row tw__row--${i % 2 ? "rtl" : "ltr"}">
          <ul class="tw__track">
              ${cells(items, false)}
          </ul>
          <ul class="tw__track" aria-hidden="true">
              ${cells(items, true)}
          </ul>
          <ul class="tw__track" aria-hidden="true">
              ${cells(items, true)}
          </ul>
        </div>`;
  }).join("");

  return `
    <section class="section section--light trust-wall" aria-labelledby="trust-title"${rail(lang, "clients")}>
      <div class="container">
        ${sectionHead(tw.eyebrow, "trust-title", tw.title, tw.note, "")}
      </div>
      <div class="tw" role="group" aria-label="${esc(tw.title)}">${lanes}
      </div>
    </section>
`;
}

function serviceRow(lang, r, i) {
  const href = r.link ? serviceHref(lang, r.link) : "#contact";
  return `<li class="service">
            <a class="service__link" href="${href}" aria-label="${esc(r.t)}">
              <span class="service__index" dir="ltr">${pad(i + 1)}</span>
              <div class="service__body">
                <h3 class="service__title">${esc(r.t)}</h3>
                <span class="service__desc">${esc(r.d)}</span>
              </div>
              <span class="service__tags" dir="ltr">${esc(r.tags)}</span>
              <span class="service__arrow" aria-hidden="true">${fwd(lang)}</span>
            </a>
          </li>`;
}


/* ==========================================================================
   About page — /about.html

   Built from the same vocabulary every other page uses (`section-head`,
   `cases`, `how`, `devices`, `checklist`, `faq__rows`, `service`), so it
   inherits the responsive rules, the dark-band contrast fixes and the reveal
   behaviour without a single bespoke component. Bands alternate light/dark
   from the helper below rather than by hand, which is what keeps a fourteen
   section page from drifting into two dark bands in a row.
   ========================================================================== */
function aboutSection(tone, id, head, body) {
  return `
      <section class="section section--${tone}" aria-labelledby="${id}">
        <div class="container">
          ${head}
          ${body}
        </div>
      </section>`;
}

/** Numbered cards — the `.cases` grid, same as the service expansion blocks. */
function aboutCards(items) {
  return `<ul class="cases">
            ${items.map((x, n) => `<li class="case-card"><span class="case-card__num" dir="ltr">${pad(n + 1)}</span><h3 class="case-card__title">${esc(x.t)}</h3><p class="case-card__text">${esc(x.b)}</p></li>`).join("\n            ")}
          </ul>`;
}

/** Un-numbered cards — used where a count would imply an order that is not real. */
function aboutNotes(items) {
  return `<ul class="devices">
            ${items.map((x) => `<li class="device"><h3 class="device__t">${esc(x.t)}</h3><p class="device__b">${esc(x.b)}</p></li>`).join("\n            ")}
          </ul>`;
}

function aboutProse(paras, quote) {
  const q = quote ? `\n          <p class="pullquote">${esc(quote)}</p>` : "";
  return `<div class="prose-block">${paras.map((x) => `<p class="prose-block__p">${esc(x)}</p>`).join("\n            ")}</div>${q}`;
}

function aboutPage(lang) {
  const t = ui[lang];
  const a = about[lang];

  /* The service list is keyed by slug and validated both ways: a slug here with
     no service, or a service with no entry, fails the build. Two hand-kept
     lists of the same eight services drift, and the drift ships as a card
     describing one service and linking to another. */
  const slugs = Object.keys(a.fields.rows);
  for (const slug of slugs) {
    if (!services.some((s) => s.slug === slug)) {
      throw new Error(`about.js fields.rows has "${slug}", which is not a service`);
    }
  }
  for (const s of services) {
    if (!a.fields.rows[s.slug]) {
      throw new Error(`about.js fields.rows is missing service "${s.slug}" (${lang})`);
    }
  }

  const schemas = [
    localBusiness(lang),
    {
      "@type": "AboutPage",
      "@id": absAbout(lang),
      url: absAbout(lang),
      name: a.metaTitle,
      description: a.metaDesc,
      inLanguage: lang,
      isPartOf: { "@id": BASE + "/#website" },
      about: { "@id": BASE + "/#business" },
      publisher: { "@id": BASE + "/#business" }
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: absHome(lang) },
        { "@type": "ListItem", position: 2, name: a.breadcrumb, item: absAbout(lang) }
      ]
    },
    faqPage(a.faq.items)
  ];

  let html = docStart({
    lang, title: a.metaTitle, desc: a.metaDesc,
    canonical: absAbout(lang), altAr: absAbout("ar"), altEn: absAbout("en"), schemas
  });
  html += header(lang);

  html += `
    <main id="main">
      <section class="hero svc-hero section--accent" aria-labelledby="about-hero-title">
        <div class="container">
          <nav class="breadcrumb" aria-label="breadcrumb">
            <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
            <span aria-current="page">${esc(a.breadcrumb)}</span>
          </nav>
          <div class="hero__copy">
            <p class="eyebrow eyebrow--accent">${esc(a.hero.eyebrow)}</p>
            <h1 class="hero__title" id="about-hero-title">${esc(a.hero.title)}</h1>
            ${a.hero.paras.map((x) => `<p class="hero__lead">${esc(x)}</p>`).join("\n            ")}
            <p class="reassure">${esc(a.hero.trust)}</p>
            <div class="hero__cta">
              <a class="btn btn--accent" href="${contactUrl(lang)}">${esc(a.hero.ctaPrimary)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a>
              <a class="btn btn--ghost" href="${homeUrl(lang)}#process">${esc(a.hero.ctaSecondary)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a>
            </div>
            <p class="hero__note">${esc(a.hero.note)}</p>
          </div>
        </div>
      </section>
`;

  html += aboutSection("light", "ab-story",
    sectionHead(a.story.eyebrow, "ab-story", a.story.title, "", ""),
    aboutProse(a.story.paras, a.story.quote));

  html += aboutSection("dark", "ab-who",
    sectionHead(a.who.eyebrow, "ab-who", a.who.title, "", ""),
    aboutProse(a.who.paras));

  html += aboutSection("light", "ab-mission",
    sectionHead(a.mission.eyebrow, "ab-mission", a.mission.title, "", ""),
    aboutProse(a.mission.paras));

  html += aboutSection("dark", "ab-method",
    sectionHead(a.method.eyebrow, "ab-method", a.method.title, "", ""),
    aboutCards(a.method.items));

  /* Reuses `serviceRow`, so these rows look and behave exactly like the list on
     the home page and inherit its link affordance. */
  html += aboutSection("light", "ab-fields",
    sectionHead(a.fields.eyebrow, "ab-fields", a.fields.title, a.fields.lead, ""),
    `<ul class="services">
            ${config.serviceOrder.map((slug, i) => {
              const s = services.find((x) => x.slug === slug);
              return serviceRow(lang, { t: s[lang].title, d: a.fields.rows[slug], tags: s.tags || "", link: slug }, i);
            }).join("\n            ")}
          </ul>`);

  html += aboutSection("dark", "ab-process",
    sectionHead(a.process.eyebrow, "ab-process", a.process.title, "", ""),
    `<ol class="how">
            ${a.process.items.map((x, n) => `<li class="how__step"><span class="how__n" dir="ltr">${pad(n + 1)}</span><div><h3 class="how__t">${esc(x.t)}</h3><p class="how__b">${esc(x.b)}</p></div></li>`).join("\n            ")}
          </ol>
          <p class="section-foot"><a class="btn btn--ghost" href="${homeUrl(lang)}#process">${esc(a.process.cta)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a></p>`);

  html += aboutSection("light", "ab-privacy",
    sectionHead(a.privacy.eyebrow, "ab-privacy", a.privacy.title, "", ""),
    `${aboutProse(a.privacy.paras)}
          <ul class="checklist">
            ${a.privacy.points.map((x) => `<li class="checklist__item">${esc(x)}</li>`).join("\n            ")}
          </ul>
          <p class="section-foot"><a class="btn btn--ghost" href="${privacyUrl(lang)}">${esc(a.privacy.cta)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a></p>`);

  html += aboutSection("dark", "ab-audience",
    sectionHead(a.audience.eyebrow, "ab-audience", a.audience.title, "", ""),
    `${aboutNotes(a.audience.items)}
          <p class="section-foot">${esc(a.audience.closing)}</p>`);

  html += aboutSection("light", "ab-expect",
    sectionHead(a.expect.eyebrow, "ab-expect", a.expect.title, "", ""),
    `<h3 class="case-out__h">${esc(a.expect.canLabel)}</h3>
          <ul class="checklist">
            ${a.expect.can.map((x) => `<li class="checklist__item">${esc(x)}</li>`).join("\n            ")}
          </ul>
          <h3 class="case-out__h">${esc(a.expect.cannotLabel)}</h3>
          <ul class="checklist checklist--avoid">
            ${a.expect.cannot.map((x) => `<li class="checklist__item">${esc(x)}</li>`).join("\n            ")}
          </ul>
          <p class="pullquote">${esc(a.expect.quote)}</p>`);

  html += aboutSection("dark", "ab-experience",
    sectionHead(a.experience.eyebrow, "ab-experience", a.experience.title, "", ""),
    `${aboutProse(a.experience.paras)}
          <p class="cs-all"><a href="${csUrl(lang)}">${esc(csHub[lang].portalLink)} <span aria-hidden="true">${fwd(lang)}</span></a></p>`);

  html += trustWall(lang);

  html += aboutSection("dark", "ab-team",
    sectionHead(a.team.eyebrow, "ab-team", a.team.title, "", ""),
    `${aboutProse(a.team.paras)}
          ${aboutNotes(a.team.items)}`);

  html += aboutSection("light", "ab-values",
    sectionHead(a.values.eyebrow, "ab-values", a.values.title, "", ""),
    aboutNotes(a.values.items));

  html += aboutSection("dark", "ab-faq",
    sectionHead(a.faq.eyebrow, "ab-faq", a.faq.title, "", ""),
    `<div class="faq__rows">
            ${a.faq.items.map((f, i) => faqRow(f, i, "abfaq")).join("\n            ")}
          </div>`);

  html += `
      <section class="section section--accent" aria-labelledby="ab-cta"${rail(lang, "next")}>
        <div class="container">
          ${sectionHead(a.cta.eyebrow, "ab-cta", a.cta.title, "", "")}
          <div class="prose-block"><p class="prose-block__p">${esc(a.cta.body)}</p></div>
          <div class="hero__cta">
            <a class="btn btn--dark" href="${contactUrl(lang)}">${esc(a.cta.primary)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a>
            <a class="btn btn--ghost" href="${wa()}" target="_blank" rel="noopener">${esc(a.cta.secondary)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a>
          </div>
          <aside class="warn-box">
            <p class="warn-box__label">${esc(t.dangerLabel)}</p>
            <p class="warn-box__body">${esc(a.cta.warn)}</p>
          </aside>
          <p class="reassure">${esc(a.cta.trust)}</p>
        </div>
      </section>
    </main>`;

  html += footer(lang);
  html += docEnd();
  return html;
}


/* ==========================================================================
   FAQ page — /faq.html

   99 answers carry inline link tokens ([[svc:hdd|…]]). `faqLink` resolves them
   against the real service, city, article and page lists and throws on an
   unknown target, so renaming a service or deleting an article fails the build
   instead of shipping a dead link inside an answer. Everything outside a token
   is escaped normally — the tokens are the only markup an answer may produce.
   ========================================================================== */
const FAQ_TOKEN = /\[\[(svc|city|art|page|faq):([a-z0-9-]+)\|([^\]]+)\]\]/g;

function faqResolve(lang, kind, target) {
  if (kind === "svc") {
    if (!services.some((s) => s.slug === target)) throw new Error(`faq link → unknown service "${target}"`);
    return serviceHref(lang, target);
  }
  if (kind === "city") {
    if (!cities.some((c) => c.slug === target)) throw new Error(`faq link → unknown city "${target}"`);
    return cityUrl(lang, target);
  }
  if (kind === "art") {
    if (!posts.some((x) => x.slug === target)) throw new Error(`faq link → unknown article "${target}"`);
    return postUrl(lang, target);
  }
  if (kind === "page") {
    const pages = { contact: contactUrl, privacy: privacyUrl, about: aboutUrl, home: homeUrl };
    if (!pages[target]) throw new Error(`faq link → unknown page "${target}"`);
    return pages[target](lang);
  }
  // Same page, another group.
  if (!faqContent[lang].groups.some((g) => g.id === target)) throw new Error(`faq link → unknown group "${target}"`);
  return `${faqUrl(lang)}#${target}`;
}

/** Answer → HTML, with the tokens turned into anchors. */
function faqAnswer(lang, text) {
  let out = "";
  let last = 0;
  FAQ_TOKEN.lastIndex = 0;
  let m;
  while ((m = FAQ_TOKEN.exec(text)) !== null) {
    out += esc(text.slice(last, m.index));
    out += `<a href="${faqResolve(lang, m[1], m[2])}">${esc(m[3])}</a>`;
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}

/** Answer → plain text, for JSON-LD and for the search index. */
function faqPlain(text) {
  return text.replace(FAQ_TOKEN, "$3");
}

function faqRowHtml(lang, item, groupId) {
  const rid = `faq-${item.id}`;
  return `<div class="faq-row" data-faq-item data-q="${esc((item.q + " " + faqPlain(item.a)).toLowerCase())}">
              <h3 class="faq-row__h">
                <button class="faq-row__q" type="button" aria-expanded="false" aria-controls="${rid}" id="${rid}-b">
                  <span class="faq-row__text">${esc(item.q)}</span>
                  <span class="faq-row__icon" aria-hidden="true"></span>
                </button>
              </h3>
              <div class="faq-row__a" id="${rid}" role="region" aria-labelledby="${rid}-b">
                <p>${faqAnswer(lang, item.a)}</p>
              </div>
            </div>`;
}

function faqRenderPage(lang) {
  const t = ui[lang];
  const f = faqContent[lang];
  const all = f.groups.flatMap((g) => g.items);
  const top = all.filter((x) => x.top);

  const schemas = [
    localBusiness(lang),
    webPage(lang, absFaq(lang), f.metaTitle, f.metaDesc),
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: absHome(lang) },
        { "@type": "ListItem", position: 2, name: f.breadcrumb, item: absFaq(lang) }
      ]
    },
    faqPage(all.map((x) => ({ q: x.q, a: faqPlain(x.a) })))
  ];

  let html = docStart({
    lang, title: f.metaTitle, desc: f.metaDesc,
    canonical: absFaq(lang), altAr: absFaq("ar"), altEn: absFaq("en"), schemas
  });
  html += header(lang);

  html += `
    <main id="main">
      <section class="hero svc-hero section--accent" aria-labelledby="faq-hero-title">
        <div class="container">
          <nav class="breadcrumb" aria-label="breadcrumb">
            <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
            <span aria-current="page">${esc(f.breadcrumb)}</span>
          </nav>
          <div class="hero__copy">
            <p class="eyebrow eyebrow--accent">${esc(f.hero.eyebrow)}</p>
            <h1 class="hero__title" id="faq-hero-title">${esc(f.hero.title)}</h1>
            ${f.hero.paras.map((x) => `<p class="hero__lead">${esc(x)}</p>`).join("\n            ")}
          </div>
          <aside class="warn-box faq-alert">
            <p class="warn-box__label">${esc(t.dangerLabel)}</p>
            <p class="warn-box__body">${esc(f.alert.text)}</p>
            <p><a class="btn btn--accent" href="${contactUrl(lang)}">${esc(f.alert.cta)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a></p>
          </aside>
        </div>
      </section>

      <section class="section section--light faq-tools" aria-labelledby="faq-tools-t">
        <div class="container">
          <h2 class="sr-only" id="faq-tools-t">${esc(f.search.label)}</h2>
          <div class="faq-search">
            <label class="sr-only" for="faq-q">${esc(f.search.label)}</label>
            <input class="faq-search__input" id="faq-q" type="search" autocomplete="off"
                   placeholder="${esc(f.search.placeholder)}"
                   data-count="${esc(f.search.count)}" data-count-one="${esc(f.search.countOne)}">
            <button class="faq-search__clear" type="button" hidden>${esc(f.search.clear)}</button>
          </div>
          <p class="faq-search__status" role="status" aria-live="polite"></p>
          <nav class="faq-chips" aria-label="${esc(f.search.label)}">
            <a class="faq-chip is-on" href="#faq-groups" data-faq-chip="all">${esc(f.search.allLabel)}</a>
            ${f.groups.map((g) => `<a class="faq-chip" href="#${g.id}" data-faq-chip="${g.id}">${esc(g.nav)}</a>`).join("\n            ")}
          </nav>
          <div class="faq-empty" hidden>
            <p>${esc(f.search.empty)}</p>
            <p><a class="btn btn--accent" href="${contactUrl(lang)}">${esc(f.search.emptyCta)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a></p>
          </div>
        </div>
      </section>

      <section class="section section--dark" id="faq-top" aria-labelledby="faq-top-t" data-faq-top>
        <div class="container">
          ${sectionHead(f.topLabel, "faq-top-t", f.topLabel, f.topNote, "")}
          <div class="faq__rows">
            ${top.map((x) => faqRowHtml(lang, { ...x, id: x.id + "-top" }, "top")).join("\n            ")}
          </div>
        </div>
      </section>

      <div id="faq-groups">
${f.groups.map((g, i) => `
      <section class="section section--${i % 2 === 0 ? "light" : "dark"}" id="${g.id}" aria-labelledby="${g.id}-t" data-faq-group="${g.id}">
        <div class="container">
          ${sectionHead("", `${g.id}-t`, g.title, "", "")}
          <div class="faq__rows">
            ${g.items.map((x) => faqRowHtml(lang, x, g.id)).join("\n            ")}
          </div>
          <p class="section-foot"><a class="btn btn--ghost" href="${contactUrl(lang)}">${esc(f.groupCta)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a></p>
        </div>
      </section>`).join("")}
      </div>

      <section class="section section--accent" aria-labelledby="faq-cta-t"${rail(lang, "next")}>
        <div class="container">
          ${sectionHead(f.cta.eyebrow, "faq-cta-t", f.cta.title, "", "")}
          <div class="prose-block"><p class="prose-block__p">${esc(f.cta.body)}</p></div>
          <div class="hero__cta">
            <a class="btn btn--dark" href="${contactUrl(lang)}">${esc(f.cta.primary)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a>
            <a class="btn btn--ghost" href="${wa()}" target="_blank" rel="noopener">${esc(f.cta.secondary)}<span class="btn__ic" aria-hidden="true">${fwd(lang)}</span></a>
          </div>
          <aside class="warn-box">
            <p class="warn-box__label">${esc(t.dangerLabel)}</p>
            <p class="warn-box__body">${esc(f.cta.warn)}</p>
          </aside>
          <p class="reassure">${esc(f.cta.trust)}</p>
        </div>
      </section>
    </main>`;

  html += footer(lang);
  html += docEnd(["assets/js/faq.js"]);
  return html;
}

/* ---------- language-switch target injection ---------- */
function injectLangSwitch(html, targetUrl) {
  return html.split("__LANGSWITCH__").join(targetUrl);
}

/* ==========================================================================
   404 page.
   The audit's top finding was inbound links from the old site dying on a 404,
   and no Search Console export exists yet to map them all. Until it does, this
   page is the safety net: instead of a dead end it offers every service by the
   PROBLEM the visitor arrived with, so a lost link still converts. It is
   noindex (a 404 must never rank) but follow, so the links still pass crawl.
   ========================================================================== */
function notFoundPage(lang) {
  const t = ui[lang];
  const c = t.notFound;
  let html = docStart({
    lang, title: c.metaTitle, desc: c.metaDesc,
    canonical: BASE + langPrefix(lang) + "/404.html",
    altAr: BASE + "/404.html", altEn: BASE + "/en/404.html",
    schemas: [localBusiness(lang)], noindex: true
  });
  html += header(lang);
  html += `
  <main id="main">
    <section class="hero section--accent nf" aria-labelledby="nf-title">
      <div class="container nf__inner">
        <p class="nf__code" dir="ltr">${esc(c.code)}</p>
        <h1 class="hero__title" id="nf-title">${esc(c.title)}</h1>
        <p class="hero__lead">${esc(c.lead)}</p>
        <div class="hero__actions">
          <a class="btn btn--accent" href="${contactUrl(lang)}">${esc(t.sendCaseBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
          <a class="link-arrow" href="${wa()}" rel="noopener">${esc(t.whatsappBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
        </div>
        <p class="reassure">${esc(t.reassure)}</p>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="nf-svc">
      <div class="container">
        ${sectionHead(t.nav.services, "nf-svc", c.servicesLabel, "", "")}
        <ul class="services">
          ${config.serviceOrder.map((slug, i) => `<li class="service">
            <a class="service__link" href="${serviceHref(lang, slug)}">
              <span class="service__index" dir="ltr">${pad(i + 1)}</span>
              <span class="service__body"><h3 class="service__title">${esc(t.serviceNames[slug])}</h3></span>
              <span class="service__arrow" aria-hidden="true">${fwd(lang)}</span>
            </a>
          </li>`).join("\n          ")}
        </ul>
      </div>
    </section>
  </main>`;
  html += footer(lang);
  html += docEnd();
  return html;
}

/* ==========================================================================
   City landing pages.
   The keyword sheet carries a geographic cluster (الرياض / جدة / الدمام) with no
   destination on the site. These pages serve it — but the honest way: the lab is
   in Riyadh, and the Jeddah and Dammam pages say cases arrive by secure shipping
   rather than implying a branch. Each page is written from a different angle so
   the set does not read as doorway pages, which Google penalises.
   ========================================================================== */
function citySchema(lang, c) {
  const t = ui[lang];
  return {
    "@type": "Service",
    name: c[lang].title,
    serviceType: lang === "ar" ? "استعادة بيانات" : "Data recovery",
    description: c[lang].metaDesc,
    provider: { "@id": BASE + "/#business" },
    areaServed: { "@type": "City", name: c[lang].city, containedInPlace: { "@type": "Country", name: "SA" } },
    url: absCity(lang, c.slug),
    inLanguage: lang
  };
}

function cityPage(lang, c) {
  const t = ui[lang];
  const d = c[lang];
  const schemas = [
    localBusiness(lang),
    webPage(lang, absCity(lang, c.slug), d.metaTitle, d.metaDesc),
    citySchema(lang, c),
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: absHome(lang) },
        { "@type": "ListItem", position: 2, name: d.title, item: absCity(lang, c.slug) }
      ]
    },
    faqPage(d.faqs)
  ];
  let html = docStart({
    lang, title: d.metaTitle, desc: d.metaDesc,
    canonical: absCity(lang, c.slug), altAr: absCity("ar", c.slug), altEn: absCity("en", c.slug), schemas
  });
  html += header(lang);
  html += `
  <main id="main">
    <section class="hero svc-hero section--accent" aria-labelledby="city-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="breadcrumb">
          <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
          ${esc(d.city)}
        </nav>
      </div>
      <div class="container hero__inner">
        <div class="hero__copy">
          <p class="svc-hook">${esc(d.heroHook)}</p>
          <h1 class="hero__title" id="city-title">${esc(d.title)}</h1>
          <p class="hero__lead">${esc(d.heroIntro)}</p>
          <div class="hero__actions">
            <a class="btn btn--accent" href="${contactUrl(lang)}">${esc(t.startFreeBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
            <a class="link-arrow" href="${wa()}" rel="noopener">${esc(t.whatsappBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
          </div>
          <p class="reassure">${esc(t.reassure)}</p>
        </div>
        <div class="hero__visual">${dataCore(false)}</div>
      </div>
      <div class="container">
        <dl class="trust-strip">
          ${t.trust.map((m) => `<div class="metric"><dt class="metric__value" dir="ltr">${esc(m.v)}</dt><dd class="metric__label">${esc(m.l)}</dd></div>`).join("\n          ")}
        </dl>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="why-title">
      <div class="container">
        ${sectionHead(t.citiesLabel + " · " + d.city, "why-title", d.whyTitle, "", "")}
        <ul class="cases">
          ${d.why.map((w, i) => `<li class="case-card"><span class="case-card__num" dir="ltr">${pad(i + 1)}</span><h3 class="case-card__title">${esc(w.t)}</h3><p class="case-card__text">${esc(w.b)}</p></li>`).join("\n          ")}
        </ul>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="cov-title">
      <div class="container">
        <div class="diag">
          <div class="diag__main">
            <h2 class="diag__title" id="cov-title">${esc(d.coverageTitle)}</h2>
            <p class="diag__body">${esc(d.coverageBody)}</p>
            <div class="diag__steps">
              ${t.steps.map((st, i) => `<div class="step-chip"><span class="step-chip__n" dir="ltr">${pad(i + 1)}</span><p class="step-chip__t">${esc(st)}</p></div>`).join("\n              ")}
            </div>
          </div>
          <aside class="warn-box">
            <p class="warn-box__label">${esc(t.areasLabel)}</p>
            <ul class="areas">
              ${d.areas.map((a) => `<li>${esc(a)}</li>`).join("\n              ")}
            </ul>
          </aside>
        </div>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="cityfaq-title"${rail(lang, "faq")}>
      <div class="container">
        ${sectionHead(t.faqSection, "cityfaq-title", d.ctaHook, "", "")}
        <div class="faq__rows">
          ${d.faqs.map((f, i) => faqRow(f, i)).join("\n          ")}
        </div>
      </div>
    </section>

    <section class="section svc-cta" id="contact" aria-labelledby="citycta-title"${rail(lang, "next")}>
      <div class="container svc-cta__inner">
        <div class="svc-cta__action">
          <p class="svc-cta__label">${esc(lang === "ar" ? "الخطوة التالية" : "Next step")}</p>
          <a class="btn btn--dark" href="${contactUrl(lang)}">${esc(t.sendCaseBtn)} <span aria-hidden="true">${fwd(lang)}</span></a>
        </div>
        <div>
          <h2 class="svc-cta__title" id="citycta-title">${esc(d.ctaHook)}</h2>
          <p class="svc-cta__body">${esc(d.ctaBody)}</p>
        </div>
      </div>
    </section>
  </main>`;
  html += footer(lang);
  html += docEnd();
  return html;
}

/* ==========================================================================
   Articles (guides).
   The last structural gap in the audit: every page on the site sold a service,
   so the whole informational half of the keyword sheet had nowhere to land. The
   articles are generated from the same build pipeline as everything else — no
   CMS, no runtime dependency — so the perf budget survives.
   ========================================================================== */
function articleSchema(lang, p) {
  const d = p[lang];
  return {
    "@type": "Article",
    "@id": absPost(lang, p.slug) + "#article",
    headline: d.title,
    description: d.metaDesc,
    inLanguage: lang,
    datePublished: config.contentPublished,
    dateModified: config.contentUpdated,
    author: { "@id": BASE + "/#business" },
    publisher: { "@id": BASE + "/#business" },
    image: `${IMG}/assets/img/og.png`,
    mainEntityOfPage: absPost(lang, p.slug),
    isPartOf: { "@id": BASE + "/#website" }
  };
}

function articlesIndex(lang) {
  const t = ui[lang];
  const schemas = [
    localBusiness(lang),
    webPage(lang, absArticles(lang), t.articlesMetaTitle, t.articlesMetaDesc),
    // CollectionPage + ItemList, deliberately NOT schema.org Blog: the real blog
    // is a separate Hugo site that will own /blog/, and declaring two Blog
    // entities on one domain splits the signal between them. These are guides.
    {
      "@type": "CollectionPage",
      "@id": absArticles(lang) + "#articles",
      name: t.articlesLabel,
      description: t.articlesMetaDesc,
      inLanguage: lang,
      isPartOf: { "@id": BASE + "/#website" },
      about: { "@id": BASE + "/#business" },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: posts.map((p, i) => ({
          "@type": "ListItem", position: i + 1, url: absPost(lang, p.slug), name: p[lang].title
        }))
      }
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: absHome(lang) },
        { "@type": "ListItem", position: 2, name: t.articlesLabel, item: absArticles(lang) }
      ]
    }
  ];
  let html = docStart({
    lang, title: t.articlesMetaTitle, desc: t.articlesMetaDesc,
    canonical: absArticles(lang), altAr: absArticles("ar"), altEn: absArticles("en"), schemas
  });
  html += header(lang);
  html += `
  <main id="main">
    <section class="hero svc-hero section--accent" aria-labelledby="articles-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="breadcrumb">
          <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
          ${esc(t.articlesLabel)}
        </nav>
      </div>
      <div class="container hero__inner">
        <div class="hero__copy">
          <p class="svc-hook">${esc(t.articlesLabel)}</p>
          <h1 class="hero__title" id="articles-title">${esc(t.articlesTitle)}</h1>
          <p class="hero__lead">${esc(t.articlesLead)}</p>
        </div>
        <div class="hero__visual">${dataCore(false)}</div>
      </div>
    </section>

    <section class="section section--light">
      <div class="container">
        <ul class="posts">
          ${posts.map((p, i) => `<li class="post-card">
            <a class="post-card__link" href="${postUrl(lang, p.slug)}">
              <span class="post-card__num" dir="ltr">${pad(i + 1)}</span>
              <span class="post-card__body">
                <h2 class="post-card__title">${esc(p[lang].title)}</h2>
                <span class="post-card__excerpt">${esc(p[lang].excerpt)}</span>
              </span>
              <span class="post-card__more">${esc(t.readMore)} <span aria-hidden="true">${fwd(lang)}</span></span>
            </a>
          </li>`).join("\n          ")}
        </ul>
      </div>
    </section>
  </main>`;
  html += footer(lang);
  html += docEnd();
  return html;
}

function articlePage(lang, p) {
  const t = ui[lang];
  const d = p[lang];
  const svc = p.relatedService;
  const schemas = [
    localBusiness(lang),
    webPage(lang, absPost(lang, p.slug), d.metaTitle, d.metaDesc),
    articleSchema(lang, p),
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: absHome(lang) },
        { "@type": "ListItem", position: 2, name: t.articlesLabel, item: absArticles(lang) },
        { "@type": "ListItem", position: 3, name: d.title, item: absPost(lang, p.slug) }
      ]
    }
  ];
  let html = docStart({
    lang, title: d.metaTitle, desc: d.metaDesc,
    canonical: absPost(lang, p.slug), altAr: absPost("ar", p.slug), altEn: absPost("en", p.slug), schemas
  });
  html += header(lang);
  html += `
  <main id="main">
    <article>
    <section class="hero svc-hero section--accent" aria-labelledby="post-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="breadcrumb">
          <a href="${homeUrl(lang)}">${esc(t.breadcrumbHome)}</a><span aria-hidden="true">/</span>
          <a href="${articlesUrl(lang)}">${esc(t.articlesLabel)}</a>
        </nav>
      </div>
      <div class="container hero__inner">
        <div class="hero__copy">
          <h1 class="hero__title" id="post-title">${esc(d.title)}</h1>
          <p class="hero__lead">${esc(d.lead)}</p>
          <p class="post__meta"><time datetime="${config.contentUpdated}" dir="ltr">${config.contentUpdated}</time></p>
        </div>
        <div class="hero__visual">${dataCore(false)}</div>
      </div>
    </section>

    <section class="section section--light">
      <div class="container prose">
        ${d.sections.map((s) => `<h2 class="prose__h">${esc(s.h)}</h2>
        ${s.paras.map((x) => `<p class="prose__p">${esc(x)}</p>`).join("\n        ")}
        ${s.bullets && s.bullets.length ? `<ul class="prose__list">\n          ${s.bullets.map((b) => `<li>${esc(b)}</li>`).join("\n          ")}\n        </ul>` : ""}`).join("\n\n        ")}

        <aside class="takeaways">
          <p class="takeaways__title">${esc(t.takeaways)}</p>
          <ul class="takeaways__list">
            ${d.takeaways.map((x) => `<li>${esc(x)}</li>`).join("\n            ")}
          </ul>
        </aside>
      </div>
    </section>

    <section class="section svc-cta" id="contact" aria-labelledby="postcta-title">
      <div class="container svc-cta__inner">
        <div class="svc-cta__action">
          <p class="svc-cta__label">${esc(t.relatedService)}</p>
          <a class="btn btn--dark" href="${serviceHref(lang, svc)}">${esc(t.serviceNames[svc])} <span aria-hidden="true">${fwd(lang)}</span></a>
        </div>
        <div>
          <h2 class="svc-cta__title" id="postcta-title">${esc(d.ctaHook)}</h2>
          <p class="svc-cta__body">${esc(d.ctaBody)}</p>
        </div>
      </div>
    </section>
    </article>
  </main>`;
  html += footer(lang);
  html += docEnd();
  return html;
}

/* ---------- writers ---------- */
const WRITTEN_PAGES = [];

function write(rel, content) {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
  if (rel.endsWith(".html")) WRITTEN_PAGES.push([rel, content]);
  console.log("  ✓", rel, `(${(content.length / 1024).toFixed(1)}kb)`);
}

/* lastmod و dateModified يجب أن يعنيا «تغيّر النصّ»، لا «أُعيد البناء». جوجل
   يتجاهل lastmod كلّه إن وجده يتحرّك بلا سبب، فيضيع الإشارة بدل أن يقوّيها.

   فالتاريخ يُشتقّ من بصمة النصّ المُصيَّر لا من ساعة البناء: تُطبَّع الصفحات
   ثم تُهشّم، وتُقارن البصمة بالمخزّنة في content-stamp.json. تحرّكت ⇒ النصّ
   تغيّر فعلًا فيُكتب تاريخ اليوم؛ لم تتحرّك ⇒ يبقى التاريخ القديم مهما تكرّر
   البناء.

   والتطبيع يُسقط ثلاثة أشياء تتغيّر بلا أن يتغيّر النصّ: وسم تجزئة الذاكرة
   (‏?v=…) لأنه يتبع محتوى الأصل لا الصفحة، وكل تاريخ بصيغة ISO لأن التاريخ
   نفسه مطبوع داخل الصفحة فيصير مدخلًا لبصمته — دائرة مغلقة — و«lastBuilt» إن
   وُجد. وثمنُ إسقاط التواريخ أن تعديلًا لا يغيّر إلا تاريخًا مكتوبًا في المتن
   لن يُحرّك الطابع؛ حالة نادرة، والبديل دائرة لا تُحلّ. */
const STAMP_PATH = path.join(__dirname, "content-stamp.json");

function normalizeForStamp(html) {
  return html
    .replace(/\?v=[0-9a-f]+/g, "")
    .replace(/\d{4}-\d{2}-\d{2}(?:T[0-9:+.Z-]+)?/g, "");
}

function refreshContentStamp() {
  const stamp = JSON.parse(fs.readFileSync(STAMP_PATH, "utf8"));
  const digest = crypto.createHash("sha256");
  for (const [rel, content] of WRITTEN_PAGES.sort((a, b) => a[0] < b[0] ? -1 : 1)) {
    digest.update(rel).update("\0").update(normalizeForStamp(content)).update("\0");
  }
  const hash = digest.digest("hex");
  if (hash === stamp.hash) {
    console.log(`  · نصّ الصفحات لم يتغيّر — يبقى lastmod على ${stamp.date}`);
    return null;
  }
  const date = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(STAMP_PATH,
    JSON.stringify({ ...stamp, date, hash }, null, 2) + "\n");
  console.log(`  ✏️  نصّ الصفحات تغيّر — lastmod صار ${date}`);
  return { from: stamp.date, to: date };
}

/* انتقال صفحة الفدية القديمة إلى /ransomware/ (التكليف §11.2).
   العلَم ransomwareSection يحكم الطرفين معًا فلا يتناقضان: الصفحة القديمة تُحذف
   من المستودع وتُكتب قواعد التحويل بين علامتَي z2o:ransomware-redirect في
   .htaccess، أو العكس — تُترك الكتلة فارغة. تحويل بلا بديل منشور، أو بديل
   منشور بجانب القديم نسخةً مكرّرة، كلاهما ممنوع في التكليف. */
function syncRansomwareMove() {
  const on = rwOn();
  for (const lang of LANGS) {
    const old = path.join(ROOT, outPath(lang, "services/ransomware.html"));
    if (on && fs.existsSync(old)) { fs.rmSync(old); console.log("  ✗", path.relative(ROOT, old), "(→ 301)"); }
    // والعكس عند الإيقاف: لا تبقى صفحات القسم منشورة بلا روابط إليها ولا تحويل.
    const section = path.join(ROOT, outPath(lang, "ransomware"));
    if (!on && fs.existsSync(section)) { fs.rmSync(section, { recursive: true }); console.log("  ✗", path.relative(ROOT, section) + "/", "(القسم موقوف)"); }
  }
  const file = path.join(ROOT, ".htaccess");
  const src = fs.readFileSync(file, "utf8");
  const begin = "  # z2o:ransomware-redirect BEGIN";
  const end = "  # z2o:ransomware-redirect END";
  const a = src.indexOf(begin), b = src.indexOf(end);
  if (a < 0 || b < a) throw new Error(".htaccess: z2o:ransomware-redirect markers missing");
  const rules = on ? `
  # يولّده build/generate.js من ransomwareSection — لا تحرّره يدويًّا.
  # قفزة واحدة إلى البوابة بلا سلسلة: بامتداد وبلاه وبشرطة مائلة. والمسار
  # /services/ransomware/ نفسه مجلد الحالات بلا فهرس (403)، فيُحوَّل كذلك.
  # أما /services/ransomware/cases/… فخارج النمط عمدًا: الحالات تبقى في عناوينها.
  RewriteRule ^services/ransomware(?:\\.html?|/)?$ /ransomware/ [R=301,L,NC]
  RewriteRule ^en/services/ransomware(?:\\.html?|/)?$ /en/ransomware/ [R=301,L,NC]
  # صفحات القسم مجلدات بفهرس: /ransomware/index.html نسخة ثانية للعنوان نفسه.
  RewriteRule ^((?:en/)?ransomware/(?:[a-z-]+/)?)index\\.html?$ /$1 [R=301,L,NC]
  # عنوان غير موجود داخل القسم الجديد يبقى 404 صريحًا: لا روابط قديمة تحته،
  # وخريطة الكلمات في الأسفل كانت ستحوّل كل خطأ كتابة إلى البوابة (soft 404).
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^(?:en/)?ransomware/. - [R=404,L]
` : "\n";
  const swap = (text) => on
    ? text.split(" /services/ransomware.html [").join(" /ransomware/ [")
    : text.split(" /ransomware/ [").join(" /services/ransomware.html [");
  const next = swap(src.slice(0, a)) + begin + rules + src.slice(b, b + end.length) + swap(src.slice(b + end.length));
  if (next !== src) { fs.writeFileSync(file, next); console.log("  ✓ .htaccess (ransomware redirect block)"); }
}

function build() {
  console.log("Generating pages…");
  // written first so asset() can hash it while the pages are rendered
  if (config.gtm || config.clarity) {
    write("assets/js/consent.js", consentJs());
    write("assets/js/consent-banner.js", consentBannerJs());
  }
  if (config.gtm) write("assets/js/analytics.js", analyticsJs());
  if (config.clarity) write("assets/js/clarity.js", clarityJs());
  for (const lang of LANGS) {
    const other = ui[lang].otherLang;
    // homepage
    write(outPath(lang, "index.html"), injectLangSwitch(homePage(lang), homeUrl(other)));
    // contact
    write(outPath(lang, "contact.html"), injectLangSwitch(contactPage(lang), contactUrl(other)));
    // about
    write(outPath(lang, "about.html"), injectLangSwitch(aboutPage(lang), aboutUrl(other)));
    // faq
    write(outPath(lang, "faq.html"), injectLangSwitch(faqRenderPage(lang), faqUrl(other)));
    // privacy / cookie policy
    write(outPath(lang, "privacy.html"), injectLangSwitch(privacyPage(lang), privacyUrl(other)));
    // services
    write(outPath(lang, "services/index.html"), injectLangSwitch(servicesHubPage(lang), svcHubUrl(other)));
    for (const s of services) {
      // متى فُعّل قسم الفدية صارت /ransomware/ صفحتها، والقديمة تحويل 301 لا نسخة ثانية.
      if (s.slug === "ransomware" && rwOn()) continue;
      write(outPath(lang, `services/${s.slug}.html`), injectLangSwitch(servicePage(lang, s), svcUrl(other, s.slug)));
    }
    // قسم هجمات الفدية P01–P08
    if (rwOn()) {
      for (const p of RW_PAGES) {
        write(outPath(lang, `ransomware/${p.slug ? p.slug + "/" : ""}index.html`),
          injectLangSwitch(rwSectionPage(lang, p.key), rwUrl(other, p.slug)));
      }
    }
    // دراسات الحالة: المحور والحالات الموثّقة
    write(outPath(lang, "case-studies/index.html"), injectLangSwitch(caseStudiesHub(lang), csUrl(other)));
    for (const c of csCases) {
      write(outPath(lang, `case-studies/${c.slug}/index.html`),
        injectLangSwitch(documentedCasePage(lang, c), csUrl(other, c.slug)));
    }
    // illustrative ransomware cases
    for (const c of ransomwareCases) {
      write(outPath(lang, `services/ransomware/cases/${c.slug}.html`),
        injectLangSwitch(ransomwareCasePage(lang, c), caseUrl(other, c.slug)));
    }
    // city landing pages
    for (const c of cities) {
      write(outPath(lang, `cities/${c.slug}.html`), injectLangSwitch(cityPage(lang, c), cityUrl(other, c.slug)));
    }
    // blog
    if (posts.length) {
      write(outPath(lang, "articles/index.html"), injectLangSwitch(articlesIndex(lang), articlesUrl(other)));
      for (const p of posts) {
        write(outPath(lang, `articles/${p.slug}.html`), injectLangSwitch(articlePage(lang, p), postUrl(other, p.slug)));
      }
    }
    // 404 — served by ErrorDocument (.htaccess) and Netlify's default handler
    write(outPath(lang, "404.html"), injectLangSwitch(notFoundPage(lang), BASE + (other === "ar" ? "/404.html" : "/en/404.html")));
  }
  syncRansomwareMove();
  // llms.txt — AEO: lets AI answer engines read the site's structure directly
  write("llms.txt", llmsTxt());
  // sitemap + robots
  write("send.php", sendPhp());
  // نقطة استقبال نموذج P08. لا تستقبل شيئًا قبل ملف الإعداد الخاص (انظر رأس الملف).
  const rwPhp = path.join(ROOT, "ransomware-assessment.php");
  if (rwOn()) write("ransomware-assessment.php", ransomwareAssessmentPhp({ text: rwText, origins: [BASE, BASE.replace("://", "://www.")] }));
  else if (fs.existsSync(rwPhp)) fs.rmSync(rwPhp);
  write("sitemap.xml", sitemap());
  /* Bing verifies ownership by fetching this exact file from the domain root.
     It is generated rather than committed by hand so the token sits in
     build/site.js next to the other vendor ids, and so removing the token
     removes the file instead of leaving an orphan nobody remembers. */
  if (config.bingVerification) {
    write("BingSiteAuth.xml",
      `<?xml version="1.0"?>\n<users>\n\t<user>${config.bingVerification}</user>\n</users>\n`);
  }
  /* Two sitemaps, both listed here at the domain root.
     robots.txt is only ever read from the root of a domain — a copy inside
     /blog/ has no effect whatsoever, which is why Hugo's own robots generation
     is disabled in the blog's config. The blog's sitemap index is therefore
     announced from this file or it is announced nowhere, and its articles wait
     on discovery through internal links alone. */
  write("robots.txt",
    `User-agent: *\nAllow: /\n\n` +
    `Sitemap: ${BASE}/sitemap.xml\n` +
    `Sitemap: ${BASE}/blog/sitemap.xml\n`);

  /* الطابع يُحسب بعد كتابة كل شيء، فيرى النصّ المُصيَّر كاملًا. وإن تحرّك
     فالصفحات المكتوبة للتوّ تحمل التاريخ القديم — لأنه قُرئ قبل البناء —
     فتُستبدل العبارة في مكانها بدل إعادة بناء كامل. والاستبدال محصور بالتاريخ
     المخزّن نصًّا، فلا يمسّ تاريخًا آخر في المتن. */
  const moved = refreshContentStamp();
  if (moved) {
    let patched = 0;
    for (const rel of WRITTEN_PAGES.map((p) => p[0]).concat(["sitemap.xml", "llms.txt"])) {
      const full = path.join(ROOT, rel);
      if (!fs.existsSync(full)) continue;
      const before = fs.readFileSync(full, "utf8");
      const after = before.split(moved.from).join(moved.to);
      if (after !== before) { fs.writeFileSync(full, after); patched++; }
    }
    console.log(`  ✏️  حُدِّث التاريخ في ${patched} ملفًا`);
  }
  console.log("Done.");
}

/* ---------- llms.txt (AEO) ----------
   A plain-Markdown map of the site for AI answer engines. Spec: llmstxt.org */
function llmsTxt() {
  const svc = (lang) => services
    .map((s) => s.slug === "ransomware" && rwOn()
      ? `- [${rwText[lang].portal.title}](${absRw(lang)}): ${rwText[lang].portal.metaDesc}`
      : `- [${ui[lang].serviceNames[s.slug]}](${absSvc(lang, s.slug)}): ${s[lang].metaDesc}`)
    .join("\n");
  // صفحات القسم الفرعية P02–P08 تحت البوابة مباشرة، بعناوينها الفعلية.
  const rw = (lang) => !rwOn() ? "" : RW_PAGES.filter((p) => p.key !== "portal").map((p) => {
    const d = p.key === "first-steps" ? rwText[lang].firstSteps
      : p.key === "assessment" ? rwText[lang].assessment : rwText[lang].services[p.key];
    const neutral = p.key === "virtual-machines" && !rwPlatformsOk();
    return `- [${neutral ? d.titleNeutral : d.title}](${absRw(lang, p.slug)}): ${d.metaDesc}`;
  }).join("\n");
  const cty = (lang) => cities
    .map((c) => `- [${c[lang].title}](${absCity(lang, c.slug)}): ${c[lang].metaDesc}`)
    .join("\n");
  const art = (lang) => posts
    .map((p) => `- [${p[lang].title}](${absPost(lang, p.slug)}): ${p[lang].excerpt}`)
    .join("\n");
  // دراسات الحالة: المحور ثم الموثّقة؛ التوضيحية لا تُدرج هنا كي لا يقرأها
  // محرّك إجابات منزوعةً من وسمها على أنها حالات عملاء.
  const cs = (lang) => [`- [${csHub[lang].title}](${absCs(lang)}): ${csHub[lang].metaDesc}`]
    .concat(csCases.map((c) => `- [${c[lang].title.replace(/\u200E/g, "")}](${absCs(lang, c.slug)}): ${c[lang].metaDesc.replace(/\u200E/g, "")}`))
    .join("\n");
  const section = (heading, body) => (body ? `\n## ${heading}\n\n${body}\n` : "");
  return `# Zero 2 One Data Recovery — من الصفر إلى الواحد

> Specialised data recovery in Riyadh, Saudi Arabia. We recover data from hard
> drives, SSD/NVMe, RAID arrays and servers, CCTV recorders, formatted media, and
> ransomware-encrypted systems. Diagnosis first, full confidentiality, 25+ years
> of experience. The site is bilingual: Arabic at the root (/) and English (/en/).

Contact: ${config.email} · ${config.phoneDisplay} · ${ui.en.footer.addressLine}
Working hours: Saturday–Thursday, 10:00–22:00 (Asia/Riyadh)

## English

- [Home](${absHome("en")}): Overview, services, how it works, FAQ.
- [Contact](${absContact("en")}): Send case details (device, issue, urgency).
- [Privacy & cookies](${absPrivacy("en")}): How cookies and form data are used.

## Services (English)

- [${svcHub.en.title}](${absSvcHub("en")}): ${svcHub.en.metaDesc}
${svc("en")}
${section("Ransomware attacks (English)", rw("en"))}${section("Case studies (English)", cs("en"))}${section("Areas served (English)", cty("en"))}${section("Guides (English)", art("en"))}
## العربية (Arabic)

- [الرئيسية](${absHome("ar")}): نظرة عامة، الخدمات، آلية العمل، الأسئلة الشائعة.
- [تواصل معنا](${absContact("ar")}): أرسل تفاصيل حالتك.
- [سياسة الخصوصية](${absPrivacy("ar")}): استخدام ملفات تعريف الارتباط والبيانات.

## الخدمات (Arabic)

- [${svcHub.ar.title}](${absSvcHub("ar")}): ${svcHub.ar.metaDesc}
${svc("ar")}
${section("هجمات الفدية (Arabic)", rw("ar"))}${section("دراسات الحالة (Arabic)", cs("ar"))}${section("المناطق التي نخدمها (Arabic)", cty("ar"))}${section("أدلة ومقالات (Arabic)", art("ar"))}
## Notes

- Stop using the affected device immediately; every write reduces recovery odds.
- Diagnosis determines the method — the storage medium only decides the tooling.
- For ransomware cases, isolate the device from the network and keep the ransom note.
`;
}

function sitemap() {
  const now = config.contentUpdated;
  const urls = [];
  const add = (locFn) => {
    const arU = locFn("ar"), enU = locFn("en");
    for (const [self, lang] of [[arU, "ar"], [enU, "en"]]) {
      urls.push(`  <url>
    <loc>${self}</loc>
    <lastmod>${now}</lastmod>
    <xhtml:link rel="alternate" hreflang="ar" href="${arU}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${enU}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${arU}"/>
  </url>`);
    }
  };
  add((l) => absHome(l));
  add((l) => absContact(l));
  add((l) => absAbout(l));
  add((l) => absFaq(l));
  add((l) => absPrivacy(l));
  add((l) => absSvcHub(l));
  for (const s of services) {
    if (s.slug === "ransomware" && rwOn()) continue;   // صار تحويلًا — لا يُدرج عنوان محوَّل
    add((l) => absSvc(l, s.slug));
  }
  if (rwOn()) for (const p of RW_PAGES) add((l) => absRw(l, p.slug));
  add((l) => absCs(l));
  for (const c of csCases) add((l) => absCs(l, c.slug));
  for (const c of ransomwareCases) add((l) => absCase(l, c.slug));
  for (const c of cities) add((l) => absCity(l, c.slug));
  // The 404 page is deliberately absent: it is noindex, and listing a noindex
  // URL in the sitemap is a contradictory signal Search Console reports as an error.
  if (posts.length) {
    add((l) => absArticles(l));
    for (const p of posts) add((l) => absPost(l, p.slug));
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

/* Running the file builds the site; requiring it exposes the pieces without
   building. build/emit-chrome.js needs header() and footer() so the blog can
   render the site's real chrome instead of a lookalike copy of it. */
if (require.main === module) build();

module.exports = { header, footer, asset, docEnd, ui, config, BASE, LANGS, langPrefix };
