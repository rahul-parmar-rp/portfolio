import BrowserOnly from "@docusaurus/BrowserOnly";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ACTIVE_MANDATE_STATUSES,
  EMPTY_STATE,
  MANDATE_CUTOFF,
  MAX_MANDATES_PER_BANK,
  SAMPLE_STATE,
  STATUS_LABELS,
  STATUS_ORDER,
  UPI_MAX_LIMIT,
  UPI_IPO_APPS,
  VALIDATED_SCSB_BANKS,
  buildApplication,
  findUpiIpoApp,
  formatINR,
  generateSpecialQuota,
  generateUpiQuotas,
  getBankUtilization,
  lotCost,
  summarize,
  toCsv,
  toShareText,
  uid,
  upiHandle,
  validateNewApplication,
  type ApplicationStatus,
  type IPO,
  type IpoStoreState,
} from "./engine";
import styles from "./styles.module.css";

export const STORAGE_KEY = "ipo_upi_planner_v1";
export const BLANK_STORAGE_KEY = "ipo_upi_planner_mine_v1";
export const LOAD_EVENT = "ipo-planner:load";

type Update = (fn: (s: IpoStoreState) => IpoStoreState) => void;

function useIpoStore(storageKey: string, initial: IpoStoreState, acceptExample: boolean) {
  const [state, setState] = useState<IpoStoreState>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setState({ ...EMPTY_STATE, ...JSON.parse(raw) });
    } catch {
      /* corrupted storage: keep sample */
    }
    setLoaded(true);
    if (!acceptExample) return;
    const onLoad = (e: Event) => setState((e as CustomEvent<IpoStoreState>).detail);
    window.addEventListener(LOAD_EVENT, onLoad);
    return () => window.removeEventListener(LOAD_EVENT, onLoad);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(storageKey, JSON.stringify(state));
  }, [state, loaded, storageKey]);

  const update: Update = useCallback((fn) => setState((s) => fn(s)), []);
  return { state, setState, update };
}

type Tab = "dashboard" | "applications" | "ipos" | "accounts";

const TABS: [Tab, string][] = [
  ["dashboard", "Dashboard"],
  ["applications", "Applications"],
  ["ipos", "IPOs"],
  ["accounts", "Accounts"],
];

type PlannerProps = {
  /** "sample" starts with demo data; "blank" starts empty for your own upcoming IPOs. */
  mode?: "sample" | "blank";
};

