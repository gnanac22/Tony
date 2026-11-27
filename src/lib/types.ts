export type SalonZoneId =
  | "overview"
  | "reception"
  | "styling"
  | "color-lab"
  | "head-spa"
  | "vip-suite";

export type LightingMoodId =
  | "golden-hour"
  | "midnight-editorial"
  | "daylight-cri98";

export type MaterialPaletteId =
  | "nero-brass"
  | "travertine-oak"
  | "carrara-obsidian";

export type CameraMode = "orbit" | "walk";

export interface SalonZoneSpec {
  id: SalonZoneId;
  order: number;
  title: string;
  subtitle: string;
  phaseLabel: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  hotspotPosition: [number, number, number];
  areaSqFt: string;
  lightingSpec: string;
  heroAttraction: string;
  materials: string[];
  buildChecklist: string[];
  servicesPerformed: string[];
  avgTicketInr: number;
  defaultCycleDays: number;
  designNarrative: string;
}

export type StylistTier =
  | "Creative Director"
  | "Art Director"
  | "Top Stylist"
  | "Senior Colorist"
  | "Head Spa Specialist";

export type LoyaltyTier = "Black Card VIP" | "Gold" | "Classic";

export type ReviewStatus = "Not Requested" | "Link Sent" | "Reviewed";

export type FollowUpChannel = "WhatsApp" | "SMS" | "Call" | "Email";

export type FollowUpOutcome =
  | "Sent - Awaiting Reply"
  | "Booked Revisit"
  | "Review Link Shared"
  | "Snoozed 14 Days";

export interface BillingLineItem {
  serviceName: string;
  category:
    | "Cut & Styling"
    | "Color & Balayage"
    | "Keratin & Smoothing"
    | "Head Spa & Scalp"
    | "Skin Care & Facials"
    | "Manicure, Pedicure & Nails"
    | "Reflexology & Body Spa"
    | "Waxing, De-Tan & Threading"
    | "Grooming"
    | "Bridal & Couture"
    | "Retail Care";
  zoneId: SalonZoneId;
  amount: number;
  cycleDays: number;
}

export interface BillingRecord {
  id: string;
  invoiceNumber: string;
  clientId: string;
  billingDate: string; // YYYY-MM-DD
  stylistName: string;
  stylistTier: StylistTier;
  paymentMethod: "UPI" | "Card" | "Cash" | "Membership";
  items: BillingLineItem[];
  totalAmount: number;
  recommendedCycleDays: number;
  notes?: string;
  followUpCompletedForBill?: boolean;
  bookedNextDate?: string;
}

export interface FollowUpLog {
  id: string;
  clientId: string;
  billingId: string;
  sentAt: string; // ISO date or YYYY-MM-DD HH:mm
  channel: FollowUpChannel;
  outcome: FollowUpOutcome;
  includedReviewLink: boolean;
  messagePreview: string;
}

export interface ClientRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  loyaltyTier: LoyaltyTier;
  preferredStylist: string;
  hairProfile: string;
  reviewStatus: ReviewStatus;
  reviewRequestedAt?: string;
  joinedDate: string;
}

export interface StudioSettings {
  branchName: string;
  cityLabel: string;
  whatsappSenderName: string;
  currencySymbol: string;
  googleReviewUrl: string;
  googlePlaceId: string;
}

export interface SalonDatabase {
  settings: StudioSettings;
  clients: ClientRecord[];
  billings: BillingRecord[];
  followUpLogs: FollowUpLog[];
}

export type FollowUpUrgency =
  | "overdue"
  | "due-now"
  | "due-this-month"
  | "upcoming"
  | "booked";

export interface ClientFollowUpSummary {
  client: ClientRecord;
  latestBilling: BillingRecord;
  previousBillings: BillingRecord[];
  lifetimeSpend: number;
  totalVisits: number;
  billingMonthKey: string; // YYYY-MM
  dueMonthKey: string; // YYYY-MM
  daysSinceBilling: number;
  daysUntilDue: number;
  nextDueDate: string;
  urgency: FollowUpUrgency;
  priorityScore: number;
  primaryService: BillingLineItem;
  logsForLatestBill: FollowUpLog[];
}
