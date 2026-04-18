# Design Document: Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a single-page, client-side web application built with HTML, CSS, and Vanilla JavaScript. It requires no build tooling, no backend, and no external frameworks. All data is persisted in the browser's Local Storage. The app renders a transaction form, a scrollable transaction list, a running balance display, and a canvas-based pie chart.

---

## Architecture

### File Structure

```
expense-budget-visualizer/
├── index.html
├── css/
│   └── styles.css
└── js/
    └── app.js
```

All application logic lives in `js/app.js`. The HTML file links the CSS and JS files. No module bundler or transpiler is used.

### Component Model

The app is organized into logical modules within `app.js`:

| Module | Responsibility |
|---|---|
| `Storage` | Read/write transaction array to/from `localStorage` |
| `Validator` | Validate form field values before a transaction is saved |
| `TransactionList` | Render and manage the scrollable list of transactions |
| `BalanceDisplay` | Compute and render the total balance |
| `Chart` | Render the pie chart on a `<canvas>` element |
| `InputForm` | Handle form submission, validation feedback, and reset |
| `App` | Bootstrap and wire all modules together |

---

## Data Model

### Transaction Object

```javascript
{
  id: string,        // UUID or timestamp-based unique identifier
  name: string,      // Item name (non-empty)
  amount: number,    // Positive numeric value
  category: string   // One of: "Food", "Transport", "Fun"
}
```

Transactions are stored in `localStorage` under the key `"expense_transactions"` as a JSON-serialized array.

---

## Module Designs

### Storage Module

```javascript
const Storage = {
  KEY: "expense_transactions",

  load() {
    // Returns parsed array from localStorage, or [] if absent/invalid
  },

  save(transactions) {
    // Serializes and writes transactions array to localStorage
  }
};
```

### Validator Module

```javascript
const Validator = {
  validate(name, amount, category) {
    // Returns { valid: boolean, errors: { name?, amount?, category? } }
    // name must be non-empty string
    // amount must be a positive finite number
    // category must be one of the valid values
  }
};
```

### TransactionList Module

```javascript
const TransactionList = {
  render(transactions) {
    // Clears and re-renders the list container
    // Each item shows: name, formatted amount, category, delete button
  },

  bindDelete(onDelete) {
    // Attaches event delegation for delete button clicks
    // Calls onDelete(id) when a delete button is activated
  }
};
```

### BalanceDisplay Module

```javascript
const BalanceDisplay = {
  render(transactions) {
    // Computes sum of all amounts and updates the DOM element
    // Formats value as currency (e.g., "$0.00")
  }
};
```

### Chart Module

```javascript
const Chart = {
  render(transactions) {
    // Groups transactions by category, sums amounts
    // Draws pie slices on <canvas> proportional to category totals
    // Uses distinct colors: Food=#FF6384, Transport=#36A2EB, Fun=#FFCE56
    // If no transactions, clears canvas and shows placeholder text
  }
};
```

### InputForm Module

```javascript
const InputForm = {
  bind(onSubmit) {
    // Attaches submit event listener
    // Reads field values, calls Validator
    // On valid: calls onSubmit(transaction), resets form
    // On invalid: displays inline error messages per field
  },

  reset() {
    // Resets all fields to default empty/unselected state
    // Clears any displayed error messages
  },

  showErrors(errors) {
    // Displays inline error messages next to invalid fields
  }
};
```

### App Module (Bootstrap)

```javascript
const App = {
  transactions: [],

  init() {
    // Load from Storage
    // Render TransactionList, BalanceDisplay, Chart
    // Bind InputForm submit → addTransaction
    // Bind TransactionList delete → deleteTransaction
  },

  addTransaction(transaction) {
    // Push to this.transactions
    // Save to Storage
    // Re-render TransactionList, BalanceDisplay, Chart
  },

  deleteTransaction(id) {
    // Filter out transaction by id
    // Save to Storage
    // Re-render TransactionList, BalanceDisplay, Chart
  }
};
```

