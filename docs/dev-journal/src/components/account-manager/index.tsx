import BrowserOnly from "@docusaurus/BrowserOnly";
import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./styles.module.css";

type LoginMethod = "Google OAuth" | "Email + Password" | "Phone OTP" | "GitHub OAuth" | "Apple Sign-In" | "Passkey";
type Category = "Finance" | "Dev & Cloud" | "Google Storage" | "Shopping" | "Social" | "Other";

type AccountEntry = {
  id: string;
  service: string;
  url: string;
  accountEmail: string;
  loginMethod: LoginMethod;
  category: Category;
  twoFactor: string;
  notes: string;
};

const STORAGE_KEY = "account-manager:v1";

const LOGIN_METHODS: LoginMethod[] = [
  "Google OAuth",
  "Email + Password",
  "Phone OTP",
  "GitHub OAuth",
  "Apple Sign-In",
  "Passkey",
];

const CATEGORIES: Category[] = ["Finance", "Dev & Cloud", "Google Storage", "Shopping", "Social", "Other"];

const SAMPLE_ENTRIES: AccountEntry[] = [
  {
    id: "a1",
    service: "GitHub",
    url: "https://github.com",
    accountEmail: "dev.primary@gmail.com",
    loginMethod: "Passkey",
    category: "Dev & Cloud",
    twoFactor: "Authenticator App",
    notes: "Primary developer profile + SSH keys",
  },
  {
    id: "a2",
    service: "Zerodha Kite",
    url: "https://kite.zerodha.com",
    accountEmail: "finance.personal@gmail.com",
    loginMethod: "Email + Password",
    category: "Finance",
    twoFactor: "TOTP App",
    notes: "Linked to SBI savings & primary PAN",
  },
  {
    id: "a3",
    service: "Google Photos Archive 2023",
    url: "https://photos.google.com",
    accountEmail: "photos.archive.1@gmail.com",
    loginMethod: "Google OAuth",
    category: "Google Storage",
    twoFactor: "Recovery -> dev.primary@gmail.com",
    notes: "15 GB slot #1 (2022-2023 trips & family)",
  },
  {
    id: "a4",
    service: "Vercel",
    url: "https://vercel.com",
    accountEmail: "dev.primary@gmail.com",
    loginMethod: "GitHub OAuth",
    category: "Dev & Cloud",
    twoFactor: "Via GitHub",
    notes: "Hosts Next.js portfolio",
  },
  {
    id: "a5",
    service: "Swiggy / Zomato",
    url: "https://swiggy.com",
    accountEmail: "shopping.misc@gmail.com",
    loginMethod: "Phone OTP",
    category: "Shopping",
    twoFactor: "SMS OTP",
    notes: "Keeps promotional emails off primary inbox",
  },
];

