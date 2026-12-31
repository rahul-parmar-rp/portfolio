import {
  ACTIVE_MANDATE_STATUSES,
  INVESTOR_CATEGORY_QUOTAS,
  MAX_MANDATES_PER_BANK,
  lotCost,
  type Application,
  type BankAccount,
  type IpoStoreState,
} from "./engine";

/*
 * IPO application optimizer.
 *
 * Question it answers: "With these people, bank accounts and open IPOs, which applications should we place?"
 *
 * Hard limits respected:
 *  - one PAN (person) uses at most one of Retail / sHNI per IPO
 *  - each bank account holds at most 6 live IPO mandates (minus any slots you keep free)
 *  - each bank account must have the money for everything it blocks
 *  - optional: one application per bank account per IPO (SEBI rule, user can switch it off)
 *  - optional: only the person's own bank accounts (user can allow family accounts)
 *
 * Every bid uses the minimum lots of its quota (Retail: 1 lot, sHNI: smallest size above ₹2L): that maximises the
 * number of applications, and in an oversubscribed IPO a bigger bid does not raise the chance of allotment.
 *
 * Because every bid of one category in one IPO costs the same, the search is an exact dynamic programme:
 *  - own accounts only: enumerate each person's choices (none / Retail / sHNI per IPO), then combine people
 *  - family accounts allowed: enumerate what each bank can carry, combine banks, and cap each IPO by the number
 *    of eligible people; people are assigned afterwards (bank owner first)
 * The result is every reachable (sHNI count, Retail count) pair with the cheapest way to reach it.
 */

export type Objective = "max-shni" | "max-retail" | "max-total";
export type Category = "retail" | "shni";
export type SolutionKind = "shni-only" | "retail-only" | "mixed";

export interface OptimizerOptions {
  ipoIds: string[];
  personIds: string[];
  bankIds: string[];
  categories: Record<Category, boolean>;
  allowThirdParty: boolean;
  allowSameBankSameIpo: boolean;
  /** Treat existing Draft applications as already planned (they use money, slots and the person's IPO slot). */
  countDrafts: boolean;
  /** Mandate slots to keep free in every bank (e.g. for an IPO opening tomorrow). */
  reserveMandates: number;
}

export interface PlannedApp {
  personId: string;
  bankAccountId: string;
  brokerAccountId: string;
  ipoId: string;
  quotaId: Category;
  lots: number;
  amount: number;
}

export interface Solution {
  key: string;
  shni: number;
  retail: number;
  total: number;
  money: number;
  apps: PlannedApp[];
  kind: SolutionKind;
  /** Not beaten by another solution with at least as many sHNI and Retail bids. */
  pareto: boolean;
}

export interface BankCapacity {
  bankId: string;
  fundsLeft: number;
  slotsLeft: number;
}

export interface OptimizerResult {
  solutions: Solution[];
  capacity: BankCapacity[];
  notes: string[];
  /** False when the search hit its safety limit (results are then the best found, not guaranteed optimal). */
  exhaustive: boolean;
}

interface ItemType {
  ipoId: string;
  quotaId: Category;
  lots: number;
  cost: number;
}

interface Outcome {
  money: number;
  apps: Omit<PlannedApp, "brokerAccountId">[];
}

const STATE_LIMIT = 250_000;

