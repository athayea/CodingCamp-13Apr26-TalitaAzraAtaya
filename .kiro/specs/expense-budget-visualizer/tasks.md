# Implementation Plan: Expense & Budget Visualizer

## Overview

Implement a client-side expense tracking app using HTML, CSS, and Vanilla JavaScript. The app is built incrementally: file structure first, then core data/storage/validation logic, then UI rendering modules, then form interaction, and finally wiring everything together.

## Tasks

- [x] 1. Set up project file structure and HTML skeleton
  - Create `index.html` with semantic layout: header (balance display), form section, transaction list section, and canvas chart section
  - Create `css/styles.css` with base styles: layout, scrollable transaction list, form fields, delete button, error message styles, and canvas placeholder
  - Create `js/app.js` as an empty module scaffold with named module objects: `Storage`, `Validator`, `TransactionList`, `BalanceDisplay`, `Chart`, `InputForm`, `App`
  - Link `css/styles.css` and `js/app.js` from `index.html`
  - _Requirements: 9.1, 9.2, 9.3, 7.2_

- [x] 2. Implement the Storage module
  - [x] 2.1 Implement `Storage.load()` and `Storage.save(transactions)`
    - `load()` reads and JSON-parses the `"expense_transactions"` key from `localStorage`; returns `[]` if absent or malformed
    - `save(transactions)` JSON-serializes the array and writes it to `localStorage`
    - Handle `localStorage` unavailability silently (try/catch)
    - _Requirements: 6.1, 6.2, 6.3_

  - [ ] 2.2 Write property test for Storage round-trip consistency
    - **Property 4: Storage Round-Trip Consistency**
    - **Validates: Requirements 6.1, 6.2, 6.3**
    - For any array of transaction objects, `Storage.save(arr)` followed by `Storage.load()` must return an array deeply equal to `arr`

- [x] 3. Implement the Validator module
  - [x] 3.1 Implement `Validator.validate(name, amount, category)`
    - Returns `{ valid: true }` when name is a non-empty string, amount is a positive finite number, and category is one of `"Food"`, `"Transport"`, `"Fun"`
    - Returns `{ valid: false, errors: { name?, amount?, category? } }` identifying each invalid field
    - _Requirements: 1.3, 1.4_

  - [ ] 3.2 Write property test for Validator correctness
    - **Property 1: Validator Rejects All Invalid Inputs**
    - **Validates: Requirements 1.3, 1.4**
    - For any input where at least one field is invalid, `validate()` must return `{ valid: false }`
    - For any input where all fields are valid, `validate()` must return `{ valid: true }`

- [x] 4. Checkpoint — core logic verified
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement the BalanceDisplay module
  - [x] 5.1 Implement `BalanceDisplay.render(transactions)`
    - Computes the sum of all `transaction.amount` values
    - Formats the result as a USD currency string (e.g., `"$4.50"`) and writes it to the balance DOM element
    - Displays `"$0.00"` when the transactions array is empty
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ] 5.2 Write property test for balance calculation
    - **Property 2: Balance Equals Sum of Transaction Amounts**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4**
    - For any array of transactions, the computed balance must equal the arithmetic sum of all `amount` fields
    - Adding a transaction must increase the balance by exactly that transaction's amount; deleting must decrease it by exactly that amount

- [x] 6. Implement the Chart module
  - [x] 6.1 Implement `Chart.render(transactions)`
    - Groups transactions by category and sums amounts per category
    - Draws pie slices on the `<canvas>` element proportional to each category's share of total spending
    - Uses fixed colors: Food=`#FF6384`, Transport=`#36A2EB`, Fun=`#FFCE56`
    - Draws category labels on or beside each slice
    - Clears the canvas and renders a placeholder text (e.g., `"No data"`) when the transactions array is empty
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [ ] 6.2 Write property test for pie chart proportions
    - **Property 3: Pie Chart Proportions Match Category Spending Ratios**
    - **Validates: Requirements 5.1, 5.2, 5.3**
    - For any non-empty transactions array, each category's computed slice proportion must equal `categoryTotal / grandTotal`
    - The sum of all slice proportions must equal `1.0` within floating-point tolerance (`< 1e-9`)

