/* ============================================================
   Expense & Budget Visualizer — app.js
   Vanilla JS · No frameworks · No build tools
   ============================================================ */

"use strict";

/* ── Storage ─────────────────────────────────────────────
   Persists transactions, theme preference, and spend limit
   ──────────────────────────────────────────────────────── */
const Storage = {
  KEYS: {
    transactions: "ebv_transactions",
    theme:        "ebv_theme",
    limit:        "ebv_limit",
  },

  _get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  _set(key, val) {
    try { localStorage.setItem(key, val); } catch { /* silent */ }
  },
  _remove(key) {
    try { localStorage.removeItem(key); } catch { /* silent */ }
  },

  loadTransactions() {
    try {
      const raw = this._get(this.KEYS.transactions);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  },
  saveTransactions(list) { this._set(this.KEYS.transactions, JSON.stringify(list)); },

  loadTheme()       { return this._get(this.KEYS.theme) || "light"; },
  saveTheme(theme)  { this._set(this.KEYS.theme, theme); },

  loadLimit() {
    const raw = this._get(this.KEYS.limit);
    const n = parseFloat(raw);
    return isFinite(n) && n > 0 ? n : null;
  },
  saveLimit(n)  { n !== null ? this._set(this.KEYS.limit, n) : this._remove(this.KEYS.limit); },
};

/* ── Validator ───────────────────────────────────────────
   Returns { valid, errors } for form field values
   ──────────────────────────────────────────────────────── */
const Validator = {
  CATEGORIES: ["Food", "Transport", "Fun"],

  validate(name, amount, category) {
    const errors = {};
    if (!name || !name.trim())                              errors.name     = "Item name is required.";
    if (!isFinite(amount) || amount <= 0)                   errors.amount   = "Enter a positive amount.";
    if (!this.CATEGORIES.includes(category))                errors.category = "Please select a category.";
    return { valid: Object.keys(errors).length === 0, errors };
  },
};

/* ── Theme ───────────────────────────────────────────────
   Toggles and persists dark / light mode
   ──────────────────────────────────────────────────────── */
const Theme = {
  current: "light",

  init() {
    this.apply(Storage.loadTheme());
    document.getElementById("theme-toggle")
      ?.addEventListener("click", () => this.toggle());
  },

  toggle() {
    this.apply(this.current === "dark" ? "light" : "dark");
    Storage.saveTheme(this.current);
  },

  apply(theme) {
    this.current = theme;
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = theme === "dark" ? "☀️" : "🌙";
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
  },
};

/* ── SpendLimit ──────────────────────────────────────────
   Manages the per-transaction highlight and total warning
   ──────────────────────────────────────────────────────── */
const SpendLimit = {
  value: null,

  init() {
    this.value = Storage.loadLimit();
    const input   = document.getElementById("spend-limit");
    const clearBtn = document.getElementById("clear-limit");

    if (input) {
      if (this.value !== null) input.value = this.value;
      input.addEventListener("change", () => {
        const n = parseFloat(input.value);
        this.value = isFinite(n) && n > 0 ? n : null;
        Storage.saveLimit(this.value);
        App.render();
      });
    }

    clearBtn?.addEventListener("click", () => {
      this.value = null;
      Storage.saveLimit(null);
      if (input) input.value = "";
      App.render();
    });
  },

  isOver(amount) { return this.value !== null && amount > this.value; },

  updateWarning(transactions) {
    const el = document.getElementById("limit-warning");
    if (!el) return;

    if (this.value === null) {
      el.textContent = "";
      el.classList.remove("visible");
      return;
    }

    const total = transactions.reduce((s, t) => s + t.amount, 0);
    if (total > this.value) {
      const fmt = n => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
      el.textContent = `⚠️ Total ${fmt(total)} exceeds your limit of ${fmt(this.value)}.`;
      el.classList.add("visible");
    } else {
      el.textContent = "";
      el.classList.remove("visible");
    }
  },
};

/* ── Sorter ──────────────────────────────────────────────
   Sorts a copy of the transactions array
   ──────────────────────────────────────────────────────── */
const Sorter = {
  mode: "default",

  init() {
    document.getElementById("sort-select")
      ?.addEventListener("change", e => {
        this.mode = e.target.value;
        App.render();
      });
  },

  sort(list) {
    const copy = [...list];
    if (this.mode === "amount-asc")  return copy.sort((a, b) => a.amount - b.amount);
    if (this.mode === "amount-desc") return copy.sort((a, b) => b.amount - a.amount);
    if (this.mode === "category")    return copy.sort((a, b) => a.category.localeCompare(b.category));
    return copy;
  },
};

/* ── TransactionList ─────────────────────────────────────
   Renders the scrollable list and wires the delete button
   ──────────────────────────────────────────────────────── */
const TransactionList = {
  render(transactions) {
    const container = document.getElementById("transaction-list");
    if (!container) return;

    container.innerHTML = "";

    if (transactions.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No transactions yet. Add one above!";
      container.appendChild(empty);
      return;
    }

    const EMOJI = { Food: "🍔", Transport: "🚌", Fun: "🎉" };

    for (const t of Sorter.sort(transactions)) {
      const row = document.createElement("div");
      row.className = "transaction-item" + (SpendLimit.isOver(t.amount) ? " over-limit" : "");
      row.setAttribute("role", "listitem");

      // Badge
      const badge = document.createElement("span");
      badge.className = `tx-badge ${t.category}`;
      badge.textContent = `${EMOJI[t.category] ?? ""} ${t.category}`;

      // Name
      const name = document.createElement("span");
      name.className = "tx-name";
      name.textContent = t.name;

      // Amount
      const amount = document.createElement("span");
      amount.className = "tx-amount";
      amount.textContent = t.amount.toLocaleString("en-US", { style: "currency", currency: "USD" });

      // Delete
      const del = document.createElement("button");
      del.className = "btn-delete";
      del.setAttribute("aria-label", `Delete ${t.name}`);
      del.setAttribute("data-id", t.id);
      del.textContent = "×";

      row.append(badge, name, amount, del);
      container.appendChild(row);
    }
  },

  bindDelete(onDelete) {
    document.getElementById("transaction-list")
      ?.addEventListener("click", e => {
        if (e.target.classList.contains("btn-delete")) {
          onDelete(e.target.dataset.id);
        }
      });
  },
};

/* ── BalanceDisplay ──────────────────────────────────────
   Shows the running total in the header
   ──────────────────────────────────────────────────────── */
const BalanceDisplay = {
  render(transactions) {
    const total = transactions.reduce((s, t) => s + t.amount, 0);
    const el = document.getElementById("balance-display");
    if (el) el.textContent = total.toLocaleString("en-US", { style: "currency", currency: "USD" });
  },
};

/* ── Chart ───────────────────────────────────────────────
   Draws a canvas pie chart grouped by category
   ──────────────────────────────────────────────────────── */
const Chart = {
  COLORS: { Food: "#f472b6", Transport: "#60a5fa", Fun: "#fbbf24" },

  render(transactions) {
    const canvas = document.getElementById("spending-chart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    // Empty state
    if (!transactions.length) {
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--text-muted").trim();
      ctx.font = "14px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("No data yet", width / 2, height / 2);
      return;
    }

    // Aggregate by category
    const totals = {};
    for (const t of transactions) totals[t.category] = (totals[t.category] || 0) + t.amount;
    const grand = Object.values(totals).reduce((s, v) => s + v, 0);
    if (grand <= 0) return;

    const cx = width / 2, cy = height / 2;
    const r  = Math.min(width, height) / 2 - 32;
    const textColor = getComputedStyle(document.documentElement).getPropertyValue("--text").trim();

    let angle = -Math.PI / 2;

    for (const [cat, val] of Object.entries(totals)) {
      const sweep = (val / grand) * 2 * Math.PI;

      // Slice
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle, angle + sweep);
      ctx.closePath();
      ctx.fillStyle = this.COLORS[cat] || "#a78bfa";
      ctx.fill();
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--surface").trim();
      ctx.lineWidth = 3;
      ctx.stroke();

      // Label
      const mid = angle + sweep / 2;
      const lx  = cx + Math.cos(mid) * (r + 18);
      const ly  = cy + Math.sin(mid) * (r + 18);
      ctx.fillStyle = textColor;
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cat, lx, ly);

      angle += sweep;
    }
  },
};