export function optimize(state: IpoStoreState, opts: OptimizerOptions): OptimizerResult {
  const notes: string[] = [];
  const consumes = (a: Application) =>
    ACTIVE_MANDATE_STATUSES.includes(a.status) || (opts.countDrafts && a.status === "DRAFT");

  const ipos = state.ipos.filter((i) => opts.ipoIds.includes(i.id) && i.isOpen && !i.archived);
  const itemTypes: Record<string, ItemType[]> = {};
  for (const ipo of ipos) {
    const types: ItemType[] = [];
    for (const cat of ["retail", "shni"] as Category[]) {
      const q = ipo.quotas.find((x) => x.id === cat);
      if (opts.categories[cat] && q) types.push({ ipoId: ipo.id, quotaId: cat, lots: q.minLots, cost: q.minLots * lotCost(ipo) });
    }
    if (!types.length) notes.push(`${ipo.name}: no selected Retail/sHNI quota.`);
    itemTypes[ipo.id] = types;
  }

  const brokerOf = (personId: string) => state.brokers.find((b) => b.personId === personId && b.isActive)?.id;
  const people = state.people.filter((p) => {
    if (!opts.personIds.includes(p.id) || !p.isActive) return false;
    if (!brokerOf(p.id)) {
      notes.push(`${p.name} has no active broker, so they're skipped.`);
      return false;
    }
    return true;
  });

  const banks = state.banks.filter((b) => opts.bankIds.includes(b.id) && b.isActive);
  const capacity: BankCapacity[] = banks.map((b) => {
    const used = state.applications.filter((a) => a.bankAccountId === b.id && consumes(a));
    return {
      bankId: b.id,
      fundsLeft: Math.max(0, b.availableFunds - used.reduce((s, a) => s + a.amount, 0)),
      slotsLeft: Math.max(0, MAX_MANDATES_PER_BANK - used.length - opts.reserveMandates),
    };
  });
  const capOf = (id: string) => capacity.find((c) => c.bankId === id)!;
  const bankUsedIpos = (b: BankAccount) =>
    new Set(state.applications.filter((a) => a.bankAccountId === b.id && consumes(a)).map((a) => a.ipoId));

  // A person can't get another Retail/sHNI bid in an IPO where they already have one.
  const eligibleIpos = (personId: string) =>
    ipos
      .filter(
        (ipo) =>
          !state.applications.some(
            (a) =>
              a.personId === personId &&
              a.ipoId === ipo.id &&
              INVESTOR_CATEGORY_QUOTAS.includes(a.quotaId) &&
              (a.status !== "DRAFT" || opts.countDrafts) &&
              a.status !== "NOT_ALLOTTED",
          ),
      )
      .map((i) => i.id);

  const result = opts.allowThirdParty
    ? pooled(people.map((p) => p.id), banks, itemTypes, capOf, bankUsedIpos, eligibleIpos, opts)
    : ownAccounts(people.map((p) => p.id), banks, itemTypes, capOf, bankUsedIpos, eligibleIpos, opts.allowSameBankSameIpo);

  if (!banks.length) notes.push("No active bank account selected.");

  const solutions: Solution[] = [...result.outcomes.entries()]
    .map(([key, o]) => {
      const [shni, retail] = key.split(",").map(Number);
      return {
        key,
        shni,
        retail,
        total: shni + retail,
        money: o.money,
        apps: o.apps.map((a) => ({ ...a, brokerAccountId: brokerOf(a.personId)! })),
        kind: (shni && retail ? "mixed" : shni ? "shni-only" : "retail-only") as SolutionKind,
        pareto: false,
      };
    })
    .filter((s) => s.total > 0);

  for (const s of solutions) {
    s.pareto = !solutions.some(
      (o) => o !== s && o.shni >= s.shni && o.retail >= s.retail && (o.shni > s.shni || o.retail > s.retail),
    );
  }
  return { solutions, capacity, notes, exhaustive: result.exhaustive };
}

export function sortSolutions(solutions: Solution[], objective: Objective): Solution[] {
  const cmp: Record<Objective, (a: Solution, b: Solution) => number> = {
    "max-shni": (a, b) => b.shni - a.shni || b.retail - a.retail || a.money - b.money,
    "max-retail": (a, b) => b.retail - a.retail || b.shni - a.shni || a.money - b.money,
    "max-total": (a, b) => b.total - a.total || b.shni - a.shni || a.money - b.money,
  };
  return [...solutions].sort(cmp[objective]);
}

/* ---------------- own accounts only: per person, then combine people ---------------- */

function ownAccounts(
  personIds: string[],
  banks: BankAccount[],
  itemTypes: Record<string, ItemType[]>,
  capOf: (id: string) => BankCapacity,
  bankUsedIpos: (b: BankAccount) => Set<string>,
  eligibleIpos: (personId: string) => string[],
  allowSameBankSameIpo: boolean,
) {
  let dp = new Map<string, Outcome>([["0,0", { money: 0, apps: [] }]]);

  for (const personId of personIds) {
    const myBanks = banks.filter((b) => b.personId === personId);
    const ipoIds = eligibleIpos(personId).filter((id) => itemTypes[id]?.length);
    const options = new Map<string, Outcome>([["0,0", { money: 0, apps: [] }]]);

    const choose = (idx: number, picked: ItemType[]) => {
      if (idx === ipoIds.length) {
        if (!picked.length) return;
        const placed = pack(picked, myBanks, capOf, bankUsedIpos, allowSameBankSameIpo);
        if (!placed) return;
        const shni = picked.filter((p) => p.quotaId === "shni").length;
        const key = `${shni},${picked.length - shni}`;
        const money = picked.reduce((s, p) => s + p.cost, 0);
        const prev = options.get(key);
        if (!prev || money < prev.money) {
          options.set(key, {
            money,
            apps: placed.map(({ item, bankId }) => ({
              personId, bankAccountId: bankId, ipoId: item.ipoId, quotaId: item.quotaId, lots: item.lots, amount: item.cost,
            })),
          });
        }
        return;
      }
      choose(idx + 1, picked);
      for (const t of itemTypes[ipoIds[idx]]) choose(idx + 1, [...picked, t]);
    };
    choose(0, []);

    const next = new Map<string, Outcome>();
    for (const [k1, o1] of dp) {
      const [s1, r1] = k1.split(",").map(Number);
      for (const [k2, o2] of options) {
        const [s2, r2] = k2.split(",").map(Number);
        const key = `${s1 + s2},${r1 + r2}`;
        const money = o1.money + o2.money;
        const prev = next.get(key);
        if (!prev || money < prev.money) next.set(key, { money, apps: [...o1.apps, ...o2.apps] });
      }
    }
    dp = next;
  }
  return { outcomes: dp, exhaustive: true };
}

