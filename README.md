WorkLedger — Job Work Management

A responsive React + TypeScript application for tracking components dispatched to external subcontractors and reconciling returned quantities. The application uses a local JSON-based mock API powered by Express.

Requirements

- Node.js 18.18+ (Node.js 20 LTS recommended)
- npm

Run Locally

Open the project folder in VS Code.

1. Install dependencies and start the backend

Open Terminal 1 and run:

```bash
npm install
npm run api
```

Keep this terminal running.

The backend runs at:

`http://localhost:3001`

2. Start the frontend

Open Terminal 2 in the same project folder and run:

```bash
npm run dev
```

Open the URL printed by Vite, normally:

`http://localhost:5173`

3. Run tests

```bash
npm test
```

4. Build for production

```bash
npm run build
```

Features

- Dashboard KPI cards for open orders, overdue orders, and pieces currently with subcontractors.
- Search, status/vendor/overdue filters, sortable columns, and five-row pagination.
- Subcontractor summary showing sent, returned, and pending quantities.
- Order details with status, progress, reconciliation totals, and history timeline.
- Dispatch form with challan number, date, and integer quantity validation.
- Return form with accepted, rejected, rework, and scrap quantity split.
- Live return balance calculation, over-allocation prevention, and confirmation step.
- Loading, empty, error/retry, and success feedback.
- Responsive layout and visible keyboard focus.
- Reusable summary card, status badge, table, and state components.

Technology Stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** Node.js, Express
- **API communication:** HTTP/REST
- **Data storage:** Local JSON file (`db.json`)
- **Testing:** Vitest

Mock API

The sample dataset is stored in `db.json`. The backend uses Express and saves changes directly to the local JSON file.

Start the backend using:

```bash
npm run api
```

Base URL:

`http://localhost:3001`

Supported endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/orders` | Fetch all orders |
| GET | `/orders/:id` | Fetch a specific order |
| GET | `/orders?status=Open` | Filter orders by status |
| GET | `/orders?subcontractor=VendorName` | Filter by subcontractor |
| GET | `/orders?overdue=true` | Fetch overdue orders |
| POST | `/orders/:id/dispatch` | Record a dispatch |
| POST | `/orders/:id/return` | Record returned quantities |

Dispatch request example

```json
{
  "challanNo": "CH-1001",
  "date": "2026-11-30",
  "quantity": 100
}
```

Return request example

```json
{
  "accepted": 70,
  "rejected": 5,
  "rework": 15,
  "scrap": 10
}
```

The backend validates quantities, updates order status and pending quantities, appends history entries, and saves the updated data to `db.json`.

Assumptions and Business Rules

1. Each job work order has a total quantity and an assigned subcontractor.
2. Dispatch quantity must be a positive whole number and cannot exceed the remaining quantity to dispatch.
3. Returned quantities are classified into accepted, rejected, rework, and scrap.
4. Return quantities must be non-negative whole numbers.
5. The total returned quantity cannot exceed the pieces physically available at the subcontractor.
6. Pieces physically at the subcontractor are calculated as:

   `Dispatched - Accepted - Rejected - Rework - Scrap`

7. Remaining quantity to dispatch is calculated as:

   `Total Quantity - Dispatched Quantity`

8. The `pendingQty` field represents the pieces physically remaining at the subcontractor, not the quantity yet to be dispatched.
9. Rework is treated as a reconciled disposition in this simplified assignment; it is not automatically dispatched again.
10. An order is Closed when its full quantity has been dispatched and no pieces remain at the subcontractor.
11. An order is considered overdue when its expected return date has passed and pieces remain at the subcontractor.
12. History entries are append-only through the application; there are no edit or delete controls.
13. The application uses local JSON storage for demonstration purposes and is not connected to a production database.

Project Structure

```text
job-work-management/
├── src/
│   ├── components/       # Reusable UI components and forms
│   ├── pages/            # Dashboard and order details
│   ├── services/         # Typed API client
│   ├── utils/            # Reconciliation and status rules
│   └── types/            # Shared TypeScript contracts
├── db.json               # Sample order data
├── server.js             # Express mock API
├── package.json
├── package-lock.json
├── index.html
└── README.md
```

The project also includes unit tests in:

`src/utils/reconciliation.test.ts`

What I Would Improve With More Time

- Add server-side pagination and filtering.
- Add request cancellation and improved API error handling.
- Add a dedicated API integration test suite.
- Add stronger date and quantity edge-case tests.
- Add accessible focus trapping and Escape-key handling for dialogs.
- Add role-based permissions and audit metadata.
- Add export functionality for reports.
- Add real API authentication and optimistic update handling.
- Add concurrency protection for simultaneous data updates.

---

WorkLedger — Job Work Management

