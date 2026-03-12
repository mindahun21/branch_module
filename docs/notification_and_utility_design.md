# Notification Engine & Utility Management Specification

## 1. Process Overview
This module defines two interconnected systems:
1.  **The Notification Engine:** A centralized, event-driven alert system that monitors all business entities (agreements, vehicles, utility bills) and delivers timely alerts to the appropriate stakeholders.
2.  **Utility Management:** Tracks recurring branch utility accounts and their monthly billing cycles, integrating directly with the Notification Engine to generate payment reminders.

---

## 2. Notification Engine

### 2.1 What Triggers a Notification?
The system fires notifications based on predefined business events. Each event maps to a specific business module:

| Business Module | Trigger Event |
| :--- | :--- |
| **Fleet / Vehicle** | Service Due (Mileage or Time reached) |
| **Fleet / Vehicle** | Maintenance Request Approved |
| **Fleet / Vehicle** | Bolo (Annual License) Renewal Due |
| **Fleet / Vehicle** | Vehicle Inspection Expiry |
| **Office / Rent** | Rent Payment Due (per payment cycle) |
| **Office / Rent** | Contract Expiry Warning (90, 60, 30 days) |
| **Office / Rent** | Renewal Decision Required |
| **Utilities** | Monthly Utility Bill Due |
| **Utilities** | Payment Confirmation |

### 2.2 Delivery Channels
| Channel | Description | Priority |
| :--- | :--- | :--- |
| **ERP Dashboard** | In-app notification visible upon login. | Mandatory |
| **Email** | Formal alert sent to the user's work email. | Mandatory |
| **SMS** | Short-form alert to the user's mobile number. | Optional |

### 2.3 Who Receives Which Notification?

| Trigger Event | Recipient Role |
| :--- | :--- |
| Service Due | Fleet Manager |
| Maintenance Request Approved | Driver (Requester) |
| Bolo/Inspection Expiry | Fleet Manager + System Admin |
| Rent Payment Due | Financial Officer |
| Contract Expiry Warning | Branch Manager + System Admin |
| Renewal Decision Required | System Admin |
| Utility Bill Due | Branch Manager + Financial Officer |

---

## 3. Utility Management Workflow

### 3.1 Registration
1.  The **System Administrator** registers all utility accounts for each branch.
2.  Utility types: **Electricity**, **Water**, **Telephone**, **Internet**.
3.  Each utility account stores the **Provider Name**, **Account Number**, and **Payment Cycle**.

### 3.2 Monthly Billing
1.  At the start of each payment cycle, the **Notification Engine** generates a "Utility Bill Due" alert.
2.  The **Branch Manager** receives the alert and logs the bill amount.
3.  The **Financial Officer** reviews the bill and records the payment confirmation.
4.  The status transitions from `Pending` → `Paid`.

---

## 4. Database Specification

### 4.1 Table: `notification_types`
*Purpose: Defines every business event that can trigger a notification. Acts as the master registry of all alert categories.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | BIGINT / PK | Unique identifier. |
| `name` | String(100) | Machine-friendly key, e.g., `bolo_expiry_60_days`. |
| `description` | String(255) | Human-readable explanation of the event. |
| `is_active` | Boolean | Whether this event type is live in the system. |

### 4.2 Table: `notification_channels`
*Purpose: Defines the delivery channels available in the system, allowing new channels (e.g., Push) to be added without code changes.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | BIGINT / PK | Unique identifier. |
| `name` | String(50) | Channel name: `email`, `sms`, `in_app`. |
| `description` | String(255) | Description of the channel. |
| `is_active` | Boolean | Whether this channel is currently enabled. |

### 4.3 Table: `notification_templates`
*Purpose: Stores the message body for each event-channel combination. Supports placeholders for dynamic data (e.g., `{{branchName}}`, `{{expiryDate}}`).*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | BIGINT / PK | Unique identifier. |
| `type_id` | Foreign Key | References `notification_types.id`. |
| `channel_id` | Foreign Key | References `notification_channels.id`. |
| `subject` | String(255) | Title/subject line (primarily used for email). |
| `body` | Text | Message content with `{{placeholder}}` variables. |
| `is_active` | Boolean | Current active template flag. |
| `branch_id` | FK / Nullable | If set, overrides the default template for that branch. |

### 4.4 Table: `notification_logs`
*Purpose: A complete audit trail of every notification attempt. This table is the source of truth for debugging and compliance.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | BIGINT / PK | Log entry ID. |
| `user_id` | Foreign Key | The recipient. References `users.id`. |
| `type_id` | Foreign Key | References `notification_types.id`. |
| `channel_id` | Foreign Key | References `notification_channels.id`. |
| `template_id` | Foreign Key | The exact template used to generate the message. |
| `status` | Enum | `pending`, `sent`, `failed`. |
| `sent_at` | Timestamp | The exact date and time of delivery. |
| `error_message` | Text / Nullable | Populated only if status is `failed`. |
| `branch_id` | FK / Nullable | Branch reference for multi-branch auditing. |

### 4.5 Table: `utility_accounts`
*Purpose: Maps specific utility services to branches, storing all account and provider details.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID / PK | Unique identifier. |
| `branch_id` | Foreign Key | The branch this utility belongs to. |
| `utility_type` | Enum | `Electricity`, `Water`, `Telephone`, `Internet`. |
| `provider_name` | String(150) | Name of the service provider (e.g., EEPCO). |
| `account_number` | String(50) | Utility account number. |
| `payment_cycle` | Enum | `Monthly`, `Bi-Monthly`, `Quarterly`. |
| `is_active` | Boolean | Whether the account is still in service. |

### 4.6 Table: `utility_bills`
*Purpose: Records each billing period for a utility account and tracks payment status.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID / PK | Unique identifier. |
| `utility_account_id` | Foreign Key | References `utility_accounts.id`. |
| `billing_period` | String(20) | e.g., `March 2026`. |
| `bill_amount` | Decimal(15,2) | Amount due for this cycle. |
| `due_date` | Date | The payment deadline. |
| `status` | Enum | `pending`, `paid`, `overdue`. |
| `paid_at` | Timestamp / Nullable | Date/time of confirmed payment. |
| `paid_by_id` | Foreign Key / Nullable | The Financial Officer who recorded the payment. |

---

## 5. Critical Business Logic & Validations

1.  **Duplicate Notification Guard:** The system must verify a notification has not already been sent for the same event (e.g., same `user_id` + `type_id` + `branch_id` on the same day) before dispatching again.
2.  **Channel Fallback:** If the `email` channel fails, the system marks the `notification_log` as `failed` and retries via `in_app`.
3.  **Template Existence Validation:** Before dispatching, the system must verify an active template exists for the specified `type_id` and `channel_id`.
4.  **Overdue Escalation:** If a `utility_bill` status becomes `overdue`, an escalation notification is sent to both the **Branch Manager** and the **Financial Officer**.
5.  **Utility Account Uniqueness:** A branch can only have one active account per utility type at any given time.
