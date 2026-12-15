import { Home, Users, HeartHandshake, Clock, Sparkles, Car, ShieldCheck, Briefcase, GraduationCap, Heart, Stethoscope, Utensils, type LucideIcon } from "lucide-react";

/** Icons staff can pick for a service on the admin page. */
export const SERVICE_ICONS: Record<string, LucideIcon> = {
  home: Home, users: Users, "heart-handshake": HeartHandshake, clock: Clock, sparkles: Sparkles, car: Car,
  "shield-check": ShieldCheck, briefcase: Briefcase, "graduation-cap": GraduationCap, heart: Heart, stethoscope: Stethoscope, utensils: Utensils,
};
export const serviceIcon = (name: string): LucideIcon => SERVICE_ICONS[name] ?? Sparkles;

/** Built-in services, used until the database has its own list. */

export const SERVICES = [
  { icon: Home, iconName: "home", title: "Group home living", text: "Group homes across Lewiston/Auburn with 24-hour supervision. Living-skills training, health care coordination, help with finances, and a Program Supervisor coordinating each person’s plan." },
  { icon: Users, iconName: "users", title: "Community inclusion", text: "Goal-centered, individualized daily living skills training that builds independence and participation in the community. Available 24 hours a day, seven days a week, based on each person’s plan and approved hours." },
  { icon: HeartHandshake, iconName: "heart-handshake", title: "Shared living", text: "Live with a carefully chosen provider or family who supports daily routines, community involvement, and personal goals — a stable, family-style home. Available through HCBS Section 21 and 29 waivers." },
  { icon: Clock, iconName: "clock", title: "Quarter-hour in-home supports", text: "Trained Direct Support Professionals come to your home to help with cooking, cleaning, getting dressed, or building daily living skills — support when you need it. Available through Section 21 and 29 waivers." },
  { icon: Sparkles, iconName: "sparkles", title: "Community integration", text: "We help each person invite family, friends, and neighbors for meals, celebrations, and shared interests — strengthening natural supports and relationships. Visitors are always welcome." },
  { icon: Car, iconName: "car", title: "Transportation", text: "Rides to community activities, day programs, family visits, and medical appointments — plus support using buses, taxis, and rideshare to build independence." },
  { icon: ShieldCheck, iconName: "shield-check", title: "High risk behavioral support", text: "We serve individuals with intellectual and developmental disabilities who have high-risk behaviors, building positive support plans and crisis prevention plans around them." },
  { icon: Briefcase, iconName: "briefcase", title: "Integrated employment services", text: "Happy Haven empowers individuals with intellectual and developmental disabilities and autism to pursue meaningful, competitive employment within their communities. Through personalized career planning, job development, on-the-job coaching, and ongoing employment support, we help individuals build skills, achieve greater independence, and thrive in inclusive workplaces that align with their interests, strengths, and personal goals. Counties served: Androscoggin and surrounding counties, including Cumberland, Oxford, Franklin, Kennebec, and Sagadahoc." },
];

export const SERVICE_INFO = [
  { title: "Who is eligible", text: "Adults with intellectual and developmental disabilities, autism, or brain injury, typically through MaineCare HCBS Section 21 or 29 waivers." },
  { title: "How to refer someone", text: "Referrals usually come through a case manager or the Maine DHHS Office of Aging and Disability Services. Families are also welcome to call us directly at (207) 241-0274 to talk through the process." },
  { title: "Where we serve", text: "Androscoggin County and surrounding areas." },
];
