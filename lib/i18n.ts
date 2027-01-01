export type Lang = "ar" | "en";

/** The locale a pathname belongs to — Arabic lives under the /ar prefix. */
export function langFromPath(pathname: string): Lang {
  return pathname === "/ar" || pathname.startsWith("/ar/") ? "ar" : "en";
}

export const dict = {
  ar: {
    nav: { home: "الرئيسية", about: "عني", roadmap: "المسيرة", achievements: "الإنجازات", projects: "المشاريع", contact: "تواصل" },
    hero: {
      greeting: "مرحباً، أنا",
      name: "يحيى خالد",
      role: "مهندس وقاية ودراسات أنظمة القوى الكهربائية",
      tagline: "تصميم وتنسيق الوقاية · دراسات أنظمة القوى | وأيضاً: التيار الخفيف والشبكات · تطبيقات الذكاء الاصطناعي",
      site: "eSpark.dev",
      cta: "اعرف المزيد",
    },
    about: {
      title: "عنّي",
      body:
        "مهندس وقاية ودراسات أنظمة القوى الكهربائية، لديه خبرة في تصميم أنظمة الوقاية وحساب ضبط أجهزة الوقاية الذكية (IED) وتنسيق الوقاية، مع فهم قوي للمحطات الرقمية وفق IEC 61850. يُجري دراسات سريان الأحمال وتيارات القصر والانتقائية وبدء تشغيل المحركات والتوافقيات، وتقييم مخاطر الوميض القوسي، من جمع البيانات ونمذجة الشبكة حتى إصدار التقرير. ويُعدّ المواصفات الفنية ويراجع مستندات الموردين، مع معرفة عملية ببرامج DIGSI 5 وPCM600 وEasergy Pro وSEL AcSELerator QuickSet. مهارات مساندة: أنظمة التيار الخفيف والشبكات وتطبيقات الذكاء الاصطناعي.",
      values: ["دقة", "تصميم", "أثر"],
    },
    roadmap: { title: "خارطة الطريق", subtitle: "المحطات الكبرى في رحلتي" },
    achievements: { title: "إنجازات", subtitle: "محطات أفتخر بها" },
    projects: { title: "المشاريع", subtitle: "أعمال أفتخر بها" },
    contact: {
      title: "تواصل",
      subtitle: "لنبني شيئاً جميلاً معاً",
      email: "البريد الإلكتروني",
      github: "جيت‑هاب",
      linkedin: "لينكد‑إن",
      website: "الموقع",
    },
    ui: { switchLang: "EN", scrollHint: "مرّر للأسفل", viewMore: "اعرف المزيد", downloadResume: "تحميل السيرة الذاتية" },
  },
  en: {
    nav: { home: "Home", about: "About", roadmap: "Roadmap", achievements: "Achievements", projects: "Projects", contact: "Contact" },
    hero: {
      greeting: "Hello, I'm",
      name: "Yahya Khaled",
      role: "Power System Protection and Studies Engineer",
      tagline: "Protection Design and Coordination · Power System Studies | Also: Light Current and Networking · AI Applications",
      site: "eSpark.dev",
      cta: "Learn more",
    },
    about: {
      title: "About",
      body:
        "Power system protection and studies engineer, experienced in protection design, IED setting calculation and protection coordination, with a strong understanding of IEC 61850 digital substations. Performs load flow, short-circuit, selectivity, motor starting and harmonic studies, and arc-flash risk assessments, from data collection and network modelling to the issued report. Prepares technical specifications and reviews vendor submittals, with working knowledge of DIGSI 5, PCM600, Easergy Pro and SEL AcSELerator QuickSet. Supporting skills: light current systems, networking and AI applications.",
      values: ["Precision", "Design", "Impact"],
    },
    roadmap: { title: "Roadmap", subtitle: "Milestones along the journey" },
    achievements: { title: "Achievements", subtitle: "Moments I'm proud of" },
    projects: { title: "Projects", subtitle: "Work I'm proud of" },
    contact: {
      title: "Contact",
      subtitle: "Let's build something beautiful",
      email: "Email",
      github: "GitHub",
      linkedin: "LinkedIn",
      website: "Website",
    },
    ui: { switchLang: "ع", scrollHint: "Scroll", viewMore: "View more", downloadResume: "Download résumé" },
  },
} as const;

export type Dict = typeof dict;
