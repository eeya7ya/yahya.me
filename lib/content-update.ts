import { getSql } from "./db";
import { dict } from "./i18n";
import { SITE_URL } from "./seo";

const UPDATE_KEY = "update.2027-01";
const en = dict.en;
const ar = dict.ar;

let done = false;

/**
 * Puts the texts of the CVs of January 2027 into the database, once.
 *
 * Test links share the database with the live site, so this runs only on the
 * live address. Each line changes a text only while the old one is still there:
 * what the admin has changed since stays. UPDATE_KEY in `site_settings` marks it
 * as done. After that this file and its call in app/layout.tsx can go.
 */
export async function updateContentOnce(host: string | null): Promise<void> {
  const sql = getSql();
  if (done || !sql || host !== new URL(SITE_URL).host) return;
  try {
    const marked = await sql`SELECT 1 FROM "site_settings" WHERE "key" = ${UPDATE_KEY}`;
    if (!marked.length) await updateContent(sql);
    done = true;
  } catch (err) {
    console.error("content update failed", err);
  }
}

async function updateContent(sql: NonNullable<ReturnType<typeof getSql>>): Promise<void> {
  await sql.transaction([
    // First, so that a second visitor at the same moment changes nothing.
    sql`INSERT INTO "site_settings" ("key", "value") VALUES (${UPDATE_KEY}, 'done')`,

    sql`UPDATE "site_settings" SET "value" = ${en.hero.role} WHERE "key" = 'hero.role.en' AND "value" = 'Electrical Power System Protection Engineer'`,
    sql`UPDATE "site_settings" SET "value" = ${ar.hero.role} WHERE "key" = 'hero.role.ar' AND "value" = 'مهندس وقاية أنظمة القوى الكهربائية'`,
    sql`UPDATE "site_settings" SET "value" = ${en.hero.tagline} WHERE "key" = 'hero.tagline.en' AND "value" LIKE 'ETAP%'`,
    sql`UPDATE "site_settings" SET "value" = ${ar.hero.tagline} WHERE "key" = 'hero.tagline.ar' AND "value" LIKE 'ETAP%'`,
    sql`UPDATE "site_settings" SET "value" = ${en.about.body} WHERE "key" = 'about.body.en' AND "value" LIKE 'Dedicated Electrical Protection%'`,
    sql`UPDATE "site_settings" SET "value" = ${ar.about.body} WHERE "key" = 'about.body.ar' AND "value" LIKE 'مهندس محترف متخصص%'`,

    // Roadmap
    sql`UPDATE "roadmap" SET
      "desc_en" = replace("desc_en", 'achieving an overall grade of A-', 'with the grade Excellent.'),
      "desc_ar" = replace("desc_ar", 'بتقدير عام A-', 'بتقدير ممتاز')
      WHERE "id" = 1`,
    sql`UPDATE "roadmap" SET "year" = '2024-2025', "desc_en" = ltrim("desc_en", '"')
      WHERE "id" = 2 AND "year" = '2024'`,
    sql`UPDATE "roadmap" SET "sort_order" = "sort_order" + 1 WHERE "sort_order" >= 3`,
    sql`INSERT INTO "roadmap" ("year", "title_en", "title_ar", "desc_en", "desc_ar", "sort_order") VALUES (
      '2025',
      'Master''s Degree at Mansoura University (in progress)',
      'درجة الماجستير في جامعة المنصورة (قيد الدراسة)',
      'Electrical Power and Machines Engineering, GPA 3.71. Focus: Adaptive Protection Coordination in Active Distribution Networks Using Virtual IEDs.',
      'هندسة القوى والآلات الكهربائية، بمعدل 3.71. موضوع البحث: تنسيق الوقاية التكيّفي في شبكات التوزيع النشطة باستخدام أجهزة الوقاية الافتراضية (Virtual IEDs).',
      3)`,
    sql`UPDATE "roadmap" SET
      "title_en" = 'Sales Engineer, PV Systems at Magic Energy - Jordan',
      "title_ar" = 'مهندس مبيعات أنظمة الطاقة الشمسية في ماجيك إنرجي - الأردن',
      "desc_en" = 'Sized residential and commercial PV systems in PVsyst: on-grid, off-grid and hybrid. Selected the cables and protective devices, and applied Jordan''s electricity tariffs and rooftop PV connection rules.',
      "desc_ar" = 'حدّد أحجام الأنظمة الشمسية السكنية والتجارية على برنامج PVsyst: المتصلة بالشبكة والمنفصلة عنها والهجينة. واختار الكابلات وأجهزة الحماية، وطبّق تعرفة الكهرباء الأردنية وقواعد ربط الأنظمة الشمسية على الأسطح.'
      WHERE "id" = 3 AND "title_en" LIKE 'Trainee at Magic Energy%'`,
    sql`UPDATE "roadmap" SET
      "year" = '2025-2026',
      "title_en" = 'ELV System Design and Implementation at Magic Technology - Jordan',
      "title_ar" = 'تصميم وتنفيذ أنظمة التيار الخفيف في ماجيك تكنولوجي - الأردن',
      "desc_en" = 'Designed and implemented ELV systems and the networks that carry them: video surveillance, access control, public address, IP telephony and KNX. Also developed the company''s AI quotation and CRM platform.',
      "desc_ar" = 'صمّم ونفّذ أنظمة التيار الخفيف والشبكات التي تخدمها: المراقبة بالكاميرات، والتحكم في الدخول، والنداء العام، والهاتف الشبكي، ونظام KNX. كما طوّر منصة الشركة لعروض الأسعار وإدارة العملاء بالذكاء الاصطناعي.'
      WHERE "id" = 4 AND "title_en" LIKE 'Presales Engineer at MagicTech%'`,
    sql`UPDATE "roadmap" SET
      "title_en" = 'Power System Protection and Studies Engineer at ADVEC - Egypt',
      "title_ar" = 'مهندس وقاية ودراسات أنظمة القوى الكهربائية في ADVEC - مصر',
      "desc_en" = 'Designed protection schemes and calculated IED settings, performed arc-flash risk assessments (IEEE 1584-2018) and power system studies, prepared technical specifications, and reviewed vendor and contractor submittals.',
      "desc_ar" = 'صمّم مخططات الوقاية وحسب ضبط أجهزة الوقاية الذكية (IED)، وأجرى تقييم مخاطر الوميض القوسي (IEEE 1584-2018) ودراسات أنظمة القوى، وأعدّ المواصفات الفنية، وراجع مستندات الموردين والمقاولين.'
      WHERE "id" = 6 AND "title_en" LIKE 'Power System Studies Engineer |%'`,
    sql`INSERT INTO "roadmap" ("year", "title_en", "title_ar", "desc_en", "desc_ar", "sort_order") SELECT
      '2026',
      'Power System Protection and Studies Engineer at ENERGIX',
      'مهندس وقاية ودراسات أنظمة القوى الكهربائية في ENERGIX',
      'Power system studies: load flow, short circuit, protection coordination, LV selectivity, arc flash, motor starting and harmonic analysis, for commercial, healthcare, industrial, airport and data centre projects.',
      'دراسات أنظمة القوى: سريان الأحمال، وتيارات القصر، وتنسيق الوقاية، وانتقائية الجهد المنخفض، والوميض القوسي، وبدء تشغيل المحركات، وتحليل التوافقيات، لمشاريع تجارية وصحية وصناعية ومطارات ومراكز بيانات.',
      max("sort_order") + 1 FROM "roadmap"`,

    // Spelling
    sql`UPDATE "achievements" SET "title_en" = replace("title_en", 'Anthrop/c', 'Anthropic')`,
    sql`UPDATE "achievements" SET "desc_en" = rtrim("desc_en", '"') WHERE "id" = 3`,
    sql`UPDATE "projects" SET "field" = replace("field", 'Assisstant', 'Assistant')`,

    // The storage area
    sql`UPDATE "projects" SET
      "title_en" = 'New storage area for an airline',
      "title_ar" = 'منطقة تخزين جديدة لشركة طيران',
      "desc_en" = 'Completed the design stage of the CCTV and access control systems for an airline''s new storage facility, covering a storage area of 35,000 m² per floor.',
      "desc_ar" = 'إنجاز مرحلة التصميم لأنظمة المراقبة بالكاميرات (CCTV) والتحكم في الدخول (Access Control) لمنشأة تخزين جديدة تابعة لشركة طيران، تغطي مساحة تخزين تبلغ 35,000 م² لكل طابق.',
      "media" = regexp_replace("media", '1780338090401-0j4r36-[A-Za-z_]+[.]pdf', '1798816572885-q6wl5f-Storage_area_CCTV_and_access_control.pdf')
      WHERE "id" = 13 AND "title_en" LIKE 'New storage area%'`,
  ]);
}
