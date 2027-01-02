import { cache } from "react";
import { headers } from "next/headers";
import { getSql } from "./db";
import { MAIN_FIELD } from "./projects";
import { SITE_URL } from "./seo";

const UPDATE_KEY = "update.2027-01.projects";

let done = false;

/**
 * Puts the projects of the CVs of January 2027 into the database, once.
 *
 * Test links share the database with the live site, so this runs only on the
 * live address. UPDATE_KEY in `site_settings` marks it as done. After that this
 * file and its call in lib/content.ts can go.
 *
 * What shows the projects waits for it, so that the first visitor sees them too.
 */
export const updateContentOnce = cache(async (): Promise<void> => {
  const sql = getSql();
  if (done || !sql || (await headers()).get("host") !== new URL(SITE_URL).host) return;
  try {
    const marked = await sql`SELECT 1 FROM "site_settings" WHERE "key" = ${UPDATE_KEY}`;
    if (!marked.length) await updateContent(sql);
    done = true;
  } catch (err) {
    console.error("content update failed", err);
  }
});

async function updateContent(sql: NonNullable<ReturnType<typeof getSql>>): Promise<void> {
  await sql.transaction([
    // First, so that a second visitor at the same moment changes nothing.
    sql`INSERT INTO "site_settings" ("key", "value") VALUES (${UPDATE_KEY}, 'done')`,
    sql`UPDATE "projects" SET "field" = ${MAIN_FIELD} WHERE "field" LIKE 'Power System Analysis & Power System Protection%'`,
    sql`INSERT INTO "projects" ("year", "title_en", "title_ar", "desc_en", "desc_ar", "field", "sort_order") VALUES
      ('2026', 'Network Studies for a Hotel, an Airport and Data Centres', 'دراسات شبكات لفندق ومطار ومراكز بيانات', 'Load flow, short-circuit, selectivity, arc-flash and harmonic filter studies.', 'دراسات سريان الأحمال وتيارات القصر والانتقائية والوميض القوسي ومرشحات التوافقيات.', 'Power System Protection and Studies', 2),
      ('2026', 'Earthing and Lightning Protection Studies', 'دراسات التأريض والحماية من الصواعق', 'Substation earthing grids per IEEE 80 with touch and step voltages, earthing calculations for PV and microgrid plants, and lightning risk assessments per IEC 62305-2.', 'شبكات تأريض المحطات وفق IEEE 80 مع جهود اللمس والخطوة، وحسابات التأريض لمحطات الطاقة الشمسية والشبكات المصغّرة، وتقييم مخاطر الصواعق وفق IEC 62305-2.', 'Power System Protection and Studies', 3),
      ('2026', 'Protection Coordination for a Utility-Scale Wind Farm', 'تنسيق الوقاية لمزرعة رياح كبيرة', 'Coordinated the transformer protection for three-phase and single-phase faults, and calculated the fault locator settings of the line distance relay.', 'تنسيق وقاية المحولات للأعطال ثلاثية الطور وأحادية الطور، وحساب ضبط محدد موقع العطل في جهاز الوقاية المسافية للخط.', 'Power System Protection and Studies', 4),
      ('2026', 'Protection and Arc Flash Study for an Islanded Industrial Microgrid', 'دراسة الوقاية والوميض القوسي لشبكة صناعية مصغّرة معزولة', 'Generator, transformer and feeder protection, with setting groups that follow the number of running generators, and an arc-flash analysis for each operating scenario.', 'وقاية المولدات والمحولات والمغذيات، بمجموعات ضبط تتبع عدد المولدات العاملة، مع تحليل الوميض القوسي لكل حالة تشغيل.', 'Power System Protection and Studies', 5),
      ('', 'Virtual IED and Virtual Merging Unit (MSc Research)', 'جهاز وقاية افتراضي ووحدة دمج افتراضية (بحث الماجستير)', 'A virtual protection relay and merging unit in C/C++ on an IEC 61850 process bus, with GOOSE and Sampled Values. Tested on an IEEE 33-bus bench with six virtual IEDs and merging units.', 'جهاز وقاية ووحدة دمج افتراضيان بلغة C/C++ على ناقل العمليات وفق IEC 61850، مع رسائل GOOSE وSampled Values. جرى اختبارهما على شبكة IEEE 33-bus بستة أجهزة وقاية ووحدات دمج افتراضية.', 'Power System Protection and Studies', 6),
      ('', 'Solar PV Design and Pricing Calculator', 'حاسبة تصميم وتسعير الأنظمة الشمسية', 'Sizes PV systems and compares the electricity bill before and after, with savings, payback and ROI under Jordan''s tariffs.', 'تحدد حجم النظام الشمسي وتقارن فاتورة الكهرباء قبله وبعده، مع التوفير وفترة الاسترداد والعائد على الاستثمار وفق التعرفة الأردنية.', 'AI Applications and Engineering Software', 1),
      ('', 'KNX Training Emulator', 'محاكي التدريب على KNX', 'Reproduces KNX project work: device parameters, group addresses and live bus telegrams, with a 3D room where devices are mounted, wired and operated.', 'يحاكي العمل على مشاريع KNX: إعدادات الأجهزة وعناوين المجموعات ورسائل الناقل المباشرة، مع غرفة ثلاثية الأبعاد تُركّب فيها الأجهزة وتوصل وتُشغّل.', 'AI Applications and Engineering Software', 2),
      ('', 'Lightning Risk Assessment Application (beta)', 'تطبيق تقييم مخاطر الصواعق (نسخة تجريبية)', 'Interactive risk assessment per IEC 62305-2. Every result opens into its full calculation.', 'تقييم تفاعلي للمخاطر وفق IEC 62305-2، وكل نتيجة تُفتح لتُظهر حسابها الكامل.', 'AI Applications and Engineering Software', 3),
      ('', 'Earthing Grid Design Application (beta)', 'تطبيق تصميم شبكات التأريض (نسخة تجريبية)', 'Grid resistance, touch and step voltage against the IEEE 80 limits, for uniform and multilayer soil, with 2D and 3D views and PDF and Excel reports.', 'مقاومة الشبكة وجهود اللمس والخطوة مقارنة بحدود IEEE 80، للتربة المنتظمة ومتعددة الطبقات، مع عرض ثنائي وثلاثي الأبعاد وتقارير PDF وExcel.', 'AI Applications and Engineering Software', 4),
      ('2025-2026', 'AI Quotation and CRM Platform', 'منصة عروض الأسعار وإدارة العملاء بالذكاء الاصطناعي', 'Turns a short project brief into a Bill of Quantities, using a large language model and a catalogue of over 2,000 products. With lead distribution, approvals, pricing, purchase orders and storage.', 'تحوّل وصفاً قصيراً للمشروع إلى جدول كميات، باستخدام نموذج لغوي كبير وكتالوج يضم أكثر من 2,000 منتج. وتشمل توزيع العملاء المحتملين والموافقات والتسعير وأوامر الشراء والمخزون.', 'AI Applications and Engineering Software', 5),
      ('', 'IP Sound System for an Open Club Area', 'نظام صوت شبكي لنادٍ مفتوح', 'Announcements and background music over the network, with control of every zone and room for expansion.', 'إعلانات وموسيقى خلفية عبر الشبكة، مع التحكم في كل منطقة وإمكانية التوسع.', 'Light Current Design', 8),
      ('', 'Number Plate Reading for Gate Control', 'قراءة لوحات المركبات للتحكم في البوابات', 'Sends the plate data from Hikvision cameras to an Oracle database, so another system can control the gates.', 'نقل بيانات اللوحات من كاميرات Hikvision إلى قاعدة بيانات Oracle، ليتحكم نظام آخر في البوابات.', 'Light Current Design', 9),
      ('', 'Surveillance Upgrade for an Industrial Plant', 'تحديث نظام المراقبة لمصنع', 'Replaced the old video system with HikCentral, upgraded 121 cameras, and carried out contract maintenance.', 'استبدال نظام المراقبة القديم بمنصة HikCentral، وتحديث 121 كاميرا، وتنفيذ الصيانة التعاقدية.', 'Light Current Design', 10),
      ('', 'Access Control Data Integration for a University', 'ربط بيانات التحكم في الدخول لجامعة', 'Synchronises over 5,000 person records with photos from an SQL database to HikCentral, with a monitoring interface.', 'مزامنة أكثر من 5,000 سجل شخصي مع الصور من قاعدة بيانات SQL إلى HikCentral، مع واجهة متابعة.', 'Light Current Design', 11)`,
  ]);
}
