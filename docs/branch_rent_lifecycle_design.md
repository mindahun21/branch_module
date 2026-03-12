# Branch & Office Rent Lifecycle Specification

## 1. Process Overview

This module manages the transition from a business expansion requirement to an active, legally authenticated operational branch. It covers initiation, legal vetting, duration tracking, and the renewal/termination decision engine.

## 2. Process Actors (Roles)

To ensure system accountability, each phase is mapped to the functional roles defined in the User Management Design:

- **System Administrator (HQ Management):** Acts as the high-level authority for creating and approving "Branch Requests."
- **Branch Manager:** Responsible for the operational "Agreement Preparation," including data entry and document uploads.
- **Legal Officer:** The authoritative reviewer responsible for "Agreement Authentication."
- **Financial Officer:** Responsible for recording and verifying rent payments once the agreement is active.
- **System Scheduler:** An automated background process that monitors contract dates and triggers multi-stage notifications.

---

## 3. Step-by-Step Workflow

### Phase 1: Initiation (Branch Request)

1.  **Submission:** The **System Administrator** accesses the "Branches" tab and clicks "Request New Branch". This opens a form to enter proposed name, budget, and justification.
2.  **Notification:** Upon submission, the **Company Manager** receives a hybrid notification (Email + In-App) containing a direct link to the request details.
3.  **Review:** The **Company Manager** follows the link to review the proposal.
4.  **Decision (Approve/Reject):**
    *   **Reject:** Manager provides comments; request status updates to `Rejected`.
    *   **Approve:** A modal appears to finalize the branch identity.
5.  **Manager Assignment (Approval Modal):**
    *   The **Company Manager** finalizes the `official_name` and selects a **Branch Manager** from a list of unassigned users with the `branch_manager` role.
    *   **Edge Case:** If no available managers exist, an "Add New Manager" button allows creating a user. The system must preserve the current approval state during this flow (e.g., via state persistence or nested modals).
6.  **Completion:** Once a manager is assigned and details are saved, the `branch_request` is marked `Approved`, the `Branch` status becomes `Active` (Pending Rent), and the newly assigned **Branch Manager** receives an onboarding notification.

### Phase 2: Document Preparation (Agreement)

1.  **Data Capture:** The assigned **Branch Manager** enters the final negotiated terms with the Landlord.
2.  **Document Ingestion:** A high-resolution scan of the physically signed contract must be uploaded by the **Branch Manager**.
3.  **State:** The Agreement is marked as `Draft` until all required fields (TIN, Account No, Rent) are fulfilled.

### Phase 3: Authentication (Legal Review)

1.  **Verification:** The **Legal Officer** receives a notification to review the `Draft` agreement.
2.  **Audit:** The **Legal Officer** checks for legal liability, witness signatures, and tax compliance.
3.  **Outcome:**
    - **Approve:** Agreement status transitions to `Active`.
    - **Reject:** Agreement returns to `Draft` with mandatory "Rejection Comments."

### Phase 4: Agreement Period Management (Lifecycle)

1.  **Data Persistence:** The system maintains strict records of the `start_date`, `end_date`, and `payment_cycle`.
2.  **Automated Tracking:** A background process calculates the `Remaining Duration` and monitors the countdown to the `end_date`.
3.  **Tiered Notifications:**
    - **90 Days Before Expiry:** Initial strategic alert to the **Branch Manager**.
    - **60 Days Before Expiry:** Operational alert to the **System Administrator** and **Legal Officer**.
    - **30 Days Before Expiry:** Critical final alert requiring immediate administrative action.

### Phase 5: Renewal, Amendment, or Termination Workflow

1.  **Decision Initiation:** Following the 30-day alert, the **System Administrator** performs a comprehensive review of the active agreement.
2.  **Decision Options:**
    - **Renew:** Extend the lease under standard terms.
    - **Amend:** Modify specific financial or legal clauses (e.g., Rent adjustment).
    - **Terminate:** Finalize the lease and initiate the branch de-registration process.

3.  **Execution of Renewal/Amendment (The Two-Table Process):**
    - **Step 1: New Agreement Entry:** Create a new record in `office_rent_agreements` containing the updated terms (Rent, Dates).
    - **Step 2: Renewal Audit Entry:** Simultaneously create a record in `agreement_renewals` that explicitly links the "Old Agreement" to the "New Agreement."
    - **Step 3: Term Updates:** Capture the decision justification and the name of the authorizer in the renewal record.
    - **Step 4: Management Authorization:** The **System Administrator** verifies the renewal record.
    - **Step 5: Status Transition:** The system updates the original agreement to `Renewed` (archived) and the successor record to `Active`.