- [x] 7. Implement the TransactionList module
  - [x] 7.1 Implement `TransactionList.render(transactions)`
    - Clears the list container and re-renders one row per transaction
    - Each row displays: item name, amount formatted as currency, category, and a delete button with `aria-label="Delete [name]"`
    - _Requirements: 2.1, 2.2, 3.1_

  - [x] 7.2 Implement `TransactionList.bindDelete(onDelete)`
    - Attaches a single delegated `click` event listener on the list container
    - Reads the transaction `id` from the delete button's `data-id` attribute and calls `onDelete(id)`
    - _Requirements: 3.2_

  - [ ] 7.3 Write unit tests for TransactionList rendering
    - Verify each row contains name, formatted amount, category, and a delete button
    - Verify the list is empty when passed an empty array
    - _Requirements: 2.1, 3.1_

- [x] 8. Implement the InputForm module
  - [x] 8.1 Implement `InputForm.bind(onSubmit)`
    - Attaches a `submit` event listener to the form; prevents default browser submission
    - Reads name, amount, and category field values
    - Calls `Validator.validate()`; on failure calls `InputForm.showErrors(errors)`; on success calls `onSubmit(transaction)` then `InputForm.reset()`
    - Generated transaction includes a unique `id` (`Date.now().toString() + Math.random().toString(36).slice(2)`)
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

  - [x] 8.2 Implement `InputForm.showErrors(errors)` and `InputForm.reset()`
    - `showErrors` displays an inline error message adjacent to each invalid field; clears previous errors first
    - `reset` clears all field values to their default empty/unselected state and removes all error messages
    - _Requirements: 1.4, 1.5_

  - [ ] 8.3 Write unit tests for InputForm validation feedback
    - Verify that submitting with an empty name shows a name error and does not call `onSubmit`
    - Verify that submitting with a non-positive amount shows an amount error and does not call `onSubmit`
    - Verify that a valid submission calls `onSubmit` once and resets the form
    - _Requirements: 1.3, 1.4, 1.5_

- [x] 9. Implement the App bootstrap module and wire everything together
  - [x] 9.1 Implement `App.init()`
    - Loads transactions from `Storage.load()`
    - Calls `TransactionList.render()`, `BalanceDisplay.render()`, `Chart.render()` with loaded data
    - Calls `InputForm.bind(App.addTransaction)` and `TransactionList.bindDelete(App.deleteTransaction)`
    - _Requirements: 2.3, 6.3_

  - [x] 9.2 Implement `App.addTransaction(transaction)` and `App.deleteTransaction(id)`
    - `addTransaction`: pushes to `App.transactions`, calls `Storage.save()`, re-renders all three UI modules
    - `deleteTransaction`: filters out the transaction by `id`, calls `Storage.save()`, re-renders all three UI modules
    - _Requirements: 1.2, 3.2, 3.3, 4.2, 4.3, 5.2, 5.3_

  - [x] 9.3 Call `App.init()` at the bottom of `app.js` so the app bootstraps on page load
    - _Requirements: 2.3, 6.3_

  - [ ] 9.4 Write integration tests for add and delete flows
    - Seed `localStorage` with known transactions, call `App.init()`, verify DOM reflects saved state
    - Call `App.addTransaction()`, verify list, balance, chart, and storage all update correctly
    - Call `App.deleteTransaction()`, verify list, balance, chart, and storage all update correctly
    - _Requirements: 1.2, 3.2, 3.3, 4.2, 4.3, 5.2, 5.3, 6.1, 6.2, 6.3_

- [x] 10. Final checkpoint — full integration verified
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- The implementation language is Vanilla JavaScript (no frameworks, no build tools)
- Property tests validate universal correctness properties; unit tests validate specific examples and edge cases
- All UI updates (add/delete) must complete within 100ms per Requirement 8.1
