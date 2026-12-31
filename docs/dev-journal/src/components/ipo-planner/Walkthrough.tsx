import { useState, useSyncExternalStore } from "react";
import {
  ACTIVE_MANDATE_STATUSES,
  STATUS_LABELS,
  STATUS_ORDER,
  UPI_MAX_LIMIT,
  UPI_RETAIL_LIMIT,
  buildApplication,
  formatINR,
  generateUpiQuotas,
  getBankUtilization,
  lotCost,
  validateNewApplication,
  type Application,
  type ApplicationStatus,
  type BankAccount,
  type BrokerAccount,
  type IPO,
  type IpoStoreState,
  type Person,
} from "./engine";
import { Alerts, BankTable, LOAD_EVENT, MandateBar, Metric, STORAGE_KEY } from "./index";
import styles from "./styles.module.css";

/* One shared example state so every section on the page stays in sync. */

type ExampleInputs = {
  price: number;
  lotSize: number;
  rahulLots: number;
  useKiranBank: boolean;
  extraCount: number;
  kiranStatus: ApplicationStatus;
};

let inputs: ExampleInputs = {
  price: 150,
  lotSize: 100,
  rahulLots: 1,
  useKiranBank: true,
  extraCount: 4,
  kiranStatus: "MANDATE_APPROVED",
};
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getSnapshot = () => inputs;
const set = (patch: Partial<ExampleInputs>) => {
  inputs = { ...inputs, ...patch };
  listeners.forEach((l) => l());
};

const rahul: Person = { id: "p-rahul", name: "Rahul", isActive: true };
const kiran: Person = { id: "p-kiran", name: "Kiran", isActive: true };
const rahulSbi: BankAccount = {
  id: "b-rahul-sbi", personId: rahul.id, bankCode: "SBIN", bankName: "State Bank of India",
  upiId: "rahul@oksbi", availableFunds: 150_000, isActive: true,
};
const kiranIcici: BankAccount = {
  id: "b-kiran-icici", personId: kiran.id, bankCode: "ICIC", bankName: "ICICI Bank",
  upiId: "kiran@okicici", availableFunds: 300_000, isActive: true,
};
const rahulZerodha: BrokerAccount = { id: "k-rahul-zerodha", personId: rahul.id, brokerName: "Zerodha", isActive: true };
const kiranGroww: BrokerAccount = { id: "k-kiran-groww", personId: kiran.id, brokerName: "Groww", isActive: true };

const extraIpo = (n: number): IPO => ({
  id: `ipo-extra-${n}`, name: `IPO ${String.fromCharCode(65 + n)}`, price: 150, lotSize: 100, openDate: "", closeDate: "",
  isOpen: true, quotas: generateUpiQuotas(150, 100),
});

function useExample() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const ipo: IPO = {
    id: "ipo-lumino", name: "Lumino", price: s.price, lotSize: s.lotSize, openDate: "", closeDate: "",
    isOpen: true, quotas: generateUpiQuotas(s.price, s.lotSize),
  };
  const cost = s.price * s.lotSize;
  const retail = ipo.quotas.find((q) => q.id === "retail");
  const shni = ipo.quotas.find((q) => q.id === "shni");

  const rahulApp: Application | null = retail
    ? { ...buildApplication({ personId: rahul.id, bankAccountId: rahulSbi.id, brokerAccountId: rahulZerodha.id, ipoId: ipo.id, quotaId: "retail", lots: Math.min(s.rahulLots, retail.maxLots), status: "APPLIED" }, ipo), id: "app-rahul" }
    : null;
  const kiranApp: Application | null = shni
    ? { ...buildApplication({ personId: kiran.id, bankAccountId: kiranIcici.id, brokerAccountId: kiranGroww.id, ipoId: ipo.id, quotaId: "shni", lots: shni.minLots, status: s.kiranStatus }, ipo), id: "app-kiran" }
    : null;
  const extras = Array.from({ length: s.extraCount }, (_, i) => {
    const x = extraIpo(i + 1);
    return { ...buildApplication({ personId: kiran.id, bankAccountId: kiranIcici.id, brokerAccountId: kiranGroww.id, ipoId: x.id, quotaId: "retail", lots: 1, status: "APPLIED" }, x), id: `app-extra-${i + 1}` };
  });
  const baseApps = [rahulApp, kiranApp].filter(Boolean) as Application[];
  const finalState: IpoStoreState = {
    people: [rahul, kiran],
    banks: [rahulSbi, kiranIcici],
    brokers: [rahulZerodha, kiranGroww],
    ipos: [ipo, ...extras.map((_, i) => extraIpo(i + 1))],
    applications: [...baseApps, ...extras],
  };
  return { s, ipo, cost, retail, shni, kiranApp, extras, baseApps, finalState };
}

/** "20 lots" when it divides evenly, otherwise "20.4, round down to 20 lots" (part of a lot can't be bought). */
const fitText = (limit: number, cost: number) => {
  const exact = limit / cost;
  const whole = Math.floor(exact);
  return Number.isInteger(exact) ? `${whole} lots` : `${exact.toFixed(1)}, round down to ${whole} lots`;
};

