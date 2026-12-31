export type ApplicationStatus =
  | "DRAFT"
  | "APPLIED"
  | "MANDATE_PENDING"
  | "MANDATE_APPROVED"
  | "ALLOTMENT_PENDING"
  | "ALLOTTED"
  | "NOT_ALLOTTED"
  | "COMPLETED";

export const STATUS_ORDER: ApplicationStatus[] = [
  "DRAFT",
  "APPLIED",
  "MANDATE_PENDING",
  "MANDATE_APPROVED",
  "ALLOTMENT_PENDING",
  "ALLOTTED",
  "NOT_ALLOTTED",
  "COMPLETED",
];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  DRAFT: "Draft",
  APPLIED: "Applied",
  MANDATE_PENDING: "Mandate Pending",
  MANDATE_APPROVED: "Mandate Approved",
  ALLOTMENT_PENDING: "Allotment Pending",
  ALLOTTED: "Allotted",
  NOT_ALLOTTED: "Not Allotted",
  COMPLETED: "Completed",
};

/** Statuses where money is blocked and the bid uses 1 of the bank's 6 mandate slots. */
export const ACTIVE_MANDATE_STATUSES: ApplicationStatus[] = [
  "APPLIED",
  "MANDATE_PENDING",
  "MANDATE_APPROVED",
  "ALLOTMENT_PENDING",
];

/** SEBI ICDR: Retail Individual Investor bids up to ₹2 lakh. */
export const UPI_RETAIL_LIMIT = 200_000;
/** SEBI circular (Apr 2022): UPI can be used for bids up to ₹5 lakh. */
export const UPI_MAX_LIMIT = 500_000;
/** Small NII (sHNI) is ₹2–10 lakh; the part above ₹5 lakh needs net-banking/branch ASBA. */
export const SHNI_MAX_LIMIT = 1_000_000;
/**
 * Banks allow at most 6 live IPO mandates per account at a time. This is observed bank behaviour,
 * not a published SEBI/NPCI rule.
 */
export const MAX_MANDATES_PER_BANK = 6;
/** UPI mandates must be approved by 5 PM on the issue's closing day (T+3 framework). */
export const MANDATE_CUTOFF = "5 PM on the closing day";

export interface SCSBBank {
  /** IFSC bank prefix (first 4 characters of any branch IFSC) */
  code: string;
  name: string;
}

/**
 * NPCI "Customer banks live on IPO": SCSBs that can act as the issuer (customer) bank for a UPI IPO bid.
 * Source API: https://www.npci.org.in/api/all-members-tab-details?product_name=UPI&tab_name=customer-bank&page_no=1&page_size=200
 * (browser-only; see the "Bank list" section of the docs page for how to refresh). Snapshot: Dec 2026.
 * IFSC codes from https://github.com/razorpay/ifsc (src/banknames.json).
 */
