/**
 * Every editable piece of page text, with the original wording as its default.
 * Staff override a value from the admin page; the override lives in the
 * site_content table under the same key.
 */
export type ContentField = { key: string; label: string; group: string; value: string; long?: boolean };

const f = (group: string, key: string, label: string, value: string, long = false): ContentField => ({ key, label, group, value, long });

const VALUES: [string, string][] = [
  ["One Team", "Make each other great"],
  ["Respect", "Put people first"],
  ["Integrity", "Honesty, principle-oriented"],
  ["Heart", "Compassion & dedicated to serve"],
  ["Trust", "Reliability"],
  ["Excellence", "Deliver exceptional results"],
  ["Innovative", "Forward-thinking solutions to challenges & demands"],
  ["7 C’s", "Effective communication"],
];

export const CONTENT_FIELDS: ContentField[] = [
  f("Contact details", "contact.address", "Address", "134 Main St, Suite 1, Lewiston, ME 04240"),
  f("Contact details", "contact.phone", "Phone", "(207) 241-0274"),
  f("Contact details", "contact.email", "Email", "info@happyhaven.info"),
  f("Contact details", "contact.hours", "Office hours", "Mon – Fri: 8AM – 5PM"),
  f("Contact details", "footer.about", "Footer text", "At Happyhaven, integrity is the foundation upon which we build our business. We firmly believe that honesty, transparency, and ethical conduct are essential in all our interactions.", true),

  f("Home · Top", "hero.eyebrow", "Small line above the title", "Lewiston/Auburn · Since 2018"),
  f("Home · Top", "hero.title", "Title", "Supporting independence."),
  f("Home · Top", "hero.titleAccent", "Title (blue part)", "Growing community."),
  f("Home · Top", "hero.intro", "Intro", "Supporting and nurturing independence is a big part of what we do here at Happyhaven. An important part of living a fulfilling life is feeling as if you’re part of something larger.", true),
  f("Home · Top", "hero.quote", "Quote on the photo", "“Inspired to dream and encouraged to live those dreams.”"),
  f("Home · Top", "hero.videoUrl", "“Watch our story” link", "https://youtu.be/TuguoOAq_FY"),

  f("Home · Who we are", "mission.heading", "Heading", "A purpose that guides every home"),
  f("Home · Who we are", "mission.text", "Mission", "Committed to building supportive homes where individuals with intellectual and developmental disabilities, autism, & brain injury are inspired to dream and encouraged to live those dreams by being mentored and coached by our dedicated support professionals.", true),
  f("Home · Who we are", "vision.text", "Vision", "To create a world where every individual with different abilities is embraced, celebrated, and empowered to live a life filled with joy, purpose, and fulfillment.", true),
  ...VALUES.flatMap(([t, d], i) => [
    f("Home · Values", `values.${i + 1}.title`, `Value ${i + 1}`, t),
    f("Home · Values", `values.${i + 1}.text`, `Value ${i + 1} description`, d),
  ]),

  f("Home · Founders", "founders.name", "Heading", "Gael & Amanda Karomba"),
  f("Home · Founders", "founders.p1", "Paragraph 1", "In 2018, Gael and Amanda Karomba established Happy Haven to address the persistent demand for section 21 waiver services catering to Adults with Intellectual and Developmental Disabilities. Drawing from their extensive field experience and a heartfelt commitment to serving others, they courageously opened the first home. The rapid growth of Happy Haven mirrored the significant need for such services. However, the founders, driven by their dedication, aimed to ensure that the mission and vision were upheld daily, maintaining the highest quality of services.", true),
  f("Home · Founders", "founders.p2", "Paragraph 2", "Today, Happy Haven operates over 30 homes and employs a team of more than 200 dedicated professionals. Gael and Amanda find inspiration in the unwavering dedication of the management team and all stakeholders, who collectively contribute to making Happy Haven a secure, thriving, and positive environment for everyone involved.", true),
  f("Home · Founders", "founders.p3", "Paragraph 3", "Beyond the walls of Happy Haven, Gael and Amanda extend their commitment to the community by actively supporting various non-profit organizations. Their efforts in community outreach and sponsorship reflect a deep-seated belief in fostering a more inclusive and supportive society. Through these partnerships, Happy Haven not only enhances the lives of its residents but also contributes significantly to the broader community, building bridges and creating opportunities for meaningful engagement and support.", true),

  f("Home · Other sections", "services.heading", "Services heading", "Care shaped around each person"),
  f("Home · Other sections", "team.heading", "Team heading", "The people behind every home"),
  f("Home · Other sections", "herald.heading", "Herald box heading", "Read the latest newsletter"),
  f("Home · Other sections", "herald.text", "Herald box text", "News, stories, and updates from across our homes."),
  f("Home · Other sections", "contact.heading", "Contact heading", "Let’s get in touch"),
  f("Home · Other sections", "contact.text", "Contact text", "Give us a call or drop by anytime, we endeavour to answer all enquiries within 24 hours on business days.", true),
  f("Home · Other sections", "newsletter.heading", "Newsletter heading", "Get the Herald in your inbox"),
  f("Home · Other sections", "newsletter.text", "Newsletter text", "Stories from our homes, community news, and updates — a few times a year, never spam.", true),

  f("Eligibility & referrals", "info.1.title", "Box 1 title", "Who is eligible"),
  f("Eligibility & referrals", "info.1.text", "Box 1 text", "Adults with intellectual and developmental disabilities, autism, or brain injury, typically through MaineCare HCBS Section 21 or 29 waivers.", true),
  f("Eligibility & referrals", "info.2.title", "Box 2 title", "How to refer someone"),
  f("Eligibility & referrals", "info.2.text", "Box 2 text", "Referrals usually come through a case manager or the Maine DHHS Office of Aging and Disability Services. Families are also welcome to call us directly at (207) 241-0274 to talk through the process.", true),
  f("Eligibility & referrals", "info.3.title", "Box 3 title", "Where we serve"),
  f("Eligibility & referrals", "info.3.text", "Box 3 text", "Androscoggin County and surrounding areas.", true),

  f("Our Programs page", "programs.intro", "Intro", "Support shaped around each person’s goals, routines, and relationships — at home and throughout the community.", true),
  f("Our Programs page", "programs.servicesHeading", "Services heading", "Everyday support. Individual possibilities."),
  f("Our Programs page", "programs.careHeading", "Support team heading", "Consistent care, thoughtful planning"),
  f("Our Programs page", "programs.care.1.title", "Support team 1 title", "Program supervisors"),
  f("Our Programs page", "programs.care.1.text", "Support team 1 text", "Daily oversight and on-site support help each home run smoothly. Supervisors coordinate community activities, medication management, medical appointments, and responses to emergencies, including behavioral emergencies.", true),
  f("Our Programs page", "programs.care.2.title", "Support team 2 title", "Positive support & crisis prevention"),
  f("Our Programs page", "programs.care.2.text", "Support team 2 text", "Plans are developed with each person and their support team. They identify triggers, warning signs, coping strategies, and staff responses, while strengthening self-worth, natural supports, community connections, and independent-living skills.", true),
  f("Our Programs page", "programs.care.3.title", "Support team 3 title", "Trained professionals"),
  f("Our Programs page", "programs.care.3.text", "Support team 3 text", "Our Direct Support Professionals are certified in DSP Live, CRMA, First Aid/CPR, and Safety Care, supporting people with care and respect for their individual needs.", true),
  f("Our Programs page", "programs.referralsHeading", "Referrals heading", "Find the right support"),
  f("Our Programs page", "programs.closing", "Note under referrals", "Contact us to discuss service availability and the support hours approved in each person’s plan.", true),
  f("Our Programs page", "programs.ctaHeading", "Bottom banner heading", "Let’s talk about your next step"),

  f("Herald & Gallery pages", "heraldPage.title", "Herald page title", "The Happy Haven Herald"),
  f("Herald & Gallery pages", "heraldPage.intro", "Herald page intro", "News, stories, and celebrations from across our homes. Open any issue to read it in your browser or download a copy.", true),
  f("Herald & Gallery pages", "galleryPage.title", "Gallery page title", "Life at Happy Haven"),
  f("Herald & Gallery pages", "galleryPage.intro", "Gallery page intro", "The people, homes, and everyday moments that make our community. Tap any photo to view it larger.", true),
];

export const CONTENT_DEFAULTS: Record<string, string> = Object.fromEntries(CONTENT_FIELDS.map((x) => [x.key, x.value]));
export const VALUE_COUNT = VALUES.length;
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