---

## 4. Deep-Dive Database Specification

### 4.1 Table: `branch_requests`

_Purpose: To track the origin and justification for new branch openings._
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key. |
| `requester_id` | Foreign Key | Links to `users.id`. |
| `proposed_name` | String(255) | Name intended for the new branch. |
| `geographic_location` | Text | Specific city, district, and house number details. |
| `proposed_budget` | Decimal(15,2) | Estimated monthly rent ceiling. |
| `justification` | Text | Business reasoning for the expansion. |
| `status` | Enum | `pending`, `approved`, `rejected`. |

### 4.2 Table: `landlords`

_Purpose: A shared registry of property owners to prevent duplicate entries and track performance._
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key. |
| `full_name` | String(255) | Legal name of the owner/company. |
| `tin_number` | String(20) | Tax Identification Number (Required for Legal). |
| `account_number` | String(50) | Bank account for rent transfers. |
| `bank_name` | String(100) | Bank where the account is held. |
| `contact_phone` | String(20) | Primary phone number. |

### 4.3 Table: `branches`

_Purpose: The definitive master profile of an operational site. This is the single source of truth for branch identity across the entire ERP._
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key. |
| `request_id` | Foreign Key / Nullable | Links to the originating `branch_requests.id`. |
| `official_name` | String(255) | Final registered name of the branch. |
| `branch_code` | String(20) | Unique internal code (e.g., `BR-AAA-001`). |
| `city` | String(100) | City where the branch is located. |
| `sub_city` | String(100) | Sub-city or district. |
| `woreda` | String(50) | Woreda reference. |
| `contact_phone` | String(20) | Branch office contact number. |
| `is_active` | Boolean | System-wide flag for operational status. |
| `created_at` | Timestamp | Date/time of record creation. |
| `updated_at` | Timestamp | Date/time of last modification. |

### 4.4 Table: `office_rent_agreements`

_Purpose: Storage of all unique contract terms (Originals and Renewals)._
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key. |
| `branch_id` | Foreign Key | Identifies the physical office location. |
| `landlord_id` | Foreign Key | Identifies the recipient of rent. |
| `agreement_id_code` | String(50) | The physical contract ID written on the paper. |
| `monthly_rent` | Decimal(15,2) | Fixed monthly payment amount. |
| `payment_cycle` | Enum | `Monthly`, `Quarterly`, `Bi-Annually`, `Annually`. |
| `start_date` | Date | Contract commencement date. |
| `end_date` | Date | Contract expiry date. |
| `auth_status` | Enum | `draft`, `pending_legal`, `active`, `renewed`, `expired`. |
| `legal_auth_by` | Foreign Key | Links to `users.id` (Legal User). |
| `scanned_copy_path` | String | Path to the PDF/Image file on secure storage. |

### 4.5 Table: `agreement_renewals`

_Purpose: An audit trail linking old agreements to new ones and tracking the renewal decision process._
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key. |
| `original_agreement_id` | Foreign Key | The ID of the contract being replaced. |
| `renewal_agreement_id` | Foreign Key | The ID of the newly created contract. |
| `renewal_type` | Enum | `Standard Renewal`, `Amendment`. |
| `rent_change_percentage` | Decimal(5,2) | Automation calculation of rent increase/decrease. |
| `approved_by_id` | Foreign Key | The System Administrator who authorized the extension. |
| `notes` | Text | Justification for rent changes or amendments. |
| `renewal_date` | Date | The date the decision was finalized in the system. |

---

## 5. Critical Business Logic & Validations

1.  **Overlapping Prohibition:** A branch cannot have two "Active" agreements covering the same dates.
2.  **Mandatory Attachments:** An agreement cannot transition to `Pending Legal` without a valid `scanned_copy_path`.
3.  **Audit Integrity:** Once an agreement is `Active`, financial fields (Rent, Landlord) are **Locked** and can only be changed via an "Amendment" process that requires fresh legal authentication.
4.  **TIN Masking:** Landlord TIN numbers must be validated against national tax formats.