function AccountManagerInner() {
  const [entries, setEntries] = useState<AccountEntry[]>(SAMPLE_ENTRIES);
  const [loaded, setLoaded] = useState(false);

  const [query, setQuery] = useState("");
  const [selectedEmail, setSelectedEmail] = useState<string>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const [service, setService] = useState("");
  const [url, setUrl] = useState("");
  const [accountEmail, setAccountEmail] = useState("");
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("Google OAuth");
  const [category, setCategory] = useState<Category>("Other");
  const [twoFactor, setTwoFactor] = useState("Authenticator App");
  const [notes, setNotes] = useState("");
  const importRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setEntries(parsed);
      }
    } catch {
      /* keep sample */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries, loaded]);

  const emailCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) {
      map.set(e.accountEmail, (map.get(e.accountEmail) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (selectedEmail !== "ALL" && e.accountEmail !== selectedEmail) return false;
      if (selectedCategory !== "ALL" && e.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        e.service.toLowerCase().includes(q) ||
        e.accountEmail.toLowerCase().includes(q) ||
        e.url.toLowerCase().includes(q) ||
        e.notes.toLowerCase().includes(q) ||
        e.loginMethod.toLowerCase().includes(q)
      );
    });
  }, [entries, query, selectedEmail, selectedCategory]);

  const addEntry = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!service.trim() || !accountEmail.trim()) return;
    const item: AccountEntry = {
      id: `acc-${Date.now()}`,
      service: service.trim(),
      url: url.trim(),
      accountEmail: accountEmail.trim().toLowerCase(),
      loginMethod,
      category,
      twoFactor: twoFactor.trim() || "None",
      notes: notes.trim(),
    };
    setEntries((prev) => [item, ...prev]);
    setService("");
    setUrl("");
    setNotes("");
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = "account-directory-backup.json";
    a.click();
    URL.revokeObjectURL(href);
  };

  const importJson = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (Array.isArray(parsed)) setEntries(parsed);
    } catch {
      alert("Invalid JSON backup file.");
    }
    ev.target.value = "";
  };

  return (
    <div className={styles.shell}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>Account Directory (by App, Website &amp; Google Account)</h3>
          <p className={styles.subtitle}>
            Track which email/Google account logs into which app — <strong>never store passwords here</strong>. Saved
            locally in <code>localStorage</code>.
          </p>
        </div>
        <div className={styles.row} style={{ margin: 0 }}>
          <button type="button" className={styles.btn} onClick={exportJson}>
            Export JSON
          </button>
          <input ref={importRef} type="file" accept="application/json" style={{ display: "none" }} onChange={importJson} />
          <button type="button" className={styles.btn} onClick={() => importRef.current?.click()}>
            Import JSON
          </button>
          <button type="button" className={styles.btn} onClick={() => setEntries(SAMPLE_ENTRIES)}>
            Reset Sample
          </button>
        </div>
      </div>

      <form className={styles.row} onSubmit={addEntry}>
        <div className={styles.field} style={{ flex: "1 1 150px" }}>
          <label htmlFor="am-service">App / Website</label>
          <input
            id="am-service"
            placeholder="e.g. Notion, Groww"
            value={service}
            onChange={(e) => setService(e.target.value)}
            required
          />
        </div>
        <div className={styles.field} style={{ flex: "1 1 180px" }}>
          <label htmlFor="am-email">Google Account / Email</label>
          <input
            id="am-email"
            placeholder="name@gmail.com"
            value={accountEmail}
            onChange={(e) => setAccountEmail(e.target.value)}
            required
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="am-method">Login Method</label>
          <select
            id="am-method"
            value={loginMethod}
            onChange={(e) => setLoginMethod(e.target.value as LoginMethod)}
          >
            {LOGIN_METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="am-cat">Category</label>
          <select id="am-cat" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field} style={{ flex: "1 1 140px" }}>
          <label htmlFor="am-2fa">2FA / Recovery</label>
          <input
            id="am-2fa"
            placeholder="TOTP / Backup email"
            value={twoFactor}
            onChange={(e) => setTwoFactor(e.target.value)}
          />
        </div>
        <div className={styles.field} style={{ flex: "1 1 180px" }}>
          <label htmlFor="am-notes">Notes (No passwords!)</label>
          <input
            id="am-notes"
            placeholder="Purpose, linked bank, etc."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        <button type="submit" className={styles.btnPrimary}>
          + Add Account
        </button>
      </form>

      <div>
        <small style={{ color: "var(--ifm-color-emphasis-600)" }}>Reverse lookup by Google Account / Email:</small>
        <div className={styles.chips}>
          <button
            type="button"
            className={`${styles.chip} ${selectedEmail === "ALL" ? styles.chipActive : ""}`}
            onClick={() => setSelectedEmail("ALL")}
          >
            All ({entries.length})
          </button>
          {emailCounts.map(([email, count]) => (
            <button
              key={email}
              type="button"
              className={`${styles.chip} ${selectedEmail === email ? styles.chipActive : ""}`}
              onClick={() => setSelectedEmail(email)}
            >
              {email} ({count})
            </button>
          ))}
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field} style={{ flex: "1 1 220px" }}>
          <label htmlFor="am-search">Search apps, emails, or notes</label>
          <input
            id="am-search"
            placeholder="Type to filter..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="am-filter-cat">Filter Category</label>
          <select
            id="am-filter-cat"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>App / Website</th>
              <th>Google Account / Email</th>
              <th>Login Method</th>
              <th>Category</th>
              <th>2FA / Recovery</th>
              <th>Notes</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td>
                  <strong>{item.service}</strong>
                </td>
                <td>
                  <code>{item.accountEmail}</code>
                </td>
                <td>
                  <span className={styles.badge}>{item.loginMethod}</span>
                </td>
                <td>{item.category}</td>
                <td>{item.twoFactor}</td>
                <td>{item.notes}</td>
                <td>
                  <button
                    type="button"
                    className={styles.btn}
                    style={{ padding: "0.15rem 0.45rem" }}
                    onClick={() => setEntries((prev) => prev.filter((x) => x.id !== item.id))}
                    aria-label={`Delete ${item.service}`}
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "1rem" }}>
                  No matching accounts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AccountManager() {
  return <BrowserOnly>{() => <AccountManagerInner />}</BrowserOnly>;
}