export const VALIDATED_SCSB_BANKS: SCSBBank[] = [
  { code: "AUBL", name: "AU Small Finance Bank" },
  { code: "UTIB", name: "Axis Bank" },
  { code: "BDBL", name: "Bandhan Bank" },
  { code: "BARB", name: "Bank of Baroda" },
  { code: "BKID", name: "Bank of India" },
  { code: "MAHB", name: "Bank of Maharashtra" },
  { code: "CNRB", name: "Canara Bank" },
  { code: "CLBL", name: "Capital Small Finance Bank" },
  { code: "CBIN", name: "Central Bank of India" },
  { code: "CIUB", name: "City Union Bank" },
  { code: "DBSS", name: "DBS Bank India" },
  { code: "DCBL", name: "DCB Bank" },
  { code: "DEUT", name: "Deutsche Bank" },
  { code: "DLXB", name: "Dhanlaxmi Bank" },
  { code: "ESFB", name: "Equitas Small Finance Bank" },
  { code: "HDFC", name: "HDFC Bank" },
  { code: "HSBC", name: "HSBC Bank" },
  { code: "ICIC", name: "ICICI Bank" },
  { code: "IBKL", name: "IDBI Bank" },
  { code: "IDFB", name: "IDFC FIRST Bank" },
  { code: "IDIB", name: "Indian Bank" },
  { code: "IOBA", name: "Indian Overseas Bank" },
  { code: "INDB", name: "IndusInd Bank" },
  { code: "JSFB", name: "Jana Small Finance Bank" },
  { code: "JSBP", name: "Janata Sahakari Bank" },
  { code: "JIOP", name: "Jio Payments Bank" },
  { code: "KARB", name: "Karnataka Bank" },
  { code: "KVBL", name: "Karur Vysya Bank" },
  { code: "KKBK", name: "Kotak Mahindra Bank" },
  { code: "NNSB", name: "Nutan Nagarik Sahakari Bank" },
  { code: "PSIB", name: "Punjab & Sind Bank" },
  { code: "PUNB", name: "Punjab National Bank" },
  { code: "RNSB", name: "Rajkot Nagarik Sahakari Bank" },
  { code: "RATN", name: "RBL Bank" },
  { code: "SRCB", name: "Saraswat Co-operative Bank" },
  { code: "NESF", name: "Slice Small Finance Bank" },
  { code: "SIBL", name: "South Indian Bank" },
  { code: "SCBL", name: "Standard Chartered Bank" },
  { code: "SBIN", name: "State Bank of India" },
  { code: "SVCB", name: "SVC Co-operative Bank" },
  { code: "TMBL", name: "Tamilnad Mercantile Bank" },
  { code: "AMCB", name: "The Ahmedabad Mercantile Co-operative Bank" },
  { code: "CSBK", name: "CSB Bank (Catholic Syrian Bank)" },
  { code: "FDRL", name: "The Federal Bank" },
  { code: "JAKA", name: "The Jammu & Kashmir Bank" },
  { code: "KCCB", name: "The Kalupur Commercial Co-operative Bank" },
  { code: "MSNU", name: "The Mehsana Urban Co-operative Bank" },
  { code: "SPCB", name: "The Surat People's Co-operative Bank" },
  { code: "TJSB", name: "TJSB Sahakari Bank" },
  { code: "UCBA", name: "UCO Bank" },
  { code: "UJVN", name: "Ujjivan Small Finance Bank" },
  { code: "UBIN", name: "Union Bank of India" },
  { code: "UTKS", name: "Utkarsh Small Finance Bank" },
  { code: "YESB", name: "Yes Bank" },
];

export interface UpiIpoApp {
  app: string;
  handles: string[];
}

/**
 * NPCI "UPI Applications live on IPO": only UPI IDs on these handles receive IPO block mandates.
 * A handle belongs to the UPI app, not to the bank (e.g. Google Pay @okaxis can be linked to any bank).
 * Source API: same endpoint with tab_name=upi-apps-live-on-ipo. Snapshot: Dec 2026.
 */
export const UPI_IPO_APPS: UpiIpoApp[] = [
  { app: "Bajaj Finserv", handles: ["@abfspay"] },
  { app: "BHIM Baroda Pay", handles: ["@barodampay"] },
  { app: "BHIM PayWiz", handles: ["@idbi"] },
  { app: "BHIM", handles: ["@upi"] },
  { app: "BHIM AUPay", handles: ["@aubank"] },
  { app: "BHIM Bandhan UPI", handles: ["@bandhan"] },
  { app: "BHIM DLB UPI / DhanSmart", handles: ["@dlb"] },
  { app: "BHIM IndusPay", handles: ["@indus"] },
  { app: "BHIM KBL UPI", handles: ["@kbl"] },
  { app: "BHIM Lotza UPI", handles: ["@federal"] },
  { app: "BHIM PNB", handles: ["@pnb"] },
  { app: "BHIM SBIPay", handles: ["@sbi"] },
  { app: "BHIM UCO UPI", handles: ["@uco"] },
  { app: "DigiBank (DBS)", handles: ["@dbs"] },
  { app: "Freecharge", handles: ["@freecharge"] },
  { app: "Google Pay", handles: ["@okhdfcbank", "@okaxis", "@oksbi", "@okicici"] },
  { app: "Groww Pay", handles: ["@yesg"] },
  { app: "HSBC Simply Pay", handles: ["@hsbc"] },
  { app: "iMobile (ICICI)", handles: ["@icici"] },
  { app: "Indie (IndusInd)", handles: ["@indie"] },
  { app: "INDmoney", handles: ["@inhdfc"] },
  { app: "IndOASIS", handles: ["@indianbank", "@allbank"] },
  { app: "Kotak Mobile Banking", handles: ["@kotak"] },
  { app: "MobiKwik", handles: ["@ikwik"] },
  { app: "Navi", handles: ["@naviaxis"] },
  { app: "Union Ease", handles: ["@unionbankofindia", "@uboi", "@unionbank"] },
  { app: "Paytm", handles: ["@ptaxis", "@pthdfc", "@ptyes", "@ptsbi"] },
  { app: "PayZapp (HDFC)", handles: ["@pz"] },
  { app: "PhonePe", handles: ["@ybl", "@axl", "@ibl"] },
  { app: "Shriram One", handles: ["@shriramhdfcbank"] },
  { app: "SIB Mirror+", handles: ["@sib"] },
  { app: "YES Pay Next", handles: ["@yespay"] },
  { app: "TMB MBank", handles: ["@tmb"] },
  { app: "Slice", handles: ["@slc"] },
  { app: "Kotak811", handles: ["@kotakbank"] },
  { app: "MyJio / JioFinance", handles: ["@jio"] },
];

