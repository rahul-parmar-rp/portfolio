import BrowserOnly from "@docusaurus/BrowserOnly";
import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./styles.module.css";

type PhotoBatch = {
  id: string;
  name: string;
  year: string;
  sizeGb: number;
};

type PackedSlot = {
  slotIndex: number;
  usedGb: number;
  remainingGb: number;
  items: PhotoBatch[];
};

type StoreState = {
  slotCapGb: number;
  reserveGb: number;
  accountLabels: Record<number, string>;
  batches: PhotoBatch[];
};

const STORAGE_KEY = "google-photos-15gb:v1";

const SAMPLE_BATCHES: PhotoBatch[] = [
  { id: "b1", name: "2022 Phone Camera", year: "2022", sizeGb: 6.4 },
  { id: "b2", name: "2022 Goa & Ladakh Trips", year: "2022", sizeGb: 4.8 },
  { id: "b3", name: "2023 Family Functions", year: "2023", sizeGb: 7.9 },
  { id: "b4", name: "2023 Phone Camera", year: "2023", sizeGb: 5.5 },
  { id: "b5", name: "2024 Phone Camera + Videos", year: "2024", sizeGb: 9.2 },
  { id: "b6", name: "2024 Wedding Shoot", year: "2024", sizeGb: 4.9 },
  { id: "b7", name: "2025 Daily & Travels", year: "2025", sizeGb: 6.1 },
];

const DEFAULT_STATE: StoreState = {
  slotCapGb: 15,
  reserveGb: 0.5,
  accountLabels: {
    1: "photos.archive.1@gmail.com",
    2: "photos.archive.2@gmail.com",
    3: "photos.archive.3@gmail.com",
  },
  batches: SAMPLE_BATCHES,
};

function packIntoSlots(batches: PhotoBatch[], usableCapGb: number): { slots: PackedSlot[]; oversized: PhotoBatch[] } {
  const oversized: PhotoBatch[] = [];
  const fit: PhotoBatch[] = [];

  for (const b of batches) {
    if (b.sizeGb > usableCapGb) oversized.push(b);
    else fit.push(b);
  }

  // First-Fit Decreasing bin packing minimizes the number of 15 GB Google accounts needed.
  const sorted = [...fit].sort((a, b) => b.sizeGb - a.sizeGb);
  const slots: PackedSlot[] = [];

  for (const item of sorted) {
    let placed = false;
    for (const slot of slots) {
      if (slot.usedGb + item.sizeGb <= usableCapGb + 1e-6) {
        slot.items.push(item);
        slot.usedGb = Number((slot.usedGb + item.sizeGb).toFixed(2));
        slot.remainingGb = Number(Math.max(0, usableCapGb - slot.usedGb).toFixed(2));
        placed = true;
        break;
      }
    }
    if (!placed) {
      const used = Number(item.sizeGb.toFixed(2));
      slots.push({
        slotIndex: slots.length + 1,
        usedGb: used,
        remainingGb: Number(Math.max(0, usableCapGb - used).toFixed(2)),
        items: [item],
      });
    }
  }

  return { slots, oversized };
}