function Planner({ mode = "sample" }: PlannerProps) {
  const blank = mode === "blank";
  const { state, setState, update } = useIpoStore(
    blank ? BLANK_STORAGE_KEY : STORAGE_KEY,
    blank ? EMPTY_STATE : SAMPLE_STATE,
    !blank,
  );
  const [tab, setTab] = useState<Tab>(blank ? "accounts" : "dashboard");

  return (
    <div className={styles.shell} id={blank ? "ipo-blank-planner" : "ipo-live-planner"}>
      <div className={styles.header}>
        <div>
          <div className={styles.label}>{blank ? "Your planner" : "Playground"}</div>
          <h3 className={styles.title}>{blank ? "IPO UPI Planner: your data" : "IPO UPI Planner: sample data"}</h3>
          <p className={styles.subtitle}>
            {blank
              ? "Starts empty. Add your people, banks, brokers and upcoming IPOs."
              : "Pre-filled demo. Experiment freely."}{" "}
            Saved only in this browser (<code>localStorage</code>).
          </p>
        </div>
        <div className={styles.row}>
          {!blank && (
            <button className={styles.btn} onClick={() => setState(SAMPLE_STATE)}>
              Reset sample
            </button>
          )}
          <button
            className={styles.btn}
            onClick={() => confirm("Clear all data?") && setState(EMPTY_STATE)}
          >
            Clear
          </button>
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className={`${styles.tab} ${tab === id ? styles.tabActive : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "dashboard" && <DashboardTab state={state} />}
      {tab === "applications" && <ApplicationsTab state={state} update={update} />}
      {tab === "ipos" && <IposTab state={state} update={update} />}
      {tab === "accounts" && <AccountsTab state={state} update={update} />}
    </div>
  );
}

/* ---------------------------- Dashboard ---------------------------- */

function DashboardTab({ state }: { state: IpoStoreState }) {
  const s = useMemo(() => summarize(state), [state]);
  const pending = state.applications.filter((a) => a.status === "MANDATE_PENDING");
  const [copied, setCopied] = useState("");

  const copy = async () => {
    await navigator.clipboard.writeText(toShareText(state));
    setCopied("Copied for WhatsApp / Teams");
    setTimeout(() => setCopied(""), 2000);
  };

  const downloadCsv = () => {
    const blob = new Blob([toCsv(state)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ipo-upi-plan.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className={styles.stack}>
      <div className={styles.metrics}>
        <Metric label="Active IPOs" value={String(s.activeIpos)} />
        <Metric label="Applications" value={String(s.totalApplications)} />
        <Metric label="Total required" value={formatINR(s.totalRequired)} />
        <Metric label="Total available" value={formatINR(s.totalAvailable)} />
        <Metric
          label="Net remaining"
          value={formatINR(s.netRemaining)}
          tone={s.netRemaining < 0 ? "danger" : "success"}
        />
      </div>

      <div>
        <strong>Bank funding &amp; mandates</strong>
        <p className={styles.muted}>
          Only Applied → Allotment Pending bids block money and use 1 of the bank&apos;s {MAX_MANDATES_PER_BANK} mandate slots.
        </p>
        <BankTable state={state} />
      </div>

      {pending.length > 0 && (
        <div className="alert alert--warning">
          {pending.length} mandate(s) waiting for approval. Approve them in the UPI app before {MANDATE_CUTOFF}:{" "}
          {pending.map((a) => {
            const ipo = state.ipos.find((i) => i.id === a.ipoId);
            const who = state.people.find((p) => p.id === a.personId)?.name;
            return `${who} · ${ipo?.name}${ipo?.closeDate ? ` (closes ${ipo.closeDate})` : ""}`;
          }).join(", ")}
        </div>
      )}

      <div className={styles.row}>
        <button className={styles.btnPrimary} onClick={copy} disabled={!state.applications.length}>
          Copy for WhatsApp
        </button>
        <button className={styles.btn} onClick={downloadCsv} disabled={!state.applications.length}>
          Export CSV
        </button>
        {copied && <span className={styles.muted}>{copied}</span>}
      </div>
    </div>
  );
}

export function BankTable({ state }: { state: IpoStoreState }) {
  if (!state.banks.length) return <p className={styles.muted}>No bank accounts yet.</p>;
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Bank</th>
            <th>Owner</th>
            <th>Required</th>
            <th>Available</th>
            <th>Deficit</th>
            <th>Mandates</th>
          </tr>
        </thead>
        <tbody>
          {state.banks.map((b) => {
            const u = getBankUtilization(b, state.applications);
            return (
              <tr key={b.id} className={b.isActive ? "" : styles.dim}>
                <td>
                  {b.bankName}
                  <div className={styles.muted}>{b.upiId}</div>
                </td>
                <td>{state.people.find((p) => p.id === b.personId)?.name ?? "—"}</td>
                <td>{formatINR(u.requiredFunds)}</td>
                <td>{formatINR(u.availableFunds)}</td>
                <td className={u.deficit > 0 ? styles.danger : ""}>
                  {u.deficit > 0 ? formatINR(u.deficit) : "—"}
                </td>
                <td>
                  <MandateBar used={u.activeMandates} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function MandateBar({ used }: { used: number }) {
  return (
    <span className={styles.mandates} title={`${used} of ${MAX_MANDATES_PER_BANK} mandates used`}>
      {Array.from({ length: MAX_MANDATES_PER_BANK }, (_, i) => (
        <span key={i} className={`${styles.slot} ${i < used ? styles.slotUsed : ""}`} />
      ))}
      <span className={used >= MAX_MANDATES_PER_BANK ? styles.danger : ""}>
        {used} / {MAX_MANDATES_PER_BANK}
      </span>
    </span>
  );
}

export function Metric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "danger" | "success";
}) {
  return (
    <div className={styles.metric}>
      <span className={styles.muted}>{label}</span>
      <strong className={tone ? styles[tone] : ""}>{value}</strong>
    </div>
  );
}

export function Alerts({ errors, warnings }: { errors: string[]; warnings: string[] }) {
  if (!errors.length && !warnings.length) return null;
  return (
    <div className={styles.stackTight}>
      {errors.map((e) => (
        <div key={e} className="alert alert--danger" role="alert">
          {e}
        </div>
      ))}
      {warnings.map((w) => (
        <div key={w} className="alert alert--warning" role="status">
          {w}
        </div>
      ))}
    </div>
  );
}

/* --------------------------- Applications -------------------------- */

function ApplicationsTab({ state, update }: { state: IpoStoreState; update: Update }) {
  const [personId, setPersonId] = useState("");
  const [brokerId, setBrokerId] = useState("");
  const [bankId, setBankId] = useState("");
  const [ipoId, setIpoId] = useState("");
  const [quotaId, setQuotaId] = useState("");
  const [lots, setLots] = useState(1);
  const [statusMsg, setStatusMsg] = useState("");

  const person = state.people.find((p) => p.id === personId);
  const brokers = state.brokers.filter((b) => b.personId === personId);
  const broker = brokers.find((b) => b.id === brokerId);
  const ownBanks = state.banks.filter((b) => b.personId === personId);
  const otherBanks = state.banks.filter((b) => b.personId !== personId);
  const bank = state.banks.find((b) => b.id === bankId);
  const ipo = state.ipos.find((i) => i.id === ipoId);
  const quota = ipo?.quotas.find((q) => q.id === quotaId);

  useEffect(() => {
    setBrokerId(brokers[0]?.id ?? "");
    setBankId(ownBanks[0]?.id ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [personId]);

  useEffect(() => {
    const q = ipo?.quotas[0];
    setQuotaId(q?.id ?? "");
    setLots(q?.minLots ?? 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ipoId]);

  const validation =
    person && broker && bank && ipo && quota
      ? validateNewApplication({ person, bank, broker, ipo, quota, lots, existingApps: state.applications })
      : null;

  const save = (status: ApplicationStatus) => {
    if (!ipo || !validation || validation.errors.length) return;
    update((s) => ({
      ...s,
      applications: [
        ...s.applications,
        buildApplication(
          { personId, bankAccountId: bankId, brokerAccountId: brokerId, ipoId, quotaId, lots, status },
          ipo,
        ),
      ],
    }));
  };

  const changeStatus = (appId: string, status: ApplicationStatus) => {
    const app = state.applications.find((a) => a.id === appId);
    const appBank = state.banks.find((b) => b.id === app?.bankAccountId);
    if (!app || !appBank) return;
    const becomesActive =
      ACTIVE_MANDATE_STATUSES.includes(status) && !ACTIVE_MANDATE_STATUSES.includes(app.status);
    if (becomesActive && getBankUtilization(appBank, state.applications).mandateLimitReached) {
      setStatusMsg(
        `${appBank.bankName} (${appBank.upiId}) already has ${MAX_MANDATES_PER_BANK} active mandates. Free one first.`,
      );
      return;
    }
    setStatusMsg("");
    update((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.id === appId ? { ...a, status } : a)),
    }));
  };

  const missing = !state.people.length
    ? "Add a person in Accounts first."
    : !state.ipos.length
      ? "Add an IPO in the IPOs tab first."
      : "";

  return (
    <div className={styles.stack}>
      <div className={styles.card}>
        <strong>New application</strong>
        {missing ? (
          <p className={styles.muted}>{missing}</p>
        ) : (
          <>
            <div className={styles.formGrid}>
              <Field label="1. Person">
                <select className={styles.input} value={personId} onChange={(e) => setPersonId(e.target.value)}>
                  <option value="">Select…</option>
                  {state.people.filter((p) => p.isActive).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="2. Broker">
                <select className={styles.input} value={brokerId} onChange={(e) => setBrokerId(e.target.value)} disabled={!person}>
                  {!brokers.length && <option value="">No broker for this person</option>}
                  {brokers.map((b) => (
                    <option key={b.id} value={b.id}>{b.brokerName}{b.clientCode ? ` · ${b.clientCode}` : ""}</option>
                  ))}
                </select>
              </Field>
              <Field label="3. Bank (UPI)">
                <select className={styles.input} value={bankId} onChange={(e) => setBankId(e.target.value)} disabled={!person}>
                  <option value="">Select…</option>
                  {ownBanks.length > 0 && (
                    <optgroup label="Own accounts">
                      {ownBanks.map((b) => (
                        <option key={b.id} value={b.id}>{b.bankName} · {b.upiId}</option>
                      ))}
                    </optgroup>
                  )}
                  {otherBanks.length > 0 && (
                    <optgroup label="Other people (third-party)">
                      {otherBanks.map((b) => (
                        <option key={b.id} value={b.id}>{b.bankName} · {b.upiId}</option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </Field>
              <Field label="4. IPO">
                <select className={styles.input} value={ipoId} onChange={(e) => setIpoId(e.target.value)}>
                  <option value="">Select…</option>
                  {state.ipos.map((i) => (
                    <option key={i.id} value={i.id}>{i.name}{i.isOpen ? "" : " (closed)"}</option>
                  ))}
                </select>
              </Field>
              <Field label="5. Quota">
                <select
                  className={styles.input}
                  value={quotaId}
                  onChange={(e) => {
                    setQuotaId(e.target.value);
                    setLots(ipo?.quotas.find((q) => q.id === e.target.value)?.minLots ?? 1);
                  }}
                  disabled={!ipo}
                >
                  {ipo?.quotas.map((q) => (
                    <option key={q.id} value={q.id}>{q.name} ({q.minLots}–{q.maxLots} lots)</option>
                  ))}
                </select>
              </Field>
              <Field label="6. Lots">
                <input
                  className={styles.input}
                  type="number"
                  min={1}
                  value={lots}
                  onChange={(e) => setLots(Math.max(1, Number(e.target.value) || 1))}
                  disabled={!quota}
                />
              </Field>
            </div>

            {ipo && quota && (
              <p className={styles.calc}>
                {lots} lot × {ipo.lotSize} shares = <strong>{lots * ipo.lotSize} shares</strong> ·{" "}
                {lots} × {formatINR(lotCost(ipo))} = <strong>{formatINR(lots * lotCost(ipo))}</strong>
              </p>
            )}

            {validation && <Alerts {...validation} />}

            <div className={styles.row}>
              <button className={styles.btn} disabled={!validation || validation.errors.length > 0} onClick={() => save("DRAFT")}>
                Save as Draft
              </button>
              <button className={styles.btnPrimary} disabled={!validation || validation.errors.length > 0} onClick={() => save("APPLIED")}>
                Save as Applied
              </button>
            </div>
          </>
        )}
      </div>

      {statusMsg && <div className="alert alert--danger">{statusMsg}</div>}

      {state.applications.length === 0 ? (
        <p className={styles.muted}>No applications yet.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Person</th>
                <th>IPO · Quota</th>
                <th>Lots</th>
                <th>Shares</th>
                <th>Amount</th>
                <th>Bank / Broker</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {state.applications.map((a) => {
                const i = state.ipos.find((x) => x.id === a.ipoId);
                const b = state.banks.find((x) => x.id === a.bankAccountId);
                return (
                  <tr key={a.id}>
                    <td>{state.people.find((p) => p.id === a.personId)?.name ?? "—"}</td>
                    <td>
                      {i?.name ?? "—"}
                      <div className={styles.muted}>{i?.quotas.find((q) => q.id === a.quotaId)?.name}</div>
                    </td>
                    <td>{a.lots}</td>
                    <td>{a.shares}</td>
                    <td>{formatINR(a.amount)}</td>
                    <td>
                      {b?.upiId ?? "—"}
                      <div className={styles.muted}>
                        {state.brokers.find((x) => x.id === a.brokerAccountId)?.brokerName}
                      </div>
                    </td>
                    <td>
                      <select
                        className={styles.input}
                        value={a.status}
                        onChange={(e) => changeStatus(a.id, e.target.value as ApplicationStatus)}
                        aria-label="Status"
                      >
                        {STATUS_ORDER.map((st) => (
                          <option key={st} value={st}>{STATUS_LABELS[st]}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className={styles.btnDanger}
                        onClick={() =>
                          update((s) => ({ ...s, applications: s.applications.filter((x) => x.id !== a.id) }))
                        }
                        aria-label="Delete application"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className={styles.field}>
      <span className={styles.muted}>{label}</span>
      {children}
    </label>
  );
}

/* ------------------------------- IPOs ------------------------------ */

function IposTab({ state, update }: { state: IpoStoreState; update: Update }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [lotSize, setLotSize] = useState(0);
  const [openDate, setOpenDate] = useState("");
  const [closeDate, setCloseDate] = useState("");
  const preview = generateUpiQuotas(price, lotSize);
  const cost = price * lotSize;

  const add = () => {
    update((s) => ({
      ...s,
      ipos: [
        ...s.ipos,
        { id: uid("ipo"), name: name.trim(), price, lotSize, openDate, closeDate, isOpen: true, quotas: preview },
      ],
    }));
    setName("");
    setPrice(0);
    setLotSize(0);
    setOpenDate("");
    setCloseDate("");
  };

  const patchIpo = (id: string, fn: (i: IPO) => IPO) =>
    update((s) => ({ ...s, ipos: s.ipos.map((i) => (i.id === id ? fn(i) : i)) }));

  return (
    <div className={styles.stack}>
      <div className={styles.card}>
        <strong>Add IPO</strong>
        <div className={styles.formGrid}>
          <Field label="Name">
            <input className={styles.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Lumino" />
          </Field>
          <Field label="Price (₹, upper band)">
            <input className={styles.input} type="number" min={0} value={price || ""} onChange={(e) => setPrice(Number(e.target.value))} />
          </Field>
          <Field label="Lot size (shares)">
            <input className={styles.input} type="number" min={0} value={lotSize || ""} onChange={(e) => setLotSize(Number(e.target.value))} />
          </Field>
          <Field label="Open date">
            <input className={styles.input} type="date" value={openDate} onChange={(e) => setOpenDate(e.target.value)} />
          </Field>
          <Field label="Close date">
            <input className={styles.input} type="date" value={closeDate} onChange={(e) => setCloseDate(e.target.value)} />
          </Field>
        </div>
        {cost > 0 && (
          <p className={styles.calc}>
            1 lot = {formatINR(cost)} →{" "}
            {preview.length
              ? preview.map((q) => `${q.name}: ${q.minLots}–${q.maxLots} lots`).join(" · ")
              : `one lot exceeds the ${formatINR(UPI_MAX_LIMIT)} UPI limit`}
          </p>
        )}
        <button className={styles.btnPrimary} disabled={!name.trim() || !preview.length} onClick={add}>
          Add IPO
        </button>
      </div>

      {state.ipos.length === 0 && <p className={styles.muted}>No IPOs yet.</p>}
      {state.ipos.map((ipo) => {
        const appCount = state.applications.filter((a) => a.ipoId === ipo.id).length;
        const missingSpecial = (["Shareholder", "Employee"] as const).filter(
          (n) => !ipo.quotas.some((q) => q.id === n.toLowerCase()),
        );
        return (
          <div key={ipo.id} className={styles.card}>
            <div className={styles.rowBetween}>
              <div>
                <strong>{ipo.name}</strong>{" "}
                <span className={styles.muted}>
                  {formatINR(ipo.price)} × {ipo.lotSize} = {formatINR(lotCost(ipo))}/lot
                  {ipo.openDate && ` · ${ipo.openDate} → ${ipo.closeDate || "?"}`}
                </span>
              </div>
              <div className={styles.row}>
                <label className={styles.inline}>
                  <input
                    type="checkbox"
                    checked={ipo.isOpen}
                    onChange={(e) => patchIpo(ipo.id, (i) => ({ ...i, isOpen: e.target.checked }))}
                  />
                  Open
                </label>
                <button
                  className={styles.btnDanger}
                  onClick={() =>
                    (!appCount || confirm(`Delete ${ipo.name} and its ${appCount} application(s)?`)) &&
                    update((s) => ({
                      ...s,
                      ipos: s.ipos.filter((i) => i.id !== ipo.id),
                      applications: s.applications.filter((a) => a.ipoId !== ipo.id),
                    }))
                  }
                >
                  Delete
                </button>
              </div>
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Quota</th>
                  <th>Min lots</th>
                  <th>Max lots</th>
                  <th>Amount range</th>
                </tr>
              </thead>
              <tbody>
                {ipo.quotas.map((q) => (
                  <tr key={q.id}>
                    <td>{q.name}</td>
                    {(["minLots", "maxLots"] as const).map((k) => (
                      <td key={k}>
                        <input
                          className={`${styles.input} ${styles.narrow}`}
                          type="number"
                          min={1}
                          value={q[k]}
                          onChange={(e) =>
                            patchIpo(ipo.id, (i) => ({
                              ...i,
                              quotas: i.quotas.map((x) =>
                                x.id === q.id ? { ...x, [k]: Math.max(1, Number(e.target.value) || 1) } : x,
                              ),
                            }))
                          }
                        />
                      </td>
                    ))}
                    <td>
                      {formatINR(q.minLots * lotCost(ipo))} – {formatINR(q.maxLots * lotCost(ipo))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {missingSpecial.length > 0 && (
              <div className={styles.row}>
                {missingSpecial.map((n) => (
                  <button
                    key={n}
                    className={styles.btn}
                    onClick={() => {
                      const q = generateSpecialQuota(n, ipo.price, ipo.lotSize);
                      if (q) patchIpo(ipo.id, (i) => ({ ...i, quotas: [...i.quotas, q] }));
                    }}
                  >
                    + {n} quota
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ----------------------------- Accounts ---------------------------- */

function AccountsTab({ state, update }: { state: IpoStoreState; update: Update }) {
  const [personName, setPersonName] = useState("");
  const [bankPerson, setBankPerson] = useState("");
  const [bankCode, setBankCode] = useState(VALIDATED_SCSB_BANKS[0].code);
  const [upiId, setUpiId] = useState("");
  const [funds, setFunds] = useState(0);
  const [brokerPerson, setBrokerPerson] = useState("");
  const [brokerName, setBrokerName] = useState("");
  const [clientCode, setClientCode] = useState("");

  const scsb = VALIDATED_SCSB_BANKS.find((b) => b.code === bankCode)!;
  const upiApp = upiId.includes("@") ? findUpiIpoApp(upiId) : undefined;
  const nameOf = (id: string) => state.people.find((p) => p.id === id)?.name ?? "—";

  const removePerson = (id: string) => {
    const bankIds = state.banks.filter((b) => b.personId === id).map((b) => b.id);
    const linked = state.applications.filter((a) => a.personId === id || bankIds.includes(a.bankAccountId)).length;
    if (!confirm(`Delete ${nameOf(id)}, their banks, brokers and ${linked} linked application(s)?`)) return;
    update((s) => ({
      people: s.people.filter((p) => p.id !== id),
      banks: s.banks.filter((b) => b.personId !== id),
      brokers: s.brokers.filter((b) => b.personId !== id),
      ipos: s.ipos,
      applications: s.applications.filter((a) => a.personId !== id && !bankIds.includes(a.bankAccountId)),
    }));
  };

  const personSelect = (value: string, set: (v: string) => void) => (
    <select className={styles.input} value={value} onChange={(e) => set(e.target.value)}>
      <option value="">Select…</option>
      {state.people.map((p) => (
        <option key={p.id} value={p.id}>{p.name}</option>
      ))}
    </select>
  );

  return (
    <div className={styles.stack}>
      <div className={styles.card}>
        <strong>People</strong>
        <div className={styles.row}>
          <input className={styles.input} value={personName} onChange={(e) => setPersonName(e.target.value)} placeholder="Name" />
          <button
            className={styles.btnPrimary}
            disabled={!personName.trim()}
            onClick={() => {
              update((s) => ({ ...s, people: [...s.people, { id: uid("p"), name: personName.trim(), isActive: true }] }));
              setPersonName("");
            }}
          >
            Add person
          </button>
        </div>
        <ul className={styles.list}>
          {state.people.map((p) => (
            <li key={p.id} className={p.isActive ? "" : styles.dim}>
              <span>{p.name}</span>
              <span className={styles.row}>
                <ActiveToggle
                  checked={p.isActive}
                  onChange={(v) => update((s) => ({ ...s, people: s.people.map((x) => (x.id === p.id ? { ...x, isActive: v } : x)) }))}
                />
                <button className={styles.btnDanger} onClick={() => removePerson(p.id)} aria-label={`Delete ${p.name}`}>✕</button>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.card}>
        <strong>Bank accounts (SCSB + UPI)</strong>
        <div className={styles.formGrid}>
          <Field label="Owner">{personSelect(bankPerson, setBankPerson)}</Field>
          <Field label={`Bank (NPCI live on IPO · ${VALIDATED_SCSB_BANKS.length})`}>
            <select className={styles.input} value={bankCode} onChange={(e) => setBankCode(e.target.value)}>
              {VALIDATED_SCSB_BANKS.map((b) => (
                <option key={b.code} value={b.code}>{b.name} ({b.code})</option>
              ))}
            </select>
          </Field>
          <Field label="UPI ID">
            <input className={styles.input} value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@okaxis" list="ipo-upi-handles" />
            <datalist id="ipo-upi-handles">
              {UPI_IPO_APPS.flatMap((a) => a.handles.map((h) => <option key={h} value={`${upiId.split("@")[0] || "name"}${h}`}>{a.app}</option>))}
            </datalist>
          </Field>
          <Field label="Available funds (₹)">
            <input className={styles.input} type="number" min={0} value={funds || ""} onChange={(e) => setFunds(Number(e.target.value))} />
          </Field>
        </div>
        {upiId.includes("@") &&
          (upiApp ? (
            <div className={styles.muted}>✓ {upiApp.app}: live on IPO (NPCI)</div>
          ) : (
            <div className="alert alert--warning">
              {upiHandle(upiId)} is not on NPCI&apos;s list of UPI apps live on IPO. IPO mandates may not reach this ID.
            </div>
          ))}
        <button
          className={styles.btnPrimary}
          disabled={!bankPerson || !upiId.includes("@")}
          onClick={() => {
            update((s) => ({
              ...s,
              banks: [
                ...s.banks,
                { id: uid("b"), personId: bankPerson, bankCode, bankName: scsb.name, upiId: upiId.trim(), availableFunds: funds, isActive: true },
              ],
            }));
            setUpiId("");
            setFunds(0);
          }}
        >
          Add bank
        </button>
        <ul className={styles.list}>
          {state.banks.map((b) => (
            <li key={b.id} className={b.isActive ? "" : styles.dim}>
              <span>
                {nameOf(b.personId)} · {b.bankName} · {b.upiId}
              </span>
              <span className={styles.row}>
                <input
                  className={`${styles.input} ${styles.narrow}`}
                  type="number"
                  min={0}
                  value={b.availableFunds}
                  aria-label="Available funds"
                  onChange={(e) =>
                    update((s) => ({
                      ...s,
                      banks: s.banks.map((x) => (x.id === b.id ? { ...x, availableFunds: Number(e.target.value) || 0 } : x)),
                    }))
                  }
                />
                <ActiveToggle
                  checked={b.isActive}
                  onChange={(v) => update((s) => ({ ...s, banks: s.banks.map((x) => (x.id === b.id ? { ...x, isActive: v } : x)) }))}
                />
                <button
                  className={styles.btnDanger}
                  aria-label="Delete bank"
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      banks: s.banks.filter((x) => x.id !== b.id),
                      applications: s.applications.filter((a) => a.bankAccountId !== b.id),
                    }))
                  }
                >
                  ✕
                </button>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.card}>
        <strong>Brokers</strong>
        <div className={styles.formGrid}>
          <Field label="Owner">{personSelect(brokerPerson, setBrokerPerson)}</Field>
          <Field label="Broker">
            <input className={styles.input} value={brokerName} onChange={(e) => setBrokerName(e.target.value)} placeholder="Zerodha, Groww, Jainam…" list="ipo-brokers" />
            <datalist id="ipo-brokers">
              {["Zerodha", "Groww", "Jainam", "Upstox", "Angel One", "ICICI Direct"].map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </Field>
          <Field label="Client code (optional)">
            <input className={styles.input} value={clientCode} onChange={(e) => setClientCode(e.target.value)} />
          </Field>
        </div>
        <button
          className={styles.btnPrimary}
          disabled={!brokerPerson || !brokerName.trim()}
          onClick={() => {
            update((s) => ({
              ...s,
              brokers: [
                ...s.brokers,
                { id: uid("k"), personId: brokerPerson, brokerName: brokerName.trim(), clientCode: clientCode.trim() || undefined, isActive: true },
              ],
            }));
            setBrokerName("");
            setClientCode("");
          }}
        >
          Add broker
        </button>
        <ul className={styles.list}>
          {state.brokers.map((b) => (
            <li key={b.id} className={b.isActive ? "" : styles.dim}>
              <span>
                {nameOf(b.personId)} · {b.brokerName}
                {b.clientCode ? ` · ${b.clientCode}` : ""}
              </span>
              <span className={styles.row}>
                <ActiveToggle
                  checked={b.isActive}
                  onChange={(v) => update((s) => ({ ...s, brokers: s.brokers.map((x) => (x.id === b.id ? { ...x, isActive: v } : x)) }))}
                />
                <button
                  className={styles.btnDanger}
                  aria-label="Delete broker"
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      brokers: s.brokers.filter((x) => x.id !== b.id),
                      applications: s.applications.filter((a) => a.brokerAccountId !== b.id),
                    }))
                  }
                >
                  ✕
                </button>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ActiveToggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={styles.inline}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      Active
    </label>
  );
}

export default function IPOPlanner(props: PlannerProps) {
  return (
    <BrowserOnly fallback={<div>Loading planner…</div>}>
      {() => <Planner {...props} />}
    </BrowserOnly>
  );
}