/** Lists in use: built-in snapshots, replaced at runtime by fresher data from static/data/ipo-live.json. */
export const lists: { banks: SCSBBank[]; upiApps: UpiIpoApp[]; source: "built-in" | "live"; fetchedAt?: string } = {
  banks: VALIDATED_SCSB_BANKS,
  upiApps: UPI_IPO_APPS,
  source: "built-in",
};

/** Common brokers that support UPI IPO bids. No public broker API exists, so this list is maintained by hand. */
export const BROKERS = [
  "Zerodha", "Groww", "Angel One", "Upstox", "ICICI Direct", "HDFC Sky", "HDFC Securities", "Kotak Securities",
  "Kotak Neo", "Motilal Oswal", "5paisa", "Dhan", "Paytm Money", "SBI Securities", "Axis Direct", "Sharekhan",
  "IIFL Securities", "Fyers", "mStock", "Jainam", "Samco", "Choice", "Nuvama", "INDmoney",
];

export const upiHandle = (upiId: string) => {
  const at = upiId.lastIndexOf("@");
  return at >= 0 ? upiId.slice(at).trim().toLowerCase() : "";
};

export const findUpiIpoApp = (upiId: string): UpiIpoApp | undefined => {
  const handle = upiHandle(upiId);
  return handle ? lists.upiApps.find((a) => a.handles.includes(handle)) : undefined;
};

export interface Person {
  id: string;
  name: string;
  isActive: boolean;
}

export interface BankAccount {
  id: string;
  personId: string;
  bankCode: string;
  bankName: string;
  upiId: string;
  availableFunds: number;
  isActive: boolean;
  /** Optional branch IFSC; looked up live via the Razorpay IFSC API. */
  ifsc?: string;
}

export interface BrokerAccount {
  id: string;
  personId: string;
  brokerName: string;
  clientCode?: string;
  isActive: boolean;
}

export interface IPOQuota {
  id: string;
  name: string;
  minLots: number;
  maxLots: number;
}

export interface IPO {
  id: string;
  name: string;
  price: number;
  lotSize: number;
  openDate: string;
  closeDate: string;
  isOpen: boolean;
  quotas: IPOQuota[];
  /** Archived IPOs are hidden from forms and the optimizer but keep their history. */
  archived?: boolean;
  /** NSE symbol when imported from live data. */
  symbol?: string;
  board?: "MAINBOARD" | "SME";
}

/** Retail and sHNI are the two "investor categories"; one PAN may use only one of them per IPO. */
export const INVESTOR_CATEGORY_QUOTAS = ["retail", "shni"];

export interface Application {
  id: string;
  personId: string;
  bankAccountId: string;
  brokerAccountId: string;
  ipoId: string;
  quotaId: string;
  lots: number;
  shares: number;
  amount: number;
  status: ApplicationStatus;
  createdAt: string;
}

export interface IpoStoreState {
  people: Person[];
  banks: BankAccount[];
  brokers: BrokerAccount[];
  ipos: IPO[];
  applications: Application[];
}

export const EMPTY_STATE: IpoStoreState = {
  people: [],
  banks: [],
  brokers: [],
  ipos: [],
  applications: [],
};

export const lotCost = (ipo: Pick<IPO, "price" | "lotSize">) => ipo.price * ipo.lotSize;

export const formatINR = (n: number) =>
  `${n < 0 ? "-" : ""}₹${Math.abs(Math.round(n)).toLocaleString("en-IN")}`;