const countingRows = (retailMax: number, shniMax?: number) =>
  [...new Set([1, 2, 5, 10, retailMax, retailMax + 1, shniMax ?? 0].filter((n) => n >= 1 && n <= (shniMax ?? retailMax)))].sort(
    (a, b) => a - b,
  );

const Box = ({ children }: { children: React.ReactNode }) => (
  <div className={`${styles.card} ${styles.example}`}>{children}</div>
);

export function ExampleCast() {
  return (
    <Box>
      <div className={styles.metrics}>
        {([
          [rahul, rahulSbi, rahulZerodha],
          [kiran, kiranIcici, kiranGroww],
        ] as const).map(([p, b, k]) => (
          <div key={p.id} className={styles.metric}>
            <strong>{p.name}</strong>
            <span className={styles.muted}>Bank: {b.upiId} · {formatINR(b.availableFunds)}</span>
            <span className={styles.muted}>Broker: {k.brokerName}</span>
          </div>
        ))}
      </div>
    </Box>
  );
}

export function ExampleQuotas() {
  const { s, cost, retail, shni } = useExample();
  return (
    <Box>
      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.muted}>Price (₹)</span>
          <input className={styles.input} type="number" min={1} value={s.price} onChange={(e) => set({ price: Math.max(1, Number(e.target.value) || 1) })} />
        </label>
        <label className={styles.field}>
          <span className={styles.muted}>Lot size</span>
          <input className={styles.input} type="number" min={1} value={s.lotSize} onChange={(e) => set({ lotSize: Math.max(1, Number(e.target.value) || 1) })} />
        </label>
      </div>
      <ol className={styles.math}>
        <li>
          1 lot = {s.lotSize} shares × {formatINR(s.price)} = <strong>{formatINR(cost)}</strong>
        </li>
        <li>
          <strong>Retail</strong> (up to {formatINR(UPI_RETAIL_LIMIT)}): {formatINR(UPI_RETAIL_LIMIT)} ÷ {formatINR(cost)} ={" "}
          {fitText(UPI_RETAIL_LIMIT, cost)} → <strong>{retail ? `1 to ${retail.maxLots} lots` : "no Retail quota"}</strong>
        </li>
        <li>
          <strong>sHNI</strong> (above {formatINR(UPI_RETAIL_LIMIT)}, up to {formatINR(UPI_MAX_LIMIT)}): {formatINR(UPI_MAX_LIMIT)} ÷{" "}
          {formatINR(cost)} = {fitText(UPI_MAX_LIMIT, cost)} →{" "}
          <strong>{shni ? `${shni.minLots} to ${shni.maxLots} lots` : "no sHNI quota"}</strong>
        </li>
      </ol>
      {retail && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Lots</th>
              <th>Shares</th>
              <th>Amount</th>
              <th>Quota</th>
            </tr>
          </thead>
          <tbody>
            {countingRows(retail.maxLots, shni?.maxLots).map((lots) => (
              <tr key={lots}>
                <td>{lots}</td>
                <td>{lots * s.lotSize}</td>
                <td>{formatINR(lots * cost)}</td>
                <td>{lots <= retail.maxLots ? "Retail" : "sHNI"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Box>
  );
}

export function ExampleRetail() {
  const { s, ipo, cost, retail } = useExample();
  if (!retail) {
    return <Box>One lot exceeds {formatINR(UPI_RETAIL_LIMIT)}, so there is no Retail quota. Lower the price above.</Box>;
  }
  const ok = s.rahulLots <= retail.maxLots && s.rahulLots * cost <= rahulSbi.availableFunds;
  return (
    <Box>
      <p className={styles.muted}>
        Rahul&apos;s {formatINR(rahulSbi.availableFunds)} ÷ {formatINR(cost)} per lot ={" "}
        {fitText(rahulSbi.availableFunds, cost)} he can pay for. Retail allows up to {retail.maxLots} lots.
      </p>
      <label className={styles.field}>
        <span className={styles.muted}>Lots: {s.rahulLots} × {formatINR(cost)} = {formatINR(s.rahulLots * cost)}</span>
        <input type="range" min={1} max={Math.max(retail.maxLots + 3, 10)} value={s.rahulLots} onChange={(e) => set({ rahulLots: Number(e.target.value) })} />
      </label>
      <Alerts {...validateNewApplication({ person: rahul, bank: rahulSbi, broker: rahulZerodha, ipo, quota: retail, lots: s.rahulLots, existingApps: [] })} />
      {ok && <div className="alert alert--success">All checks pass. This application can be saved.</div>}
      {s.rahulLots > 1 && s.rahulLots <= retail.maxLots && (
        <p className={styles.muted}>
          Tip: if Retail is oversubscribed, each applicant can win only 1 lot by lottery. {s.rahulLots} lots has the same
          chance as 1 lot, and blocks {formatINR((s.rahulLots - 1) * cost)} extra.
        </p>
      )}
    </Box>
  );
}

export function ExampleShni() {
  const { ipo, shni, kiranApp, finalState, baseApps } = useExample();
  if (!shni || !kiranApp) return <Box>No sHNI range fits under the UPI limit with these numbers.</Box>;
  return (
    <Box>
      <p>
        Kiran bids the smallest sHNI size: {shni.minLots} lots × {formatINR(lotCost(ipo))} ={" "}
        <strong>{formatINR(kiranApp.amount)}</strong> via {kiranIcici.upiId}. That leaves{" "}
        {formatINR(kiranIcici.availableFunds - kiranApp.amount)} in her account.
      </p>
      <BankTable state={{ ...finalState, ipos: [ipo], applications: baseApps }} />
    </Box>
  );
}

export function ExampleThirdParty() {
  const { s, ipo, retail, baseApps } = useExample();
  const [again, setAgain] = useState(false);
  if (!retail) return null;
  const other = extraIpo(1);
  const v = again
    ? validateNewApplication({ person: rahul, bank: rahulSbi, broker: rahulZerodha, ipo, quota: retail, lots: 1, existingApps: baseApps })
    : validateNewApplication({
        person: rahul, bank: s.useKiranBank ? kiranIcici : rahulSbi, broker: rahulZerodha,
        ipo: other, quota: other.quotas[0], lots: 1, existingApps: baseApps,
      });
  return (
    <Box>
      <div className={styles.row}>
        <label className={styles.inline}>
          <input type="radio" checked={!again} onChange={() => setAgain(false)} />
          Rahul applies to {other.name}
        </label>
        {!again && (
          <label className={styles.inline}>
            <input type="checkbox" checked={s.useKiranBank} onChange={(e) => set({ useKiranBank: e.target.checked })} />
            …paying with Kiran&apos;s ICICI UPI
          </label>
        )}
      </div>
      <label className={styles.inline}>
        <input type="radio" checked={again} onChange={() => setAgain(true)} />
        Rahul applies to {ipo.name} Retail a second time
      </label>
      <Alerts {...v} />
      {!v.errors.length && !v.warnings.length && <div className="alert alert--success">All checks pass.</div>}
    </Box>
  );
}

export function ExampleMandates() {
  const { s, baseApps, extras } = useExample();
  const appsNow = [...baseApps, ...extras];
  const util = getBankUtilization(kiranIcici, appsNow);
  const next = extraIpo(s.extraCount + 1);
  const v = validateNewApplication({
    person: kiran, bank: kiranIcici, broker: kiranGroww, ipo: next, quota: next.quotas[0], lots: 1, existingApps: appsNow,
  });
  return (
    <Box>
      <div className={styles.row}>
        <MandateBar used={util.activeMandates} />
        <button className={styles.btn} onClick={() => set({ extraCount: Math.max(0, s.extraCount - 1) })} disabled={!s.extraCount}>
          − Remove
        </button>
        <button className={styles.btnPrimary} onClick={() => set({ extraCount: s.extraCount + 1 })} disabled={v.errors.length > 0}>
          + Apply to {next.name}
        </button>
      </div>
      <Alerts errors={v.errors} warnings={v.warnings.filter((w) => w.startsWith("Insufficient"))} />
    </Box>
  );
}

export function ExampleStatus() {
  const { s, kiranApp, baseApps, extras } = useExample();
  if (!kiranApp) return null;
  return (
    <Box>
      <div className={styles.statusFlow}>
        {STATUS_ORDER.map((st) => (
          <button
            key={st}
            className={`${styles.chip} ${st === s.kiranStatus ? styles.chipOn : ""} ${ACTIVE_MANDATE_STATUSES.includes(st) ? styles.chipActive : ""}`}
            onClick={() => set({ kiranStatus: st })}
          >
            {STATUS_LABELS[st]}
          </button>
        ))}
      </div>
      <div className={styles.row}>
        ICICI mandates: <MandateBar used={getBankUtilization(kiranIcici, [...baseApps, ...extras]).activeMandates} />
      </div>
    </Box>
  );
}

export function ExampleDashboard() {
  const { finalState } = useExample();
  const [loaded, setLoaded] = useState(false);
  const req = [rahulSbi, kiranIcici]
    .map((b) => getBankUtilization(b, finalState.applications).requiredFunds)
    .reduce((a, b) => a + b, 0);
  const avail = rahulSbi.availableFunds + kiranIcici.availableFunds;

  const loadIntoPlanner = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(finalState));
    window.dispatchEvent(new CustomEvent(LOAD_EVENT, { detail: finalState }));
    setLoaded(true);
    document.getElementById("ipo-live-planner")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <Box>
      <div className={styles.metrics}>
        <Metric label="Applications" value={String(finalState.applications.length)} />
        <Metric label="Required" value={formatINR(req)} />
        <Metric label="Available" value={formatINR(avail)} />
        <Metric label="Net" value={formatINR(avail - req)} tone={avail - req < 0 ? "danger" : "success"} />
      </div>
      <BankTable state={finalState} />
      <div className={styles.row}>
        <button className={styles.btnPrimary} onClick={loadIntoPlanner}>
          Load this example into the playground ↓
        </button>
        {loaded && <span className={styles.muted}>Loaded. Your previous playground data was replaced.</span>}
      </div>
    </Box>
  );
}