---

## UI Layout

```
┌─────────────────────────────────────┐
│  Expense & Budget Visualizer        │
│  Balance: $0.00                     │
├─────────────────────────────────────┤
│  [Name ____] [Amount ____]          │
│  [Category ▼]  [Add Expense]        │
├─────────────────────────────────────┤
│  Transaction List (scrollable)      │
│  ┌───────────────────────────────┐  │
│  │ Coffee  $4.50  Food    [✕]   │  │
│  │ Bus     $2.00  Transport [✕] │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  Spending by Category               │
│         [Pie Chart]                 │
└─────────────────────────────────────┘
```

---

## Key Algorithms

### Balance Calculation

```
balance = sum of transaction.amount for all transactions
```

### Pie Chart Slice Calculation

```
For each category C with at least one transaction:
  categoryTotal(C) = sum of amount for transactions where category == C
  sliceProportion(C) = categoryTotal(C) / sum of all amounts
  sliceAngle(C) = sliceProportion(C) * 2π radians
```

Slices are drawn sequentially starting from angle 0 (top of circle, i.e., -π/2 offset).

### Transaction ID Generation

```
id = Date.now().toString() + Math.random().toString(36).slice(2)
```

---

## Event Flow

```
User submits form
  → InputForm reads fields
  → Validator.validate(name, amount, category)
    → Invalid: InputForm.showErrors(errors) → STOP
    → Valid: App.addTransaction(transaction)
              → Storage.save(transactions)
              → TransactionList.render(transactions)
              → BalanceDisplay.render(transactions)
              → Chart.render(transactions)
              → InputForm.reset()

User clicks delete button
  → TransactionList fires onDelete(id)
  → App.deleteTransaction(id)
    → Storage.save(transactions)
    → TransactionList.render(transactions)
    → BalanceDisplay.render(transactions)
    → Chart.render(transactions)
```

---

## Correctness Properties

### Property 1: Validator Rejects All Invalid Inputs

For any combination of inputs where at least one of the following is true — name is empty, amount is not a positive finite number, or category is not one of the valid values — `Validator.validate()` SHALL return `{ valid: false }`.

Conversely, for any input where name is non-empty, amount is a positive finite number, and category is a valid value, `Validator.validate()` SHALL return `{ valid: true }`.

- **Validates:** Requirements 1.3, 1.4

### Property 2: Balance Equals Sum of Transaction Amounts

For any array of transactions (including empty), `BalanceDisplay` SHALL compute a balance equal to the arithmetic sum of all `amount` fields. Adding or removing any transaction SHALL change the displayed balance by exactly that transaction's amount.

- **Validates:** Requirements 4.1, 4.2, 4.3, 4.4

### Property 3: Pie Chart Proportions Match Category Spending Ratios

For any non-empty array of transactions, the proportion of the pie chart allocated to each category SHALL equal that category's total spending divided by the total spending across all categories. The sum of all slice proportions SHALL equal 1.0 (within floating-point tolerance).

- **Validates:** Requirements 5.1, 5.2, 5.3

### Property 4: Storage Round-Trip Consistency

For any array of transactions, saving to Storage and immediately loading from Storage SHALL return an array that is deeply equal to the original (same ids, names, amounts, categories, same order).

- **Validates:** Requirements 6.1, 6.2, 6.3

---

## Error Handling

- If `localStorage` is unavailable (e.g., private browsing with storage blocked), `Storage.load()` returns `[]` and `Storage.save()` silently fails. The app remains functional for the session.
- If stored JSON is malformed, `Storage.load()` returns `[]` and overwrites the corrupted data on the next save.
- Validator errors are displayed inline; no alert dialogs are used.

---

## Accessibility

- Form fields have associated `<label>` elements.
- The delete button has an `aria-label` describing which transaction it removes.
- The `<canvas>` element has a fallback text description for screen readers.
- Color is not the sole means of distinguishing chart categories (labels are also rendered).