export const uid = (prefix = "id") =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;

/**
 * Automatically generates UPI-eligible Retail (<= 2L) and sHNI (2L - 5L) quotas
 * from just the IPO price and lot size.
 */
export function generateUpiQuotas(price: number, lotSize: number): IPOQuota[] {
  const cost = price * lotSize;
  if (cost <= 0) return [];

  const quotas: IPOQuota[] = [];
  const maxRetailLots = Math.floor(UPI_RETAIL_LIMIT / cost);

  if (maxRetailLots >= 1) {
    quotas.push({ id: "retail", name: "Retail", minLots: 1, maxLots: maxRetailLots });
  }

  const minShniLots = maxRetailLots + 1;
  const maxShniLots = Math.floor(UPI_MAX_LIMIT / cost);

  if (maxShniLots >= minShniLots) {
    quotas.push({ id: "shni", name: "sHNI (UPI)", minLots: minShniLots, maxLots: maxShniLots });
  }

  return quotas;
}

/**
 * Optional reservation quotas. You may apply here AND in Retail with the same PAN.
 * Shareholder: up to ₹2 lakh (Retail-sized). Employee: up to ₹5 lakh.
 */
export function generateSpecialQuota(
  name: "Shareholder" | "Employee",
  price: number,
  lotSize: number,
): IPOQuota | null {
  const cost = price * lotSize;
  const cap = name === "Shareholder" ? UPI_RETAIL_LIMIT : UPI_MAX_LIMIT;
  const maxLots = cost > 0 ? Math.floor(cap / cost) : 0;
  if (maxLots < 1) return null;
  return { id: name.toLowerCase(), name, minLots: 1, maxLots };
}

export interface BankUtilization {
  bankAccountId: string;
  activeMandates: number;
  remainingMandates: number;
  mandateLimitReached: boolean;
  requiredFunds: number;
  availableFunds: number;
  deficit: number;
}

/** Money needed in one bank account across every IPO bid that is currently blocking funds. */
export function getBankUtilization(
  bank: BankAccount,
  applications: Application[],
): BankUtilization {
  const activeApps = applications.filter(
    (app) => app.bankAccountId === bank.id && ACTIVE_MANDATE_STATUSES.includes(app.status),
  );
  const requiredFunds = activeApps.reduce((sum, app) => sum + app.amount, 0);
  return {
    bankAccountId: bank.id,
    activeMandates: activeApps.length,
    remainingMandates: Math.max(0, MAX_MANDATES_PER_BANK - activeApps.length),
    mandateLimitReached: activeApps.length >= MAX_MANDATES_PER_BANK,
    requiredFunds,
    availableFunds: bank.availableFunds,
    deficit: Math.max(0, requiredFunds - bank.availableFunds),
  };
}

export interface ValidationResult {
  errors: string[];
  warnings: string[];
}

