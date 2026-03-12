# ERP User Management & Access Control Design

## 1. Objective
The objective of this design is to establish a secure, scalable, and hierarchical user management system for the Car & Office Rent Management ERP. The system ensures that data integrity is maintained across multiple branches while providing specialized access based on organizational roles.

## 2. Organizational Hierarchy
The system operates on a **Distributed Branch Model**. 
*   **Central Administration (HQ):** Oversees the entire organization with cross-branch visibility.
*   **Branch Operations:** Localized units responsible for day-to-day asset management within a defined geographic or operational boundary.

## 3. User Role Definitions

### 3.1 Global Roles (HQ)
These roles possess a "Satellite View" of the organization and are not restricted by branch boundaries.

| Role | Responsibility |
| :--- | :--- |
| **System Administrator** | Management of system configurations, user provisioning, and audit logs. |
| **Legal Officer** | Verification and authentication of property lease agreements and legal compliance. |
| **Fleet Manager** | Strategic oversight of vehicle assets, maintenance approvals, and compliance (Bolo) tracking. |
| **Financial Officer** | Reconciliation of rental payments and utility expenses across the entire branch network. |

### 3.2 Technical & Operational Roles
These roles perform specific technical tasks or operate within defined asset boundaries.

| Role | Responsibility |
| :--- | :--- |
| **Mechanic / Service Provider** | Industrial execution of vehicle repairs and technical reporting of service outcomes. |
| **Branch Manager** | Operational oversight of a single branch, including recruitment and management of branch-specific staff (Drivers/Staff). |
| **Asset User (Driver/Staff)** | Daily utilization of company assets and initiation of service or maintenance requests. |

## 4. Access Control Strategy

### 4.1 Role-Based Access Control (RBAC)
Access is granted based on the principle of **Least Privilege**. Users are provided only the permissions necessary to fulfill their specific business functions.

### 4.2 Data Segregation (Branch Isolation)
To maintain operational privacy and reduce data noise, a "Branch Scope" is applied:
*   **Scoped Access:** Branch-level users (Managers, Drivers) are programmatically restricted to data associated with their primary branch assignment.
*   **Global Access:** HQ-level users bypass branch filters to perform organization-wide auditing and approvals.

## 5. Functional Access Matrix

| Module | Action | Staff | Branch Mgr | Fleet Mgr | Legal | Finance | Admin |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **User Mgmt** | Create User (HQ) | - | - | - | - | - | ✅ |
| | Create User (Branch) | - | ✅ | - | - | - | ✅ |
| **Real Estate** | Create Agreement | - | ✅ | - | - | - | ✅ |
| | Authenticate | - | - | - | ✅ | - | ✅ |
| | Record Payment | - | - | - | - | ✅ | ✅ |
| **Fleet** | Request Service | ✅ | ✅ | - | - | - | ✅ |
| | Approve Service | - | - | ✅ | - | - | ✅ |
| | Update Bolo | - | - | ✅ | - | - | ✅ |
| | Execute Repair | - | - | - | - | - | - | (Mechanic) |
| **Utilities** | Log Bills | - | ✅ | - | - | - | ✅ |
| | Pay Bills | - | - | - | - | ✅ | ✅ |

*Note: The Mechanic role is uniquely focused on the "Service Execution" phase of the Fleet module.*

## 6. Security & Auditability
*   **Unique Identity:** Every action performed in the system is tied to a unique user ID.
*   **Audit Trails:** Critical state changes (e.g., Agreement Authentication or Payment Confirmation) must be logged with a timestamp and user reference.
*   **State-Driven Access:** Permissions for specific records may change based on their status (e.g., an agreement cannot be edited once "Legal Authenticated").

---

## 7. Database Specification

> **Note on the `branches` Table:** The complete `branches` table definition is owned by `branch_rent_lifecycle_design.md` (Section 4.3) as it is the origin of the branch creation workflow. The `users` table references it via `branch_id`.

### 7.1 Role & Permission Architecture (Spatie Laravel-Permission)
Laravel does **not** handle roles as a simple column on the users table. The standard approach uses the **Spatie Laravel-Permission** package, which manages roles and permissions through dedicated relational tables. This allows fine-grained permission control beyond just role names.

#### Table: `roles`
*Purpose: Defines the named roles in the system.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | BIGINT / PK | Auto-incremented identifier. |
| `name` | String(125) | Machine-friendly role name (e.g., `branch_manager`). |
| `guard_name` | String(125) | Authentication guard (default: `web`). |
| `created_at` | Timestamp | Date/time of creation. |
| `updated_at` | Timestamp | Date/time of last modification. |

#### Table: `permissions`
*Purpose: Defines granular action permissions that can be assigned to roles.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | BIGINT / PK | Auto-incremented identifier. |
| `name` | String(125) | Action name (e.g., `approve-agreement`, `request-service`). |
| `guard_name` | String(125) | Authentication guard (default: `web`). |

#### Pivot Table: `model_has_roles`
*Purpose: Links users to their assigned roles.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `role_id` | Foreign Key | References `roles.id`. |
| `model_type` | String | Polymorphic model type (always `App\Models\User`). |
| `model_id` | UUID | References `users.id`. |

#### Pivot Table: `role_has_permissions`
*Purpose: Links permissions to roles.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `permission_id` | Foreign Key | References `permissions.id`. |
| `role_id` | Foreign Key | References `roles.id`. |

#### Defined Roles (Seeded at System Initialization)
| Role Name (DB) | Display Name | Scope |
| :--- | :--- | :--- |
| `system_admin` | System Administrator | Global |
| `legal_officer` | Legal Officer | Global |
| `fleet_manager` | Fleet Manager | Global |
| `financial_officer` | Financial Officer | Global |
| `mechanic` | Mechanic / Service Provider | Global/External |
| `branch_manager` | Branch Manager | Branch |
| `staff` | Asset User (Driver/Staff) | Branch |

### 7.2 Table: `users`
*Purpose: The central identity table. Every action in the ERP is linked to a record here. Role assignments are managed via the `model_has_roles` pivot, NOT a column on this table.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID / PK | Unique identifier. |
| `full_name` | String(255) | Official full name of the employee. |
| `email` | String(255) | Work email address. Must be unique. |
| `phone_number` | String(20) | Mobile number (used for optional SMS notifications). |
| `password` | String | Hashed password (bcrypt via Laravel). |
| `branch_id` | FK / Nullable | References `branches.id`. `NULL` for all Global (HQ) roles. |
| `is_active` | Boolean | Allows Admins to disable accounts without deleting data. |
| `created_by_id` | FK / Nullable | References `users.id` — who provisioned this account. |
| `last_login_at` | Timestamp / Nullable | Most recent login timestamp for security auditing. |
| `created_at` | Timestamp | Date/time of account creation. |
| `updated_at` | Timestamp | Date/time of last modification. |

### 7.3 Key Relational Rules
*   A user assigned the `branch_manager` or `staff` role **must** have a `branch_id`.
*   A user assigned `system_admin`, `legal_officer`, `fleet_manager`, or `financial_officer` **must have** `branch_id = NULL`.
*   A `mechanic` may have a `branch_id = NULL` (external provider) or a specific branch ID (internal staff).
*   A user can only hold **one role** in this system (no multi-role assignments).


