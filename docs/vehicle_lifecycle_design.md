# Vehicle Lifecycle & Compliance Specification

## 1. Process Overview
This module governs the operational health and legal compliance of the company's vehicle fleet. It encompasses responsive maintenance requests, automated periodic service scheduling, and the rigorous tracking of Ethiopian annual licensing (Bolo) and technical inspections.

---

## 2. Process Actors (Roles)
*   **Asset User (Driver/Staff):** The primary operator who identifies faults and initiates "service requests."
*   **Fleet Manager:** The central coordinator responsible for technical vetting, provider assignment, and compliance oversight.
*   **Mechanic / Service Provider:** The technical executor who performs the physical maintenance and uploads evidentiary reports.
*   **System Administrator:** Responsible for the entry of core vehicle data and the uploading of regulatory receipts (Bolo/Inspection).
*   **System Scheduler:** Monitors mileage and expiry dates to trigger preventative maintenance and compliance alerts.

---

## 3. Maintenance & Service Workflow

### 3.1 On-Demand Service Requests
1.  **Submission:** The Driver submits a request specifying the **Vehicle ID**, **Problem Description**, **Service Type** (Electrical, Mechanical, Body), and **Urgency Level**.
2.  **Vetting:** The **Fleet Manager** reviews the request.
    *   **Action:** Approves or Rejects.
    *   **Assignment:** Assigns a specific **Mechanic/Provider** to the task.
3.  **Execution:** The **Mechanic** performs the repair.
4.  **Reporting:** The **Mechanic** uploads a digital "Service Report" (PDF/Image) and records the total cost and parts replaced.
5.  **Closure:** Upon verification, the **Fleet Manager** closes the request, and the vehicle's `last_service_date` and `current_mileage` are updated.

### 3.2 Periodic Preventive Maintenance (Rules-Based)
The system proactively generates "Service Due" notifications based on the following triggers:
*   **Mileage Trigger:** Every **5,000 km** traveled since the last service.
*   **Quarterly Check:** Every **3 months** for a general safety inspection.
*   **Semi-Annual Major:** Every **6 months** for comprehensive major servicing.

---

## 4. Annual Compliance (Bolo & Inspection)
Specialized workflow for the Ethiopian "Bolo" (Annual License) and Technical Inspection.

1.  **Persistence:** The system stores the **Reg Number**, **Bolo Expiry**, and **Inspection Expiry**.
2.  **Tiered Alerts:**
    *   **Stage 1 (60 Days):** Alert to Fleet Manager for budget preparation.
    *   **Stage 2 (30 Days):** Alert to Admin/Fleet Manager to initiate the testing process.
    *   **Stage 3 (7 Days):** **Critical Alert**; vehicle risks grounding if not renewed.
3.  **Update:** Once renewed, the **System Administrator** must upload the **Receipt/Certificate** and update the new expiry date to reset the notification cycle.

---

## 5. Database Specification

### 5.1 Table: `vehicles`
*Purpose: Master registry of all fleet assets.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key. |
| `plate_number` | String(20) | Unique Plate Number. |
| `chassis_number` | String(50) | Unique VIN/Chassis Number. |
| `model_make` | String(100) | e.g., Toyota Hilux 2023. |
| `current_mileage` | Integer | Last recorded odometer reading. |
| `last_service_mileage` | Integer | Mileage at which the last service occurred. |
| `last_service_date` | Date | Date of the last completed service. |
| `branch_id` | Foreign Key | The branch where the vehicle is stationed. |
| `status` | Enum | `Active`, `In Service`, `Grounded`, `Disposed`. |

### 5.2 Table: `vehicle_service_requests`
*Purpose: Tracks the lifecycle of a single maintenance event.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key. |
| `vehicle_id` | Foreign Key | The asset requiring service. |
| `requester_id` | Foreign Key | The staff/driver who initiated the request. |
| `problem_description`| Text | Detailed fault description. |
| `service_type` | Enum | `Preventative`, `Corrective`, `Major`, `Emergency`. |
| `urgency` | Enum | `Low`, `Medium`, `High`, `Critical`. |
| `status` | Enum | `pending`, `approved`, `in_progress`, `completed`, `rejected`. |
| `assigned_provider_id`| Foreign Key | Links to the `Mechanic/User` or external vendor record. |
| `fleet_manager_id` | Foreign Key | The manager who approved the service. |

### 5.3 Table: `vehicle_service_records` (History)
*Purpose: Deep technical audit of work performed.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key. |
| `request_id` | Foreign Key | Link to the original request. |
| `service_report_path` | String | Path to the uploaded technical report. |
| `service_cost` | Decimal(15,2) | Total financial expenditure. |
| `mileage_at_service` | Integer | Odometer reading at the time of repair. |
| `work_details` | Text | Summary of parts replaced or work done. |
| `completed_at` | Timestamp | Date/Time of technical completion. |

### 5.4 Table: `vehicle_compliance`
*Purpose: Specialized tracking for Bolo and Inspections.*
| Attribute | Type | Detail |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key. |
| `vehicle_id` | Foreign Key | The asset being tracked. |
| `compliance_type` | Enum | `Bolo (Annual License)`, `Technical Inspection`. |
| `reference_number` | String(50) | Number from the receipt or certificate. |
| `expiry_date` | Date | The date the document expires. |
| `certificate_path` | String | Path to the uploaded document scan. |
| `updated_by_id` | Foreign Key | The Admin who performed the update. |

---

## 6. Critical Business Logic & Validations
1.  **Service Blocking:** A vehicle with a `pending` or `in_progress` service request cannot initiate another request until the current one is `completed` (prevents duplicate repairs).
2.  **Mileage Validation:** The `mileage_at_service` must be greater than or equal to the current `vehicle.current_mileage`.
3.  **Preventative Triggers:**
    *   `If (current_mileage - last_service_mileage) >= 5000` → Trigger Maintenance Alert.
    *   `If (current_date - last_service_date) >= 3 months` → Trigger Inspection Alert.
4.  **Automatic Status Change:** If a Bolo expiry is passed (`current_date > expiry_date`), the vehicle status is automatically transitioned to `Grounded`.