export function validateNewApplication(params: {
  person: Person;
  bank: BankAccount;
  broker: BrokerAccount;
  ipo: IPO;
  quota: IPOQuota;
  lots: number;
  existingApps: Application[];
}): ValidationResult {
  const { person, bank, broker, ipo, quota, lots, existingApps } = params;
  const errors: string[] = [];
  const warnings: string[] = [];

  const amount = ipo.price * ipo.lotSize * lots;

  if (ipo.archived) errors.push(`IPO "${ipo.name}" is archived.`);
  if (!ipo.isOpen) errors.push(`IPO "${ipo.name}" is currently closed.`);
  if (!bank.isActive) errors.push(`Bank account (${bank.bankName}) is inactive.`);
  if (!broker.isActive) errors.push(`Broker (${broker.brokerName}) is inactive.`);

  if (lots < quota.minLots || lots > quota.maxLots) {
    errors.push(`Lots must be between ${quota.minLots} and ${quota.maxLots} for ${quota.name}.`);
  }

  if (amount > UPI_MAX_LIMIT) {
    errors.push(`Amount ${formatINR(amount)} exceeds the ₹5,00,000 UPI limit.`);
  }

  const sameIpo = existingApps.filter((app) => app.ipoId === ipo.id);

  const bankUtil = getBankUtilization(bank, existingApps);
  if (bankUtil.mandateLimitReached) {
    errors.push(
      `${bank.bankName} (${bank.upiId}) already has ${MAX_MANDATES_PER_BANK} live IPO mandates. Wait for one to finish (allotted / not allotted) or use another account.`,
    );
  }

  if (sameIpo.some((app) => app.bankAccountId === bank.id)) {
    warnings.push(
      `${bank.bankName} (${bank.upiId}) is already used for ${ipo.name}. SEBI's rule is one application per bank account per IPO.`,
    );
  }

  const isInvestorCat = INVESTOR_CATEGORY_QUOTAS.includes(quota.id);
  if (sameIpo.some((app) => app.personId === person.id && app.quotaId === quota.id)) {
    errors.push(
      `${person.name} already applied to ${ipo.name} in ${quota.name}. Two applications on one PAN in the same category get all of them rejected.`,
    );
  } else if (
    isInvestorCat &&
    sameIpo.some((app) => app.personId === person.id && INVESTOR_CATEGORY_QUOTAS.includes(app.quotaId))
  ) {
    errors.push(
      `${person.name} already has a Retail/sHNI bid in ${ipo.name}. One PAN can use only one of Retail or sHNI per IPO; both would be treated as multiple bids.`,
    );
  } else if (sameIpo.some((app) => app.personId === person.id)) {
    warnings.push(
      `${person.name} also has a ${ipo.name} bid in another category. That's allowed only for Employee/Shareholder reservations.`,
    );
  }

  if (bank.personId !== person.id) {
    warnings.push(
      `Third-party account: ${bank.bankName} belongs to someone else. SEBI's rules say such bids are liable for rejection.`,
    );
  }

  if (bankUtil.requiredFunds + amount > bank.availableFunds) {
    const shortfall = bankUtil.requiredFunds + amount - bank.availableFunds;
    warnings.push(
      `Not enough money in ${bank.bankName}: add ${formatINR(shortfall)} before approving the mandate, or the block will fail.`,
    );
  }

  if (!findUpiIpoApp(bank.upiId)) {
    warnings.push(
      `UPI handle "${upiHandle(bank.upiId) || bank.upiId}" is not on NPCI's list of apps live on IPO, so the mandate may never arrive.`,
    );
  }

  return { errors, warnings };
}

export function buildApplication(
  input: Omit<Application, "id" | "shares" | "amount" | "createdAt">,
  ipo: IPO,
): Application {
  return {
    ...input,
    id: uid("app"),
    shares: input.lots * ipo.lotSize,
    amount: input.lots * lotCost(ipo),
    createdAt: new Date().toISOString(),
  };
}

export function summarize(state: IpoStoreState) {
  const activeBanks = state.banks.filter((b) => b.isActive);
  const utils = activeBanks.map((b) => getBankUtilization(b, state.applications));
  const totalRequired = utils.reduce((s, u) => s + u.requiredFunds, 0);
  const totalAvailable = activeBanks.reduce((s, b) => s + b.availableFunds, 0);
  return {
    activeIpos: state.ipos.filter((i) => i.isOpen && !i.archived).length,
    totalApplications: state.applications.length,
    totalRequired,
    totalAvailable,
    netRemaining: totalAvailable - totalRequired,
    utils,
  };
}