/* ── InputForm ───────────────────────────────────────────
   Handles submission, validation feedback, and reset
   ──────────────────────────────────────────────────────── */
const InputForm = {
  bind(onSubmit) {
    document.getElementById("expense-form")
      ?.addEventListener("submit", e => {
        e.preventDefault();
        const name     = document.getElementById("item-name").value.trim();
        const amount   = parseFloat(document.getElementById("item-amount").value);
        const category = document.getElementById("item-category").value;

        const { valid, errors } = Validator.validate(name, amount, category);
        if (!valid) { this._showErrors(errors); return; }

        onSubmit({
          id: Date.now().toString(36) + Math.random().toString(36).slice(2),
          name, amount, category,
        });
        this._reset();
      });
  },

  _showErrors(errors) {
    const fields = [
      { key: "name",     inputId: "item-name",     errorId: "error-name"     },
      { key: "amount",   inputId: "item-amount",   errorId: "error-amount"   },
      { key: "category", inputId: "item-category", errorId: "error-category" },
    ];

    // Clear previous state
    for (const f of fields) {
      document.getElementById(f.inputId)?.classList.remove("invalid");
      const errEl = document.getElementById(f.errorId);
      if (errEl) errEl.textContent = "";
    }

    // Apply new errors
    for (const f of fields) {
      if (errors[f.key]) {
        document.getElementById(f.inputId)?.classList.add("invalid");
        const errEl = document.getElementById(f.errorId);
        if (errEl) errEl.textContent = errors[f.key];
      }
    }
  },

  _reset() {
    document.getElementById("expense-form")?.reset();
    // Clear error states
    ["item-name", "item-amount", "item-category"].forEach(id => {
      document.getElementById(id)?.classList.remove("invalid");
    });
    ["error-name", "error-amount", "error-category"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = "";
    });
  },
};

/* ── App ─────────────────────────────────────────────────
   Bootstraps and wires everything together
   ──────────────────────────────────────────────────────── */
const App = {
  transactions: [],

  init() {
    this.transactions = Storage.loadTransactions();

    Theme.init();
    SpendLimit.init();
    Sorter.init();

    this.render();

    InputForm.bind(t => {
      this.transactions.push(t);
      Storage.saveTransactions(this.transactions);
      this.render();
    });

    TransactionList.bindDelete(id => {
      this.transactions = this.transactions.filter(t => t.id !== id);
      Storage.saveTransactions(this.transactions);
      this.render();
    });
  },

  render() {
    TransactionList.render(this.transactions);
    BalanceDisplay.render(this.transactions);
    Chart.render(this.transactions);
    SpendLimit.updateWarning(this.transactions);
  },
};

App.init();