/** Fit items into banks (money + mandate slots). Small exact search; returns the placement or null. */
function pack(
  items: ItemType[],
  banks: BankAccount[],
  capOf: (id: string) => BankCapacity,
  bankUsedIpos: (b: BankAccount) => Set<string>,
  allowSameBankSameIpo: boolean,
): { item: ItemType; bankId: string }[] | null {
  const sorted = [...items].sort((a, b) => b.cost - a.cost);
  const funds = banks.map((b) => capOf(b.id).fundsLeft);
  const slots = banks.map((b) => capOf(b.id).slotsLeft);
  const used = banks.map((b) => new Set(bankUsedIpos(b)));
  const out: { item: ItemType; bankId: string }[] = [];

  const place = (i: number): boolean => {
    if (i === sorted.length) return true;
    const it = sorted[i];
    const tried = new Set<string>();
    for (let b = 0; b < banks.length; b++) {
      if (funds[b] < it.cost || slots[b] < 1) continue;
      if (!allowSameBankSameIpo && used[b].has(it.ipoId)) continue;
      const sig = `${funds[b]}|${slots[b]}|${used[b].has(it.ipoId)}`;
      if (tried.has(sig)) continue;
      tried.add(sig);
      funds[b] -= it.cost;
      slots[b] -= 1;
      const had = used[b].has(it.ipoId);
      used[b].add(it.ipoId);
      out.push({ item: it, bankId: banks[b].id });
      if (place(i + 1)) return true;
      out.pop();
      if (!had) used[b].delete(it.ipoId);
      funds[b] += it.cost;
      slots[b] += 1;
    }
    return false;
  };
  return place(0) ? out : null;
}

/* ---------------- family accounts allowed: per bank, then combine banks ---------------- */