export function toCsv(state: IpoStoreState): string {
  const header = ["Person", "IPO", "Quota", "Lots", "Shares", "Amount", "Bank", "UPI ID", "Broker", "Status"];
  const rows = state.applications.map((a) => {
    const ipo = state.ipos.find((i) => i.id === a.ipoId);
    const bank = state.banks.find((b) => b.id === a.bankAccountId);
    return [
      state.people.find((p) => p.id === a.personId)?.name ?? "",
      ipo?.name ?? "",
      ipo?.quotas.find((q) => q.id === a.quotaId)?.name ?? "",
      a.lots,
      a.shares,
      a.amount,
      bank?.bankName ?? "",
      bank?.upiId ?? "",
      state.brokers.find((b) => b.id === a.brokerAccountId)?.brokerName ?? "",
      STATUS_LABELS[a.status],
    ];
  });
  return [header, ...rows]
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

export function toShareText(state: IpoStoreState): string {
  const s = summarize(state);
  const lines = [
    "*IPO UPI Plan*",
    `Applications: ${s.totalApplications} · Required: ${formatINR(s.totalRequired)} · Available: ${formatINR(s.totalAvailable)} · Net: ${formatINR(s.netRemaining)}`,
    "",
  ];
  for (const ipo of state.ipos) {
    const apps = state.applications.filter((a) => a.ipoId === ipo.id);
    if (!apps.length) continue;
    lines.push(`*${ipo.name}*`);
    for (const a of apps) {
      const person = state.people.find((p) => p.id === a.personId)?.name ?? "?";
      const quota = ipo.quotas.find((q) => q.id === a.quotaId)?.name ?? "?";
      const bank = state.banks.find((b) => b.id === a.bankAccountId);
      lines.push(
        `• ${person} — ${quota} ${a.lots} lot(s) = ${formatINR(a.amount)} via ${bank?.upiId ?? "?"} [${STATUS_LABELS[a.status]}]`,
      );
    }
    lines.push("");
  }
  for (const u of s.utils) {
    const bank = state.banks.find((b) => b.id === u.bankAccountId);
    if (u.deficit > 0) lines.push(`⚠️ ${bank?.bankName} (${bank?.upiId}) short by ${formatINR(u.deficit)}`);
  }
  return lines.join("\n").trim();
}

const today = new Date();
const isoDate = (offsetDays: number) =>
  new Date(today.getTime() + offsetDays * 86_400_000).toISOString().slice(0, 10);

export const SAMPLE_STATE: IpoStoreState = {
  people: [
    { id: "p-rahul", name: "Rahul", isActive: true },
    { id: "p-kiran", name: "Kiran", isActive: true },
    { id: "p-narendra", name: "Narendra", isActive: true },
    { id: "p-miral", name: "Miral", isActive: true },
  ],
  banks: [
    { id: "b-rahul-sbi", personId: "p-rahul", bankCode: "SBIN", bankName: "State Bank of India", upiId: "rahul@oksbi", availableFunds: 150_000, isActive: true },
    { id: "b-kiran-icici", personId: "p-kiran", bankCode: "ICIC", bankName: "ICICI Bank", upiId: "kiran@okicici", availableFunds: 300_000, isActive: true },
    { id: "b-narendra-hdfc", personId: "p-narendra", bankCode: "HDFC", bankName: "HDFC Bank", upiId: "narendra@okhdfcbank", availableFunds: 250_000, isActive: true },
    { id: "b-miral-axis", personId: "p-miral", bankCode: "UTIB", bankName: "Axis Bank", upiId: "miral@okaxis", availableFunds: 200_000, isActive: true },
  ],
  brokers: [
    { id: "k-rahul-zerodha", personId: "p-rahul", brokerName: "Zerodha", isActive: true },
    { id: "k-kiran-groww", personId: "p-kiran", brokerName: "Groww", isActive: true },
    { id: "k-narendra-jainam", personId: "p-narendra", brokerName: "Jainam", isActive: true },
    { id: "k-miral-zerodha", personId: "p-miral", brokerName: "Zerodha", isActive: true },
  ],
  ipos: [
    { id: "ipo-lumino", name: "Lumino", price: 150, lotSize: 100, openDate: isoDate(0), closeDate: isoDate(2), isOpen: true, quotas: generateUpiQuotas(150, 100) },
    { id: "ipo-esds", name: "ESDS", price: 280, lotSize: 50, openDate: isoDate(1), closeDate: isoDate(3), isOpen: true, quotas: generateUpiQuotas(280, 50) },
  ],
  applications: [
    { id: "app-1", personId: "p-rahul", bankAccountId: "b-rahul-sbi", brokerAccountId: "k-rahul-zerodha", ipoId: "ipo-lumino", quotaId: "retail", lots: 1, shares: 100, amount: 15_000, status: "MANDATE_APPROVED", createdAt: today.toISOString() },
    { id: "app-2", personId: "p-kiran", bankAccountId: "b-kiran-icici", brokerAccountId: "k-kiran-groww", ipoId: "ipo-lumino", quotaId: "shni", lots: 14, shares: 1_400, amount: 210_000, status: "MANDATE_PENDING", createdAt: today.toISOString() },
    { id: "app-3", personId: "p-narendra", bankAccountId: "b-narendra-hdfc", brokerAccountId: "k-narendra-jainam", ipoId: "ipo-esds", quotaId: "retail", lots: 1, shares: 50, amount: 14_000, status: "DRAFT", createdAt: today.toISOString() },
  ],
};
