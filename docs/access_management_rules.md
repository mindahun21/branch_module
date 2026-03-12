# Access Management & Role Boundaries

This document maps the organizational roles defined in the ERP system to the specific actions within each workflow as prescribed by the `Car & Office Rent Management – ERP Workflow.pdf` and other design documents. This forms the blueprint for backend Policies/Guards and frontend UI restrictions.

## 1. System Roles Overview

The system utilizes Spatie Laravel-Permission with the following core roles:

**Global (HQ) Roles** (Unrestricted by branch):
*   `company_manager`: High-level executive approval and oversight.
*   `system_admin`: Platform configuration, user provisioning, global overrides, and compliance tracking.
*   `legal_officer`: Contract review, risk assessment, and legal authentication.
*   `fleet_manager`: Vehicle asset oversight, preventative maintenance, and service approvals.
*   `financial_officer`: Rent payments, utilities settlement, and financial recording.

**Branch Operational Roles** (Scoped to assigned `branch_id`):
*   `branch_manager`: Branch operations, localized staff management, and request initiations.
*   `staff` (Asset User/Driver): Day-to-day use of assets, logging faults.
*   `mechanic` (Internal/External): Execution of physical vehicle repairs and technical reporting.

---

## 2. Workflow Access Mapping

### Workflow 1: Branch Rent Lifecycle (Phase 1-4)
*New Branch Opening with Binding Agreement*

| Phase / Action | Authorized Roles (per PDF) | System Role Mapping & Boundary |
| :--- | :--- | :--- |
| **1. Branch Request Creation** | `Department` | `system_admin` (or specific HQ department head) who identifies the need for a new branch. |
| **2. Request Approval** | `Management` | `company_manager` reviews the request, approves the budget, and assigns a Branch Manager to handle the rest. |
| **3. Agreement Preparation** | Implicitly local handling | The `branch_manager` uploads the scanned contract and inputs terms for their assigned branch. |
| **4. Agreement Authentication**| `Legal department` | The `legal_officer` role reviews the agreement globally and can Approve / Reject. |
| **5. Agreement Activation** | System Automated / `Admin` | Upon legal approval, status becomes Active and officially registers in the system. |

### Workflow 2: Agreement Renewal or Amendment (Phase 5)
*Managing Expiries, Renewals, and Terminations*

| Phase / Action | Authorized Roles (per PDF) | System Role Mapping & Boundary |
| :--- | :--- | :--- |
| **1. System Expiry Alert** | System Automated | System generates 90/60/30-day alerts. |
| **2. Review & Decide** | `Admin` | The `system_admin` reviews the agreement and decides to Renew, Amend, or Terminate. |
| **3. Create Renewal Record** | `Admin` | `system_admin` updates rent/period and links to original agreement. |
| **4. Approval from Management**| `Management` | `company_manager` gives final approval to activate the renewed agreement. |

### Workflow 3: Vehicle Service & Maintenance Requests
*Responsive Maintenance Requests*

| Phase / Action | Authorized Roles (per PDF) | System Role Mapping & Boundary |
| :--- | :--- | :--- |
| **1. Submit Service Request** | `Driver or department` | `staff` or `branch_manager` submits requests. Restricted to their scoped branch. |
| **2. Fleet Manager Review** | `Fleet Manager` | Checks globally. Approves service and assigns a `Mechanic/Provider`. |
| **3. Service Execution** | `Mechanic` | The assigned `mechanic` performs maintenance and uploads the service report. |
| **4. System Update** | Automated / Fleet Manager | The system updates maintaining history when closed. |

### Workflow 4: Periodic Vehicle Service & Annual Bolo
*Rules-Based Service and Licensing tracking*

| Phase / Action | Authorized Roles (per PDF) | System Role Mapping & Boundary |
| :--- | :--- | :--- |
| **1. Receive Periodic Alerts** | System Automated | System triggers alerts for 5,000km, 3-month, 6-month, and Bolo expiries (60/30/7 days). |
| **2. Admin Uploads** | `Admin` | `system_admin` (or `fleet_manager` assisting) uploads new Bolo receipt / Inspection certificate. |

### Workflow 5: Utility Payment Notifications
*Handling Branch Utility Bills*

| Phase / Action | Authorized Roles (per PDF) | System Role Mapping & Boundary |
| :--- | :--- | :--- |
| **1. Register Utilities** | Admin/Branch Level | `system_admin` registers utilities for branches. |
| **2. Monthly Notifications** | System Automated | Utility bill due / Payment reminder alerts. |
| **3. Record Payment** | `Finance` | The `financial_officer` records the finalized payment globally. |

---

## 3. Implementation Blueprint

### A. Backend Implementation (Laravel)
1.  **Gate/Policy Creation:** Create Laravel Policies for each core model (`BranchRequestPolicy`, `OfficeRentAgreementPolicy`, `VehicleServiceRequestPolicy`, etc.)
2.  **Scope Restrictions:** Implement Global Scopes or query scopes (e.g., `scopeForUser`) in models to ensure `branch_manager` and `staff` only query data corresponding to their `branch_id`.
3.  **Controller Guards:** Ensure every controller method applies `$this->authorize('action', Model::class)`.

### B. Frontend Implementation (Inertia/React)
1.  **Inertia Shared Props:** Pass the authenticated user's permissions and roles via `HandleInertiaRequests` middleware to React.
2.  **Navigation Visibility:** Hide sidebar tabs (e.g., Fleet, Utilities, Approvals) for roles that lack module access.
3.  **UI Element Restrictions:** Conditionally render buttons based on roles (e.g., only show the "Approve/Reject" button on an Agreement if the user `isLegalOfficer()`). Disable form fields based on the contract status and user role.