function pooled(
  personIds: string[],
  banks: BankAccount[],
  itemTypes: Record<string, ItemType[]>,
  capOf: (id: string) => BankCapacity,
  bankUsedIpos: (b: BankAccount) => Set<string>,
  eligibleIpos: (personId: string) => string[],
  opts: OptimizerOptions,
) {
  const ipoIds = Object.keys(itemTypes).filter((id) => itemTypes[id].length);
  const eligible: Record<string, string[]> = {};
  for (const id of ipoIds) eligible[id] = personIds.filter((p) => eligibleIpos(p).includes(id));
  const caps = ipoIds.map((id) => eligible[id].length);
  const types = ipoIds.flatMap((id, ipoIdx) => itemTypes[id].map((t) => ({ ...t, ipoIdx })));

  // What can one bank carry? Each option is a count per item type.
  const bankOptions = banks.map((b) => {
    const cap = capOf(b.id);
    const usedIpos = bankUsedIpos(b);
    const opts2: number[][] = [];
    const counts = new Array(types.length).fill(0);
    const perIpo = new Array(ipoIds.length).fill(0);
    const walk = (t: number, slots: number, funds: number) => {
      if (t === types.length) {
        opts2.push([...counts]);
        return;
      }
      walk(t + 1, slots, funds);
      const ty = types[t];
      const perBankCap = opts.allowSameBankSameIpo ? caps[ty.ipoIdx] : usedIpos.has(ty.ipoId) ? 0 : 1;
      let n = 0;
      while (slots - (n + 1) >= 0 && funds - (n + 1) * ty.cost >= 0 && perIpo[ty.ipoIdx] + n + 1 <= perBankCap) {
        n++;
        counts[t] = n;
        perIpo[ty.ipoIdx] += n;
        walk(t + 1, slots - n, funds - n * ty.cost);
        perIpo[ty.ipoIdx] -= n;
      }
      counts[t] = 0;
    };
    walk(0, cap.slotsLeft, cap.fundsLeft);
    return opts2;
  });

  type Node = { money: number; prev: string | null; choice: number[] | null; bank: number };
  let layer = new Map<string, Node>([[keyOf(new Array(ipoIds.length).fill(0), 0, 0), { money: 0, prev: null, choice: null, bank: -1 }]]);
  const layers: Map<string, Node>[] = [layer];
  let exhaustive = true;

  for (let b = 0; b < banks.length; b++) {
    const next = new Map<string, Node>();
    for (const [key, node] of layer) {
      const { used, shni, retail } = parseKey(key);
      for (const choice of bankOptions[b]) {
        const u = [...used];
        let s = shni;
        let r = retail;
        let money = node.money;
        let ok = true;
        choice.forEach((n, t) => {
          if (!n) return;
          u[types[t].ipoIdx] += n;
          if (u[types[t].ipoIdx] > caps[types[t].ipoIdx]) ok = false;
          if (types[t].quotaId === "shni") s += n;
          else r += n;
          money += n * types[t].cost;
        });
        if (!ok) continue;
        const k = keyOf(u, s, r);
        const prev = next.get(k);
        if (!prev || money < prev.money) next.set(k, { money, prev: key, choice, bank: b });
      }
      if (next.size > STATE_LIMIT) {
        exhaustive = false;
        break;
      }
    }
    layer = next;
    layers.push(layer);
  }

  // Best (cheapest) state for every (sHNI, Retail) pair, then rebuild the bank choices.
  const best = new Map<string, string>();
  for (const [key, node] of layer) {
    const { shni, retail } = parseKey(key);
    const k = `${shni},${retail}`;
    const cur = best.get(k);
    if (!cur || node.money < layer.get(cur)!.money) best.set(k, key);
  }

  const outcomes = new Map<string, Outcome>();
  for (const [k, finalKey] of best) {
    const perBank: { bankIdx: number; choice: number[] }[] = [];
    let key: string | null = finalKey;
    for (let li = layers.length - 1; li > 0 && key; li--) {
      const node: Node = layers[li].get(key)!;
      if (node.choice) perBank.push({ bankIdx: node.bank, choice: node.choice });
      key = node.prev;
    }
    const apps = assignPeople(perBank, banks, types, ipoIds, eligible);
    if (apps) outcomes.set(k, { money: layer.get(finalKey)!.money, apps });
  }
  return { outcomes, exhaustive };
}

function assignPeople(
  perBank: { bankIdx: number; choice: number[] }[],
  banks: BankAccount[],
  types: (ItemType & { ipoIdx: number })[],
  ipoIds: string[],
  eligible: Record<string, string[]>,
): Omit<PlannedApp, "brokerAccountId">[] | null {
  const taken: Record<string, Set<string>> = Object.fromEntries(ipoIds.map((id) => [id, new Set<string>()]));
  const slots: { bank: BankAccount; type: ItemType }[] = [];
  for (const { bankIdx, choice } of perBank) {
    choice.forEach((n, t) => {
      for (let i = 0; i < n; i++) slots.push({ bank: banks[bankIdx], type: types[t] });
    });
  }
  // Owners first, so as few bids as possible use someone else's account.
  slots.sort((a, b) => Number(eligible[b.type.ipoId].includes(b.bank.personId)) - Number(eligible[a.type.ipoId].includes(a.bank.personId)));
  const apps: Omit<PlannedApp, "brokerAccountId">[] = [];
  for (const { bank, type } of slots) {
    const pool = eligible[type.ipoId].filter((p) => !taken[type.ipoId].has(p));
    const personId = pool.includes(bank.personId) ? bank.personId : pool[0];
    if (!personId) return null;
    taken[type.ipoId].add(personId);
    apps.push({ personId, bankAccountId: bank.id, ipoId: type.ipoId, quotaId: type.quotaId, lots: type.lots, amount: type.cost });
  }
  return apps;
}

const keyOf = (used: number[], shni: number, retail: number) => `${used.join(".")}|${shni}|${retail}`;
const parseKey = (key: string) => {
  const [u, s, r] = key.split("|");
  return { used: u ? u.split(".").map(Number) : [], shni: Number(s), retail: Number(r) };
};
