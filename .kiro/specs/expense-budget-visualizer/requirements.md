# Requirements Document

## Introduction

The Expense & Budget Visualizer is a client-side web application that allows users to track personal expenses by category. Users can add and delete transactions, view a running total balance, and see a pie chart that visualizes spending distribution across categories. The app runs entirely in the browser using HTML, CSS, and Vanilla JavaScript, with data persisted via the browser's Local Storage API. No backend server or build tooling is required.

## Glossary

- **App**: The Expense & Budget Visualizer web application.
- **Transaction**: A single expense entry consisting of an item name, a monetary amount, and a category.
- **Category**: A classification label for a transaction. Valid values are: Food, Transport, Fun.
- **Transaction_List**: The scrollable UI component that displays all saved transactions.
- **Input_Form**: The UI form component used to create new transactions.
- **Balance_Display**: The UI component at the top of the page that shows the total sum of all transaction amounts.
- **Chart**: The pie chart UI component that visualizes spending distribution by category.
- **Storage**: The browser's Local Storage API used to persist transaction data client-side.
- **Validator**: The client-side logic that checks Input_Form field values before a transaction is saved.

---

## Requirements

### Requirement 1: Add a Transaction

**User Story:** As a user, I want to fill in a form with an item name, amount, and category, so that I can record a new expense.

#### Acceptance Criteria

1. THE Input_Form SHALL provide a text field for item name, a numeric field for amount, and a dropdown selector for category with options: Food, Transport, and Fun.
2. WHEN the user submits the Input_Form with all fields filled and a valid positive amount, THE App SHALL add the transaction to the Transaction_List and persist it to Storage.
3. WHEN the user submits the Input_Form, THE Validator SHALL verify that the item name field is not empty, the amount field contains a positive numeric value, and a category is selected.
4. IF the Validator detects that any required field is empty or the amount is not a positive number, THEN THE Input_Form SHALL display an inline error message identifying the invalid field and SHALL NOT add the transaction.
5. WHEN a transaction is successfully added, THE Input_Form SHALL reset all fields to their default empty state.

---

### Requirement 2: View Transaction List

**User Story:** As a user, I want to see a scrollable list of all my recorded transactions, so that I can review my spending history.

#### Acceptance Criteria

1. THE Transaction_List SHALL display all persisted transactions, each showing the item name, amount (formatted as a currency value), and category.
2. WHILE the number of transactions exceeds the visible area of the Transaction_List, THE Transaction_List SHALL remain scrollable to allow access to all entries.
3. WHEN the App loads in the browser, THE Transaction_List SHALL populate from Storage and display all previously saved transactions.

---

### Requirement 3: Delete a Transaction

**User Story:** As a user, I want to delete a transaction from the list, so that I can correct mistakes or remove outdated entries.

#### Acceptance Criteria

1. THE Transaction_List SHALL display a delete control for each transaction entry.
2. WHEN the user activates the delete control for a transaction, THE App SHALL remove that transaction from the Transaction_List and from Storage.
3. WHEN a transaction is deleted, THE Balance_Display and THE Chart SHALL update immediately to reflect the removal.

---

### Requirement 4: Display Total Balance

**User Story:** As a user, I want to see the total of all my expenses at the top of the page, so that I can quickly understand my overall spending.

#### Acceptance Criteria

1. THE Balance_Display SHALL show the sum of all transaction amounts, formatted as a currency value.
2. WHEN a transaction is added, THE Balance_Display SHALL update immediately to reflect the new total.
3. WHEN a transaction is deleted, THE Balance_Display SHALL update immediately to reflect the revised total.
4. WHEN the App loads and Storage contains no transactions, THE Balance_Display SHALL show a value of zero.

---

### Requirement 5: Visualize Spending by Category

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. THE Chart SHALL render a pie chart that divides total spending proportionally across all categories that have at least one transaction.
2. WHEN a transaction is added, THE Chart SHALL update immediately to reflect the new spending distribution.
3. WHEN a transaction is deleted, THE Chart SHALL update immediately to reflect the revised spending distribution.
4. WHEN the App loads and Storage contains no transactions, THE Chart SHALL display an empty or placeholder state.
5. THE Chart SHALL visually distinguish each category using a distinct color.

---

### Requirement 6: Persist Data Across Sessions

**User Story:** As a user, I want my transactions to be saved between browser sessions, so that I do not lose my data when I close or refresh the page.

#### Acceptance Criteria

1. WHEN a transaction is added, THE Storage SHALL save the updated transaction list to the browser's Local Storage.
2. WHEN a transaction is deleted, THE Storage SHALL save the updated transaction list to the browser's Local Storage.
3. WHEN the App loads, THE App SHALL read all transactions from Local Storage and restore the Transaction_List, Balance_Display, and Chart to the state matching the saved data.

---

### Requirement 7: Browser Compatibility

**User Story:** As a user, I want the app to work in any modern browser, so that I can use it regardless of my preferred browser.

#### Acceptance Criteria

1. THE App SHALL function correctly in the current stable releases of Chrome, Firefox, Edge, and Safari without requiring plugins or extensions.
2. THE App SHALL operate as a standalone web application loadable by opening a single HTML file directly in a browser.

---

### Requirement 8: Performance and Responsiveness

**User Story:** As a user, I want the app to respond instantly to my interactions, so that using it feels smooth and efficient.

#### Acceptance Criteria

1. WHEN the user adds or deletes a transaction, THE App SHALL update the Transaction_List, Balance_Display, and Chart within 100 milliseconds on a modern desktop browser.
2. THE App SHALL load and render all UI components within 2 seconds on a standard broadband connection.

---

### Requirement 9: Code and File Structure

**User Story:** As a developer, I want the project to follow a clean, minimal file structure, so that the codebase is easy to read and maintain.

#### Acceptance Criteria

1. THE App SHALL consist of exactly one HTML file, exactly one CSS file located in a `css/` directory, and exactly one JavaScript file located in a `js/` directory.
2. THE App SHALL use no JavaScript frameworks or build tools; all logic SHALL be implemented in Vanilla JavaScript.
3. THE App SHALL require no backend server; all functionality SHALL execute client-side in the browser.