function GooglePhotosOrganizerInner() {
  const [store, setStore] = useState<StoreState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);

  const [name, setName] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [sizeGb, setSizeGb] = useState("2.5");
  const [copied, setCopied] = useState(false);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setStore({ ...DEFAULT_STATE, ...JSON.parse(raw) });
    } catch {
      /* keep defaults */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }, [store, loaded]);

  const usableCap = Math.max(1, Number((store.slotCapGb - store.reserveGb).toFixed(2)));
  const { slots, oversized } = useMemo(
    () => packIntoSlots(store.batches, usableCap),
    [store.batches, usableCap],
  );

  const totalGb = useMemo(
    () => Number(store.batches.reduce((s, b) => s + b.sizeGb, 0).toFixed(2)),
    [store.batches],
  );

  const addBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSize = Number(sizeGb);
    if (!name.trim() || !Number.isFinite(parsedSize) || parsedSize <= 0) return;
    setStore((prev) => ({
      ...prev,
      batches: [
        ...prev.batches,
        { id: `b-${Date.now()}`, name: name.trim(), year: year.trim() || "Other", sizeGb: Number(parsedSize.toFixed(2)) },
      ],
    }));
    setName("");
  };

  const handleFolderScan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const grouped = new Map<string, number>();
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const rel = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name;
      const parts = rel.split("/").filter(Boolean);
      const folderName = parts.length >= 2 ? parts[1] : parts[0] || "Root Photos";
      grouped.set(folderName, (grouped.get(folderName) || 0) + f.size);
    }

    const scanned: PhotoBatch[] = Array.from(grouped.entries()).map(([folder, bytes], idx) => ({
      id: `scan-${Date.now()}-${idx}`,
      name: folder,
      year: folder.match(/20\d{2}/)?.[0] || String(new Date().getFullYear()),
      sizeGb: Math.max(0.01, Number((bytes / 1024 ** 3).toFixed(2))),
    }));

    setStore((prev) => ({ ...prev, batches: [...prev.batches, ...scanned] }));
    e.target.value = "";
  };

  const exportCsv = () => {
    const rows = [["Slot", "Google Account", "Folder / Album", "Year", "Size (GB)"]];
    for (const slot of slots) {
      const label = store.accountLabels[slot.slotIndex] || `Google Account #${slot.slotIndex}`;
      for (const item of slot.items) {
        rows.push([String(slot.slotIndex), label, item.name, item.year, String(item.sizeGb)]);
      }
    }
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "google-photos-15gb-plan.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const copySummary = async () => {
    const lines = [
      `Google Photos 15 GB Slot Plan (${totalGb} GB across ${slots.length} accounts, ${usableCap} GB usable/account)`,
      "",
    ];
    for (const slot of slots) {
      const label = store.accountLabels[slot.slotIndex] || `Account #${slot.slotIndex}`;
      lines.push(`Slot ${slot.slotIndex} [${label}] — ${slot.usedGb}/${usableCap} GB (${slot.remainingGb} GB free):`);
      for (const item of slot.items) {
        lines.push(`  - ${item.name} (${item.year}): ${item.sizeGb} GB`);
      }
    }
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore clipboard restrictions */
    }
  };

  return (
    <div className={styles.shell}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>Google Photos 15 GB Slot Organizer</h3>
          <p className={styles.subtitle}>
            Pack photo folders into free 15 GB Google Accounts with a Gmail/Drive safety buffer. Runs 100% locally.
          </p>
        </div>
        <div className={styles.row} style={{ margin: 0 }}>
          <button type="button" className={styles.btn} onClick={copySummary}>
            {copied ? "Copied!" : "Copy Plan"}
          </button>
          <button type="button" className={styles.btn} onClick={exportCsv}>
            Export CSV
          </button>
          <button
            type="button"
            className={styles.btn}
            onClick={() => setStore(DEFAULT_STATE)}
          >
            Reset Sample
          </button>
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="gp-cap">Account Quota (GB)</label>
          <input
            id="gp-cap"
            type="number"
            step="0.5"
            min={5}
            max={200}
            value={store.slotCapGb}
            onChange={(e) => setStore((s) => ({ ...s, slotCapGb: Math.max(1, Number(e.target.value) || 15) }))}
            style={{ width: 110 }}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="gp-res">Buffer for Gmail/Drive (GB)</label>
          <input
            id="gp-res"
            type="number"
            step="0.1"
            min={0}
            max={10}
            value={store.reserveGb}
            onChange={(e) => setStore((s) => ({ ...s, reserveGb: Math.max(0, Number(e.target.value) || 0) }))}
            style={{ width: 140 }}
          />
        </div>
        <div>
          <input
            ref={folderInputRef}
            type="file"
            multiple
            // @ts-expect-error webkitdirectory is supported in Chromium/Safari/Firefox
            webkitdirectory=""
            style={{ display: "none" }}
            onChange={handleFolderScan}
          />
          <button
            type="button"
            className={styles.btn}
            onClick={() => folderInputRef.current?.click()}
          >
            Scan Local Photo Folder (Offline)
          </button>
        </div>
      </div>

      <form className={styles.row} onSubmit={addBatch}>
        <div className={styles.field} style={{ flex: "1 1 200px" }}>
          <label htmlFor="gp-name">Album / Folder Name</label>
          <input
            id="gp-name"
            placeholder="e.g. 2025 Manali Trip"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="gp-year">Year</label>
          <input
            id="gp-year"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            style={{ width: 85 }}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="gp-size">Size (GB)</label>
          <input
            id="gp-size"
            type="number"
            step="0.1"
            min="0.01"
            value={sizeGb}
            onChange={(e) => setSizeGb(e.target.value)}
            style={{ width: 95 }}
          />
        </div>
        <button type="submit" className={styles.btnPrimary}>
          + Add Folder
        </button>
      </form>

      <div className={styles.summaryGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Library</div>
          <div className={styles.statValue}>{totalGb} GB</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>15 GB Accounts Needed</div>
          <div className={styles.statValue}>{slots.length}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Usable / Account</div>
          <div className={styles.statValue}>{usableCap} GB</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Folders Tracked</div>
          <div className={styles.statValue}>{store.batches.length}</div>
        </div>
      </div>

      {oversized.length > 0 && (
        <div className={styles.oversized}>
          <strong>Needs splitting (&gt; {usableCap} GB):</strong>{" "}
          {oversized.map((o) => `${o.name} (${o.sizeGb} GB)`).join(", ")} — split these folders by half-year or event so
          they fit inside a single 15 GB slot.
        </div>
      )}

      <div className={styles.slotsGrid}>
        {slots.map((slot) => {
          const pct = Math.min(100, Math.round((slot.usedGb / usableCap) * 100));
          return (
            <div key={slot.slotIndex} className={styles.slotCard}>
              <div className={styles.slotHeader}>
                <strong>Slot #{slot.slotIndex}</strong>
                <span style={{ fontSize: "0.8rem" }}>
                  {slot.usedGb} / {usableCap} GB ({slot.remainingGb} GB free)
                </span>
              </div>
              <input
                className={styles.accountInput}
                placeholder={`Google Account #${slot.slotIndex} email`}
                value={store.accountLabels[slot.slotIndex] || ""}
                onChange={(e) =>
                  setStore((s) => ({
                    ...s,
                    accountLabels: { ...s.accountLabels, [slot.slotIndex]: e.target.value },
                  }))
                }
              />
              <div className={styles.barTrack}>
                <div className={pct > 92 ? styles.barWarn : styles.barFill} style={{ width: `${pct}%` }} />
              </div>
              <ul className={styles.itemList}>
                {slot.items.map((item) => (
                  <li key={item.id} className={styles.itemRow}>
                    <span>
                      {item.name} <small>({item.year})</small>
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <strong>{item.sizeGb} GB</strong>
                      <button
                        type="button"
                        className={styles.btn}
                        style={{ padding: "0.1rem 0.4rem", fontSize: "0.75rem" }}
                        onClick={() =>
                          setStore((s) => ({
                            ...s,
                            batches: s.batches.filter((b) => b.id !== item.id),
                          }))
                        }
                        aria-label={`Remove ${item.name}`}
                      >
                        ×
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function GooglePhotos15GbOrganizer() {
  return <BrowserOnly>{() => <GooglePhotosOrganizerInner />}</BrowserOnly>;
}
