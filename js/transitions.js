/* ==========================================================================
   Carl Arvie Portfolio — High-End Animation & Transition Engine
   Performance-engineered for 60fps on both flagship and low-end devices:
   - Cached layout geometry (zero getBoundingClientRect() layout thrashing)
   - Scroll dirty-flag gating + off-screen IntersectionObserver pausing
   - Background tab pausing (visibilitychange)
   - Hardware capability detection + runtime FPS watchdog (html.perf-lite)
   - SVG Silk-Wave Preloader & Directional Page Curtains
   - 3D Split-Character Kinetic Typography & FLIP Case-Study Portal
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var sleep = function (ms) { return new Promise(function (res) { setTimeout(res, ms); }); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var easeInOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeOutQuart = function (t) { return 1 - Math.pow(1 - t, 4); };

  var root = document.documentElement;
  var app = $("#app");
  var nav = $("#nav");
  var frameEl = $("#frame");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var isTouch = !fine;

  /* ---------- adaptive low-end & mobile hardware budget (set at frame 0) ---------- */
  var cores = navigator.hardwareConcurrency || 8;
  var mem = navigator.deviceMemory || 8;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var perfLite = isTouch || saveData || cores <= 4 || mem <= 4;
  if (perfLite) root.classList.add("perf-lite");

  function enablePerfLite() {
    if (perfLite) return;
    perfLite = true;
    /* Silently throttle canvas rate only — never snap background styles mid-scroll */
  }

  var EASE = "cubic-bezier(.76,0,.24,1)";
  var EASE_OUT = "cubic-bezier(.16,1,.3,1)";
  var EASE_EXPO = "cubic-bezier(.19,1,.22,1)";

  /* ---------- project data ---------- */
  var SANCTUARIO_IMG = "./assets/projects/sanctuario/";
  var SPWD_IMG = "./assets/projects/spwd_ticketing/";
  var POS_IMG = "./assets/projects/pos_system/";
  var DTR_IMG = "./assets/projects/simple_dtr/";
  var FMS_IMG = "./assets/projects/file_management/";
  var KBD_IMG = "./assets/projects/second_keyboard/";
  var WEB_IMG = "./assets/projects/websites/";
  var projects = [
    {
      id: "santuario",
      name: "Santuario Portal",
      year: "2024 — 2025",
      kind: "Integrated school enrollment, registrar, finance & security platform",
      badge: "BSIS Capstone · Full-Stack Web App",
      role: "Full-Stack Developer & System Architect",
      time: "Sep 19, 2024 — Dec 2025 (15 months)",
      systemType: "Full-Stack Web App (Laravel 12 MVC + React 19 SPA / Inertia v2)",
      stack: [
        "PHP 8.2", "Laravel 12", "React 19", "TypeScript 5.7", "Inertia.js v2",
        "Tailwind CSS v4", "shadcn/ui", "Radix UI", "Recharts", "TanStack Table",
        "jsPDF", "Ziggy", "Pest PHP", "MySQL"
      ],
      art: 0,
      overviewHeading: "Four role-isolated portals, one <em>institutional</em> source of truth",
      featuresHeading: "End-to-end campus operations",
      securityHeading: "Enforced at the <em>middleware</em> &amp; transaction layer",
      text: "Built for Santuario de San Antonio Children's Learning Center Inc. as our BSIS capstone platform, replacing fragmented paper admissions and spreadsheets with four role-isolated portals. Every login clears a mandatory 6-digit email OTP before routing parents, registrars, finance officers, or admins to their workspace, while approved applications trigger auto-generated tuition invoices and feed live 12-month collection telemetry.",
      text2: "Architected on Laravel 12, Inertia.js v2, and React 19 with TypeScript across 20 SQL migrations and 15 Eloquent models — pairing fast SPA transitions with printable jsPDF forms, a parent-scoped document vault, and real-time intrusion auditing.",
      results: [
        ["4 Portals", "Role-isolated suites", "Admin, Registrar, Finance & Parent workspaces enforced by RoleMiddleware with live unauthorized-access logging."],
        ["20 Tables", "Normalized SQL schema", "15 Eloquent models linking admissions, student documents, fee schedules, invoices, payments & audit trails."],
        ["3 Tracks", "Admissions pipelines", "Dedicated New (TID-XXXXXX), Continuing (auto-grade promotion), and Transferee (Form 138 upload) workflows."]
      ],
      portals: [
        { name: "01 · Admin & SecOps", summary: "Executive KPIs, document compliance tracker, User & Role CRUD, and unified Security Logs Center.", galleryId: "admin", screens: "3 screens" },
        { name: "02 · Registrar Office", summary: "Student directory CRUD, enrollment approval queue with auto-invoicing & parent email, and printable jsPDF forms.", galleryId: "registrar", screens: "7 screens" },
        { name: "03 · Finance & Billing", summary: "12-month collection vs. 85% target charts, grade-level fee schedules, auto-overdue invoices & cashier payments.", galleryId: "finance", screens: "7 screens" },
        { name: "04 · Parent & Admissions", summary: "3-track online enrollment, linked-children balance tracker, and IDOR-protected document vault.", galleryId: "parent", screens: "6 screens" }
      ],
      galleries: [
        {
          id: "featured",
          label: "Highlights",
          slides: [
            { img: SANCTUARIO_IMG + "admin/Admin_Dashboard.webp", portal: "Admin", title: "Executive Admin Dashboard", caption: "System-wide student KPIs, grade-level distribution chart, document compliance rate, and role breakdown" },
            { img: SANCTUARIO_IMG + "finance/finance_dashboard1.webp", portal: "Finance", title: "Finance Telemetry Dashboard", caption: "Real-time monthly collection vs. target Recharts graph, overdue alerts, and payment method mix" },
            { img: SANCTUARIO_IMG + "registar/registar_dashboard_1.webp", portal: "Registrar", title: "Registrar Operations Hub", caption: "Pending approval queue, missing Form 138 alerts, total enrolled count, and per-grade headcount" },
            { img: SANCTUARIO_IMG + "user/user_enrollment_type.webp", portal: "Admissions", title: "3-Track Online Admissions", caption: "Guided family entry point routing New, Continuing, and Transferee students into dedicated workflows" },
            { img: SANCTUARIO_IMG + "admin/admin_security-logs.webp", portal: "Security", title: "Security & Intrusion Logs", caption: "Unified filterable monitor tracking successful/failed login attempts and RBAC unauthorized access violations" },
            { img: SANCTUARIO_IMG + "authentication/2fa.webp", portal: "Auth · 2FA", title: "Email OTP Verification Gate", caption: "Mandatory 6-digit CSPRNG email code verification enforced before any authenticated session opens" }
          ]
        },
        {
          id: "public",
          label: "Public Site",
          slides: [
            { img: SANCTUARIO_IMG + "public/home_1.webp", portal: "Public", title: "School Landing Hero", caption: "Santuario de San Antonio Catholic education hero with dynamic academic-year enrollment banner" },
            { img: SANCTUARIO_IMG + "public/home_2.webp", portal: "Public", title: "Programs & Academic Mission", caption: "Overview of foundational programs, character formation, and learning environment" },
            { img: SANCTUARIO_IMG + "public/home_3.webp", portal: "Public", title: "Admissions Guide & Benefits", caption: "Prospective family highlights and structured pathways into online enrollment" },
            { img: SANCTUARIO_IMG + "public/home_4.webp", portal: "Public", title: "Campus Info & Support Footer", caption: "Contact channels, inquiry routes, and institutional details for prospective parents" }
          ]
        },
        {
          id: "parent",
          label: "Parent & Enrollment",
          slides: [
            { img: SANCTUARIO_IMG + "user/user_dashboard.webp", portal: "Parent", title: "Parent Expenses & Balance Tracker", caption: "Linked-children overview displaying tuition paid, outstanding balance, payment progress, and invoice downloads" },
            { img: SANCTUARIO_IMG + "user/user_enrollment_type.webp", portal: "Parent", title: "Enrollment Track Selection", caption: "Dedicated online tracks for New Student, Continuing Student, and Transferee admissions" },
            { img: SANCTUARIO_IMG + "user/user_enrollment_new.webp", portal: "Parent", title: "New Student Registration Form", caption: "Atomically creates Student ID (TID-XXXXXX), guardian links, application record, and initial tuition invoice" },
            { img: SANCTUARIO_IMG + "user/user_enrollment_continue_check.webp", portal: "Parent", title: "Continuing Student ID Lookup", caption: "Pre-fills returning student & guardian records and computes automatic next-grade progression" },
            { img: SANCTUARIO_IMG + "user/enrollment_transferee.webp", portal: "Parent", title: "Transferee Form & Report Card Upload", caption: "Captures previous school metadata with validated Form 138 report card attachment (5 MB limit)" },
            { img: SANCTUARIO_IMG + "user/user_students.webp", portal: "Parent", title: "My Linked Students Directory", caption: "Parent-scoped roster managed via the user_student pivot table with direct document vault access" }
          ]
        },
        {
          id: "registrar",
          label: "Registrar",
          slides: [
            { img: SANCTUARIO_IMG + "registar/registar_dashboard_1.webp", portal: "Registrar", title: "Registrar Overview & Alerts", caption: "Real-time pending approval notices, missing document warnings, and students-per-grade summary" },
            { img: SANCTUARIO_IMG + "registar/registar_dashboard_2.webp", portal: "Registrar", title: "Registrar Activity Analytics", caption: "Daily processing metrics and operational trend visualizations built with Recharts" },
            { img: SANCTUARIO_IMG + "registar/registar_enrollment_application.webp", portal: "Registrar", title: "Application Review Queue", caption: "Status and grade-filtered admissions queue with one-click approval triggering auto-invoicing and email alerts" },
            { img: SANCTUARIO_IMG + "registar/registar_students_enrollies.webp", portal: "Registrar", title: "All Student Enrollees Directory", caption: "Searchable directory by name, LRN, or Student ID with full profile editing and printable jsPDF forms" },
            { img: SANCTUARIO_IMG + "registar/Registar_enrolled.webp", portal: "Registrar", title: "Active Enrolled Roster", caption: "Verified enrolled students list with document checklist compliance tracking" },
            { img: SANCTUARIO_IMG + "registar/Registar_Archived.webp", portal: "Registrar", title: "Archived & Graduated Records", caption: "Historical student archive separated cleanly from active academic-year operations" },
            { img: SANCTUARIO_IMG + "registar/registar_recent-activity.webp", portal: "Registrar", title: "Registrar Recent Activity Log", caption: "Chronological ledger of student registrations, approvals, and document verifications" }
          ]
        },
        {
          id: "finance",
          label: "Finance",
          slides: [
            { img: SANCTUARIO_IMG + "finance/finance_dashboard1.webp", portal: "Finance", title: "Executive Finance Dashboard", caption: "Monthly/yearly collection KPIs, overdue invoice banners, collection curve, and payment distribution pie" },
            { img: SANCTUARIO_IMG + "finance/finance_dashboard_2.webp", portal: "Finance", title: "Monthly Collection Breakdown", caption: "Detailed comparative cashflow metrics and recent billing activity telemetry" },
            { img: SANCTUARIO_IMG + "finance/finance_dashboard3.webp", portal: "Finance", title: "Overdue & Recent Transactions", caption: "Actionable overdue account alerts paired with recent invoice and payment ledgers" },
            { img: SANCTUARIO_IMG + "finance/finance_invoices.webp", portal: "Finance", title: "Student Invoices Ledger", caption: "Real-time search by Name, LRN, or 6-digit Invoice ID with automatic past-due status updates" },
            { img: SANCTUARIO_IMG + "finance/finance_payments.webp", portal: "Finance", title: "Payment Recording & Receipts", caption: "Transactional cashier payment entry updating invoice balances and flipping paid status automatically" },
            { img: SANCTUARIO_IMG + "finance/finance_fees_grade_level1.webp", portal: "Finance", title: "Fee Schedule by Grade Level", caption: "Configurable academic-year tuition and miscellaneous fee schedules across Kindergarten through Grade 6" },
            { img: SANCTUARIO_IMG + "finance/finance_fees_grade_level2.webp", portal: "Finance", title: "Fee Structure Comparison Chart", caption: "Interactive grade-level fee breakdown visualization supporting transparent family billing" }
          ]
        },
        {
          id: "admin",
          label: "Admin & Security",
          slides: [
            { img: SANCTUARIO_IMG + "admin/Admin_Dashboard.webp", portal: "Admin", title: "System Oversight Dashboard", caption: "Consolidated student, application, finance clearance, document compliance, and role-mix analytics" },
            { img: SANCTUARIO_IMG + "admin/admin_users.webp", portal: "Admin", title: "User & Role Management CRUD", caption: "Create, inspect, update roles (Admin, Registrar, Finance, User), reset passwords, and manage accounts" },
            { img: SANCTUARIO_IMG + "admin/admin_security-logs.webp", portal: "Admin", title: "Security & Audit Log Center", caption: "Paginated date-range console unifying login attempts, unauthorized access violations, and audit trails" }
          ]
        },
        {
          id: "auth",
          label: "Auth & 2FA",
          slides: [
            { img: SANCTUARIO_IMG + "authentication/2fa.webp", portal: "Auth", title: "Two-Factor Email OTP Gate", caption: "Session-gated 6-digit verification challenge with 5-minute TTL and timing-safe hash_equals() validation" },
            { img: SANCTUARIO_IMG + "authentication/login.webp", portal: "Auth", title: "Portal Sign-In", caption: "Validates credentials before issuing 2FA OTP and logs every attempt with IP and User-Agent" },
            { img: SANCTUARIO_IMG + "authentication/register.webp", portal: "Auth", title: "Family Account Registration", caption: "Parent onboarding with Laravel Password::defaults() rules and signed email verification dispatch" },
            { img: SANCTUARIO_IMG + "authentication/forgot-password.webp", portal: "Auth", title: "Password Recovery Flow", caption: "Tokenized password reset workflow integrated with Laravel's broker and mail pipeline" }
          ]
        },
        {
          id: "settings",
          label: "Settings",
          slides: [
            { img: SANCTUARIO_IMG + "setting/settings_appearance.webp", portal: "Settings", title: "Light, Dark & System Theme", caption: "Flash-free theme switcher persisted via cookie and synchronized on initial document paint" },
            { img: SANCTUARIO_IMG + "setting/settings_profile.webp", portal: "Settings", title: "Account Profile & Verification", caption: "Self-service profile updates (re-verifying changed emails) and password-confirmed account deletion" },
            { img: SANCTUARIO_IMG + "setting/settings_password.webp", portal: "Settings", title: "Password Security Settings", caption: "Authenticated password rotation requiring current-password verification" }
          ]
        }
      ],
      features: [
        {
          idx: "01",
          tag: "Admissions & Vault",
          title: "3-Track Online Enrollment & Document Vault",
          desc: "Guided parent portal replacing paper admissions with automated track routing and family-scoped compliance uploads.",
          points: [
            "New Student (auto TID-XXXXXX), Continuing (next-grade promotion) & Transferee (Form 138 upload)",
            "Parent-scoped Document Vault (10 MB max) with inline preview, upload, download & replace",
            "Linked-children dashboard tracking paid balances, due invoices & document status"
          ],
          metricLabel: "Pipeline",
          metricVal: "3 Tracks · 10 MB Vault",
          proofImg: SANCTUARIO_IMG + "user/user_enrollment_type.webp",
          proofTitle: "3-Track Online Admissions Selector",
          proofPortal: "Parent"
        },
        {
          idx: "02",
          tag: "Registrar Engine",
          title: "Atomic Approval-to-Invoice Pipeline",
          desc: "Complete student lifecycle CRUD and one-click enrollment approval wired directly into billing and family notifications.",
          points: [
            "Approving an application atomically enrolls student, logs history, creates tuition invoice & emails parents",
            "Search & filter All Enrollees, Active Enrolled & Archived records by name, LRN or grade level",
            "Document verification checklists (Birth Cert, Form 138, Good Moral) + printable jsPDF enrollment forms"
          ],
          metricLabel: "Workflow",
          metricVal: "4-Step Atomic Commit",
          proofImg: SANCTUARIO_IMG + "registar/registar_enrollment_application.webp",
          proofTitle: "Registrar Enrollment Applications Queue",
          proofPortal: "Registrar"
        },
        {
          idx: "03",
          tag: "Finance & Billing",
          title: "Executive Billing, Fees & Payment Telemetry",
          desc: "Real-time institutional finance command center unifying grade-level fees, multi-line invoices, and cashier collections.",
          points: [
            "12-month Collection vs. 85% Target Recharts graph & GCash / Bank / Card / Cash mix",
            "Grade-level Fee Schedule CRUD + multi-line Invoice builder with auto past-due overdue detection",
            "Transactional cashier Payment recording that updates balances & flips status to Paid automatically"
          ],
          metricLabel: "Telemetry",
          metricVal: "12-Mo Charts · jsPDF",
          proofImg: SANCTUARIO_IMG + "finance/finance_dashboard1.webp",
          proofTitle: "Finance Collection & Payment Methods Dashboard",
          proofPortal: "Finance"
        },
        {
          idx: "04",
          tag: "Admin & SecOps",
          title: "Campus Oversight & Live Security Console",
          desc: "Top-level governance dashboard uniting enrollment health, missing-document analytics, user roles, and intrusion alerts.",
          points: [
            "Full User & Role CRUD (Admin, Registrar, Finance, User) with dedicated password reset flows",
            "Document compliance gauge highlighting the most frequently missing student requirement",
            "Paginated Security Logs Center surfacing 24h failed logins, RBAC violations & IP audit trails"
          ],
          metricLabel: "Governance",
          metricVal: "4 RBAC Roles · Live Logs",
          proofImg: SANCTUARIO_IMG + "admin/admin_security-logs.webp",
          proofTitle: "Security Logs & Access Violations Console",
          proofPortal: "Admin"
        }
      ],
      security: {
        posture: "Email 2FA OTP · 4-Role RBAC · Intrusion Logging · IDOR Vault Guards",
        audit: "Source-Verified Architecture",
        rows: [
          {
            dt: "Mandatory Email 2FA OTP",
            summary: "Session-gated 6-digit email challenge with 5-minute TTL and timing-safe validation.",
            dd: "Credentials validate via Auth::validate() without establishing an authenticated session until a cryptographically secure 6-digit OTP passes timing-safe verification and single-use cache invalidation.",
            code: "AuthenticatedSessionController → random_int(0, 999999) → TwoFactorController::verify() [hash_equals + Cache::forget]",
            pill: "CSPRNG · 5m TTL",
            img: SANCTUARIO_IMG + "authentication/2fa.webp",
            imgTitle: "Two-Factor Email OTP Gate"
          },
          {
            dt: "4-Role RBAC & Intrusion Alerts",
            summary: "Strict route isolation across Admin, Registrar, Finance & User with automated violation logging.",
            dd: "Every unauthorized route probe is intercepted by RoleMiddleware, written to unauthorized_access_logs with user email, route, and IP address, and surfaced as a live 24-hour alert badge on the Admin Dashboard.",
            code: "RoleMiddleware (admin | registar | finance | user) → UnauthorizedAccessLog::create(...) → Admin Dashboard Alert",
            pill: "RoleMiddleware",
            img: SANCTUARIO_IMG + "admin/admin_security-logs.webp",
            imgTitle: "Admin Security & Intrusion Logs"
          },
          {
            dt: "Parent-Scoped Document Vault",
            summary: "Pivot-table ownership verification, MIME allowlists, and filename sanitization on all uploads.",
            dd: "Upload, inline preview, download, and deletion endpoints verify parent-to-child ownership through the user_student pivot table before serving or mutating files, stripping unsafe path characters via regex.",
            code: "UserDocumentsController → $user->students()->where('student_id', ...)->firstOrFail() + MIME/10MB + preg_replace",
            pill: "IDOR Protected",
            img: SANCTUARIO_IMG + "user/user_dashboard.webp",
            imgTitle: "Parent Portal & Document Vault Entry"
          },
          {
            dt: "Transactional Billing Integrity",
            summary: "Server-recalculated invoice totals and atomic DB transactions across payments and approvals.",
            dd: "InvoiceController::store() recomputes total_amount server-side from validated fee items; enrollment approvals and cashier payment recording wrap multi-table writes inside DB::beginTransaction() with automatic rollback.",
            code: "DB::beginTransaction() → InvoiceController / PaymentController / EnrollmentInvoiceService → commit() | rollBack()",
            pill: "ACID Transactions",
            img: SANCTUARIO_IMG + "finance/finance_payments.webp",
            imgTitle: "Transactional Payment Recording Ledger"
          },
          {
            dt: "Audit Trails & Core Web Defenses",
            summary: "Structured IP & User-Agent audit logs backed by signed links, Bcrypt, CSRF, and XSS defenses.",
            dd: "AuditLogService and login event listeners record every authentication attempt and CRUD action, reinforced by signed email verification links (throttle:6,1), Bcrypt password hashing, CSRF tokens, encrypted cookies, and React JSX escaping.",
            code: "AuditLogService + LogFailedLogin / LogSuccessfulLogin + signed/throttle:6,1 + Eloquent PDO + React JSX",
            pill: "Audit · CSRF · SQLi",
            img: SANCTUARIO_IMG + "admin/Admin_Dashboard.webp",
            imgTitle: "Admin Dashboard Compliance & Role Metrics"
          }
        ]
      }
    },
    {
      id: "spcwd-ticketing",
      name: "SPCWD Ticketing",
      year: "Feb — May 2026",
      kind: "IT service request, approval routing, SLA analytics & log book system",
      badge: "Government OJT · Enterprise ITSM Web App",
      role: "IT Intern — System Development (San Pablo City Water District)",
      time: "Feb 09, 2026 — May 2026 (OJT)",
      systemType: "Enterprise Web App (Laravel 11 MVC + Custom PJAX + SSE / Nginx)",
      stack: [
        "PHP 8.2", "Laravel 11", "Tailwind CSS v3", "Vanilla JS (ES6+)",
        "Custom PJAX", "SSE / AJAX", "MySQL", "Nginx + PHP-FPM",
        "OOXML / ZipArchive", "Carbon", "Vite", "PHPUnit 11"
      ],
      art: 1,
      overviewHeading: "Digitizing government <em>ITSM</em> from request form to repair sign-off",
      featuresHeading: "End-to-end helpdesk &amp; log book operations",
      securityHeading: "Layered <em>RBAC</em>, session-isolated caching &amp; server hardening",
      text: "Built during my OJT at San Pablo City Water District (SPCWD) to replace manual paper slips with an internal enterprise ITSM platform. Employees submit Hardware, Software, Internet, or LAN requests routed automatically to their department supervisor, while IT admins manage chain-of-custody repair log books, live SSE / AJAX alerts, SLA overdue queues, and official OOXML Excel / printable government reports.",
      text2: "Engineered with Laravel 11, MySQL across 24 migrations, a zero-dependency custom PJAX router for SPA-smooth page swaps with a custom SPCWD water-drop loader, and Nginx + PHP-FPM tuned for unbuffered SSE streams.",
      results: [
        ["3 Roles", "RBAC governance", "Admin, Department Supervisor & Staff Requester tiers enforced by EnsureUserHasRole middleware."],
        ["24 Tables", "Transactional MySQL", "Master service_requests connected to Computer/Network logs, 3-tier Org Hierarchy & Soft Deletes."],
        ["15 Issue Types", "Auto pattern classifier", "Ranks 8 Hardware & 7 Software recurring root causes across all SPCWD departments & divisions."]
      ],
      portals: [
        { name: "01 · Admin & IT Helpdesk", summary: "Operations analytics dashboard, SLA attention queue, Computer & Network Log Books, 3-tier Organization setup, and User Management CRUD.", galleryId: "logbooks", screens: "4 screens" },
        { name: "02 · SLA Analytics & Patterns", summary: "Daily/Monthly/Yearly Computer vs. Network bar telemetry, Overdue & Due Soon queues, and automated Hardware/Software issue classifiers.", galleryId: "analytics", screens: "3 screens" },
        { name: "03 · Department Supervisors", summary: "Department-scoped Computer and Network approval queues with live AJAX polling, instant Approve/Disapprove stamping & audio chimes.", galleryId: "supervisor", screens: "2 screens" },
        { name: "04 · Staff Forms & Auth", summary: "Official mirrored SPCWD OGM-016-0 Computer & OGM-014-0 Network forms with cascading Department → Division → Section dropdowns.", galleryId: "staff", screens: "3 screens" }
      ],
      galleries: [
        {
          id: "featured",
          label: "Highlights",
          slides: [
            { img: SPWD_IMG + "admin_analytics1.webp", portal: "Analytics", title: "Operations Analytics Dashboard", caption: "Total, Open, Completed & Overdue KPIs paired with 6-month Computer vs. Network activity bars" },
            { img: SPWD_IMG + "admin_computer_service_log_book.webp", portal: "Log Book", title: "Computer Service Log Book", caption: "Searchable, status-filtered hardware/software repair ledger with technician attribution and report generation" },
            { img: SPWD_IMG + "admin_network_connection_service_log_book.webp", portal: "Network", title: "Network & LAN Connection Log Book", caption: "Tracks Internet and LAN access requests, coverage periods, and assigned IPv4/IPv6 addresses" },
            { img: SPWD_IMG + "supervisor_computer_service_approval_page.webp", portal: "Supervisor", title: "Supervisor Computer Approval Queue", caption: "Department-scoped pending & disapproved requests with live polling and instant approval actions" },
            { img: SPWD_IMG + "computer-service-requests_create.webp", portal: "Staff Form", title: "Official Computer Service Form (OGM-016-0)", caption: "Mirrored government form auto-resolving immediate supervisor via 3-tier org hierarchy lookup" },
            { img: SPWD_IMG + "admin_organization.webp", portal: "Organization", title: "3-Tier Organization Hierarchy Setup", caption: "Admin CRUD governing Departments, Divisions, and Sections with active/inactive status control" }
          ]
        },
        {
          id: "analytics",
          label: "Analytics & SLA",
          slides: [
            { img: SPWD_IMG + "admin_analytics1.webp", portal: "Analytics", title: "Monthly Computer vs. Network Activity", caption: "Pure Tailwind/CSS proportional bar telemetry toggleable across Daily, Monthly, and Yearly windows" },
            { img: SPWD_IMG + "admin_analytics2.webp", portal: "SLA Queue", title: "SLA Attention Needed Queue", caption: "Surfaces Overdue, Due Today, and Due Soon open requests with one-click deep links into Log Books" },
            { img: SPWD_IMG + "admin_analytics3.webp", portal: "Classifier", title: "Automated Problem Pattern Classifier", caption: "Scans complaints & findings to rank top 8 Hardware and 7 Software root causes plus Demand Source map" }
          ]
        },
        {
          id: "logbooks",
          label: "Log Books & Admin",
          slides: [
            { img: SPWD_IMG + "admin_computer_service_log_book.webp", portal: "Computer", title: "Computer Service Log Book", caption: "Full CRUD repair ledger tracking 4 chain-of-custody sign-offs (Received, Repaired, Released, Issued)" },
            { img: SPWD_IMG + "admin_network_connection_service_log_book.webp", portal: "Network", title: "Network Connection Log Book", caption: "Internet/LAN provisioning log with coverage dates, assigned IP records, and official reprint support" },
            { img: SPWD_IMG + "admin_organization.webp", portal: "Hierarchy", title: "Departments, Divisions & Sections CRUD", caption: "Maintains cross-validated parent-child codes powering cascading form dropdowns and routing" },
            { img: SPWD_IMG + "admin_user-management.webp", portal: "Users", title: "Account & User Management", caption: "Searchable account directory with role assignment, Soft Deletes, self-delete block & last-admin guard" }
          ]
        },
        {
          id: "supervisor",
          label: "Supervisor Queues",
          slides: [
            { img: SPWD_IMG + "supervisor_computer_service_approval_page.webp", portal: "Supervisor", title: "Computer Service Approval Queue", caption: "Department-scoped approval queue stamping approved_by and advancing tickets to Active IT helpdesk" },
            { img: SPWD_IMG + "supervisor_internet_connection_approval_page.webp", portal: "Supervisor", title: "Network Connection Approval Queue", caption: "Reviews departmental Internet & LAN coverage requests with live polling and notification chime alerts" }
          ]
        },
        {
          id: "staff",
          label: "Staff Forms & Auth",
          slides: [
            { img: SPWD_IMG + "computer-service-requests_create.webp", portal: "Staff", title: "Computer Service Request Form (OGM-016-0)", caption: "Auto-generates yearly sequential YYYY-00001 ticket numbers inside DB::transaction() with print modal" },
            { img: SPWD_IMG + "network-connection-requests_create.webp", portal: "Staff", title: "Network Connection Request Form (OGM-014-0)", caption: "Captures Internet/LAN type, workstation name, and validated coverage period with OOXML export" },
            { img: SPWD_IMG + "login.webp", portal: "Auth", title: "SPCWD Portal Sign-In", caption: "Username + Bcrypt-12 authentication with role-based landing redirect and session fixation defense" }
          ]
        }
      ],
      features: [
        {
          idx: "01",
          tag: "Service & Log Books",
          title: "Dual Computer & Network Ticketing + Chain-of-Custody",
          desc: "Full CRUD workflows digitizing official SPCWD OGM-016-0 Hardware/Software and OGM-014-0 Internet/LAN forms into synchronized log books.",
          points: [
            "Atomic yearly sequential numbering (YYYY-00001) inside DB::transaction() with auto immediate-supervisor lookup",
            "4-stage repair chain-of-custody sign-offs (Received, Repaired, Released, Issued To) + IPv4/IPv6 IP assignment",
            "Multi-field search, status tabs, cookie-persisted page sizes & 1-click official mirrored form reprints"
          ],
          metricLabel: "Workflows",
          metricVal: "2 Log Books · 4 Sign-Offs",
          proofImg: SPWD_IMG + "admin_computer_service_log_book.webp",
          proofTitle: "Computer Service Log Book & Chain-of-Custody",
          proofPortal: "Log Book"
        },
        {
          idx: "02",
          tag: "Supervisor Routing",
          title: "Department-Scoped Approvals & Live Queue Polling",
          desc: "Immediate supervisors review only their department's incoming requests via live-polled queues before IT fulfillment begins.",
          points: [
            "3-tier hierarchy auto-routing (Section → Division → Department) with cascading org dropdown validation",
            "Approve transitions Pending → Active with supervisor stamp; Disapprove archives with attribution",
            "Live JSON polling auto-refreshes approval tables and rings Web Audio notification chimes"
          ],
          metricLabel: "Routing",
          metricVal: "3-Tier Org · Live Poll",
          proofImg: SPWD_IMG + "supervisor_computer_service_approval_page.webp",
          proofTitle: "Supervisor Department Approval Queue",
          proofPortal: "Supervisor"
        },
        {
          idx: "03",
          tag: "Analytics & SLA",
          title: "Executive SLA Dashboard & Problem Pattern Classifier",
          desc: "Lightweight server-computed analytics pinpointing overdue backlogs, high-demand offices, and recurring hardware/software failures.",
          points: [
            "Daily (7d), Monthly (6m) & Yearly (5y) Computer vs. Network trend charts in pure Tailwind/CSS (zero chart bloat)",
            "Keyword classifier ranks 8 Hardware & 7 Software root causes (RAM, Monitor, Printer, OS, Login, etc.)",
            "SLA Attention Queue (Overdue / Due Today / Due Soon) + printable Activity, Demand & Full reports"
          ],
          metricLabel: "Telemetry",
          metricVal: "15 Issue Groups · SLA",
          proofImg: SPWD_IMG + "admin_analytics1.webp",
          proofTitle: "Operations Analytics Dashboard",
          proofPortal: "Analytics"
        },
        {
          idx: "04",
          tag: "Real-Time & Export",
          title: "Custom PJAX Router, SSE Alerts & OOXML Excel Export",
          desc: "Engineered for snappy intranet usability with SPA-style swaps, live cross-tab alerts, and pixel-faithful official spreadsheet exports.",
          points: [
            "Zero-dependency X-PJAX router (DOMParser + pushState) with custom SPCWD water-drop loader & 30s PageCache",
            "Role-targeted SSE stream + 4s AJAX polling, localStorage cross-tab sync & audio chime widget",
            "Programmatic OOXML editing (ZipArchive + DOMXPath) fills official .xlsx checkbox shapes + UTF-8 BOM CSV fallback"
          ],
          metricLabel: "Performance",
          metricVal: "PJAX · SSE · OOXML",
          proofImg: SPWD_IMG + "admin_network_connection_service_log_book.webp",
          proofTitle: "Network Log Book & Official Export Pipeline",
          proofPortal: "Network"
        }
      ],
      security: {
        posture: "3-Role RBAC · Field-Level Approval Guard · Session-Isolated PageCache · Nginx Headers",
        audit: "Source-Verified Architecture",
        rows: [
          {
            dt: "3-Role RBAC & Approval Field Guard",
            summary: "EnsureUserHasRole middleware isolates Admin, Supervisor & Staff routes plus field-level approved_by protection.",
            dd: "Case-insensitive role allowlists block unauthorized routes with HTTP 403, AuthController logs out any unrecognized role, and LogBook controllers explicitly verify admin/supervisor roles before allowing approved_by modifications.",
            code: "EnsureUserHasRole (admin | supervisor | user) + LogBookController::update() [field-level approved_by guard]",
            pill: "RBAC · HTTP 403",
            img: SPWD_IMG + "admin_user-management.webp",
            imgTitle: "Account & Role Management Directory"
          },
          {
            dt: "Self-Delete & Last-Admin Lockout Protection",
            summary: "Prevents admins from deleting themselves or demoting the final active administrator account.",
            dd: "EditController::destroy() and update() enforce Soft Deletes (preserving historical ticket attribution via withTrashed()), block self-deletion, and count active admins before permitting role changes or removal.",
            code: "EditController::destroy() → block(auth()->id() == $user->id) + activeAdminCount > 1 + SoftDeletes",
            pill: "Account Safeguard",
            img: SPWD_IMG + "admin_user-management.webp",
            imgTitle: "Protected Admin Account Controls"
          },
          {
            dt: "Session-Isolated PageCache & Open-Redirect Guard",
            summary: "Full-page HTML caching keyed by sessionId + userId and sanitized same-origin return_to redirects.",
            dd: "PageCache middleware hashes bucket, bucketVersion, sessionId, userId, and URL (skipping cookies, no-store, AJAX, and flash responses) so cached pages never leak across users; resolveReturnUrl() restricts redirects to same-origin paths.",
            code: "PageCache::handle() [sha1(bucket|ver|sessionId|userId|url)] + LogBookController::resolveReturnUrl()",
            pill: "Cache Isolation",
            img: SPWD_IMG + "admin_computer_service_log_book.webp",
            imgTitle: "Session-Isolated Cached Log Book"
          },
          {
            dt: "12 Form Requests, Parameterized SQL & Safe DOM",
            summary: "Dedicated validators enforce cross-table org integrity, Eloquent prevents SQLi, and notifications avoid raw HTML.",
            dd: "12 Laravel Form Requests validate enums, date ranges, and Department → Division → Section membership; Eloquent ORM binds all queries; and the live notification widget builds DOM nodes strictly via createElement() and textContent.",
            code: "12 FormRequests + Eloquent PDO bindings + $fillable allowlists + document.createElement() / .textContent",
            pill: "SQLi · XSS · CSRF",
            img: SPWD_IMG + "admin_organization.webp",
            imgTitle: "Cross-Validated Organization Hierarchy"
          },
          {
            dt: "Bcrypt-12, Nginx Hardening & Ephemeral Exports",
            summary: "12-round Bcrypt hashing, session regeneration, Nginx security headers, dotfile denial & auto-cleaned UUID exports.",
            dd: "Configured with BCRYPT_ROUNDS=12, login session regeneration, @csrf tokens, Nginx X-Frame-Options: SAMEORIGIN + X-Content-Type-Options: nosniff + dotfile blocking, and deleteFileAfterSend(true) on Str::uuid() temporary .xlsx files.",
            code: "BCRYPT_ROUNDS=12 + nginx.conf [SAMEORIGIN, nosniff, deny dotfiles] + Str::uuid()->deleteFileAfterSend(true)",
            pill: "Bcrypt-12 · Nginx",
            img: SPWD_IMG + "login.webp",
            imgTitle: "SPCWD Authenticated Portal Login"
          }
        ]
      }
    },
    {
      id: "noda-pos",
      name: "NODA POS",
      year: "Jul 2026 — Present",
      kind: "Offline-first multi-branch point of sale, inventory & operations app",
      badge: "Android & Windows · Native App",
      role: "Solo Full-Stack & Cross-Platform Engineer",
      time: "Jul 2026 — Present (Continuous Development · v1.1.5+16)",
      systemType: "Cross-Platform Native App (Flutter AOT Android APK & Windows EXE) + Supabase BaaS + PHP 8+ License Portal",
      stack: [
        "Flutter", "Dart 3", "Drift SQLite", "Supabase", "PostgreSQL",
        "RLS", "Kotlin", "C++ Win32", "ESC/POS", "PHP 8+ Portal",
        "PBKDF2", "AES-256-GCM", "TOTP", "GitHub OTA"
      ],
      art: 2,
      overviewHeading: "Offline-first <em>native</em> commerce synced across branches",
      featuresHeading: "End-to-end retail &amp; back-office operations",
      securityHeading: "Three hardening rounds &amp; <em>79</em> automated tests",
      text: "Engineered as a compiled cross-platform native POS for Android (.apk) and Windows (.exe) that never stops ringing sales when internet drops. Every sale, shift float, inventory movement, and customer credit ledger commits immediately to a 24-table local Drift SQLite database before syncing seamlessly across branches via Supabase Realtime.",
      text2: "Pairs native Kotlin and C++ Win32 ESC/POS hardware channels (Bluetooth SPP, USB OTG, and Windows spooler) with 60+ granular RBAC permissions, BIR-aware VAT and Senior/PWD discounts, a companion PHP 8+ license portal, and cryptographically verified GitHub Releases OTA updates.",
      results: [
        ["24 Tables", "Offline SQLite v12", "Drift ORM with 16 typed DAOs, reactive streams, foreign-key constraints, and zero-downtime cloud sync."],
        ["60+ Perms", "Granular RBAC", "10 permission modules with per-staff custom overrides, PBKDF2-hashed PINs, and blind shift reconciliation."],
        ["79 Tests", "Security & logic", "3 structured security hardening rounds verifying PIN hashing, rate limits, CSV sanitization, RLS & licensing."]
      ],
      portals: [
        { name: "01 · Counter & Ledger", summary: "Offline speed checkout, variable sizes & weight SKUs, held carts, multi-tender payments (Cash, GCash, Maya, Card, Credit) & refunds.", galleryId: "desktop", screens: "8 desktop" },
        { name: "02 · Operations & P&L", summary: "Live Profit & Loss statement (COGS, Gross/Net Profit, 12% VAT, Senior/PWD), 12-module Operations Hub, Payroll, POs & Stock Transfers.", galleryId: "desktop", screens: "8 desktop" },
        { name: "03 · Android Mobile App", summary: "Compiled Material 3 handheld client with floating pill navigation, camera barcode scanner, Bluetooth SPP & USB OTG receipt printing.", galleryId: "mobile", screens: "7 mobile" },
        { name: "04 · Sync, Licensing & OTA", summary: "Multi-tenant Supabase Realtime sync, 25-char Crockford Base32 Pro license keys via PHP 8+ portal, and APK signing-cert OTA updates.", galleryId: "featured", screens: "6 highlights" }
      ],
      galleries: [
        {
          id: "featured",
          label: "Highlights",
          slides: [
            { img: POS_IMG + "reports.webp", portal: "Desktop · P&L", title: "Reports & Profit/Loss Statement", caption: "Real-time Net Sales, COGS, Gross/Net Profit margins, AOV, 12% VAT, Senior/PWD discounts, and daily sales breakdown" },
            { img: POS_IMG + "cashier_terminal.webp", portal: "Desktop · POS", title: "Speed Checkout Cashier Terminal", caption: "Active register shift float, cloud sync badge, barcode/search input, held carts, and variable size & per-kg items" },
            { img: POS_IMG + "operations_hub.webp", portal: "Desktop · Operations", title: "12-Module Operations Hub", caption: "Unified Admin Portal launching Attendance, Payroll, Due Customers, Suppliers, POs, Stock Transfers & Audits" },
            { img: POS_IMG + "sales_invoices.webp", portal: "Desktop · Ledger", title: "Sales & Transaction Ledger", caption: "Offline-backed invoice stream filtered by Cash, GCash, Maya, Card, and Store Credit with sanitized Excel export" },
            { img: POS_IMG + "mobile_cashier.webp", portal: "Android · POS", title: "Android Mobile Cashier Counter", caption: "Handheld Material 3 counter with active shift status, barcode scan trigger, card grid switcher, and floating pill nav", mobile: true },
            { img: POS_IMG + "mobile_sales.webp", portal: "Android · Ledger", title: "Android Transaction Ledger", caption: "Full offline invoice history with payment-method filter chips and quick refund inspection on mobile", mobile: true }
          ]
        },
        {
          id: "desktop",
          label: "Windows Desktop",
          slides: [
            { img: POS_IMG + "cashier_terminal.webp", portal: "Windows · POS", title: "Cashier Checkout Terminal", caption: "Active register shift float (₱1,000), cloud sync pill, barcode/search bar, cart hold, and variable size/weight SKU tiles" },
            { img: POS_IMG + "reports.webp", portal: "Windows · Analytics", title: "Reports & P&L Health", caption: "Sales & Profit, By Product, and Inventory Health views with COGS, Gross/Net margin, AOV, 12% VAT, and Excel export" },
            { img: POS_IMG + "sales_invoices.webp", portal: "Windows · Ledger", title: "Sales & Invoices History", caption: "Filterable transaction ledger tracking live offline orders across Cash, GCash, Maya, Card, and Store Credit tenders" },
            { img: POS_IMG + "operations_hub.webp", portal: "Windows · Operations", title: "Admin Operations Hub", caption: "Centralized back-office tiles for Attendance, Payroll, Due Customers, Suppliers, POs, Stock & Waste, Transfers, and Low Stocks" },
            { img: POS_IMG + "inventory.webp", portal: "Windows · Catalog", title: "Inventory & Multi-Variant Catalog", caption: "Search by name, SKU, or barcode with stock status filters (In Stock, Low, Out), multi-size variants, and fractional kg units" },
            { img: POS_IMG + "customers.webp", portal: "Windows · CRM", title: "Customer Directory & Store Credit", caption: "Bronze/Silver/Gold/Platinum loyalty tiers, receivables due tracking, credit limits, and one-click Settle Due ledger" },
            { img: POS_IMG + "stores_location.webp", portal: "Windows · Branches", title: "Stores, Locations & Terminals", caption: "Manage active and archived store branches, hardware register assignments, and instant terminal switching" },
            { img: POS_IMG + "staff_cashier.webp", portal: "Windows · RBAC", title: "Staff, Roles & Custom Overrides", caption: "Employee directory with role templates, per-staff Custom Overrides, active toggle, and PBKDF2-hashed PIN resets" }
          ]
        },
        {
          id: "mobile",
          label: "Android Mobile",
          slides: [
            { img: POS_IMG + "mobile_cashier.webp", portal: "Android · Counter", title: "Mobile Point of Sale Counter", caption: "Responsive checkout terminal with live register shift status, synced badge, barcode scan, and collapsible cart drawer", mobile: true },
            { img: POS_IMG + "mobile_sales.webp", portal: "Android · Ledger", title: "Mobile Sales & Transactions", caption: "Offline invoice stream showing filtered revenue, order count, average ticket, and payment-method chips", mobile: true },
            { img: POS_IMG + "mobile_reports.webp", portal: "Android · Analytics", title: "Mobile Profit & Loss Analytics", caption: "Date-range P&L KPIs (Net Sales, COGS, Gross Profit, Store Expenses, Net Profit) with one-tap Excel export", mobile: true },
            { img: POS_IMG + "mobile_more.webp", portal: "Android · Operations", title: "Mobile Operations Hub", caption: "Compact 2-column Admin Portal with Local Database SQLite status, Attendance, Payroll, Due Customers & Suppliers", mobile: true },
            { img: POS_IMG + "mobile_inventory.webp", portal: "Android · Catalog", title: "Mobile Inventory Management", caption: "Touch-optimized stock catalog showing multi-size variant pills, fractional kg quantities, and stock-alert filters", mobile: true },
            { img: POS_IMG + "mobile_customers.webp", portal: "Android · CRM", title: "Mobile Customer Loyalty & Credit", caption: "Customer receivables summary, loyalty tier filter pills, credit limit tracking, and instant Settle Due action", mobile: true },
            { img: POS_IMG + "mobile_sidenav.webp", portal: "Android · Navigation", title: "PRO Terminal Navigation Drawer", caption: "Slide-out drawer showing active store/terminal, PRO license badge, all 9 workspace routes, Lock Register & SQLite Active status", mobile: true }
          ]
        }
      ],
      features: [
        {
          idx: "01",
          tag: "Counter & Shifts",
          title: "Offline-First Checkout, Discounts & Blind Shift Audits",
          desc: "Processes high-speed retail checkouts locally on SQLite with zero internet dependency, flexible item pricing, and tamper-resistant cash drawer balancing.",
          points: [
            "Multi-tender split payments (Cash, GCash, Maya, Card, Store Credit) plus Cart Hold/Resume and atomic receipt refunds",
            "Fractional weight/volume items (kg, L, m), multi-size variant SKUs, and BIR-aware VAT & Senior Citizen/PWD discounts",
            "Blind Shift Open/Close reconciliation compares expected cash float against counted drawer totals with variance logs"
          ],
          metricLabel: "Storage",
          metricVal: "24-Table Local SQLite",
          proofImg: POS_IMG + "cashier_terminal.webp",
          proofTitle: "Cashier Terminal & Active Shift Float",
          proofPortal: "Counter"
        },
        {
          idx: "02",
          tag: "Multi-Branch Stock",
          title: "Multi-Store Inventory, Transfers, POs & Auto-Reorder",
          desc: "Coordinates product catalogs, inter-branch manifests, supplier purchase orders, and stock-loss audits across multiple store locations and registers.",
          points: [
            "Multi-variant SKUs with barcodes, category filters, low-stock alerts, and full stock-movement audit trails",
            "Inter-store Stock Transfers (Draft → In-Transit → Completed) and Supplier POs with partial receiving logs",
            "One-tap Auto-Reorder scans low-stock items across branches and generates pre-filled supplier PO drafts automatically"
          ],
          metricLabel: "Scale",
          metricVal: "Multi-Branch · Multi-Register",
          proofImg: POS_IMG + "stores_location.webp",
          proofTitle: "Active Stores, Branches & Hardware Registers",
          proofPortal: "Branches"
        },
        {
          idx: "03",
          tag: "Finance, CRM & HR",
          title: "Real-Time P&L Analytics, Loyalty Credit & Payroll",
          desc: "Turns raw register activity into owner-ready financial statements, customer credit aging, and staff attendance payroll without third-party spreadsheets.",
          points: [
            "Live P&L statement tracking Net Sales, COGS, Gross/Net Profit margins, AOV, 12% VAT, Store Expenses & safe Excel exports",
            "Customer CRM with Bronze–Platinum loyalty tiers, configurable credit limits, aging due reports, and Settle Due ledgers",
            "Built-in PIN Timeclock Attendance & Payroll engine computes regular/overtime hours, advances, and wage disbursements"
          ],
          metricLabel: "Analytics",
          metricVal: "P&L · COGS · CRM · HR",
          proofImg: POS_IMG + "reports.webp",
          proofTitle: "Reports & Profit/Loss Statement",
          proofPortal: "Analytics"
        },
        {
          idx: "04",
          tag: "Hardware & Cloud",
          title: "Native ESC/POS Printing, Realtime Sync, Licensing & OTA",
          desc: "Bridges Flutter UI with platform-native Kotlin and C++ Win32 channels for retail peripherals, cloud replication, Pro licensing, and verified updates.",
          points: [
            "Native ESC/POS printing & cash-drawer kick over Bluetooth SPP, Android USB OTG, and Windows WinSpool raw printer APIs",
            "Bi-directional Supabase PostgreSQL Realtime sync with offline retry queue and strict multi-tenant branch isolation",
            "25-character Crockford Base32 Pro license keys (offline + cloud portal) and verified GitHub Releases OTA updater"
          ],
          metricLabel: "Targets",
          metricVal: "Android APK · Windows EXE",
          proofImg: POS_IMG + "operations_hub.webp",
          proofTitle: "12-Module Operations Hub & SQLite Sync",
          proofPortal: "Platform"
        }
      ],
      security: {
        posture: "PBKDF2 PINs · Multi-Tenant RLS · Append-Only Ledgers · APK Cert OTA · TOTP 2FA Portal",
        audit: "3 Hardening Rounds · 79 Tests",
        rows: [
          {
            dt: "PBKDF2-HMAC-SHA256 PINs & Monotonic Rate Limiter",
            summary: "Salted PBKDF2 hashing with constant-time compare and clock-tamper-proof PIN lockouts.",
            dd: "Staff PINs hash via PBKDF2-HMAC-SHA256 with per-user random salts and constant-time comparison (transparently upgrading legacy SHA-256 hashes on login), while a monotonic Dart Stopwatch blocks PIN brute-force attacks even if a cashier rewinds the OS clock.",
            code: "PinHashService [PBKDF2-HMAC-SHA256 + constantTimeEquals] + PinRateLimiter [monotonic Stopwatch]",
            pill: "PBKDF2 · Anti-Tamper",
            img: POS_IMG + "staff_cashier.webp",
            imgTitle: "Staff Credentials, Roles & PIN Controls"
          },
          {
            dt: "Multi-Tenant PostgreSQL RLS & Immutable Financial Ledgers",
            summary: "Row-Level Security isolates tenants, revokes public RPC execution, and makes completed ledgers append-only.",
            dd: "Supabase PostgreSQL enforces strict owner_id RLS policies, blocks non-admin role escalation on staff tables, moves HMAC license secrets into a private server-only schema, and prevents UPDATE/DELETE tampering on finalized transactions and shift logs.",
            code: "supabase/migrations/ [RLS owner_id policies + REVOKE EXECUTE + append-only ledger triggers]",
            pill: "RLS · Append-Only",
            img: POS_IMG + "sales_invoices.webp",
            imgTitle: "Immutable Offline & Cloud Transaction Ledger"
          },
          {
            dt: "APK Signing-Cert OTA Verification & Zero-Backup Hardening",
            summary: "Android disables cloud backups/cleartext HTTP and validates OTA APKs against the running signing certificate.",
            dd: "AndroidManifest enforces allowBackup=\"false\", usesCleartextTraffic=\"false\", and scoped FileProvider paths; before launching the OS installer, native Kotlin verifies that the downloaded APK's signing certificate SHA-256 matches the installed binary.",
            code: "AndroidManifest.xml [allowBackup=false, cleartext=false] + MainActivity.kt [APK signing-cert verify]",
            pill: "OTA Cert Verify",
            img: POS_IMG + "mobile_sidenav.webp",
            imgTitle: "Verified Android PRO Terminal",
            mobile: true
          },
          {
            dt: "HIBP Breach Guard & OWASP CSV/DDE Export Sanitizer",
            summary: "Checks passwords via k-anonymity SHA-1 prefixes and neutralizes spreadsheet formula injection on every export.",
            dd: "Account setup checks Have I Been Pwned using only the first 5 SHA-1 characters (never exposing plaintext passwords), while CsvSanitizer escapes dangerous leading formula prefixes (=, +, -, @, tab, CR) across all sales, P&L, and inventory exports.",
            code: "PasswordPolicyService [HIBP k-anonymity 5-char SHA-1] + CsvSanitizer [OWASP DDE neutralize]",
            pill: "HIBP · OWASP CSV",
            img: POS_IMG + "reports.webp",
            imgTitle: "Sanitized P&L & Excel Export Reports"
          },
          {
            dt: "Crockford Base32 Pro Licensing & TOTP 2FA Admin Portal",
            summary: "Hardware-bound 25-char license keys managed by a hardened PHP 8+ portal with AES-256-GCM secrets and TOTP 2FA.",
            dd: "Pro licenses use 25-character Crockford Base32 keys verified online via Supabase RPC or offline via hardware-bound payloads; the companion PHP 8+ license portal enforces RFC 6238 TOTP 2FA, AES-256-GCM at-rest encryption, CSRF tokens, HSTS, and audit logs.",
            code: "license-portal/ [PHP 8+ TOTP 2FA + AES-256-GCM + CSP/HSTS] + Crockford Base32 RPC",
            pill: "TOTP · AES-256-GCM",
            img: POS_IMG + "operations_hub.webp",
            imgTitle: "Licensed PRO Admin Operations Hub"
          }
        ]
      }
    },
    {
      id: "booklet-dtr",
      name: "Booklet DTR",
      year: "Feb 2026 · 2 Weeks",
      kind: "AguyDTR · Daily Time Record, OJT forecasting & printable report web app",
      badge: "2FA Email OTP · Full-Stack Web App",
      role: "Solo Full-Stack Developer",
      time: "Feb 2026 (2 weeks · built during SPCWD OJT)",
      systemType: "Full-Stack Web App (Laravel 11 MVC / Blade SSR + Fetch JSON API + DomPDF)",
      stack: [
        "PHP 8.2", "Laravel 11", "Blade SSR", "Tailwind CSS v4",
        "JavaScript ES6+", "Chart.js", "DomPDF", "Vite", "SQLite / SQL", "PHPUnit"
      ],
      art: 3,
      overviewHeading: "Smart <em>weekday</em> pace forecasting &amp; instant shift logging",
      featuresHeading: "Effortless daily timekeeping &amp; official DTR exports",
      securityHeading: "2FA email <em>OTP</em>, policy ownership &amp; step-up deletion",
      text: "Built in just two weeks during my SPCWD OJT to replace paper internship logbooks with a calm dark-mode Daily Time Record web app. Interns and staff clock Morning/Afternoon shifts in one click, monitor live progress toward their 486-hour OJT goal, and export official Philippine-format signed PDF and CSV DTR sheets.",
      text2: "Architected on Laravel 11 MVC with Tailwind CSS v4, Fetch JSON endpoints, an intelligent weekday GoalHoursForecast engine verified by PHPUnit, and a 1,000-entry localStorage LRU prefetch cache for instant entry-to-entry browsing.",
      results: [
        ["486 hrs", "OJT goal forecasting", "Weekday-only GoalHoursForecast calculates exact target completion dates and daily pace (verified by 5 PHPUnit tests)."],
        ["1,000", "LRU prefetch cache", "Client-side localStorage + in-memory prefetching enables zero-reload Prev/Next shift navigation via replaceState."],
        ["2FA OTP", "Secured auth & CRUD", "6-digit email OTP on signup & login, TimeEntryPolicy IDOR guards, and password-confirmed entry deletion."]
      ],
      portals: [
        { name: "01 · Analytics & Forecast", summary: "Live digital clock, sequential Quick Clock, 486-hr progress bar, GoalHoursForecast, Monday–Sunday Weekly Totals & 30-day Chart.js trend.", galleryId: "workspace", screens: "4 screens" },
        { name: "02 · Time Entry & Exports", summary: "Morning/Afternoon shift CRUD with Now autofill, real-time chronological validation, LRU Prev/Next browsing, and DomPDF / CSV DTR exports.", galleryId: "workspace", screens: "4 screens" },
        { name: "03 · Auth, 2FA & Profile", summary: "Registration & login with mandatory 6-digit email OTP (10-min TTL + 60s resend cooldown), custom target hours & Danger Zone data reset.", galleryId: "auth", screens: "3 screens" }
      ],
      galleries: [
        {
          id: "all",
          label: "All Screens",
          slides: [
            { img: DTR_IMG + "dashboard1.webp", portal: "Dashboard", title: "Live Clock, Goal Forecast & Weekly Totals", caption: "Real-time digital clock, Quick Clock status, 445.40 / 486.00 hr KPIs, weekday completion forecast, progress bar & Mon–Sun weekly breakdown" },
            { img: DTR_IMG + "dashboard2.webp", portal: "Analytics", title: "30-Day Activity Trend & Entries Table", caption: "Smooth Chart.js daily-hours area chart, 400ms debounced AJAX search, CSV/PDF export buttons & paginated View/Edit/Delete ledger" },
            { img: DTR_IMG + "time_entry.webp", portal: "CRUD", title: "Morning & Afternoon Shift Time Entry", caption: "Date picker, Morning/Afternoon In & Out fields with Now shortcuts, chronological validation, activity log & LRU-prefetched Prev/Next arrows" },
            { img: DTR_IMG + "profile.webp", portal: "Account", title: "Profile, Custom Target Hours & Password", caption: "Manage display name, unique username, custom target hours (default 486.00), password updates, and DELETE-gated bulk reset" },
            { img: DTR_IMG + "login_verify_otp.webp", portal: "Auth · 2FA", title: "6-Digit Email OTP Verification Gate", caption: "Mandatory two-step verification with 10-minute server cache TTL and 60-second resend cooldown timer" },
            { img: DTR_IMG + "login.webp", portal: "Auth", title: "Dark Glassmorphic Login", caption: "Rate-limited (5/min) credential sign-in with Remember Me and anti-enumeration error handling" },
            { img: DTR_IMG + "register.webp", portal: "Auth", title: "Account Registration", caption: "Rate-limited (3/min) onboarding collecting unique username and email before issuing registration OTP" }
          ]
        },
        {
          id: "workspace",
          label: "Workspace & DTR",
          slides: [
            { img: DTR_IMG + "dashboard1.webp", portal: "Dashboard", title: "Live Clock, Goal Forecast & Weekly Totals", caption: "Real-time digital clock, Quick Clock status, 445.40 / 486.00 hr KPIs, weekday completion forecast, progress bar & Mon–Sun weekly breakdown" },
            { img: DTR_IMG + "dashboard2.webp", portal: "Analytics", title: "30-Day Activity Trend & Entries Table", caption: "Smooth Chart.js daily-hours area chart, 400ms debounced AJAX search, CSV/PDF export buttons & paginated View/Edit/Delete ledger" },
            { img: DTR_IMG + "time_entry.webp", portal: "CRUD", title: "Morning & Afternoon Shift Time Entry", caption: "Date picker, Morning/Afternoon In & Out fields with Now shortcuts, chronological validation, activity log & LRU-prefetched Prev/Next arrows" },
            { img: DTR_IMG + "profile.webp", portal: "Account", title: "Profile, Custom Target Hours & Password", caption: "Manage display name, unique username, custom target hours (default 486.00), password updates, and DELETE-gated bulk reset" }
          ]
        },
        {
          id: "auth",
          label: "Auth & 2FA",
          slides: [
            { img: DTR_IMG + "login_verify_otp.webp", portal: "Auth · 2FA", title: "6-Digit Email OTP Verification Gate", caption: "Mandatory two-step verification with 10-minute server cache TTL and 60-second resend cooldown timer" },
            { img: DTR_IMG + "login.webp", portal: "Auth", title: "Dark Glassmorphic Login", caption: "Rate-limited (5/min) credential sign-in with Remember Me and anti-enumeration error handling" },
            { img: DTR_IMG + "register.webp", portal: "Auth", title: "Account Registration", caption: "Rate-limited (3/min) onboarding collecting unique username and email before issuing registration OTP" }
          ]
        }
      ],
      features: [
        {
          idx: "01",
          tag: "Quick Clock & CRUD",
          title: "One-Click Sequential Clocking & Validated Shift CRUD",
          desc: "Eliminates friction from daily timekeeping with auto-sequenced Quick Clocking, instant Now timestamps, and strict chronological validation.",
          points: [
            "Live digital clock detects today's next unfilled slot (Morning In → Out → Afternoon In → Out) and locks once complete",
            "Full Time Entry CRUD backed by updateOrCreate on composite unique (user_id, work_date) with client & server shift-order checks",
            "Late clock-out reminder banners warn automatically if Morning Out passes 1:00 PM or Afternoon Out passes 6:00 PM"
          ],
          metricLabel: "Navigation",
          metricVal: "1,000-Entry LRU Prefetch",
          proofImg: DTR_IMG + "time_entry.webp",
          proofTitle: "Morning & Afternoon Shift Time Entry",
          proofPortal: "CRUD"
        },
        {
          idx: "02",
          tag: "Forecasting & Charts",
          title: "Weekday GoalHoursForecast Engine & 30-Day Trends",
          desc: "Turns raw clock-in logs into realistic OJT completion forecasts, Monday–Sunday weekly summaries, and smooth Chart.js analytics.",
          points: [
            "GoalHoursForecast filters to Mon–Fri weekdays, computes average pace, and projects exact target completion via Carbon addWeekdays()",
            "Handles forecasted, reached (historical completion date), and insufficient-data states — verified by 5 PHPUnit tests",
            "Interactive 30-day Chart.js Activity Trend graph paired with 400ms debounced AbortController search & 15/page AJAX pagination"
          ],
          metricLabel: "Verification",
          metricVal: "5 PHPUnit Forecast Tests",
          proofImg: DTR_IMG + "dashboard1.webp",
          proofTitle: "Dashboard KPIs, Goal Forecast & Weekly Totals",
          proofPortal: "Forecast"
        },
        {
          idx: "03",
          tag: "Official Exports",
          title: "Printable DomPDF Signed DTR & Streaming CSV Exports",
          desc: "Exports clean, supervisor-ready attendance records directly from live database entries with zero manual spreadsheet formatting.",
          points: [
            "DomPDF renders official Philippine-style printable DTR PDFs with Morning/Afternoon columns, daily totals, and grand total",
            "Includes the standard Philippine DTR certification oath plus dual Employee Signature and Supervisor Signature lines",
            "Streaming CSV export (Response::stream) outputs all recorded shifts, daily hours, and activity descriptions on demand"
          ],
          metricLabel: "Formats",
          metricVal: "DomPDF PDF · Streamed CSV",
          proofImg: DTR_IMG + "dashboard2.webp",
          proofTitle: "30-Day Activity Trend & CSV/PDF Export Controls",
          proofPortal: "Exports"
        },
        {
          idx: "04",
          tag: "UX & Account",
          title: "Zero-Reload LRU Entry Caching & Profile Controls",
          desc: "Blends Laravel Blade SSR reliability with snappy SPA-grade browsing, floating desktop jump-nav, and mobile bottom-bar ergonomics.",
          points: [
            "Background fetch() + history.replaceState() with a 1,000-entry localStorage LRU cache makes Prev/Next shift browsing instantaneous",
            "Customizable target hours (0.01–10,000 hrs, default 486.00), optional password change, and DELETE-confirmed bulk reset",
            "Global submit spinner overlay prevents double submits, paired with sticky desktop nav and fixed mobile bottom tab bar"
          ],
          metricLabel: "Architecture",
          metricVal: "Blade SSR · Fetch JSON",
          proofImg: DTR_IMG + "profile.webp",
          proofTitle: "Profile Settings & Target Hours Configuration",
          proofPortal: "Account"
        }
      ],
      security: {
        posture: "2FA Email OTP · Route Throttling · TimeEntryPolicy IDOR Guard · Step-Up Password Delete",
        audit: "Source-Verified · 10 Active Controls",
        rows: [
          {
            dt: "Mandatory 2FA Email OTP & Route Rate Limiting",
            summary: "6-digit email OTP enforced on signup and every login with 10-minute TTL, single-use purge, and route throttles.",
            dd: "AuthController and OtpController cache 6-digit OTPs server-side with a 600s TTL, purge codes via Cache::forget() on success, enforce a 60s server resend cooldown, and wrap auth routes in Laravel throttle middleware (login 5/min, register 3/min, verify 6/min, resend 3/min).",
            code: "OtpController + routes/web.php [throttle:5,1 | 3,1 | 6,1] + Cache::forget(otp) + 60s cooldown",
            pill: "2FA OTP · Throttle",
            img: DTR_IMG + "login_verify_otp.webp",
            imgTitle: "6-Digit Email OTP Verification Gate"
          },
          {
            dt: "TimeEntryPolicy Ownership & IDOR Prevention",
            summary: "Dedicated authorization policy and user_id query scoping prevent cross-user viewing or deletion of time logs.",
            dd: "Custom auth.user middleware protects all workspace routes, whereNumber('timeEntry') rejects non-integer path parameters, TimeEntryPolicy verifies $user->id === $timeEntry->user_id on show/showData/destroy, and all queries scope strictly to the authenticated user.",
            code: "TimeEntryPolicy::view/delete() [$user->id === $timeEntry->user_id] + ->whereNumber('timeEntry')",
            pill: "IDOR · Policy",
            img: DTR_IMG + "dashboard2.webp",
            imgTitle: "User-Scoped Paginated Entries Table"
          },
          {
            dt: "Step-Up Re-Authentication for Destructive Actions",
            summary: "Deleting a single entry requires current_password verification; bulk data reset requires typing DELETE verbatim.",
            dd: "TimeEntryController::destroy() opens a secure deletion modal validating current_password before removing a row, password changes require current_password, and AuthController::resetData() enforces exact DELETE confirmation inside an isolated error bag.",
            code: "TimeEntryController::destroy() ['current_password'] + AuthController::resetData() ['in:DELETE']",
            pill: "Step-Up Auth",
            img: DTR_IMG + "profile.webp",
            imgTitle: "Profile Password & Protected Account Controls"
          },
          {
            dt: "Bcrypt-12, Database Sessions & Fixation Defense",
            summary: "12-round Bcrypt hashing, HttpOnly + SameSite=Lax database sessions, and regeneration after login & OTP.",
            dd: "Passwords hash with BCRYPT_ROUNDS=12 and hidden serialization, login failures return generic anti-enumeration messages, sessions persist in SQL with IP/user-agent tracking, and session()->regenerate() / invalidate() / regenerateToken() fire across login, OTP, and logout.",
            code: "BCRYPT_ROUNDS=12 + SESSION_DRIVER=database [http_only, same_site=lax] + session()->regenerate()",
            pill: "Bcrypt-12 · Session",
            img: DTR_IMG + "login.webp",
            imgTitle: "Rate-Limited Login & Session Hardening"
          },
          {
            dt: "Form Requests, Eloquent SQLi Defense & XSS Escaping",
            summary: "4 Form Request validators, $fillable allowlists, parameterized Eloquent ORM, and Blade + JS HTML escaping.",
            dd: "LoginRequest, RegisterRequest, UpdateRequest, and StoreRequest validate formats and chronological shifts; Eloquent PDO bindings block SQLi; $fillable prevents mass assignment; and Blade {{ }} plus client escapeHtml() / .textContent prevent XSS.",
            code: "StoreRequest + Eloquent PDO bindings + $fillable allowlists + Blade {{ }} / escapeHtml()",
            pill: "SQLi · XSS · CSRF",
            img: DTR_IMG + "time_entry.webp",
            imgTitle: "Validated Chronological Time Entry Form"
          }
        ]
      }
    },
    {
      id: "file-management",
      name: "File Management System",
      year: "Dec 26 — 28, 2025",
      kind: "Hierarchical nested folder explorer, multi-file uploader & Fortify TOTP 2FA app",
      badge: "Course Project · 3-Day Sprint",
      role: "Solo Full-Stack Developer",
      time: "Dec 26 — Dec 28, 2025 (3-day school course sprint)",
      systemType: "Full-Stack Web App (Laravel 12 MVC + React 19 / TypeScript + Inertia v2 CSR/SSR)",
      stack: [
        "PHP 8.2", "Laravel 12", "Laravel Fortify", "React 19", "TypeScript 5.7",
        "Inertia.js v2", "Tailwind CSS v4", "shadcn/ui", "Radix UI", "Headless UI",
        "Wayfinder", "Pest PHP", "Vite 7", "SQL"
      ],
      art: 0,
      overviewHeading: "Nested <em>folder</em> hierarchies, conflict-safe uploads &amp; TOTP 2FA",
      featuresHeading: "Structured file organization &amp; modern auth flows",
      securityHeading: "Fortify <em>TOTP</em> 2FA, MIME allowlists &amp; rate limiting",
      text: "Built in a focused 3-day school course sprint as a modern Laravel 12, React 19, and Inertia v2 cloud file workspace. Authenticated, email-verified users organize arbitrary nested folder trees with live ancestor breadcrumbs, upload multiple files with duplicate conflict resolution, and secure accounts via QR-based Fortify TOTP 2FA.",
      text2: "Powered by the React 19 Compiler, 15 accessible Radix UI primitives via shadcn/ui, Laravel Wayfinder type-safe TypeScript routes, 12 Pest PHP test suites, and GitHub Actions CI/CD workflows.",
      results: [
        ["3 Days", "Course sprint build", "Full Laravel 12 + React 19 + TypeScript + Fortify TOTP 2FA + shadcn/ui workspace built end-to-end."],
        ["15 Radix", "Accessible primitives", "shadcn/ui dialogs, progress bars, dropdowns, OTP input & flash-free Light/Dark/System theme persistence."],
        ["12 Suites", "Pest PHP + CI/CD", "Automated Pest 3 feature tests paired with GitHub Actions lint (Pint, ESLint, TS) & test pipelines."]
      ],
      portals: [
        { name: "01 · Files & Nested Folders", summary: "Arbitrary-depth folder CRUD, ancestor breadcrumb trails, Up-level navigation, MIME/size metadata & 10 MB multi-file uploads.", galleryId: "workspace", screens: "3 screens" },
        { name: "02 · Fortify TOTP 2FA & Settings", summary: "QR authenticator setup with mandatory OTP confirmation, recovery codes, password-gated settings & Light/Dark/System appearance.", galleryId: "workspace", screens: "3 screens" },
        { name: "03 · Auth & Verification Flows", summary: "Rate-limited login, self-registration, MustVerifyEmail gating, tokenized password recovery & encrypted cookie sessions.", galleryId: "auth", screens: "3 screens" }
      ],
      galleries: [
        {
          id: "all",
          label: "All Screens",
          slides: [
            { img: FMS_IMG + "files.webp", portal: "Explorer", title: "All Files & Nested Folder Workspace", caption: "Hierarchical folder grid and typed file cards showing item counts, MIME icons, formatted sizes, and + New Folder action" },
            { img: FMS_IMG + "settings_two_factor.webp", portal: "Security · 2FA", title: "Enable TOTP Two-Factor Authentication", caption: "Fortify QR code authenticator setup modal with copyable manual setup key and mandatory code verification" },
            { img: FMS_IMG + "settings_profile.webp", portal: "Settings", title: "Account Profile & Danger Zone", caption: "Profile name/email editor, settings sidebar (Profile, Password, Two-Factor Auth, Appearance), and password-verified Delete Account" },
            { img: FMS_IMG + "login.webp", portal: "Auth", title: "Rate-Limited Account Login", caption: "Clean dark shadcn/ui sign-in throttled at 5 attempts/min per email + IP with Remember Me persistence" },
            { img: FMS_IMG + "register.webp", portal: "Auth", title: "Account Registration", caption: "Self-registration flow enforcing MustVerifyEmail before granting access to the file explorer" },
            { img: FMS_IMG + "forgot_password.webp", portal: "Auth", title: "Tokenized Password Recovery", caption: "Expiring password-reset token dispatch flow powered by Laravel Fortify" }
          ]
        },
        {
          id: "workspace",
          label: "Workspace & 2FA",
          slides: [
            { img: FMS_IMG + "files.webp", portal: "Explorer", title: "All Files & Nested Folder Workspace", caption: "Hierarchical folder grid and typed file cards showing item counts, MIME icons, formatted sizes, and + New Folder action" },
            { img: FMS_IMG + "settings_two_factor.webp", portal: "Security · 2FA", title: "Enable TOTP Two-Factor Authentication", caption: "Fortify QR code authenticator setup modal with copyable manual setup key and mandatory code verification" },
            { img: FMS_IMG + "settings_profile.webp", portal: "Settings", title: "Account Profile & Danger Zone", caption: "Profile name/email editor, settings sidebar (Profile, Password, Two-Factor Auth, Appearance), and password-verified Delete Account" }
          ]
        },
        {
          id: "auth",
          label: "Auth Flows",
          slides: [
            { img: FMS_IMG + "login.webp", portal: "Auth", title: "Rate-Limited Account Login", caption: "Clean dark shadcn/ui sign-in throttled at 5 attempts/min per email + IP with Remember Me persistence" },
            { img: FMS_IMG + "register.webp", portal: "Auth", title: "Account Registration", caption: "Self-registration flow enforcing MustVerifyEmail before granting access to the file explorer" },
            { img: FMS_IMG + "forgot_password.webp", portal: "Auth", title: "Tokenized Password Recovery", caption: "Expiring password-reset token dispatch flow powered by Laravel Fortify" }
          ]
        }
      ],
      features: [
        {
          idx: "01",
          tag: "Folder CRUD",
          title: "Arbitrary-Depth Nested Folders & Ancestor Breadcrumbs",
          desc: "Models recursive folder trees via self-referencing parent_id foreign keys with live breadcrumb navigation and sibling deduplication.",
          points: [
            "Create root or nested folders inline with per-parent duplicate name validation (HTTP 422 on collision)",
            "Dynamic ancestor folderPath breadcrumb trail + Up-parent navigation and formatted file metadata (Bytes → GB)",
            "Owner-checked Rename (PUT /folders/{folder}) and cascading Delete (DELETE /folders/{folder}) across subfolders"
          ],
          metricLabel: "Schema",
          metricVal: "Self-Referencing FK Tree",
          proofImg: FMS_IMG + "files.webp",
          proofTitle: "All Files & Nested Folder Workspace",
          proofPortal: "Explorer"
        },
        {
          idx: "02",
          tag: "Smart Uploads",
          title: "Multi-File Drag-and-Drop & Duplicate Conflict Resolution",
          desc: "Validates file types and sizes up front, detects filename collisions before transmitting binaries, and tracks per-file progress.",
          points: [
            "Multi-file uploader supporting documents (PDF/DOCX/TXT), images (JPG/PNG/GIF/WebP), and videos (MP4/AVI/MOV) up to 10 MB",
            "Pre-upload collision check (POST /files/check-exists) prompts Skip Existing or Replace All (overwrite=true)",
            "Radix Progress bars render live overall percentage plus per-file status badges (pending, uploading, completed, error)"
          ],
          metricLabel: "Validation",
          metricVal: "10 MB · MIME Allowlist",
          proofImg: FMS_IMG + "files.webp",
          proofTitle: "Typed Multi-Format File Workspace",
          proofPortal: "Uploads"
        },
        {
          idx: "03",
          tag: "Fortify 2FA",
          title: "QR-Code TOTP Authenticator & Recovery Codes",
          desc: "Integrates Laravel Fortify headless authentication with QR authenticator onboarding, recovery code regeneration, and email verification.",
          points: [
            "Interactive QR setup modal + copyable manual secret with mandatory 6-digit input-otp verification before activation",
            "Password confirmation gate (confirmPassword: true) required before viewing or modifying 2FA and recovery codes",
            "Dedicated 2FA Login Challenge supporting either rotating authenticator codes or single-use recovery codes"
          ],
          metricLabel: "Auth",
          metricVal: "Fortify TOTP · MustVerifyEmail",
          proofImg: FMS_IMG + "settings_two_factor.webp",
          proofTitle: "Enable Two-Factor Authentication QR Modal",
          proofPortal: "2FA"
        },
        {
          idx: "04",
          tag: "Modern DX & CI",
          title: "React 19 Compiler, Wayfinder Routes & GitHub CI",
          desc: "Built on a modern typed monolith pipeline pairing automatic React Compiler memoization with Pest 3 testing and CI workflows.",
          points: [
            "Laravel Wayfinder auto-generates type-safe TypeScript route helpers directly from Laravel PHP routes",
            "Persistent Light / Dark / System appearance cookie synchronized across SSR & CSR hydration with zero theme flash",
            "12 Pest PHP feature/unit test suites plus GitHub Actions lint.yml (Pint, ESLint, TS) and tests.yml workflows"
          ],
          metricLabel: "Tooling",
          metricVal: "React 19 · Wayfinder · CI/CD",
          proofImg: FMS_IMG + "settings_profile.webp",
          proofTitle: "Settings Workspace & Account Management",
          proofPortal: "Settings"
        }
      ],
      security: {
        posture: "Fortify TOTP 2FA · Email Verification · Rate Limiters · Randomized Storage · MIME Allowlist",
        audit: "12 Pest Suites · CI/CD Verified",
        rows: [
          {
            dt: "Fortify TOTP 2FA, Sudo Confirmation & Hidden Secrets",
            summary: "Mandatory OTP confirmation, password re-entry gate, and serialized hiding of 2FA secrets & recovery codes.",
            dd: "config/fortify.php enforces confirm: true and confirmPassword: true before activating or modifying 2FA, while User::$hidden strips two_factor_secret, two_factor_recovery_codes, password, and remember_token from all Inertia/JSON payloads.",
            code: "config/fortify.php [confirm=true, confirmPassword=true] + User::$hidden [2FA secrets & codes]",
            pill: "TOTP 2FA · Sudo",
            img: FMS_IMG + "settings_two_factor.webp",
            imgTitle: "Fortify TOTP QR Setup & Secret Protection"
          },
          {
            dt: "Brute-Force Rate Limiting & MustVerifyEmail Middleware",
            summary: "Throttles login (5/min per email+IP), 2FA challenge (5/min), and password updates (6/min) behind verified email.",
            dd: "FortifyServiceProvider limits login attempts by email + client IP and 2FA challenges by session login.id, routes/settings.php throttles password changes at 6/min, and every dashboard/file/folder route requires both auth and verified middleware.",
            code: "FortifyServiceProvider [Limit::perMinute(5)] + Route::middleware(['auth', 'verified'])",
            pill: "Throttle · Verified",
            img: FMS_IMG + "login.webp",
            imgTitle: "Rate-Limited Fortify Login Gate"
          },
          {
            dt: "MIME/Size Allowlist, Randomized Storage & Owner Checks",
            summary: "Enforces 10 MB MIME allowlists, random stored filenames against path traversal, and 403 folder ownership guards.",
            dd: "FileController validates allowed extensions/MIME types (PDF, Office, images, video) up to 10,240 KB, stores uploads with cryptographically randomized filenames to block path traversal, and verifies $folder->user_id === auth()->id() before renaming or deleting folders.",
            code: "FileController [max:10240, MIME allowlist, store() random hash, 403 folder owner check]",
            pill: "MIME · HTTP 403",
            img: FMS_IMG + "files.webp",
            imgTitle: "User-Scoped Folder & File Explorer"
          },
          {
            dt: "CSRF Headers, Encrypted Cookies, SQLi & XSS Defenses",
            summary: "X-CSRF-TOKEN verification, global cookie encryption, hashed password casts, Eloquent bindings & React JSX escaping.",
            dd: "Laravel web middleware enforces CSRF tokens (forwarded via X-CSRF-TOKEN on upload requests), bootstrap/app.php encrypts sensitive cookies globally, Eloquent parameterized SQL prevents SQLi, and React JSX auto-escapes user filenames and folder labels against XSS.",
            code: "X-CSRF-TOKEN + encrypted cookies + Eloquent PDO bindings + React JSX escaping",
            pill: "CSRF · SQLi · XSS",
            img: FMS_IMG + "settings_profile.webp",
            imgTitle: "Protected Profile & Password-Verified Delete"
          }
        ]
      }
    },
    {
      id: "second-keyboard-studio",
      name: "Second Keyboard Studio",
      year: "Oct — Nov 2026",
      kind: "Pure user-mode Windows macro controller, visual keycap studio & click-through HUD",
      badge: "Zero Kernel Driver · Native Rust App",
      role: "Solo Systems & Full-Stack Engineer",
      time: "Oct — Nov 2026 (Rust 2024 · Tauri v2 · Win32)",
      systemType: "Native Windows Desktop Software App (Rust + Win32 Hook DLL + Tauri v2 / WebView2)",
      stack: [
        "Rust 2024", "Tauri v2", "Win32 DLL", "Raw Input", "SHM",
        "Tokio", "React 19", "TypeScript 5.8", "Tailwind CSS v4",
        "Zustand", "OBS WS", "WinRT GSMTC", "Vitest"
      ],
      art: 0,
      overviewHeading: "Turn any spare keyboard into an <em>80-key</em> macro deck",
      featuresHeading: "Pure user-mode interception &amp; 13 macro action engines",
      securityHeading: "Zero-driver <em>isolation</em> &amp; fail-safe Win32 internals",
      portalsLabel: "Subsystem Directory",
      portalsHint: "Click any subsystem to jump straight to its preview",
      text: "Built as a standalone Windows desktop app in Rust and Tauri v2 that turns any spare USB, Bluetooth, or 2.4GHz keyboard into a programmable macro deck—without installing unsigned kernel drivers. Correlates Win32 Raw Input with a custom zero-allocation C-ABI hook DLL over lock-free 64-byte aligned SHM so your main keyboard stays untouched while every 2nd keyboard press triggers custom automation.",
      text2: "Features an interactive 10-layout ANSI/ISO visual keycap studio with 4 layers, 13 async Tokio macro action types (including 32-step If/Else sequences, OBS WS, Discord IPC & WinRT GSMTC), click-through HUD overlays, and Low-Spec WebView2 memory saving.",
      results: [
        ["0 Drivers", "Pure user-mode Win32", "Correlates WM_INPUT, WH_KEYBOARD_LL & custom hook_helper_dll.dll over lock-free SHM (<= 150 µs QPC sync)."],
        ["13 Actions", "Async Tokio engine", "Chords, 32-step If/Else sequences, COM Explorer toggle, snippets, PowerShell, OBS WS, Discord IPC & GSMTC."],
        ["10 Layouts", "4-layer visual canvas", "ANSI/ISO 100%, 80% TKL, 75%, 60% & Numpad presets, Global Layers, click-through HUDs & 21 Vitest suites."]
      ],
      portals: [
        { name: "01 · Visual Keyboard Canvas", summary: "10 ANSI/ISO presets, 4-layer matrix (Base + L1–L3 Global), batch multi-select with Undo, SHA-256 custom icons & Per-Key Pass-Through.", galleryId: "all", screens: "Canvas" },
        { name: "02 · Hardware Device Isolation", summary: "Composite HID grouping by ContainerId & VID:PID, 2-step Press-to-Identify safety wizard, hotplug rebinding & live keypress pulses.", galleryId: "all", screens: "Devices" },
        { name: "03 · 13-Action Macro Runtime", summary: "Off-hook Tokio executor supporting 32-step conditional sequences, clipboard-preserving snippets, OBS WS v5, Discord IPC & WinRT audio.", galleryId: "all", screens: "Engine" },
        { name: "04 · Overlays & Low-Spec Mode", summary: "Non-activating click-through Corner HUD & 5-tier Cheat Sheet overlay, per-app .exe auto-switching, system tray & WebView2 RAM trimming.", galleryId: "all", screens: "HUDs" }
      ],
      galleries: [
        {
          id: "all",
          label: "Studio Views",
          slides: [
            { img: KBD_IMG + "keyboard_canvas.webp", portal: "Canvas · 75% ANSI", title: "Visual Keyboard Canvas & Per-Key Pass-Through", caption: "75% ANSI macro deck displaying 80 color-coded bindings, Global Layer L3 sync, custom keycap icons, and Per-Key Pass-Through policy" },
            { img: KBD_IMG + "device_isolation.webp", portal: "Hardware · Isolation", title: "Connected Keyboards Hub & Panic Circuit-Breaker", caption: "7 grouped USB, Bluetooth, and 2.4GHz keyboards showing Protected Main, Locked 2nd Keyboard, live Keypress pulse, and armed Ctrl+Alt+Shift+Esc panic bar" }
          ]
        }
      ],
      features: [
        {
          idx: "01",
          tag: "Win32 Engine",
          title: "Zero-Kernel-Driver Multi-Keyboard Interception",
          desc: "Distinguishes physical keyboards cleanly in user mode with no unsigned kernel drivers, reboot test-signing, or main-keyboard interference.",
          points: [
            "Correlates WM_INPUT Raw Input handles with WH_KEYBOARD_LL and hook_helper_dll.dll via lock-free 64-byte aligned SHM",
            "Groups composite USB, Bluetooth, and 2.4GHz HID interfaces by Windows ContainerId & VID:PID with live hotplug rebinding",
            "1024-bit Per-Key Pass-Through bitmap lets chosen keys type normally on the 2nd keyboard while all others fire macros"
          ],
          metricLabel: "Sync Budget",
          metricVal: "<= 150 µs Lock-Free SHM",
          proofImg: KBD_IMG + "device_isolation.webp",
          proofTitle: "Connected Keyboards Hub & Device Isolation",
          proofPortal: "Hardware"
        },
        {
          idx: "02",
          tag: "Visual Studio",
          title: "10 Mechanical Layouts, 4 Layers & Batch Keycap Editing",
          desc: "Provides a tactile, color-coded visual canvas mirroring your physical keyboard with multi-layer workflows and power editing.",
          points: [
            "10 ANSI & ISO presets (100% Full, 80% TKL, 75%, 60%, Numpad) with 4 layers (Base L0 + Momentary/Toggle L1–L3)",
            "Global Layers synchronize shared bindings across every profile; batch multi-select supports Copy, Paste, Replicate & Undo",
            "Custom keycap icon library with SHA-256 deduplicated uploads (PNG/SVG/WebP/ICO) plus per-key hex accent colors"
          ],
          metricLabel: "Canvas",
          metricVal: "10 ANSI/ISO · 4 Layers",
          proofImg: KBD_IMG + "keyboard_canvas.webp",
          proofTitle: "75% ANSI Visual Keyboard Canvas",
          proofPortal: "Canvas"
        },
        {
          idx: "03",
          tag: "Macro Runtime",
          title: "13 Macro Action Types, 32-Step If/Else & Native Integrations",
          desc: "Executes complex automation asynchronously on Tokio worker threads off the Win32 hook thread so input latency stays zero.",
          points: [
            "32-step Sequence timelines with mouse/delay/volume steps and 6 live If/Else conditions (AppRunning, AudioState, WindowFocused)",
            "Smart COM Explorer folder toggle (focuses open tab or minimizes), RAM clipboard-restoring Snippets ({date}/{clipboard}), Tap/Hold & Cycle keys",
            "Direct OBS Studio WS v5, Discord Named Pipe IPC / F13–F15 hotkeys, WinRT GSMTC media controls & 30s-guarded PowerShell/CMD scripts"
          ],
          metricLabel: "Engine",
          metricVal: "13 Actions · Async Tokio",
          proofImg: KBD_IMG + "keyboard_canvas.webp",
          proofTitle: "80-Key Color-Coded Macro Bindings",
          proofPortal: "Macros"
        },
        {
          idx: "04",
          tag: "HUD & Efficiency",
          title: "Per-App Auto-Switching, Click-Through HUDs & Low-Spec Mode",
          desc: "Stays silent in the Windows system tray during daily work while surfacing instant non-intrusive visual feedback when needed.",
          points: [
            "ForegroundWatcher automatically swaps profiles when linked .exe apps gain focus (Brave, VS Code, etc.) and reverts on switch",
            "Transparent, click-through Corner HUD & 5-tier Cheat Sheet overlay render via SW_SHOWNA without stealing focus from games or editors",
            "Low-Spec Memory Saver caps WebView2 renderers, destroys hidden main WebView on tray close, and trims RAM via SetProcessWorkingSetSize"
          ],
          metricLabel: "Windows",
          metricVal: "3 Native OS Windows",
          proofImg: KBD_IMG + "device_isolation.webp",
          proofTitle: "Active Profile Switching & Hardware Status",
          proofPortal: "HUD & Tray"
        }
      ],
      security: {
        navLabel: "Systems",
        eyebrow: "04 / Systems &amp; Hardware Safety",
        countLabel: "Hardware Safeguards",
        hint: "Click any safeguard to inspect Win32 internals",
        posture: "Hardwired Panic Valve · Anti-Lockout Wizard · Zero Kernel Driver · UIPI-Aware · Atomic JSON",
        audit: "Pure User-Mode Rust + Win32",
        rows: [
          {
            dt: "Hardwired Emergency Panic Valve (Ctrl + Alt + Shift + Esc)",
            summary: "Evaluated at the top of LowLevelKeyboardProc before suppression rules to instantly disarm and release all modifiers.",
            dd: "Even if a macro misfires or a key sticks, pressing Ctrl + Alt + Shift + Esc flips interception_enabled = false and panic_tripped = true in SHM, clears held key bitmaps, and sends an atomic 8-key KEYEVENTF_KEYUP batch (release_all_modifiers()) so your keyboard can never lock out.",
            code: "ll_hook.rs [LowLevelKeyboardProc top check] → panic_tripped = true + release_all_modifiers()",
            pill: "Panic Circuit",
            img: KBD_IMG + "device_isolation.webp",
            imgTitle: "Armed Panic Hotkey Banner & Interception Toggle"
          },
          {
            dt: "Anti-Lockout Press-to-Identify Wizard & 5-Sec Auto-Revert",
            summary: "Blocks arming with fewer than 2 keyboards, locks ProtectedMain first, rejects collisions, and auto-reverts unconfirmed locks.",
            dd: "IdentifyWizard enforces a single-keyboard safety gate (< 2 keyboards disables arming), locks the user's Main keyboard as ProtectedMain first, rejects Main key presses during Step 2, and runs a 5-second auto-revert countdown (Confirming5SecCountdown) if the user does not confirm.",
            code: "devices/wizard.rs [ProtectedMain + Confirming5SecCountdown] + devices/grouping.rs [ContainerId]",
            pill: "Anti-Lockout",
            img: KBD_IMG + "device_isolation.webp",
            imgTitle: "Protected Main & Locked 2nd Keyboard Cards"
          },
          {
            dt: "Self-Injection Loop Guard & Bounded Hook Budgets",
            summary: "MAGIC_EXTRA_INFO stamps bypass synthetic SendInput packets while <= 150 µs QPC caps prevent Windows hook drops.",
            dd: "Every synthetic SendInput event carries MAGIC_EXTRA_INFO (0x324B_4244 / 0x324B_4255) so neither WH_KEYBOARD_LL nor hook_helper_dll.dll ever re-intercepts its own macros. Bounded channels, #![deny(clippy::unwrap_used)], and <= 150 µs QPC spin caps keep Windows from hitting LowLevelHooksTimeout.",
            code: "MAGIC_EXTRA_INFO (0x324B_4244) + #![deny(clippy::unwrap_used)] + QPC spin <= 150 µs",
            pill: "No Loop · Panic-Free",
            img: KBD_IMG + "keyboard_canvas.webp",
            imgTitle: "Per-Key Pass-Through & Macro Suppression Canvas"
          },
          {
            dt: "Windows UIPI Elevation Awareness, Script Timeouts & Atomic JSON",
            summary: "Detects elevated Admin windows via OpenProcessToken, caps background scripts at 30s, and commits config atomically.",
            dd: "window_watcher/uipi.rs compares process elevation tokens and alerts users when an Admin window blocks un-elevated SendInput (offering UAC relaunch), script.rs kills runaway background scripts after 30s, snippet.rs restores clipboard from transient RAM, and MoveFileExW (MOVEFILE_WRITE_THROUGH) prevents corrupted JSON on power loss.",
            code: "OpenProcessToken [UIPI] + script.rs [30s kill_on_drop] + MoveFileExW [WRITE_THROUGH]",
            pill: "UIPI · Crash-Safe",
            img: KBD_IMG + "keyboard_canvas.webp",
            imgTitle: "Atomic Profile Storage & Studio Configuration"
          }
        ]
      }
    },
    {
      id: "noda-pos-website",
      name: "NODA POS Website",
      year: "2026",
      kind: "Editorial product landing page & interactive scroll showcase for NODA POS",
      badge: "Live Interactive Site · Design & Motion",
      role: "UI Designer & Front-End Developer",
      time: "2026 (Standalone Editorial Product Website)",
      systemType: "Interactive Landing Page (Self-Contained HTML5 / CSS3 / Vanilla JS)",
      liveUrl: "./demos/noda-pos-site.html",
      liveLabel: "noda-pos-site.html",
      featuresNavLabel: "Design",
      featuresEyebrow: "01 / Design &amp; Motion Craft",
      previewNavLabel: "Live Site",
      previewEyebrow: "02 / Live Interactive Preview",
      previewHeading: "Scroll &amp; interact with the <em>live</em> website",
      archEyebrow: "03 / Engineering &amp; Stack",
      stack: [
        "HTML5", "CSS3", "Vanilla JS", "Cormorant Garamond", "Manrope",
        "IntersectionObserver", "Canvas API", "CSS Backdrop Filter", "Responsive UI"
      ],
      art: 2,
      overviewHeading: "Editorial warmth meets <em>tactile</em> product storytelling",
      featuresHeading: "Typography, motion &amp; interactive storytelling",
      text: "A bespoke product landing page designed to present NODA POS with warm architectural restraint instead of generic SaaS templates. Pairs an alabaster, parchment, terracotta, and deep-slate palette with Cormorant Garamond editorial typography, interactive offline-mode simulation, and multi-chapter scroll choreography.",
      results: [
        ["11 Bands", "Scroll narrative", "Guided product arc spanning hero, live offline toggle, counter, inventory, P&L profit, operations, and security."],
        ["Zero Deps", "Single-file bundle", "Self-contained HTML with bundled webfont manifest, inline CSS/JS, and zero external framework overhead."],
        ["Responsive", "Desktop & mobile", "Adaptive device mockups, frosted glass controls, and fluid clamp typography tuned from 390px to 1440px+."]
      ],
      galleries: [
        {
          id: "cover",
          label: "Hero",
          slides: [
            { img: WEB_IMG + "noda_pos_site.webp", portal: "Live Website", title: "NODA POS Product Landing Hero", caption: "Warm alabaster & terracotta editorial hero with interactive Synced / Test Offline toggle and desktop + mobile mockups" }
          ]
        }
      ],
      features: [
        {
          idx: "01",
          tag: "Art Direction",
          title: "Warm Alabaster, Terracotta & Deep Slate Palette",
          desc: "Breaks away from cold blue SaaS clones with a print-inspired hospitality and boutique-retail aesthetic.",
          points: [
            "Layered tonal surfaces (#FCF5EC alabaster, #F6E6D3 parchment, #222936 deep slate) anchored by #B86443 terracotta accents",
            "Pairs expressive Cormorant Garamond italic display headlines with crisp Manrope UI body copy",
            "Bundled OFL webfont manifest guarantees exact editorial typography even in offline previews"
          ],
          metricLabel: "Typography",
          metricVal: "Cormorant × Manrope"
        },
        {
          idx: "02",
          tag: "Interactivity",
          title: "Live Offline Simulator & Multi-Tab Product Tour",
          desc: "Lets prospective store owners feel NODA POS's offline-first architecture directly inside the landing page.",
          points: [
            "Interactive Synced / Test Offline pill lets visitors simulate internet loss right in the hero device mockup",
            "Tabbed counter, inventory, transaction ledger, P&L profit, and operations chapters keep dense features scannable",
            "Frosted glass floating controls and smooth anchor navigation link all 11 narrative sections effortlessly"
          ],
          metricLabel: "Chapters",
          metricVal: "11 Guided Sections"
        },
        {
          idx: "03",
          tag: "Scroll Motion",
          title: "IntersectionObserver Choreography & Canvas Accents",
          desc: "Uses measured, calm motion curves that reward scrolling without hijacking native browser feel.",
          points: [
            "6 coordinated IntersectionObserver pipelines stage reveals cleanly as sections enter the viewport",
            "requestAnimationFrame-driven visual accents paired with lightweight CSS keyframe transitions",
            "Zero heavy animation library dependencies — fast startup with responsive touch & desktop pacing"
          ],
          metricLabel: "Runtime",
          metricVal: "Vanilla JS · 6 Observers"
        },
        {
          idx: "04",
          tag: "Craft & Delivery",
          title: "Self-Contained Responsive Showcase Architecture",
          desc: "Engineered as a portable, production-ready static landing page ready for any host or offline client demo.",
          points: [
            "Responsive fluid grids and device mockups adapt cleanly across Desktop, Tablet (768px), and Mobile (390px)",
            "All product screenshots, typography, and scripts pack cleanly with zero broken external asset calls",
            "Try the interactive Desktop / Tablet / Mobile switcher below or launch the full-viewport site in a new tab"
          ],
          metricLabel: "Portability",
          metricVal: "100% Standalone HTML"
        }
      ],
      security: null
    },
    {
      id: "second-keyboard-website",
      name: "Second Keyboard Site",
      year: "2026",
      kind: "Obsidian & brushed-titanium hardware luxury landing page with mechanical UI motion",
      badge: "Live Interactive Site · Hardware Luxury UI",
      role: "UI Designer & Front-End Developer",
      time: "2026 (90 KB Zero-Dependency Product Website)",
      systemType: "Interactive Landing Page (90 KB Vanilla HTML5 / CSS3 / GPU Motion JS)",
      liveUrl: "./demos/second-keyboard-site.html",
      liveLabel: "second-keyboard-site.html",
      featuresNavLabel: "Design",
      featuresEyebrow: "01 / Design &amp; Motion Craft",
      previewNavLabel: "Live Site",
      previewEyebrow: "02 / Live Interactive Preview",
      previewHeading: "Test the <em>mechanical</em> motion &amp; live demos",
      archEyebrow: "03 / Engineering &amp; Stack",
      stack: [
        "HTML5", "CSS3", "Vanilla JS", "Schibsted Grotesk", "Newsreader",
        "IBM Plex Mono", "GPU Transforms", "Canvas Matrix", "Zero Dependencies"
      ],
      art: 3,
      overviewHeading: "Leica × B&amp;O hardware restraint in <em>90 KB</em> of pure code",
      featuresHeading: "Mechanical motion philosophy &amp; interactive hardware demos",
      text: "A dark obsidian and brushed-titanium product landing page inspired by precision audio and camera hardware. Rejects generic fade-in scroll clichés in favor of tactile, mechanical motion—matrix LED waves, a live vernier depth rail, sliding selector detents, and interactive keystroke, layer, and panic-circuit demos—all in a single 90 KB file.",
      results: [
        ["90 KB", "Complete site bundle", "Entire 9-band interactive site, CSS, canvas LED matrix, and mechanical demos in one ultra-light HTML file."],
        ["0 Blur", "Strictly GPU motion", "Zero backdrop-filter, zero SVG noise, zero pointermove jank—strictly GPU transform & opacity for locked 60fps."],
        ["9 Bands", "Vernier depth rail", "Precision 01–09 vernier scrollbar indicator tracking Setup, Macros, Layers, Profiles, HUDs, Safety & Architecture."]
      ],
      galleries: [
        {
          id: "cover",
          label: "Hero",
          slides: [
            { img: WEB_IMG + "second_keyboard_site.webp", portal: "Live Website", title: "Second Keyboard Hardware Luxury Hero", caption: "Obsidian & brushed titanium hero with Schibsted Grotesk, Newsreader italic, live Engine Status block, and 01–09 vernier depth rail" }
          ]
        }
      ],
      features: [
        {
          idx: "01",
          tag: "Hardware Aesthetic",
          title: "Obsidian & Brushed Titanium Visual System",
          desc: "Models physical studio hardware rather than flat web cards, using hairline titanium seams and crisp telemetry blocks.",
          points: [
            "Deep obsidian surfaces (#050608 → #1C202C) accented with warm brushed titanium (#DFD3BC) and electric indigo (#6B74FF)",
            "Editorial triad pairing Schibsted Grotesk display sans, Newsreader italic serif, and IBM Plex Mono telemetry",
            "Sculpted 1px titanium gradient section seams and high-contrast solid legibility with zero murky blur"
          ],
          metricLabel: "Palette",
          metricVal: "Obsidian × Titanium"
        },
        {
          idx: "02",
          tag: "Mechanical Motion",
          title: "Vernier Depth Rail, LED Matrix Waves & Selector Detents",
          desc: "Every animation mirrors real switch actuation and signal flow rather than generic opacity fades.",
          points: [
            "Right-edge 01–09 vernier depth rail tracks scroll position cleanly across all 9 hardware architecture bands",
            "Custom canvas matrix LED waves, sliding segmented-control detents, and synced Win32 pipeline signal animations",
            "Custom mechanical easing curve cubic-bezier(.22, 1, .36, 1) tuned for crisp tactile feedback"
          ],
          metricLabel: "Philosophy",
          metricVal: "Hardware-Authentic Motion"
        },
        {
          idx: "03",
          tag: "Interactive Demos",
          title: "Live Keystroke Actuation, 4-Layer Switcher & Panic Demo",
          desc: "Turns technical Win32 concepts into hands-on browser demonstrations anyone can click and understand instantly.",
          points: [
            "Interactive 2-step hardware lock wizard, 13 macro action explorer, and 4-layer keycap matrix switcher",
            "Live HUD overlay preview and interactive Panic Circuit-Breaker simulation illustrating anti-lockout safety",
            "Every interactive control is keyboard-accessible with clear titanium focus rings"
          ],
          metricLabel: "Demos",
          metricVal: "Interactive Keymap & HUD"
        },
        {
          idx: "04",
          tag: "60fps Engineering",
          title: "Zero-Bloat GPU-Only Performance Discipline",
          desc: "Engineered from line 1 to stay rock-solid at 60fps even on integrated graphics and mobile browsers.",
          points: [
            "Zero backdrop-filter, zero SVG turbulence noise, zero pointermove listeners, and zero scroll layout thrashing",
            "Entire HTML, CSS, and interactive JavaScript ships in just 90.4 KB with zero build or framework overhead",
            "Test the live site in Desktop, Tablet, and Mobile viewports below or open fullscreen in a dedicated tab"
          ],
          metricLabel: "Footprint",
          metricVal: "90.4 KB · GPU Only"
        }
      ],
      security: null
    }
  ];

  /* ==========================================================================
     1. SPLIT-CHARACTER 3D KINETIC TYPOGRAPHY ENGINE
     ========================================================================== */
  function splitTextIntoChars(el, startIdx) {
    if (!el || reduce) return startIdx || 0;
    var idx = startIdx || 0;
    var fullText = el.textContent.replace(/\s+/g, " ").trim();
    if (!el.getAttribute("aria-label") && fullText) el.setAttribute("aria-label", fullText);

    function walk(node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        var tokens = node.nodeValue.split(/(\s+)/);
        for (var i = 0; i < tokens.length; i++) {
          var tok = tokens[i];
          if (!tok) continue;
          if (/^\s+$/.test(tok)) {
            frag.appendChild(document.createTextNode(" "));
          } else {
            var word = document.createElement("span");
            word.className = "split-word";
            word.setAttribute("aria-hidden", "true");
            for (var j = 0; j < tok.length; j++) {
              var mask = document.createElement("span");
              mask.className = "split-mask";
              var ch = document.createElement("span");
              ch.className = "split-char";
              ch.style.setProperty("--ci", String(idx++));
              ch.textContent = tok[j];
              mask.appendChild(ch);
              word.appendChild(mask);
            }
            frag.appendChild(word);
          }
        }
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        var children = Array.prototype.slice.call(node.childNodes);
        for (var c = 0; c < children.length; c++) walk(children[c]);
      }
    }
    walk(el);
    return idx;
  }

  if (!reduce) {
    var heroIdx = 0;
    $$(".hero .display .line > span").forEach(function (span) {
      heroIdx = splitTextIntoChars(span, heroIdx);
    });
    $$(".sec-head h2, .big").forEach(function (h) {
      splitTextIntoChars(h, 0);
    });
  }

  /* ==========================================================================
     2. SVG SILK-WAVE MORPHING ENGINE
     ========================================================================== */
  function wavePathVertical(p, mode) {
    var e = easeInOut(clamp(p, 0, 1));
    var belly = Math.sin(clamp(p, 0, 1) * Math.PI) * 34;
    var yEdge, yCtrl;

    if (mode === "enter-up") {
      yEdge = 100 * (1 - e);
      yCtrl = Math.max(0, yEdge - belly);
      return "M 0 100 L 100 100 L 100 " + yEdge.toFixed(2) + " Q 50 " + yCtrl.toFixed(2) + " 0 " + yEdge.toFixed(2) + " Z";
    }
    if (mode === "exit-up") {
      yEdge = 100 * (1 - e);
      yCtrl = Math.max(0, yEdge - belly);
      return "M 0 0 L 100 0 L 100 " + yEdge.toFixed(2) + " Q 50 " + yCtrl.toFixed(2) + " 0 " + yEdge.toFixed(2) + " Z";
    }
    if (mode === "enter-down") {
      yEdge = 100 * e;
      yCtrl = Math.min(100, yEdge + belly);
      return "M 0 0 L 100 0 L 100 " + yEdge.toFixed(2) + " Q 50 " + yCtrl.toFixed(2) + " 0 " + yEdge.toFixed(2) + " Z";
    }
    yEdge = 100 * e;
    yCtrl = Math.min(100, yEdge + belly);
    return "M 0 100 L 100 100 L 100 " + yEdge.toFixed(2) + " Q 50 " + yCtrl.toFixed(2) + " 0 " + yEdge.toFixed(2) + " Z";
  }

  function wavePathHorizontal(p, mode) {
    var e = easeInOut(clamp(p, 0, 1));
    var belly = Math.sin(clamp(p, 0, 1) * Math.PI) * 28;
    var xEdge, xCtrl;

    if (mode === "enter-left") {
      xEdge = 100 * (1 - e);
      xCtrl = Math.max(0, xEdge - belly);
      return "M 100 0 L 100 100 L " + xEdge.toFixed(2) + " 100 Q " + xCtrl.toFixed(2) + " 50 " + xEdge.toFixed(2) + " 0 Z";
    }
    if (mode === "exit-left") {
      xEdge = 100 * (1 - e);
      xCtrl = Math.max(0, xEdge - belly);
      return "M 0 0 L 0 100 L " + xEdge.toFixed(2) + " 100 Q " + xCtrl.toFixed(2) + " 50 " + xEdge.toFixed(2) + " 0 Z";
    }
    if (mode === "enter-right") {
      xEdge = 100 * e;
      xCtrl = Math.min(100, xEdge + belly);
      return "M 0 0 L 0 100 L " + xEdge.toFixed(2) + " 100 Q " + xCtrl.toFixed(2) + " 50 " + xEdge.toFixed(2) + " 0 Z";
    }
    xEdge = 100 * e;
    xCtrl = Math.min(100, xEdge + belly);
    return "M 100 0 L 100 100 L " + xEdge.toFixed(2) + " 100 Q " + xCtrl.toFixed(2) + " 50 " + xEdge.toFixed(2) + " 0 Z";
  }

  function runWave(duration, onFrame) {
    return new Promise(function (resolve) {
      var t0 = performance.now();
      (function tick(now) {
        var p = Math.min(1, (now - t0) / duration);
        onFrame(p);
        if (p < 1) requestAnimationFrame(tick);
        else resolve();
      })(t0);
    });
  }

  /* ==========================================================================
     3. CINEMATIC SVG SILK-WAVE PRELOADER
     ========================================================================== */
  var loader = $(".loader");
  var introDone = false;
  function ready() { root.classList.add("ready"); }

  async function intro() {
    if (!loader || reduce || root.classList.contains("nol")) { ready(); introDone = true; return; }
    root.style.overflow = "hidden";
    var lc = $(".ld-count"), lb = $(".ld-bar i"), arc = $(".ld-seal .arc"), stage = $("#ldStage");
    var ui = $(".loader-ui"), wavePath = $(".loader-wave path"), gridLines = $(".loader-grid-lines");
    var t0 = performance.now(), D = 1350, skipped = false;
    var stages = ["Preparing canvas", "Tuning motion curves", "Entering"];
    var lastStage = 0;

    function skip() { skipped = true; }
    loader.addEventListener("click", skip, { once: true });

    await new Promise(function (res) {
      (function f(now) {
        var p = skipped ? 1 : Math.min(1, (now - t0) / D);
        var e = easeInOut(p);
        lc.textContent = String(Math.round(e * 100)).padStart(3, "0");
        lb.style.transform = "scaleX(" + e.toFixed(4) + ")";
        if (arc) arc.style.strokeDashoffset = (289 * (1 - e)).toFixed(1);
        var si = p < 0.4 ? 0 : p < 0.82 ? 1 : 2;
        if (si !== lastStage && stage) { lastStage = si; stage.textContent = stages[si]; }
        if (p < 1) requestAnimationFrame(f); else res();
      })(t0);
    });

    var uiOut = ui.animate([
      { opacity: 1, transform: "translate3d(0,0,0)" },
      { opacity: 0, transform: "translate3d(0,-34px,0)" }
    ], { duration: 420, easing: EASE, fill: "forwards" });
    if (gridLines) {
      gridLines.animate([{ opacity: .22 }, { opacity: 0 }], { duration: 360, fill: "forwards" });
    }
    await sleep(140);

    var appIn = app.animate([
      { transform: "scale(1.045) translate3d(0,32px,0)" },
      { transform: "scale(1) translate3d(0,0,0)" }
    ], { duration: 1200, delay: 80, easing: EASE_EXPO, fill: "both" });

    setTimeout(ready, 240);
    await runWave(980, function (p) {
      if (wavePath) wavePath.setAttribute("d", wavePathVertical(p, "exit-up"));
    });

    await uiOut.finished;
    loader.hidden = true;
    root.style.overflow = "";
    await appIn.finished;
    appIn.cancel();
    introDone = true;
    measureLayout();
  }

  /* ==========================================================================
     4. SCROLL REVEAL & COUNTERS
     ========================================================================== */
  var counts = $$(".count");
  var cio = null;
  function runCount(el) {
    var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || "0", 10), t0 = performance.now(), D = 1650;
    (function f(now) {
      var p = Math.min(1, (now - t0) / D), e = easeOutQuart(p);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }
  var rio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.remove("pre");
        if (e.target.id === "wordmark") {
          setTimeout(function () { e.target.classList.add("settled"); }, 1650);
        }
        rio.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });

  if (!reduce) {
    $$(".rv").forEach(function (el) {
      if (el.getBoundingClientRect().top > innerHeight * 0.92) { el.classList.add("pre"); rio.observe(el); }
      else if (el.id === "wordmark") { el.classList.add("settled"); }
    });
    cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.55 });
    counts.forEach(function (el) {
      if (el.getBoundingClientRect().top > innerHeight * 0.9) {
        el.textContent = (0).toFixed(parseInt(el.dataset.dec || "0", 10));
        cio.observe(el);
      }
    });
  }

  /* ==========================================================================
     5. INTERACTIVE FOOTER WORDMARK
     ========================================================================== */
  var wm = $("#wordmark"), wmChars = [], wmCenters = [];
  if (wm && !reduce) {
    var txt = wm.dataset.text, html = "";
    for (var i = 0; i < txt.length; i++) {
      html += txt[i] === " " ? '<span class="sp"></span>' : '<span class="cw"><span class="ch" style="--k:' + i + '">' + txt[i] + "</span></span>";
    }
    wm.innerHTML = html;
    wmChars = $$(".ch", wm);
    if (fine) {
      wm.addEventListener("pointerenter", function () {
        wmCenters = wmChars.map(function (ch) {
          var r = ch.getBoundingClientRect();
          return r.left + r.width / 2;
        });
      });
      wm.addEventListener("pointermove", function (e) {
        if (!wm.classList.contains("settled") || !wmCenters.length) return;
        for (var k = 0; k < wmChars.length; k++) {
          var dist = Math.abs(e.clientX - wmCenters[k]);
          var lift = Math.max(0, 1 - dist / 165);
          var y = (-lift * lift * 20).toFixed(1);
          wmChars[k].style.transform = lift > 0.02 ? "translate3d(0," + y + "px,0)" : "";
          wmChars[k].style.color = lift > 0.5 ? "var(--clay)" : "";
        }
      });
      wm.addEventListener("pointerleave", function () {
        for (var k = 0; k < wmChars.length; k++) {
          wmChars[k].style.transform = "";
          wmChars[k].style.color = "";
        }
      });
    }
  }

  /* ==========================================================================
     6. CACHED LAYOUT GEOMETRY (ZERO PER-FRAME LAYOUT THRASHING)
     ========================================================================== */
  var navLinks = $(".nav-links"), ind = $(".nav-ind");
  var navAnchors = $$("a", navLinks);
  var secIds = ["work", "about", "contact"];
  var secEls = secIds.map(function (id) { return document.getElementById(id); });
  var aboutSec = $("#about");
  var stmt = $("#statement"), words = [];
  var archEl = $("#arch");
  var artWraps = $$(".art-wrap"), artEls = $$(".art-wrap .art");
  var cv = $("#flow"), fx = cv.getContext("2d");

  var layout = {
    vh: innerHeight,
    vw: innerWidth,
    maxScroll: 1,
    secs: [],
    aboutTop: 0,
    aboutBottom: 0,
    stmtTop: 0,
    stmtH: 1,
    archTop: 0,
    archH: 1,
    arts: [],
    cvLeft: 0,
    cvTop: 0
  };

  function docRect(el) {
    if (!el) return { top: 0, bottom: 0, height: 1, left: 0 };
    var r = el.getBoundingClientRect();
    var sy = scrollY;
    return { top: r.top + sy, bottom: r.bottom + sy, height: Math.max(1, r.height), left: r.left };
  }

  function measureLayout() {
    /* Temporarily clear band-portal transform so cached coordinates are exact */
    var prevT = aboutSec ? aboutSec.style.transform : "";
    if (aboutSec && prevT) aboutSec.style.transform = "";

    layout.vh = innerHeight;
    layout.vw = innerWidth;
    layout.maxScroll = Math.max(1, root.scrollHeight - innerHeight);
    layout.secs = secEls.map(function (el, idx) {
      var dr = docRect(el);
      return { id: secIds[idx], top: dr.top, bottom: dr.bottom };
    });
    var ar = docRect(aboutSec);
    layout.aboutTop = ar.top;
    layout.aboutBottom = ar.bottom;

    var sr = docRect(stmt);
    layout.stmtTop = sr.top;
    layout.stmtH = sr.height;

    var archR = docRect(archEl);
    layout.archTop = archR.top;
    layout.archH = archR.height;

    layout.arts = artWraps.map(function (el) {
      var dr = docRect(el);
      return { top: dr.top, bottom: dr.bottom, height: dr.height };
    });

    var cvR = docRect(cv);
    layout.cvLeft = cvR.left;
    layout.cvTop = cvR.top;

    if (aboutSec && prevT) aboutSec.style.transform = prevT;
  }

  /* ==========================================================================
     7. SCROLL-LINKED STATEMENT WORD ILLUMINATION (ZERO REFLOW)
     ========================================================================== */
  if (stmt && !reduce) {
    var EM = ["visual", "craft", "solid", "architecture.", "landing", "clarity,", "security,", "speed."];
    stmt.innerHTML = stmt.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="w' + (EM.indexOf(w) > -1 ? " i" : "") + '">' + w + "</span>";
    }).join(" ");
    words = $$(".w", stmt);
    words.forEach(function (w) { w.style.opacity = 0.24; });
  }
  function updateStatement(y) {
    if (!words.length) return;
    var top = layout.stmtTop - y;
    var vh = layout.vh;
    if (top > vh * 1.1 || top + layout.stmtH < -vh * 0.2) return;
    var p = clamp((vh * 0.88 - top) / (layout.stmtH + vh * 0.16), 0, 1);
    var n = words.length;
    for (var k = 0; k < n; k++) {
      var t = clamp((p * (n + 4) - k) / 4, 0, 1);
      var o = +(0.24 + 0.76 * t).toFixed(2);
      if (words[k]._o !== o) {
        words[k]._o = o;
        words[k].style.opacity = o;
      }
    }
  }

  /* ==========================================================================
     8. ADAPTIVE FLOATING GLASS NAV & INDICATOR (ZERO REFLOW)
     ========================================================================== */
  var activeId = null, hoveredAnchor = null, lastOnDark = null, lastFrameDark = null, lastScrolled = null;

  function place(a) {
    if (!a) { ind.style.opacity = 0; return; }
    var lr = navLinks.getBoundingClientRect(), r = a.getBoundingClientRect();
    ind.style.opacity = 1;
    ind.style.width = r.width + "px";
    ind.style.transform = "translateX(" + (r.left - lr.left) + "px)";
  }
  function activeAnchor() {
    return activeId ? navAnchors.filter(function (a) { return a.getAttribute("href") === "#" + activeId; })[0] : null;
  }
  function updateActive(y) {
    var mid = layout.vh * 0.48, found = null;
    for (var s = 0; s < layout.secs.length; s++) {
      var st = layout.secs[s].top - y;
      var sb = layout.secs[s].bottom - y;
      if (st <= mid && sb > mid) { found = layout.secs[s].id; break; }
    }
    if (found !== activeId) {
      activeId = found;
      if (!hoveredAnchor) place(activeAnchor());
    }
    var aTop = layout.aboutTop - y;
    var aBot = layout.aboutBottom - y;
    var onDark = aTop < 64 && aBot > 44;
    if (onDark !== lastOnDark) { lastOnDark = onDark; nav.classList.toggle("on-dark", onDark); }

    var frameDark = aTop < layout.vh * 0.5 && aBot > layout.vh * 0.5;
    if (frameDark !== lastFrameDark) { lastFrameDark = frameDark; frameEl.classList.toggle("on-dark", frameDark); }

    var isScrolled = y > 40;
    if (isScrolled !== lastScrolled) { lastScrolled = isScrolled; nav.classList.toggle("scrolled", isScrolled); }
  }
  navAnchors.forEach(function (a) {
    a.addEventListener("pointerenter", function () { hoveredAnchor = a; place(a); });
  });
  navLinks.addEventListener("pointerleave", function () { hoveredAnchor = null; place(activeAnchor()); });

  /* ==========================================================================
     9. NON-INTRUSIVE DESKTOP MOMENTUM SCROLL ENGINE
     ========================================================================== */
  var wheelActive = false, wheelTarget = scrollY, wheelCurr = scrollY;
  function stopInertia() {
    wheelActive = false;
    wheelTarget = scrollY;
    wheelCurr = scrollY;
  }
  if (fine && !reduce) {
    addEventListener("wheel", function (e) {
      if (perfLite || e.ctrlKey || current >= 0 || moving || root.style.overflow === "hidden") return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!wheelActive) { wheelCurr = scrollY; wheelTarget = scrollY; wheelActive = true; }
      var mult = e.deltaMode === 1 ? 36 : (e.deltaMode === 2 ? layout.vh : 1);
      wheelTarget = clamp(wheelTarget + e.deltaY * mult * 0.95, 0, layout.maxScroll);
    }, { passive: false });
    addEventListener("mousedown", stopInertia, { passive: true });
    addEventListener("keydown", stopInertia, { passive: true });
    addEventListener("touchstart", stopInertia, { passive: true });
  }

  /* ==========================================================================
     10. SIGNATURE DUAL-LAYER SVG SILK-WAVE PAGE TRANSITION
     ========================================================================== */
  var wCurtain = $("#waveCurtain");
  var wBack = $(".wave-back", wCurtain);
  var wFront = $(".wave-front", wCurtain);
  var wSheen = $(".wave-sheen", wCurtain);
  var wEyebrow = $(".wave-eyebrow span", wCurtain);
  var wTitle = $(".wave-title", wCurtain);
  var wRule = $(".wave-rule", wCurtain);
  var moving = false;

  function buildCurtainTitle(text) {
    wTitle.innerHTML = "";
    var chars = [];
    for (var i = 0; i < text.length; i++) {
      var wrap = document.createElement("span");
      wrap.className = "wc-wrap";
      var ch = document.createElement("span");
      ch.className = "wc";
      ch.textContent = text[i] === " " ? "\u00A0" : text[i];
      wrap.appendChild(ch);
      wTitle.appendChild(wrap);
      chars.push(ch);
    }
    return chars;
  }

  async function go(href, name, chapter) {
    if (moving) return;
    stopInertia();
    measureLayout();
    var targetY = 0;
    if (href !== "#top") {
      var id = href.replace(/^#/, "");
      for (var s = 0; s < layout.secs.length; s++) {
        if (layout.secs[s].id === id) { targetY = Math.max(0, Math.round(layout.secs[s].top)); break; }
      }
    }
    var goingDown = targetY >= scrollY - 8;

    var jump = function () {
      scrollTo({ top: targetY, behavior: "instant" });
      stopInertia();
    };
    if (reduce) { jump(); updateActive(scrollY); return; }

    moving = true;
    if (cur) { cur.classList.remove("view", "big"); curDot.classList.remove("hide"); }
    wEyebrow.textContent = chapter || "Section";
    var titleChars = buildCurtainTitle(name || "Index");
    wCurtain.classList.add("on");
    wCurtain.classList.remove("covered");

    var enterMode = goingDown ? "enter-up" : "enter-down";
    var exitMode = goingDown ? "exit-up" : "exit-down";
    var pageOutY = goingDown ? "-34px" : "34px";
    var pageInY = goingDown ? "38px" : "-38px";

    var appOut = app.animate([
      { transform: "perspective(1400px) scale(1) translate3d(0,0,0)", opacity: 1 },
      { transform: "perspective(1400px) scale(.962) translate3d(0," + pageOutY + ",0)", opacity: .72 }
    ], { duration: 720, easing: EASE, fill: "forwards" });

    var waveInPromise = runWave(820, function (p) {
      var pBack = clamp(p * 1.12, 0, 1);
      var pFront = clamp((p - 0.06) / 0.94, 0, 1);
      wBack.setAttribute("d", wavePathVertical(pBack, enterMode));
      wFront.setAttribute("d", wavePathVertical(pFront, enterMode));
    });

    var ebIn = wEyebrow.animate([
      { opacity: 0, transform: "translateY(115%)" },
      { opacity: 1, transform: "translateY(0)" }
    ], { duration: 540, delay: 340, easing: EASE_OUT, fill: "forwards" });

    var chIns = titleChars.map(function (ch, idx) {
      return ch.animate([
        { opacity: 0, transform: "translate3d(0,115%,0) rotateX(-60deg)" },
        { opacity: 1, transform: "translate3d(0,0,0) rotateX(0deg)" }
      ], { duration: 680, delay: 360 + idx * 36, easing: EASE_EXPO, fill: "forwards" });
    });

    var rlIn = wRule.animate([
      { opacity: 0, transform: "scaleX(0)" },
      { opacity: 1, transform: "scaleX(1)" }
    ], { duration: 640, delay: 440, easing: EASE_EXPO, fill: "forwards" });

    var sheenAnim = wSheen.animate([
      { transform: "translateX(-110%)" },
      { transform: "translateX(110%)" }
    ], { duration: 1100, delay: 320, easing: EASE_OUT, fill: "forwards" });

    await waveInPromise;
    wCurtain.classList.add("covered");
    appOut.cancel();
    jump();
    var ny = scrollY;
    updateScrollChoreography(ny);
    updateActive(ny);
    updateStatement(ny);
    await sleep(360);

    wCurtain.classList.remove("covered");
    wEyebrow.animate([{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-115%)" }], { duration: 300, easing: EASE, fill: "forwards" });
    titleChars.forEach(function (ch, idx) {
      ch.animate([
        { opacity: 1, transform: "translate3d(0,0,0) rotateX(0deg)" },
        { opacity: 0, transform: "translate3d(0,-105%,0) rotateX(36deg)" }
      ], { duration: 360, delay: idx * 20, easing: EASE, fill: "forwards" });
    });
    wRule.animate([{ opacity: 1, transform: "scaleX(1)" }, { opacity: 0, transform: "scaleX(0)" }], { duration: 280, easing: EASE, fill: "forwards" });
    await sleep(160);

    var appIn = app.animate([
      { transform: "perspective(1400px) scale(1.032) translate3d(0," + pageInY + ",0)", opacity: .82 },
      { transform: "perspective(1400px) scale(1) translate3d(0,0,0)", opacity: 1 }
    ], { duration: 1020, delay: 70, easing: EASE_EXPO, fill: "both" });

    await runWave(840, function (p) {
      var pFront = clamp(p * 1.08, 0, 1);
      var pBack = clamp((p - 0.05) / 0.95, 0, 1);
      wFront.setAttribute("d", wavePathVertical(pFront, exitMode));
      wBack.setAttribute("d", wavePathVertical(pBack, exitMode));
    });

    wCurtain.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    wCurtain.classList.remove("on");
    await appIn.finished;
    appIn.cancel();
    ebIn.cancel(); rlIn.cancel(); sheenAnim.cancel();
    chIns.forEach(function (a) { a.cancel(); });
    updateActive(scrollY);
    moving = false;
  }

  $$("[data-nav]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      go(a.getAttribute("href"), a.getAttribute("data-label") || "", a.getAttribute("data-chapter") || "");
    });
  });

  /* ==========================================================================
     11. FLIP CASE-STUDY MONOGRAPH, PORTAL GALLERY & FULLSCREEN LIGHTBOX
     ========================================================================== */
  var dlg = $(".dlg"), dlgIn = $(".dlg-in"), dlgBackdrop = $("#dlgBackdrop");
  var dlgWipe = $("#dlgWipe"), dlgWipePath = $("path", dlgWipe);
  var lightbox = $("#lightbox"), lbFrame = $("#lightboxFrame"), lbCap = $("#lightboxCap"), lbCount = $("#lightboxCount");
  var lbPrev = $("#lbPrev"), lbNext = $("#lbNext"), lbCloseBtn = $("#closeLightboxBtn");
  var acrTip = $("#acrTip"), acrCode = $("#acrCode"), acrCat = $("#acrCat"), acrFull = $("#acrFull"), acrDesc = $("#acrDesc");

  /* ---------- Developer Acronym Glossary (Carvie Editorial Gloss) ---------- */
  var ACRONYMS = {
    "BSIS": { cat: "Academic", full: "Bachelor of Science in Information Systems", desc: "Four-year degree focused on designing, engineering, and governing enterprise business systems." },
    "RBAC": { cat: "Security", full: "Role-Based Access Control", desc: "Restricts every route and dashboard strictly to a user's assigned role (Admin, Registrar, Finance, or Parent)." },
    "2FA": { cat: "Security", full: "Two-Factor Authentication", desc: "Requires a second independent verification step after password validation before opening a session." },
    "OTP": { cat: "Security", full: "One-Time Password", desc: "Single-use 6-digit verification code that expires automatically after 5 minutes." },
    "CRUD": { cat: "Engineering", full: "Create, Read, Update, Delete", desc: "Complete data lifecycle operations for managing students, fees, invoices, documents, and users." },
    "IDOR": { cat: "Security", full: "Insecure Direct Object Reference", desc: "Access-control vulnerability prevented here by verifying parent-to-child ownership on every document request." },
    "SPA": { cat: "Architecture", full: "Single-Page Application", desc: "Navigates smoothly between views without full browser page reloads while keeping server-side Laravel state." },
    "MVC": { cat: "Architecture", full: "Model-View-Controller", desc: "Separates database models, controller business logic, and React presentation views cleanly." },
    "SSR": { cat: "Rendering", full: "Server-Side Rendering", desc: "Pre-renders HTML on the server before sending it to the browser for faster initial paint and SEO." },
    "SQL": { cat: "Database", full: "Structured Query Language", desc: "Relational database schema and transactional queries backing all 20 migrations and 15 models." },
    "LRN": { cat: "Education", full: "Learner Reference Number", desc: "Official 12-digit Philippine DepEd unique identifier assigned to every basic education student." },
    "TID": { cat: "Admissions", full: "Temporary Student Identifier", desc: "Auto-generated unique student enrollment reference (TID-XXXXXX) issued upon new registration." },
    "CSPRNG": { cat: "Cryptography", full: "Cryptographically Secure Pseudo-Random Number Generator", desc: "PHP's random_int() generator producing unpredictable 6-digit OTPs resistant to guessing." },
    "TTL": { cat: "Security", full: "Time-To-Live", desc: "Automatic expiration window (5 minutes) after which cached 2FA verification codes become invalid." },
    "ACID": { cat: "Database", full: "Atomicity, Consistency, Isolation, Durability", desc: "Database transaction guarantees ensuring multi-table approvals and payments never commit half-finished." },
    "CSRF": { cat: "Web Security", full: "Cross-Site Request Forgery", desc: "Attack blocked by Laravel's per-session cryptographic tokens validated on every state-changing request." },
    "SQLi": { cat: "Web Security", full: "SQL Injection", desc: "Database injection attack prevented by Eloquent ORM parameterized prepared statements." },
    "XSS": { cat: "Web Security", full: "Cross-Site Scripting", desc: "Script injection attack mitigated by React JSX automatic output escaping across all views." },
    "KPIs": { cat: "Analytics", full: "Key Performance Indicators", desc: "Executive metrics tracking enrollment totals, document compliance rate, revenue, and collection efficiency." },
    "KPI": { cat: "Analytics", full: "Key Performance Indicator", desc: "Quantifiable operational metric surfaced on Admin, Registrar, and Finance dashboards." },
    "SecOps": { cat: "Governance", full: "Security Operations", desc: "Real-time monitoring of login attempts, unauthorized route probes, and user audit activity." },
    "PDO": { cat: "Database", full: "PHP Data Objects", desc: "Database abstraction layer executing prepared SQL statements safely across MySQL/SQLite." },
    "UI": { cat: "Interface", full: "User Interface", desc: "Accessible, composable visual components built with Tailwind CSS v4, shadcn/ui, and Radix primitives." },
    "PHP": { cat: "Backend", full: "PHP: Hypertext Preprocessor", desc: "Server-side scripting language (v8.2+) powering Laravel 12 controllers, models, and security middleware." },
    "API": { cat: "Integration", full: "Application Programming Interface", desc: "Structured programmatic interface connecting client views, services, and external providers." },
    "PCI": { cat: "Compliance", full: "Payment Card Industry Standard", desc: "Security standard governing how cardholder payment data is isolated and processed." },
    "PCI-DSS": { cat: "Compliance", full: "Payment Card Industry Data Security Standard", desc: "Compliance framework satisfied by delegating card capture to hosted payment checkouts." },
    "LCP": { cat: "Performance", full: "Largest Contentful Paint", desc: "Core Web Vital measuring how quickly the primary visible content renders on screen." },
    "WCAG": { cat: "Accessibility", full: "Web Content Accessibility Guidelines", desc: "International accessibility standard ensuring readable contrast, focus states, and keyboard usability." },
    "IP": { cat: "Networking", full: "Internet Protocol Address", desc: "Network address assigned to approved workstations (IPv4/IPv6) or logged alongside audit security events." },
    "SPCWD": { cat: "Organization", full: "San Pablo City Water District", desc: "Government water utility in Laguna where this internal IT ticketing platform was engineered during OJT." },
    "OJT": { cat: "Experience", full: "On-the-Job Training", desc: "Supervised industry internship (Feb 09 – May 2026) building real production systems with the SPCWD IT team." },
    "ITSM": { cat: "Domain", full: "IT Service Management", desc: "Structured discipline governing helpdesk service requests, supervisor approvals, repair log books, and SLA tracking." },
    "SLA": { cat: "Operations", full: "Service Level Agreement", desc: "Target turnaround window tracked via date_needed urgency buckets (Overdue, Due Today, Due Soon)." },
    "PJAX": { cat: "Navigation", full: "PushState + AJAX", desc: "Custom client-side navigation engine (X-PJAX + DOMParser) delivering instant SPA-like transitions on server-rendered Blade views." },
    "SSE": { cat: "Real-Time", full: "Server-Sent Events", desc: "Unidirectional HTTP event stream (text/event-stream) pushing live ticket notifications over unbuffered Nginx connections." },
    "AJAX": { cat: "Networking", full: "Asynchronous JavaScript and XML", desc: "Background JSON/HTTP polling powering live approval tables, notification drawers, and inline status updates." },
    "OOXML": { cat: "Exports", full: "Office Open XML", desc: "Standard .xlsx archive structure patched directly via ZipArchive & DOMXPath to highlight checkboxes inside official forms." },
    "LAN": { cat: "Networking", full: "Local Area Network", desc: "Internal office network access tracked separately from external Internet requests in the Network Log Book." },
    "PHP-FPM": { cat: "Server", full: "PHP FastCGI Process Manager", desc: "High-performance PHP process pool paired behind Nginx (fastcgi_buffering off) for responsive concurrent requests." },
    "ORM": { cat: "Database", full: "Object-Relational Mapping", desc: "Laravel Eloquent layer mapping relational MySQL tables to clean PHP models with parameterized queries." },
    "BOM": { cat: "Encoding", full: "Byte Order Mark", desc: "UTF-8 header bytes prepended to fallback CSV exports so Microsoft Excel renders characters cleanly." },
    "CSV": { cat: "Exports", full: "Comma-Separated Values", desc: "Portable tabular spreadsheet format provided as an automatic fallback when PhpSpreadsheet is absent." },
    "UUID": { cat: "Security", full: "Universally Unique Identifier", desc: "Random Str::uuid() filenames preventing export collisions before automatic post-download deletion." },
    "HTTP": { cat: "Protocol", full: "Hypertext Transfer Protocol", desc: "Web request/response protocol enforcing status codes like HTTP 403 Forbidden for unauthorized role access." },
    "POS": { cat: "Domain", full: "Point of Sale", desc: "Retail checkout, shift reconciliation, receipt printing, and inventory software operating directly at store counters." },
    "AOT": { cat: "Compilation", full: "Ahead-of-Time Compilation", desc: "Compiles Dart/Flutter code directly to native ARM64 Android and x64 Windows machine binaries for instant startup." },
    "DAO": { cat: "Database", full: "Data Access Object", desc: "Strongly typed Drift SQLite query module encapsulating table reads, writes, and reactive stream subscriptions." },
    "DAOs": { cat: "Database", full: "Data Access Objects", desc: "16 modular Drift SQLite query classes powering offline POS transactions, inventory, shifts, payroll, and sync." },
    "BaaS": { cat: "Cloud", full: "Backend-as-a-Service", desc: "Managed cloud infrastructure (Supabase) providing PostgreSQL storage, authentication, RPCs, and Realtime sync." },
    "RLS": { cat: "Database Security", full: "Row-Level Security", desc: "PostgreSQL policies enforcing tenant isolation at the database engine layer so stores can never read another tenant's rows." },
    "RPC": { cat: "Cloud API", full: "Remote Procedure Call", desc: "Server-side PostgreSQL functions executed securely for sensitive operations like license activation and validation." },
    "PBKDF2": { cat: "Cryptography", full: "Password-Based Key Derivation Function 2", desc: "Key-stretching algorithm (PBKDF2-HMAC-SHA256) with unique random salts that slows down offline PIN brute-force attacks." },
    "HMAC": { cat: "Cryptography", full: "Hash-Based Message Authentication Code", desc: "Keyed cryptographic signature authenticating payloads and offline Pro license keys against tampering." },
    "AES-256-GCM": { cat: "Cryptography", full: "Advanced Encryption Standard (256-bit Galois/Counter Mode)", desc: "Authenticated encryption protecting TOTP 2FA secrets and sensitive portal credentials at rest." },
    "HIBP": { cat: "Security", full: "Have I Been Pwned", desc: "Breach-password check queried using 5-character SHA-1 k-anonymity prefixes so plaintext passwords never leave the app." },
    "TOTP": { cat: "Security", full: "Time-Based One-Time Password", desc: "RFC 6238 authenticator-app 2FA code (Google Authenticator / Authy) protecting the PHP license administration portal." },
    "ESC/POS": { cat: "Hardware", full: "Epson Standard Code for Point of Sale", desc: "Industry-standard thermal receipt printer command language controlling text formatting, paper cuts, and cash drawer kicks." },
    "SPP": { cat: "Hardware", full: "Bluetooth Serial Port Profile", desc: "Native Android Bluetooth RFCOMM socket profile used to stream raw ESC/POS bytes to wireless 58mm/80mm thermal printers." },
    "OTG": { cat: "Hardware", full: "USB On-The-Go", desc: "Direct Android USB host mode allowing tablets and phones to drive wired USB thermal receipt printers and barcode scanners." },
    "OTA": { cat: "Deployment", full: "Over-the-Air Update", desc: "In-app update mechanism pulling signed releases from GitHub Releases and verifying APK certificates before installation." },
    "SKU": { cat: "Inventory", full: "Stock Keeping Unit", desc: "Unique catalog identifier tracking individual products, size variants, unit costs, and per-branch stock levels." },
    "SKUs": { cat: "Inventory", full: "Stock Keeping Units", desc: "Distinct catalog items and product variants tracked across multi-branch inventory and purchase orders." },
    "COGS": { cat: "Finance", full: "Cost of Goods Sold", desc: "Direct product unit cost deducted from net sales to calculate real-time Gross Profit and Net Profit margins." },
    "P&L": { cat: "Finance", full: "Profit and Loss Statement", desc: "Owner financial summary breaking down Net Sales, COGS, Gross Profit, Store Expenses, VAT, and Net Margin." },
    "AOV": { cat: "Analytics", full: "Average Order Value", desc: "Mean revenue per completed receipt, tracked alongside total receipts and daily profit breakdowns." },
    "VAT": { cat: "Tax", full: "Value-Added Tax", desc: "Philippine 12% sales tax computed automatically on receipts, with statutory exemptions for Senior Citizen/PWD grants." },
    "PO": { cat: "Supply Chain", full: "Purchase Order", desc: "Formal supplier restock order tracking ordered quantities, partial deliveries, and received unit costs." },
    "POs": { cat: "Supply Chain", full: "Purchase Orders", desc: "Supplier restock orders generated manually or via one-tap Auto-Reorder from low-stock inventory alerts." },
    "PWD": { cat: "Compliance", full: "Persons with Disability", desc: "Philippine statutory discount and VAT-exemption category supported natively at the POS checkout terminal." },
    "BIR": { cat: "Compliance", full: "Bureau of Internal Revenue", desc: "Philippine tax authority whose VAT, Senior Citizen, and PWD receipt discount rules inform NODA POS calculations." },
    "CRM": { cat: "Domain", full: "Customer Relationship Management", desc: "Customer directory managing Bronze-to-Platinum loyalty tiers, purchase points, store credit limits, and receivables." },
    "HR": { cat: "Operations", full: "Human Resources", desc: "Built-in staff attendance timeclock, shift hours, overtime calculations, salary advances, and payroll disbursements." },
    "DDE": { cat: "Security", full: "Dynamic Data Exchange (CSV Formula Injection)", desc: "Spreadsheet attack vector mitigated by escaping leading =, +, -, and @ characters in all exported Excel/CSV cells." },
    "HSTS": { cat: "Web Security", full: "HTTP Strict Transport Security", desc: "Security header enforcing HTTPS-only connections on the companion PHP license administration portal." },
    "CSP": { cat: "Web Security", full: "Content Security Policy", desc: "Browser security policy restricting allowed script and resource origins on the license admin portal." },
    "APK": { cat: "Distribution", full: "Android Package", desc: "Compiled native Android application binary distributed directly to handheld and tablet POS registers." },
    "EXE": { cat: "Distribution", full: "Windows Executable", desc: "Compiled native Windows desktop binary linking C++ Win32 WinSpool printing and local SQLite storage." },
    "PIN": { cat: "Security", full: "Personal Identification Number", desc: "Quick cashier login code secured locally with salted PBKDF2-HMAC-SHA256 hashing and monotonic lockout protection." },
    "PINs": { cat: "Security", full: "Personal Identification Numbers", desc: "Per-staff cashier passcodes protected by salted PBKDF2 hashing and clock-tamper-resistant rate limiting." },
    "SHA-256": { cat: "Cryptography", full: "Secure Hash Algorithm 256-bit", desc: "Cryptographic digest used inside PBKDF2-HMAC-SHA256 PIN hashing and Android APK signing-certificate verification." },
    "SHA-1": { cat: "Cryptography", full: "Secure Hash Algorithm 160-bit", desc: "Hash whose 5-character prefix is used by the Have I Been Pwned k-anonymity API without revealing passwords." },
    "RFC": { cat: "Standards", full: "Request for Comments", desc: "Internet Engineering Task Force technical specification (such as RFC 6238 defining TOTP two-factor authentication)." },
    "OWASP": { cat: "Security", full: "Open Worldwide Application Security Project", desc: "Global application security foundation whose CSV injection, password, and access-control guidelines shaped hardening." },
    "DTR": { cat: "Domain", full: "Daily Time Record", desc: "Official daily attendance log tracking Morning/Afternoon clock-in and clock-out times and total worked hours." },
    "LRU": { cat: "Caching", full: "Least Recently Used", desc: "Eviction strategy powering the 1,000-entry localStorage prefetch cache for instant Prev/Next entry browsing." },
    "JSON": { cat: "Data Format", full: "JavaScript Object Notation", desc: "Lightweight structured payload format returned by internal Fetch endpoints for live tables, charts, and prefetching." },
    "PDF": { cat: "Exports", full: "Portable Document Format", desc: "Print-ready official DTR document rendered server-side via DomPDF with Philippine certification oath and signature lines." },
    "PDFs": { cat: "Exports", full: "Portable Document Format Files", desc: "Printable official DTR reports generated via DomPDF for employee and supervisor sign-off." },
    "UX": { cat: "Design", full: "User Experience", desc: "Interaction design covering instant feedback, keyboard/mobile ergonomics, zero-reload navigation, and clear reminders." },
    "CSR": { cat: "Rendering", full: "Client-Side Rendering", desc: "Interactive React view hydration via Inertia.js v2 delivering SPA transitions without full browser reloads." },
    "MIME": { cat: "Uploads", full: "Multipurpose Internet Mail Extensions", desc: "Standard content-type identifier validated against a strict allowlist (PDF, Office, images, video) on every upload." },
    "FK": { cat: "Database", full: "Foreign Key", desc: "Relational constraint linking nested folders (self-referencing parent_id), files, and owning users with cascading deletes." },
    "CI/CD": { cat: "DevOps", full: "Continuous Integration / Continuous Deployment", desc: "Automated GitHub Actions pipelines running Laravel Pint, ESLint, TypeScript checks, and Pest tests on push." },
    "DX": { cat: "Engineering", full: "Developer Experience", desc: "Typed tooling workflow combining React Compiler, Laravel Wayfinder generated TypeScript routes, and Vite 7 HMR." },
    "IPC": { cat: "Systems", full: "Inter-Process Communication", desc: "Tauri invoke commands/events between React WebView and Rust, plus Win32 Named Pipes for Discord voice control." },
    "SHM": { cat: "Systems", full: "Shared Memory", desc: "64-byte cache-line-aligned Local\\SecondKbdStudioShm atomic block shared lock-free between the Rust engine and Win32 DLL." },
    "DLL": { cat: "Windows", full: "Dynamic-Link Library", desc: "Compiled zero-allocation hook_helper_dll.dll loaded by Windows user32.dll to suppress 2nd keyboard messages cleanly." },
    "HID": { cat: "Hardware", full: "Human Interface Device", desc: "USB, Bluetooth, and 2.4GHz keyboard interfaces enumerated and grouped into physical keyboard cards by ContainerId." },
    "VID": { cat: "Hardware", full: "Vendor Identifier", desc: "Hardware manufacturer ID persisted alongside PID and ContainerId so keyboard locks survive reboots and replugs." },
    "PID": { cat: "Hardware", full: "Product Identifier", desc: "Hardware model ID paired with VID to identify specific physical keyboards stably across USB/Bluetooth sessions." },
    "COM": { cat: "Windows", full: "Component Object Model", desc: "Win32 object interface powering Smart Explorer folder toggling (IShellWindows/IWebBrowser2) and Core Audio mic mute." },
    "WinRT": { cat: "Windows", full: "Windows Runtime", desc: "Modern Windows API surface accessed from Rust for system-wide media session control (Spotify/media shuffle & repeat)." },
    "GSMTC": { cat: "Media API", full: "Global System Media Transport Controls", desc: "WinRT media playback interface enabling shuffle, repeat, and track feedback controls directly from macro keys." },
    "UIPI": { cat: "Windows Safety", full: "User Interface Privilege Isolation", desc: "Windows boundary preventing un-elevated SendInput from reaching Admin windows—detected automatically with a UAC banner." },
    "UAC": { cat: "Windows Safety", full: "User Account Control", desc: "Windows elevation prompt triggered on demand via runas when relaunching the Studio to control Administrator apps." },
    "QPC": { cat: "Timing", full: "QueryPerformanceCounter", desc: "High-resolution hardware clock bounding DLL spin-sync waits to <= 150 µs so Windows never drops the keyboard hook." },
    "HUD": { cat: "Overlay", full: "Heads-Up Display", desc: "Transparent, always-on-top, click-through Corner HUD or Cheat Sheet overlay that displays live layer/keymaps without stealing focus." },
    "HUDs": { cat: "Overlay", full: "Heads-Up Displays", desc: "Non-activating click-through Corner HUD and 5-tier Cheat Sheet windows rendered via SW_SHOWNA over any app or game." },
    "ANSI": { cat: "Keyboard", full: "American National Standards Institute Layout", desc: "Standard US mechanical keyboard layout (horizontal Enter key, wider Left Shift) supported across 5 size presets." },
    "ISO": { cat: "Keyboard", full: "International Organization for Standardization Layout", desc: "European/international mechanical keyboard layout (tall Enter key, split Left Shift) supported across 5 size presets." },
    "TKL": { cat: "Keyboard", full: "Tenkeyless (80% Form Factor)", desc: "Compact mechanical keyboard form factor keeping function and arrow clusters while removing the numeric keypad." },
    "WS": { cat: "Protocol", full: "WebSocket", desc: "Persistent local socket connection driving OBS Studio WebSocket v5 scene switching, recording, streaming, and mute macros." },
    "C-ABI": { cat: "Systems", full: "C Application Binary Interface", desc: "Stable binary calling convention used by hook_helper_dll.dll so Windows user32.dll can invoke its WH_KEYBOARD callback directly." },
    "RAM": { cat: "Memory", full: "Random-Access Memory", desc: "Volatile system memory used for transient clipboard snapshot/restore and trimmed by Low-Spec Memory Saver." },
    "GPU": { cat: "Performance", full: "Graphics Processing Unit", desc: "Hardware compositor executing CSS transform and opacity animations smoothly at 60fps without main-thread reflows." },
    "HTML5": { cat: "Web", full: "HyperText Markup Language 5", desc: "Semantic web document standard structuring accessible sections, canvas elements, and standalone landing pages." },
    "CSS3": { cat: "Web", full: "Cascading Style Sheets 3", desc: "Modern stylesheet standard powering custom properties, fluid clamp typography, responsive grids, and keyframe motion." },
    "SaaS": { cat: "Business Model", full: "Software as a Service", desc: "Cloud-hosted subscription software model contrasted here with warm editorial and hardware-inspired product design." },
    "OFL": { cat: "Licensing", full: "SIL Open Font License", desc: "Permissive open-source typography license allowing Cormorant Garamond and Manrope to be bundled cleanly offline." },
    "LED": { cat: "Hardware", full: "Light-Emitting Diode", desc: "Mechanical keyboard backlighting simulated on canvas as responsive hardware-authentic matrix waves." }
  };

  var ACR_KEYS = Object.keys(ACRONYMS).sort(function (a, b) { return b.length - a.length; });
  var ACR_RE = new RegExp("\\b(" + ACR_KEYS.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")\\b", "g");

  function glossText(text, insideButton) {
    var raw = String(text);
    var tabAttr = insideButton ? "" : ' tabindex="0"';
    var out = "";
    var last = 0;
    ACR_RE.lastIndex = 0;
    var m;
    while ((m = ACR_RE.exec(raw)) !== null) {
      if (m.index > last) out += escapeHtml(raw.slice(last, m.index));
      var key = m[0];
      var safeKey = escapeHtml(key);
      out += '<abbr class="acr"' + tabAttr + ' data-acr="' + safeKey + '">' + safeKey + "</abbr>";
      last = m.index + key.length;
    }
    if (last < raw.length) out += escapeHtml(raw.slice(last));
    return out;
  }

  var activeAcrEl = null;

  function hideAcrTip() {
    if (activeAcrEl) {
      activeAcrEl.classList.remove("is-active");
      activeAcrEl = null;
    }
    if (acrTip) {
      acrTip.classList.remove("is-open");
      acrTip.setAttribute("aria-hidden", "true");
    }
  }

  function showAcrTip(el) {
    if (!acrTip || !el || current < 0 || isLightboxOpen) return;
    var key = el.getAttribute("data-acr");
    var info = ACRONYMS[key];
    if (!info) return;

    if (activeAcrEl && activeAcrEl !== el) activeAcrEl.classList.remove("is-active");
    activeAcrEl = el;
    el.classList.add("is-active");

    acrTip.setAttribute("data-theme", modalTheme);
    acrCode.textContent = key;
    acrCat.textContent = info.cat;
    acrFull.textContent = info.full;
    acrDesc.textContent = info.desc;

    var rect = el.getBoundingClientRect();
    var tipW = acrTip.offsetWidth || 304;
    var tipH = acrTip.offsetHeight || 118;
    var gap = 14;
    var anchorX = rect.left + rect.width / 2;

    var placeBelow = rect.top - tipH - gap < 16;
    var top = placeBelow ? rect.bottom + gap : rect.top - tipH - gap;
    var left = clamp(anchorX - tipW / 2, 12, innerWidth - tipW - 12);
    var stemX = clamp(anchorX - left, 18, tipW - 18);

    acrTip.setAttribute("data-place", placeBelow ? "below" : "above");
    acrTip.style.setProperty("--stem-x", stemX.toFixed(1) + "px");
    acrTip.style.transform = "translate3d(" + Math.round(left) + "px," + Math.round(top) + "px,0)";

    acrTip.classList.remove("is-open");
    acrTip.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function () {
      if (activeAcrEl === el) acrTip.classList.add("is-open");
    });
  }

  dlg.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse") return;
    var target = e.target.closest("[data-acr]");
    if (target && target !== activeAcrEl) showAcrTip(target);
  });
  dlg.addEventListener("pointerout", function (e) {
    if (!activeAcrEl) return;
    var rel = e.relatedTarget ? e.relatedTarget.closest("[data-acr]") : null;
    if (rel !== activeAcrEl) hideAcrTip();
  });
  dlg.addEventListener("focusin", function (e) {
    var target = e.target.closest("[data-acr]");
    if (target) showAcrTip(target);
  });
  dlg.addEventListener("focusout", function (e) {
    if (activeAcrEl && e.target.closest("[data-acr]") === activeAcrEl) hideAcrTip();
  });
  window.addEventListener("blur", hideAcrTip);

  var current = -1, opener = null, busy = false;
  var activeGalleryId = "featured", activeSlides = [], lightboxIdx = 0, isLightboxOpen = false;
  var modalTheme = "forest";

  var dlgRevealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        dlgRevealObs.unobserve(entry.target);
      }
    });
  }, { root: dlg, rootMargin: "0px 0px 90px 0px", threshold: 0.01 });

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function renderGalleryBento(p, galId) {
    if (!p.galleries || !p.galleries.length) {
      activeSlides = [{ art: p.art, portal: p.year, title: p.name, caption: p.kind }];
      return '<button class="pic-hero" type="button" data-open-lightbox="0" data-cursor="Zoom ⤢" aria-label="Expand artwork for ' + escapeHtml(p.name) + '">' +
        '<div class="pic-hero-media"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#art' + p.art + '"/></svg>' +
        '<span class="pic-reticle" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>' +
        '<div class="pic-bar"><div class="pic-bar-left"><span class="mono">01 / 01</span><span class="pic-bar-title">' + escapeHtml(p.kind) + '</span></div>' +
        '<span class="pic-zoom-hint">Expand ⤢</span></div></button>';
    }
    var gal = p.galleries.filter(function (g) { return g.id === galId; })[0] || p.galleries[0];
    activeGalleryId = gal.id;
    activeSlides = gal.slides;
    var hero = gal.slides[0];
    var rest = gal.slides.slice(1);
    var total = pad2(gal.slides.length);

    var html = '<button class="pic-hero" type="button" data-open-lightbox="0" data-cursor="Zoom ⤢" aria-label="Expand screen 1: ' + escapeHtml(hero.title) + '">' +
      '<div class="pic-hero-media' + (hero.mobile ? " is-mobile" : "") + '">' +
        '<img src="' + hero.img + '" alt="' + escapeHtml(hero.title + " — " + hero.caption) + '" loading="lazy" decoding="async">' +
        '<span class="pic-reticle" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '</div>' +
      '<div class="pic-bar">' +
        '<div class="pic-bar-left">' +
          '<span class="mono">01 / ' + total + '</span>' +
          '<span class="pic-portal-tag">' + escapeHtml(hero.portal) + '</span>' +
          '<span class="pic-bar-title">' + escapeHtml(hero.title) + '</span>' +
          '<span class="pic-bar-sub">— ' + escapeHtml(hero.caption) + '</span>' +
        '</div>' +
        '<span class="pic-zoom-hint"><span>Expand</span><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/></svg></span>' +
      '</div></button>';

    if (rest.length) {
      var allMobileTiles = rest.every(function (s) { return !!s.mobile; });
      html += '<div class="pic-strip' + (allMobileTiles ? " is-mobile-grid" : "") + '">' + rest.map(function (s, idx) {
        var n = idx + 1;
        return '<button class="pic-tile" type="button" data-open-lightbox="' + n + '" data-cursor="Zoom ⤢" aria-label="Expand screen ' + (n + 1) + ': ' + escapeHtml(s.title) + '">' +
          '<div class="pic-tile-media' + (s.mobile ? " is-mobile" : "") + '">' +
            '<img src="' + s.img + '" alt="' + escapeHtml(s.title) + '" loading="lazy" decoding="async">' +
            '<span class="pic-reticle" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
          '</div>' +
          '<div class="pic-tile-cap">' +
            '<span class="mono">' + pad2(n + 1) + ' · ' + escapeHtml(s.portal) + '</span>' +
            '<span class="pic-tile-title">' + escapeHtml(s.title) + '</span>' +
          '</div></button>';
      }).join("") + '</div>';
    }
    return html;
  }

  function detail(i) {
    var p = projects[i], nx = projects[(i + 1) % projects.length];
    var totalScreens = 0;
    var coverSlide = null;
    if (p.galleries && p.galleries.length) {
      var seen = {};
      p.galleries.forEach(function (g) {
        g.slides.forEach(function (s) { if (s.img) seen[s.img] = true; });
      });
      totalScreens = Object.keys(seen).length;
      coverSlide = p.galleries[0].slides[0];
    }

    var filterBar = "";
    if (p.galleries && p.galleries.length > 1) {
      filterBar = '<div class="gal-filters" role="tablist" aria-label="Filter screens by portal">' +
        p.galleries.map(function (g, gi) {
          return '<button class="gal-filter' + (gi === 0 ? " is-active" : "") + '" type="button" role="tab" aria-selected="' + (gi === 0 ? "true" : "false") + '" data-gallery="' + g.id + '">' +
            '<span>' + escapeHtml(g.label) + '</span><small>' + g.slides.length + '</small></button>';
        }).join("") + '</div>';
    }

    var portalIndexHtml = "";
    if (p.portals && p.portals.length) {
      portalIndexHtml = '<div class="portal-index-wrap">' +
        '<div class="portal-index-head"><span class="mono dlg-eyebrow">' + escapeHtml(p.portalsLabel || "Portal Directory") + '</span><span class="mono dlg-section-meta">' + escapeHtml(p.portalsHint || "Click any portal to jump straight to its screens") + '</span></div>' +
        '<ul class="portal-ledger">' + p.portals.map(function (pr) {
          return '<li class="portal-row"><button class="portal-row-btn" type="button" data-jump-gallery="' + pr.galleryId + '" data-cursor="Inspect ↗">' +
            '<span class="portal-row-name">' + glossText(pr.name, true) + '</span>' +
            '<span class="portal-row-summary">' + glossText(pr.summary, true) + '</span>' +
            '<span class="portal-row-go">' + escapeHtml(pr.screens) + ' ↗</span>' +
          '</button></li>';
        }).join("") + '</ul></div>';
    }

    var heroMediaHtml = coverSlide && coverSlide.img
      ? '<button class="pic-hero st-art" type="button" data-open-cover data-cursor="Zoom ⤢" aria-label="Expand cover screen: ' + escapeHtml(coverSlide.title) + '">' +
          '<div class="pic-hero-media">' +
            '<img src="' + coverSlide.img + '" alt="' + escapeHtml(coverSlide.title + " — " + coverSlide.caption) + '" loading="eager" decoding="async">' +
            '<span class="pic-reticle" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
          '</div>' +
          '<div class="pic-bar">' +
            '<div class="pic-bar-left">' +
              '<span class="pic-portal-tag">' + escapeHtml(coverSlide.portal) + '</span>' +
              '<span class="pic-bar-title">' + escapeHtml(coverSlide.title) + '</span>' +
            '</div>' +
            '<span class="pic-zoom-hint"><span>Fullscreen</span><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/></svg></span>' +
          '</div>' +
        '</button>'
      : '<button class="pic-hero st-art" type="button" data-open-lightbox="0" data-cursor="Zoom ⤢" aria-label="Expand artwork for ' + escapeHtml(p.name) + '">' +
          '<div class="pic-hero-media"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#art' + p.art + '"/></svg>' +
          '<span class="pic-reticle" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>' +
          '<div class="pic-bar"><div class="pic-bar-left"><span class="pic-bar-title">' + escapeHtml(p.kind) + '</span></div>' +
          '<span class="pic-zoom-hint">Fullscreen ⤢</span></div>' +
        '</button>';

    var toneLabel = modalTheme === "forest" ? "Parchment" : "Forest";
    var screensCountLabel = totalScreens ? String(totalScreens) : "1";
    var isLiveSite = !!p.liveUrl;
    var hasChapter4 = !!(p.security && p.security.rows && p.security.rows.length);
    var ch4NavLabel = hasChapter4 ? (p.security.navLabel || "Security") : "";
    var ch4JumpBtn = hasChapter4
      ? '<button class="dlg-jump" type="button" data-jump="sec-security">' + escapeHtml(ch4NavLabel) + ' <small>' + p.security.rows.length + '</small></button>'
      : '<button class="dlg-jump" type="button" data-jump="sec-architecture">Stack <small>' + p.stack.length + '</small></button>';
    var ch1NavLabel = p.featuresNavLabel || "Features";
    var ch2NavLabel = p.previewNavLabel || "Screens";
    var ch2NavCount = isLiveSite ? '<small>Live</small>' : '<small>' + screensCountLabel + '</small>';
    var heroActionsHtml = isLiveSite
      ? '<a class="dlg-action-primary" href="' + escapeHtml(p.liveUrl) + '" target="_blank" rel="noopener">Open Live Site ↗</a>' +
        '<button class="dlg-action-ghost" type="button" data-jump="sec-pictures">Try Interactive Preview ↓</button>'
      : '<button class="dlg-action-primary" type="button" data-jump="sec-features">Explore Features ↓</button>' +
        '<button class="dlg-action-ghost" type="button" data-jump="sec-pictures">Browse ' + screensCountLabel + ' Screens ↓</button>';
    var ch2SectionHtml = isLiveSite
      ? '<section class="dlg-section dlg-reveal" id="sec-pictures" data-chapter="sec-pictures">' +
          '<div class="dlg-section-head">' +
            '<div>' +
              '<span class="mono dlg-eyebrow">' + (p.previewEyebrow || "02 / Live Interactive Preview") + '</span>' +
              '<h3 class="dlg-section-title">' + (p.previewHeading || "Explore the <em>live</em> website") + '</h3>' +
            '</div>' +
            '<span class="mono dlg-section-meta">Switch viewports · Scroll &amp; click directly inside</span>' +
          '</div>' +
          '<div class="live-stage">' +
            '<div class="live-toolbar">' +
              '<div class="live-tb-left">' +
                '<span class="live-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
                '<span class="live-url-pill">' + escapeHtml(p.liveLabel || p.liveUrl) + '</span>' +
              '</div>' +
              '<div class="live-vp-group" role="tablist" aria-label="Preview viewport size">' +
                '<button class="live-vp-btn is-active" type="button" role="tab" aria-selected="true" data-live-vp="desktop">Desktop</button>' +
                '<button class="live-vp-btn" type="button" role="tab" aria-selected="false" data-live-vp="tablet">Tablet</button>' +
                '<button class="live-vp-btn" type="button" role="tab" aria-selected="false" data-live-vp="mobile">Mobile</button>' +
              '</div>' +
              '<div class="live-tb-right">' +
                '<button class="live-reload-btn" type="button" data-live-reload title="Replay animations &amp; reload preview" aria-label="Reload live preview">↻</button>' +
                '<a class="live-open-btn" href="' + escapeHtml(p.liveUrl) + '" target="_blank" rel="noopener">Open Fullscreen ↗</a>' +
              '</div>' +
            '</div>' +
            '<div class="live-stage-canvas">' +
              '<div class="live-frame-shell" id="liveFrameShell" data-vp="desktop">' +
                '<iframe class="live-iframe" id="livePreviewFrame" src="' + escapeHtml(p.liveUrl) + '" title="' + escapeHtml(p.name) + ' live interactive preview" loading="lazy"></iframe>' +
              '</div>' +
            '</div>' +
            '<div class="live-foot">' +
              '<span class="live-foot-hint">Interactive preview running live — scroll inside to experience all motion &amp; demos</span>' +
              '<span class="mono dlg-section-meta">Desktop · Tablet (768px) · iPhone (430px)</span>' +
            '</div>' +
          '</div>' +
        '</section>'
      : '<section class="dlg-section dlg-reveal" id="sec-pictures" data-chapter="sec-pictures">' +
          '<div class="dlg-section-head">' +
            '<div>' +
              '<span class="mono dlg-eyebrow">02 / Interface Tour</span>' +
              '<h3 class="dlg-section-title">Explore all <em>' + screensCountLabel + '</em> live screens</h3>' +
            '</div>' +
            '<span class="mono dlg-section-meta">' + (filterBar ? 'Filter by view · ' : '') + 'Click any frame for fullscreen</span>' +
          '</div>' +
          filterBar +
          '<div class="gallery-bento" id="galleryBento" aria-label="Project screenshots">' +
            renderGalleryBento(p, p.galleries ? p.galleries[0].id : "") +
          '</div>' +
        '</section>';
    var ch4SectionHtml = hasChapter4
      ? '<section class="dlg-section dlg-reveal" id="sec-security" data-chapter="sec-security">' +
          '<div class="dlg-section-head">' +
            '<div>' +
              '<span class="mono dlg-eyebrow">' + (p.security.eyebrow || "04 / Security &amp; Integrity") + '</span>' +
              '<h3 class="dlg-section-title">' + (p.securityHeading || "Defense in depth") + '</h3>' +
            '</div>' +
            '<span class="mono dlg-section-meta">' + escapeHtml(p.security.audit) + ' · ' + escapeHtml(p.security.hint || "Click any control to expand") + '</span>' +
          '</div>' +
          '<div class="sec-banner">' +
            '<div class="sec-posture"><span class="status-dot" style="color:var(--dlg-ok)" aria-hidden="true"></span><span>' + glossText(p.security.posture, false) + '</span></div>' +
            '<span class="mono dlg-section-meta">' + p.security.rows.length + ' ' + escapeHtml(p.security.countLabel || "Active Controls") + '</span>' +
          '</div>' +
          '<div class="sec-ledger">' + p.security.rows.map(function (row, rIdx) {
            var isFirst = rIdx === 0;
            var hasMedia = !!row.img;
            var mediaHtml = hasMedia
              ? '<button class="sec-ev-thumb' + (row.mobile ? " is-mobile" : "") + '" type="button" data-proof-sec="' + rIdx + '" data-cursor="Zoom ⤢" aria-label="Expand ' + escapeHtml(row.imgTitle || row.dt) + '">' +
                  '<img src="' + row.img + '" alt="' + escapeHtml(row.imgTitle || row.dt) + '" loading="lazy" decoding="async">' +
                  '<span class="sec-ev-thumb-cap">Inspect Screen ⤢</span>' +
                '</button>'
              : '';
            return '<div class="sec-item' + (isFirst ? " is-open" : "") + '">' +
              '<button class="sec-trigger" type="button" data-sec-toggle aria-expanded="' + (isFirst ? "true" : "false") + '">' +
                '<span class="sec-name">' + glossText(row.dt, true) + '</span>' +
                '<span class="sec-summary">' + glossText(row.summary || row.dd, true) + '</span>' +
                '<span class="sec-pill">' + glossText(row.pill, true) + '</span>' +
                '<span class="sec-chev" aria-hidden="true">+</span>' +
              '</button>' +
              '<div class="sec-drawer"><div class="sec-drawer-in">' +
                '<div class="sec-evidence' + (hasMedia ? "" : " no-media") + '">' +
                  '<div class="sec-ev-copy">' +
                    (row.code ? '<div class="sec-ev-code">' + escapeHtml(row.code) + '</div>' : '') +
                    '<p class="sec-ev-note">' + glossText(row.dd, false) + '</p>' +
                  '</div>' +
                  mediaHtml +
                '</div>' +
              '</div></div>' +
            '</div>';
          }).join("") + '</div>' +
        '</section>'
      : '';

    return '' +
      /* Sticky Utility Bar — Always Visible on Desktop & Mobile */
      '<header class="dlg-bar st" id="dlgBar">' +
        '<div class="dlg-bar-left">' +
          '<span class="mono dlg-bar-index">' + pad2(i + 1) + ' / ' + pad2(projects.length) + '</span>' +
          '<span class="dlg-bar-crumb">' + escapeHtml(p.name) + '</span>' +
        '</div>' +
        '<nav class="dlg-jump-nav" aria-label="Case study sections">' +
          '<button class="dlg-jump is-active" type="button" data-jump="sec-overview">Overview</button>' +
          '<button class="dlg-jump" type="button" data-jump="sec-features">' + escapeHtml(ch1NavLabel) + ' <small>' + p.features.length + '</small></button>' +
          '<button class="dlg-jump" type="button" data-jump="sec-pictures">' + escapeHtml(ch2NavLabel) + ' ' + ch2NavCount + '</button>' +
          ch4JumpBtn +
        '</nav>' +
        '<div class="dlg-controls">' +
          '<button class="dlg-nav-btn" type="button" data-prev aria-label="Previous project">←</button>' +
          '<button class="dlg-nav-btn" type="button" data-next aria-label="Next project">→</button>' +
          '<button class="dlg-tone-btn" type="button" data-tone aria-label="Switch reading tone">' + toneLabel + '</button>' +
          '<button class="close" type="button" data-close><span>Close</span><kbd>Esc</kbd></button>' +
        '</div>' +
        '<div class="dlg-progress" id="dlgProgress" aria-hidden="true"></div>' +
      '</header>' +

      /* Above-the-Fold Executive Hero: Instant Overview + 1-Click Navigation */
      '<section id="sec-overview" data-chapter="sec-overview">' +
        '<div class="dlg-head st">' +
          '<div>' +
            '<div class="dlg-title-wrap"><h2 class="dlg-title st-title" id="dlgTitle">' + escapeHtml(p.name) + '</h2></div>' +
            '<p class="dlg-kind">' + escapeHtml(p.kind) + '</p>' +
          '</div>' +
          '<div class="dlg-head-badges">' +
            '<span class="dlg-date-pill">' + escapeHtml(p.year) + '</span>' +
            '<span class="dlg-trust-pill"><span class="status-dot" aria-hidden="true"></span><span>' + glossText(p.badge || "Production System", false) + '</span></span>' +
          '</div>' +
        '</div>' +
        '<div class="dlg-hero-split st">' +
          heroMediaHtml +
          '<div class="dlg-brief-card">' +
            '<p class="dlg-brief-lead">' + glossText(p.text, false) + '</p>' +
            '<div class="dlg-mini-metrics">' + p.results.map(function (r) {
              return '<div><strong>' + escapeHtml(r[0]) + '</strong><span>' + glossText(r[1], false) + '</span></div>';
            }).join("") + '</div>' +
            '<dl class="dlg-quick-facts">' +
              '<div><dt>Timeline</dt><dd>' + escapeHtml(p.time) + '</dd></div>' +
              '<div><dt>System</dt><dd>' + glossText(p.systemType || "Web Application", false) + '</dd></div>' +
              '<div><dt>Role</dt><dd>' + glossText(p.role, false) + '</dd></div>' +
            '</dl>' +
            '<div class="dlg-quick-actions">' +
              heroActionsHtml +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* Chapter 01: Prominent Key Features or Design & Motion Craft */
      '<section class="dlg-section dlg-reveal" id="sec-features" data-chapter="sec-features">' +
        '<div class="dlg-section-head">' +
          '<div>' +
            '<span class="mono dlg-eyebrow">' + (p.featuresEyebrow || "01 / Key Features") + '</span>' +
            '<h3 class="dlg-section-title">' + (p.featuresHeading || "What the system does") + '</h3>' +
          '</div>' +
          '<span class="mono dlg-section-meta">' + p.features.length + (isLiveSite ? ' craft pillars' : ' core modules') + ' · hover acronyms for definitions</span>' +
        '</div>' +
        '<ol class="feat-grid">' + p.features.map(function (f, fIdx) {
          var bulletsHtml = f.points && f.points.length
            ? '<ul class="feat-list">' + f.points.map(function (pt) { return '<li>' + glossText(pt, false) + '</li>'; }).join("") + '</ul>'
            : '';
          var proofBtn = f.proofImg
            ? '<button class="feat-proof-btn" type="button" data-proof-feature="' + fIdx + '" data-cursor="Zoom ⤢">View screen ↗</button>'
            : '';
          return '<li class="feat-card">' +
            '<div class="feat-top"><span class="mono">' + escapeHtml(f.idx) + '</span><span class="feat-tag">' + glossText(f.tag, false) + '</span></div>' +
            '<h4>' + glossText(f.title, false) + '</h4>' +
            '<p>' + glossText(f.desc, false) + '</p>' +
            bulletsHtml +
            '<div class="feat-foot"><span class="feat-metric">' + escapeHtml(f.metricLabel) + '<strong>' + glossText(f.metricVal, false) + '</strong></span>' + proofBtn + '</div>' +
          '</li>';
        }).join("") + '</ol>' +
      '</section>' +

      /* Chapter 02: Interactive Screen Tour or Live Website Preview Stage */
      ch2SectionHtml +

      /* Chapter 03: Architecture Breakdown, Portal Directory & Full Stack */
      '<section class="dlg-section dlg-reveal" id="sec-architecture" data-chapter="sec-pictures">' +
        '<div class="dlg-section-head">' +
          '<div>' +
            '<span class="mono dlg-eyebrow">' + (p.archEyebrow || "03 / Architecture &amp; Stack") + '</span>' +
            '<h3 class="dlg-section-title">' + (p.overviewHeading || "System architecture") + '</h3>' +
          '</div>' +
          '<span class="mono dlg-section-meta">' + escapeHtml(p.stack.length + ' technologies') + '</span>' +
        '</div>' +
        '<ul class="dlg-res">' + p.results.map(function (r, rIdx) {
          return '<li style="--ri:' + rIdx + '"><strong>' + escapeHtml(r[0]) + '</strong><span class="res-label">' + glossText(r[1], false) + '</span>' +
            (r[2] ? '<p class="res-note">' + glossText(r[2], false) + '</p>' : '') + '</li>';
        }).join("") + '</ul>' +
        portalIndexHtml +
        '<div class="stack-strip">' +
          '<span class="mono dlg-section-meta">Complete Tech Stack</span>' +
          '<div class="stack-pills">' + p.stack.map(function (s) {
            var directKey = s.split(" ")[0];
            if (ACRONYMS[s]) return '<span class="stack-pill acr-pill" tabindex="0" data-acr="' + s + '">' + escapeHtml(s) + '</span>';
            if (ACRONYMS[directKey]) return '<span class="stack-pill acr-pill" tabindex="0" data-acr="' + directKey + '">' + escapeHtml(s) + '</span>';
            return '<span class="stack-pill">' + escapeHtml(s) + '</span>';
          }).join("") + '</div>' +
        '</div>' +
      '</section>' +

      /* Chapter 04: Optional / Tailored Security or Systems Ledger */
      ch4SectionHtml +

      /* Chapter 05: Next Project Footer */
      '<button class="dlg-next dlg-reveal" type="button" data-next data-cursor="Next →">' +
        '<span class="dlg-next-meta"><span class="mono">Next project</span><span class="nm">' + escapeHtml(nx.name) + '</span></span>' +
        '<span class="arr" aria-hidden="true">→</span>' +
      '</button>';
  }

  function observeModalReveals() {
    $$(".dlg-reveal", dlg).forEach(function (el) {
      if (reduce) { el.classList.add("is-visible"); return; }
      el.classList.remove("is-visible");
      dlgRevealObs.observe(el);
    });
  }

  function revealVisibleSections() {
    var vh = dlg.clientHeight || innerHeight;
    $$(".dlg-reveal:not(.is-visible)", dlg).forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh + 80) el.classList.add("is-visible");
    });
  }

  function scrollToModalSection(id) {
    var targetSec = document.getElementById(id);
    if (!targetSec) return;
    targetSec.classList.add("is-visible");
    var bar = $("#dlgBar", dlg);
    var offset = (bar ? bar.offsetHeight : 64) + 12;
    dlg.scrollTo({ top: Math.max(0, targetSec.offsetTop - offset), behavior: reduce ? "auto" : "smooth" });
  }

  function stagger(base) {
    var titleEl = $(".st-title", dlg);
    if (titleEl && !reduce) {
      splitTextIntoChars(titleEl, 0);
      $$(".split-char", titleEl).forEach(function (ch, idx) {
        ch.animate([
          { transform: "translate3d(0,118%,0) rotateX(-52deg)", opacity: 0 },
          { transform: "translate3d(0,0,0) rotateX(0deg)", opacity: 1 }
        ], { duration: 840, delay: base + idx * 20, easing: EASE_EXPO, fill: "backwards" });
      });
    }
    var artWrap = $(".st-art", dlg);
    if (artWrap && !reduce) {
      artWrap.animate([
        { clipPath: "inset(0 0 100% 0 round 16px)" },
        { clipPath: "inset(0 0 0% 0 round 16px)" }
      ], { duration: 920, delay: base + 70, easing: EASE, fill: "backwards" });
    }
    $$(".st", dlg).forEach(function (el, k) {
      el.animate([
        { opacity: 0, transform: "translateY(24px)" },
        { opacity: 1, transform: "none" }
      ], { duration: 740, delay: base + 50 + k * 55, easing: EASE_OUT, fill: "backwards" });
    });
  }

  function switchGalleryTab(newGal, scrollToScreens) {
    if (current < 0) return;
    var bento = $("#galleryBento", dlg);
    if (!bento) return;
    bento.innerHTML = renderGalleryBento(projects[current], newGal);
    $$(".gal-filter", dlg).forEach(function (btn) {
      var active = btn.getAttribute("data-gallery") === newGal;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (!reduce) {
      var heroEl = $(".pic-hero", bento);
      if (heroEl) {
        heroEl.animate([
          { clipPath: "inset(0 0 100% 0 round 16px)", opacity: 0.4 },
          { clipPath: "inset(0 0 0% 0 round 16px)", opacity: 1 }
        ], { duration: 640, easing: EASE, fill: "both" });
      }
      $$(".pic-tile", bento).forEach(function (tile, idx) {
        tile.animate([
          { opacity: 0, transform: "translate3d(0, 18px, 0)" },
          { opacity: 1, transform: "translate3d(0, 0, 0)" }
        ], { duration: 520, delay: 70 + idx * 45, easing: EASE_OUT, fill: "backwards" });
      });
    }
    if (scrollToScreens) scrollToModalSection("sec-pictures");
  }

  var dlgScrollTick = false;
  function updateDlgScrollUI() {
    dlgScrollTick = false;
    if (dlg.hidden) return;
    revealVisibleSections();
    var bar = $("#dlgBar", dlg);
    var progEl = $("#dlgProgress", dlg);
    var max = Math.max(1, dlg.scrollHeight - dlg.clientHeight);
    if (progEl) progEl.style.transform = "scaleX(" + clamp(dlg.scrollTop / max, 0, 1).toFixed(4) + ")";
    if (bar) bar.classList.toggle("is-stuck", dlg.scrollTop > 52);

    var jumpBtns = $$(".dlg-jump", dlg);
    var chapters = jumpBtns.map(function (btn) { return btn.getAttribute("data-jump"); });
    var activeChapter = chapters[0] || "sec-overview";
    var barH = bar ? bar.offsetHeight : 64;
    var probe = dlg.scrollTop + barH + 90;
    for (var c = 0; c < chapters.length; c++) {
      var el = document.getElementById(chapters[c]);
      if (el && el.offsetTop <= probe) activeChapter = chapters[c];
    }
    jumpBtns.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-jump") === activeChapter);
    });
  }

  dlg.addEventListener("scroll", function () {
    hideAcrTip();
    if (!dlgScrollTick) {
      dlgScrollTick = true;
      requestAnimationFrame(updateDlgScrollUI);
    }
  }, { passive: true });

  /* ---------- Fullscreen Gallery Lightbox ---------- */
  var lbSlides = [];
  function renderLightbox() {
    var s = lbSlides[lightboxIdx];
    if (!s) return;
    lbFrame.classList.toggle("is-mobile", !!s.mobile);
    if (s.img) {
      lbFrame.innerHTML = '<img src="' + s.img + '" alt="' + escapeHtml(s.title + (s.caption ? " — " + s.caption : "")) + '">';
    } else {
      lbFrame.innerHTML = '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><use href="#art' + s.art + '"/></svg>';
    }
    lbCount.textContent = pad2(lightboxIdx + 1) + " / " + pad2(lbSlides.length) + (s.portal ? " · " + s.portal : "");
    lbCap.textContent = s.title + (s.caption ? " — " + s.caption : "");
    if (lbPrev) lbPrev.hidden = lbSlides.length <= 1;
    if (lbNext) lbNext.hidden = lbSlides.length <= 1;
  }

  function openLightbox(idx, customSlides) {
    hideAcrTip();
    lbSlides = customSlides || activeSlides;
    if (!lbSlides.length) return;
    lightboxIdx = clamp(idx, 0, lbSlides.length - 1);
    isLightboxOpen = true;
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    if (lbCloseBtn) lbCloseBtn.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!isLightboxOpen) return;
    isLightboxOpen = false;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    var closeBtn = $("[data-close]", dlg);
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function stepLightbox(delta) {
    if (lbSlides.length <= 1) return;
    lightboxIdx = (lightboxIdx + delta + lbSlides.length) % lbSlides.length;
    renderLightbox();
  }

  if (lbPrev) lbPrev.addEventListener("click", function () { stepLightbox(-1); });
  if (lbNext) lbNext.addEventListener("click", function () { stepLightbox(1); });
  if (lbCloseBtn) lbCloseBtn.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  function lock(on) {
    root.style.overflow = on ? "hidden" : "";
    app.inert = on;
    nav.inert = on;
  }
  function rectInset(r) {
    return "inset(" + r.top.toFixed(1) + "px " + (innerWidth - r.right).toFixed(1) + "px " + (innerHeight - r.bottom).toFixed(1) + "px " + r.left.toFixed(1) + "px round 18px)";
  }

  async function openProject(i, from) {
    if (busy || current >= 0) return;
    stopInertia();
    busy = true; opener = from; current = i;
    dlg.setAttribute("data-modal-theme", modalTheme);
    if (cur) {
      var darkTone = modalTheme === "forest";
      cur.classList.remove("view", "big");
      cur.classList.toggle("on-dark", darkTone);
      curDot.classList.remove("hide");
      curDot.classList.toggle("on-dark", darkTone);
    }
    dlgIn.innerHTML = detail(i);
    dlg.scrollTop = 0;
    dlg.hidden = false;
    dlgBackdrop.classList.add("on");
    lock(true);
    observeModalReveals();

    if (!reduce) {
      var appBack = app.animate([
        { transform: "scale(1)" },
        { transform: "scale(.958)" }
      ], { duration: 880, easing: EASE, fill: "forwards" });
      var a = dlg.animate([
        { clipPath: rectInset($(".art-wrap", from).getBoundingClientRect()) },
        { clipPath: "inset(0px 0px 0px 0px round 0px)" }
      ], { duration: 940, easing: EASE, fill: "both" });
      stagger(300);
      await a.finished;
      a.cancel();
      appBack.cancel();
      app.style.transform = "scale(.958)";
    }
    updateDlgScrollUI();
    $("[data-close]", dlg).focus({ preventScroll: true });
    busy = false;
  }

  async function closeProject() {
    if (busy || current < 0) return;
    hideAcrTip();
    closeLightbox();
    busy = true;
    if (cur) {
      cur.classList.remove("view", "big", "on-dark");
      curDot.classList.remove("hide", "on-dark");
    }
    var r = opener && document.body.contains(opener) ? $(".art-wrap", opener).getBoundingClientRect() : null;
    if (!r || r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > innerHeight) {
      r = { top: innerHeight / 2 - 60, right: innerWidth / 2 + 90, bottom: innerHeight / 2 + 60, left: innerWidth / 2 - 90 };
    }
    if (!reduce) {
      var fadeOut = dlgIn.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(14px)" }], { duration: 220, easing: "ease-in", fill: "forwards" });
      var appFwd = app.animate([{ transform: "scale(.958)" }, { transform: "scale(1)" }], { duration: 820, delay: 70, easing: EASE, fill: "forwards" });
      dlgBackdrop.classList.remove("on");
      var a = dlg.animate([
        { clipPath: "inset(0px 0px 0px 0px round 0px)" },
        { clipPath: rectInset(r) }
      ], { duration: 820, delay: 70, easing: EASE, fill: "forwards" });
      await a.finished;
      dlg.hidden = true;
      a.cancel(); fadeOut.cancel(); appFwd.cancel();
      app.style.transform = "";
    } else {
      dlgBackdrop.classList.remove("on");
      dlg.hidden = true;
    }
    dlgIn.innerHTML = "";
    lock(false);
    if (opener) opener.focus({ preventScroll: true });
    current = -1;
    busy = false;
  }

  async function swap(i, dir) {
    if (busy || current < 0) return;
    hideAcrTip();
    closeLightbox();
    busy = true;
    var sign = dir || 1;
    if (!reduce && dlgWipe && dlgWipePath) {
      var enterMode = sign > 0 ? "enter-left" : "enter-right";
      var exitMode = sign > 0 ? "exit-left" : "exit-right";
      dlgWipe.classList.add("on");
      var outAnim = dlgIn.animate([
        { opacity: 1, transform: "translateX(0)" },
        { opacity: 0, transform: "translateX(" + (-48 * sign) + "px)" }
      ], { duration: 360, easing: EASE, fill: "forwards" });

      await runWave(480, function (p) {
        dlgWipePath.setAttribute("d", wavePathHorizontal(p, enterMode));
      });

      current = i;
      dlgIn.innerHTML = detail(i);
      dlg.scrollTop = 0;
      outAnim.cancel();
      observeModalReveals();

      var inAnim = dlgIn.animate([
        { opacity: 0, transform: "translateX(" + (48 * sign) + "px)" },
        { opacity: 1, transform: "translateX(0)" }
      ], { duration: 700, delay: 80, easing: EASE_EXPO, fill: "both" });
      stagger(120);

      await runWave(500, function (p) {
        dlgWipePath.setAttribute("d", wavePathHorizontal(p, exitMode));
      });
      dlgWipe.classList.remove("on");
      await inAnim.finished;
      inAnim.cancel();
    } else {
      current = i;
      dlgIn.innerHTML = detail(i);
      dlg.scrollTop = 0;
      observeModalReveals();
    }
    opener = $$(".card-btn")[i];
    updateDlgScrollUI();
    $("[data-close]", dlg).focus({ preventScroll: true });
    busy = false;
  }

  dlg.addEventListener("click", function (e) {
    var acrEl = e.target.closest("[data-acr]");
    if (acrEl && !e.target.closest("button")) {
      if (activeAcrEl === acrEl) hideAcrTip();
      else showAcrTip(acrEl);
      return;
    }
    hideAcrTip();
    var closeEl = e.target.closest("[data-close]");
    if (closeEl) { closeProject(); return; }
    var nextEl = e.target.closest("[data-next]");
    if (nextEl) { swap((current + 1) % projects.length, 1); return; }
    var prevEl = e.target.closest("[data-prev]");
    if (prevEl) { swap((current - 1 + projects.length) % projects.length, -1); return; }

    var toneEl = e.target.closest("[data-tone]");
    if (toneEl) {
      modalTheme = modalTheme === "forest" ? "parchment" : "forest";
      dlg.setAttribute("data-modal-theme", modalTheme);
      toneEl.textContent = modalTheme === "forest" ? "Parchment" : "Forest";
      if (cur) {
        cur.classList.toggle("on-dark", modalTheme === "forest");
        curDot.classList.toggle("on-dark", modalTheme === "forest");
      }
      return;
    }

    var jumpEl = e.target.closest("[data-jump]");
    if (jumpEl) {
      scrollToModalSection(jumpEl.getAttribute("data-jump"));
      return;
    }

    var galBtn = e.target.closest("[data-gallery]");
    if (galBtn) {
      switchGalleryTab(galBtn.getAttribute("data-gallery"), false);
      return;
    }

    var vpBtn = e.target.closest("[data-live-vp]");
    if (vpBtn) {
      var vp = vpBtn.getAttribute("data-live-vp");
      var shell = $("#liveFrameShell", dlg);
      if (shell) shell.setAttribute("data-vp", vp);
      $$("[data-live-vp]", dlg).forEach(function (b) {
        var on = b === vpBtn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      return;
    }

    var reloadBtn = e.target.closest("[data-live-reload]");
    if (reloadBtn) {
      var fr = $("#livePreviewFrame", dlg);
      if (fr) {
        var src = fr.getAttribute("src");
        fr.setAttribute("src", src);
      }
      return;
    }

    var jumpGalBtn = e.target.closest("[data-jump-gallery]");
    if (jumpGalBtn) {
      switchGalleryTab(jumpGalBtn.getAttribute("data-jump-gallery"), true);
      return;
    }

    var secBtn = e.target.closest("[data-sec-toggle]");
    if (secBtn) {
      var item = secBtn.closest(".sec-item");
      if (item) {
        var willOpen = !item.classList.contains("is-open");
        item.classList.toggle("is-open", willOpen);
        secBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      }
      return;
    }

    var featProof = e.target.closest("[data-proof-feature]");
    if (featProof && current >= 0) {
      var f = projects[current].features[Number(featProof.getAttribute("data-proof-feature"))];
      if (f && f.proofImg) {
        openLightbox(0, [{ img: f.proofImg, portal: f.proofPortal || f.tag, title: f.proofTitle || f.title, caption: f.desc }]);
      }
      return;
    }

    var secProof = e.target.closest("[data-proof-sec]");
    if (secProof && current >= 0) {
      var r = projects[current].security.rows[Number(secProof.getAttribute("data-proof-sec"))];
      if (r && r.img) {
        openLightbox(0, [{ img: r.img, portal: r.pill, title: r.imgTitle || r.dt, caption: r.dd, mobile: !!r.mobile }]);
      }
      return;
    }

    var coverTrigger = e.target.closest("[data-open-cover]");
    if (coverTrigger && current >= 0) {
      var pCov = projects[current];
      if (pCov.galleries && pCov.galleries.length) {
        openLightbox(0, pCov.galleries[0].slides);
      } else {
        openLightbox(0);
      }
      return;
    }

    var lbTrigger = e.target.closest("[data-open-lightbox]");
    if (lbTrigger) {
      openLightbox(Number(lbTrigger.getAttribute("data-open-lightbox")));
    }
  });

  document.addEventListener("keydown", function (e) {
    if (current < 0) return;
    if (isLightboxOpen) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowRight") stepLightbox(1);
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      return;
    }
    if (e.key === "Escape") closeProject();
    else if (e.key === "ArrowRight") swap((current + 1) % projects.length, 1);
    else if (e.key === "ArrowLeft") swap((current - 1 + projects.length) % projects.length, -1);
  });

  /* ==========================================================================
     12. GALLERY CARDS: DAMPED 3D TILT, SHEEN & CORNER RETICLES
     ========================================================================== */
  var cards = $$(".card-btn");
  var cardEls = $$("#workGrid .card");
  var cardStates = [];
  cards.forEach(function (c, i) {
    c.addEventListener("click", function () { openProject(i, c); });
    if (fine && !reduce) {
      var wrap = $(".art-wrap", c);
      var sheen = $(".art-sheen", c);
      var st = { wrap: wrap, sheen: sheen, rx: 0, ry: 0, trx: 0, try: 0, active: false, rect: null };
      cardStates.push(st);
      c.addEventListener("pointerenter", function () {
        st.rect = wrap.getBoundingClientRect();
      });
      c.addEventListener("pointermove", function (e) {
        var r = st.rect || wrap.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        st.try = clamp((px - 0.5) * 10, -6.5, 6.5);
        st.trx = clamp(-(py - 0.5) * 10, -6.5, 6.5);
        st.active = true;
        if (sheen && !perfLite) {
          sheen.style.setProperty("--mx", (clamp(px, 0, 1) * 100).toFixed(1) + "%");
          sheen.style.setProperty("--my", (clamp(py, 0, 1) * 100).toFixed(1) + "%");
        }
      });
      c.addEventListener("pointerleave", function () {
        st.trx = 0; st.try = 0; st.active = false; st.rect = null;
      });
    }
  });

  /* ---------- Work Category Filter Tabs (All / Systems & Apps / Websites & Design) ---------- */
  var workGridEl = $("#workGrid");
  var workFilterBtns = $$("[data-work-filter]");
  var workCountEl = $("#workCount");
  var filterSummary = {
    all: "8 projects · 6 systems & 2 websites",
    system: "6 systems & apps · 2024 to 2026",
    website: "2 interactive landing pages · live preview enabled"
  };
  if (workFilterBtns.length && workGridEl) {
    workFilterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.getAttribute("data-work-filter");
        workFilterBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        var visibleCount = 0;
        cardEls.forEach(function (card) {
          var show = cat === "all" || card.getAttribute("data-cat") === cat;
          card.classList.toggle("is-filtered-out", !show);
          if (show) {
            card.classList.remove("pre");
            visibleCount++;
            if (!reduce) {
              card.animate([
                { opacity: 0, transform: "translate3d(0, 18px, 0)" },
                { opacity: 1, transform: "translate3d(0, 0, 0)" }
              ], { duration: 480, easing: EASE_OUT, fill: "backwards" });
            }
          }
        });
        workGridEl.classList.toggle("is-two-col", cat === "website" && visibleCount === 2);
        if (workCountEl && filterSummary[cat]) workCountEl.textContent = filterSummary[cat];
        measureLayout();
        updateActive(scrollY);
      });
    });
  }

  /* ==========================================================================
     13. DUAL-LAYER PRECISION CURSOR & MAGNETIC ELEMENTS
     ========================================================================== */
  var cur = $(".cursor"), curLabel = $("span", cur), curDot = $(".cursor-dot");
  var pointer = { x: -9999, y: -9999 };
  var mx = -300, my = -300, cx = -300, cy = -300, started = false, cursorMoving = false;

  addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    pointer.x = e.clientX; pointer.y = e.clientY;
    if (!fine || reduce) return;
    mx = e.clientX; my = e.clientY;
    cursorMoving = true;
    if (!started) { cx = mx; cy = my; started = true; cur.classList.add("on"); curDot.classList.add("on"); }
    var t = e.target;
    var inDlg = t.closest(".dlg");
    var onDark = !!(t.closest(".dark") || t.closest(".lightbox") || t.closest(".wave-curtain") || (inDlg && modalTheme === "forest"));
    cur.classList.toggle("on-dark", onDark);
    curDot.classList.toggle("on-dark", onDark);

    var labeled = t.closest("[data-cursor]");
    var interactive = t.closest("a,button");
    if (labeled) {
      curLabel.textContent = labeled.getAttribute("data-cursor");
      cur.classList.add("view");
      cur.classList.remove("big");
      curDot.classList.add("hide");
    } else if (interactive) {
      cur.classList.remove("view");
      cur.classList.add("big");
      curDot.classList.remove("hide");
    } else {
      cur.classList.remove("view", "big");
      curDot.classList.remove("hide");
    }
  }, { passive: true });

  document.addEventListener("pointerleave", function () {
    cur.classList.remove("on");
    curDot.classList.remove("on");
    started = false;
    cursorMoving = false;
    pointer.x = pointer.y = -9999;
  });

  if (fine && !reduce) {
    $$("[data-mag]").forEach(function (b) {
      var br = null;
      b.addEventListener("pointerenter", function () { br = b.getBoundingClientRect(); });
      b.addEventListener("pointermove", function (e) {
        var r = br || b.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width / 2) * 0.25;
        var dy = (e.clientY - r.top - r.height / 2) * 0.32;
        b.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; br = null; });
    });
  }

  /* ==========================================================================
     14. LIVING HERO FLOW FIELD (ADAPTIVE DPR & PARTICLE BUDGET)
     ========================================================================== */
  var fw = 0, fh = 0, parts = [], ft = 0, heroVisible = true, flowTick = 0;
  function newPart() { return { x: Math.random() * fw, y: Math.random() * fh, a: Math.random() < 0.35 ? 1 : 0, l: 80 + Math.random() * 160 }; }
  function fsize() {
    var r = cv.getBoundingClientRect();
    var maxDpr = perfLite ? 1 : 1.75;
    var d = Math.min(devicePixelRatio || 1, maxDpr);
    fw = r.width; fh = r.height;
    cv.width = Math.max(1, Math.round(fw * d)); cv.height = Math.max(1, Math.round(fh * d));
    fx.setTransform(d, 0, 0, d, 0, 0);
    parts = [];
    var cap = perfLite ? 180 : 520;
    var divisor = perfLite ? 4800 : 2500;
    var n = Math.round(Math.min(cap, (fw * fh) / divisor));
    for (var i = 0; i < n; i++) parts.push(newPart());
    var warm = perfLite ? 90 : 150;
    for (var k = 0; k < warm; k++) fstep(true);
  }
  function ang(x, y) { return (Math.sin(x * 0.0042 + ft) + Math.cos(y * 0.0051 - ft * 0.8) + Math.sin((x + y) * 0.0027 + ft * 0.5)) * 1.05; }
  function fstep(prewarm) {
    var stepSpeed = perfLite ? 1.65 : 1.15;
    ft += perfLite ? 0.005 : 0.0035;
    var px = prewarm ? -9999 : pointer.x - layout.cvLeft;
    var py = prewarm ? -9999 : pointer.y - (layout.cvTop - scrollY);
    fx.globalCompositeOperation = "destination-out";
    fx.fillStyle = perfLite ? "rgba(0,0,0,.065)" : "rgba(0,0,0,.045)";
    fx.fillRect(0, 0, fw, fh);
    fx.globalCompositeOperation = "source-over";
    var p0 = new Path2D(), p1 = new Path2D();
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], a = ang(p.x, p.y);
      var dx = p.x - px, dy = p.y - py, dSq = dx * dx + dy * dy;
      if (dSq < 48400) {
        var d = Math.sqrt(dSq);
        var w = Math.pow(1 - d / 220, 2);
        a += (Math.atan2(dy, dx) + 1.5708 - a) * w * 0.8;
      }
      var nx = p.x + Math.cos(a) * stepSpeed, ny = p.y + Math.sin(a) * stepSpeed;
      var path = p.a ? p1 : p0;
      path.moveTo(p.x, p.y); path.lineTo(nx, ny);
      p.x = nx; p.y = ny; p.l -= 1;
      if (p.l < 0 || nx < -5 || nx > fw + 5 || ny < -5 || ny > fh + 5) { var q = newPart(); p.x = q.x; p.y = q.y; p.l = q.l; }
    }
    fx.lineWidth = 1;
    fx.strokeStyle = "rgba(21,29,26,.3)"; fx.stroke(p0);
    fx.strokeStyle = "rgba(111,84,38,.6)"; fx.stroke(p1);
  }
  fsize();
  new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; }).observe($(".hero"));

  /* ==========================================================================
     15. KINETIC MARQUEE (PAUSES AUTOMATICALLY WHEN OFF-SCREEN)
     ========================================================================== */
  var tracks = $$(".mq-track").map(function (el) { return { el: el, dir: parseFloat(el.dataset.dir), x: 0, w: 0 }; });
  var mq = $("#mq"), mqSlow = 1, mqTargetSlow = 1, mqVisible = true;
  mq.addEventListener("pointerenter", function () { mqTargetSlow = 0.25; });
  mq.addEventListener("pointerleave", function () { mqTargetSlow = 1; });
  new IntersectionObserver(function (es) { mqVisible = es[0].isIntersecting; }).observe(mq);

  function measureMarquee() {
    tracks.forEach(function (t) {
      t.w = t.el.firstElementChild.getBoundingClientRect().width;
      if (t.dir < 0) t.x = -t.w; else t.x = 0;
    });
  }

  var resizeTimer = null, lastWinW = innerWidth;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var w = innerWidth;
      if (w === lastWinW) {
        /* Height-only resize (e.g. mobile URL bar collapse/expand): keep canvas untouched */
        layout.vh = innerHeight;
        layout.maxScroll = Math.max(1, root.scrollHeight - innerHeight);
        return;
      }
      lastWinW = w;
      fsize();
      measureMarquee();
      measureLayout();
      activeId = null;
      updateActive(scrollY);
    }, 140);
  }
  addEventListener("resize", onResize, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { fsize(); measureMarquee(); measureLayout(); updateActive(scrollY); });
  }
  measureMarquee();
  measureLayout();

  /* ==========================================================================
     16. CONTINUOUS SCROLL CHOREOGRAPHY (ZERO REFLOW, DIRTY-FLAG GATED)
     ========================================================================== */
  var heroCopy = $("#heroCopy"), heroLines = $$(".hero .display .line");
  var prog = $(".progress i"), badgeSvg = $("#badgeSvg"), badgeAngle = 0;

  function updateScrollChoreography(y) {
    prog.style.transform = "scaleX(" + clamp(y / layout.maxScroll, 0, 1).toFixed(4) + ")";

    /* On touch mobile, let native compositor scrolling stay locked at 60fps
       with zero background/edge shifts (preloader, silk-wave curtains, 3D split
       typography, FLIP modals & marquee all stay fully active). */
    if (isTouch) return;

    var vh = layout.vh;

    /* Hero split & depth recession on desktop scroll */
    if (y < vh * 1.25) {
      var hp = clamp(y / (vh * 0.9), 0, 1);
      heroCopy.style.transform = "translate3d(0," + (y * 0.09).toFixed(1) + "px,0) scale(" + (1 - hp * 0.045).toFixed(4) + ")";
      heroCopy.style.opacity = (1 - hp * 0.56).toFixed(3);
      var allowSplit = layout.vw >= 900;
      for (var li = 0; li < heroLines.length; li++) {
        var dir = li % 2 === 0 ? -1 : 1;
        heroLines[li].style.transform = allowSplit ? "translate3d(" + (dir * hp * 36).toFixed(1) + "px,0,0)" : "";
      }
    }

    /* Dark #about band continuous portal unfold on wide desktop */
    if (aboutSec && !reduce && layout.vw >= 900) {
      var aTop = layout.aboutTop - y;
      var aBot = layout.aboutBottom - y;
      if (aTop < vh * 1.15 && aBot > 0) {
        var unfold = clamp(1 - (aTop - vh * 0.06) / (vh * 0.78), 0, 1);
        var e = 1 - Math.pow(1 - unfold, 3);
        var sc = 0.94 + 0.06 * e;
        aboutSec.style.transform = e > 0.998 ? "" : "scale(" + sc.toFixed(4) + ")";
        if (!perfLite) {
          var rad = (1 - e) * 44;
          aboutSec.style.borderTopLeftRadius = rad > 0.5 ? rad.toFixed(1) + "px" : "";
          aboutSec.style.borderTopRightRadius = rad > 0.5 ? rad.toFixed(1) + "px" : "";
        }
      }
    } else if (aboutSec && aboutSec.style.transform) {
      aboutSec.style.transform = "";
      aboutSec.style.borderTopLeftRadius = "";
      aboutSec.style.borderTopRightRadius = "";
    }

    /* Card artwork parallax (direct compositor translate, zero CSS-var invalidation) */
    for (var q = 0; q < artEls.length; q++) {
      var a = layout.arts[q];
      if (!a) continue;
      var top = a.top - y;
      if (top + a.height > 0 && top < vh) {
        var pp = clamp((top + a.height / 2 - vh / 2) / vh, -0.8, 0.8);
        artEls[q].style.translate = "0 " + (-pp * 24).toFixed(1) + "px";
      }
    }

    /* Arch subtle scroll parallax */
    if (archEl) {
      var arcTop = layout.archTop - y;
      if (arcTop + layout.archH > 0 && arcTop < vh) {
        var ap = clamp((arcTop + layout.archH / 2 - vh / 2) / vh, -0.8, 0.8);
        archEl.style.transform = "translate3d(0," + (-ap * 28).toFixed(1) + "px,0)";
      }
    }
  }

  /* ==========================================================================
     17. MASTER 60FPS LOOP WITH TAB-VISIBILITY PAUSE & FPS WATCHDOG
     ========================================================================== */
  var lastY = scrollY, vel = 0, rafId = 0, pageHidden = document.hidden;
  var prevNow = 0, slowFrames = 0, sampledFrames = 0;

  function frame(now) {
    if (pageHidden) { rafId = 0; return; }

    /* Runtime FPS watchdog: only checks once preloader finishes & not already perfLite */
    if (!perfLite && introDone && prevNow && sampledFrames < 90) {
      var dt = now - prevNow;
      if (dt > 27 && dt < 200) slowFrames++;
      sampledFrames++;
      if (sampledFrames >= 45 && slowFrames / sampledFrames > 0.45) {
        enablePerfLite();
      }
    }
    prevNow = now;

    /* Smooth desktop wheel inertia step */
    if (wheelActive) {
      var diff = wheelTarget - wheelCurr;
      if (Math.abs(diff) > 0.35) {
        wheelCurr += diff * 0.11;
        scrollTo({ top: wheelCurr, behavior: "instant" });
      } else {
        wheelCurr = wheelTarget;
        scrollTo({ top: wheelTarget, behavior: "instant" });
        wheelActive = false;
      }
    }

    var y = scrollY;
    var dy = y - lastY;
    vel += (dy - vel) * 0.12;
    lastY = y;
    var scrollMoving = Math.abs(dy) > 0.05 || Math.abs(vel) > 0.08;

    /* Marquee runs ONLY when visible in viewport */
    if (mqVisible) {
      mqSlow += (mqTargetSlow - mqSlow) * 0.08;
      var sp = (0.7 + Math.min(Math.abs(vel), 60) * 0.24) * mqSlow;
      for (var ti = 0; ti < tracks.length; ti++) {
        var t = tracks[ti];
        if (!t.w) continue;
        t.x -= t.dir * sp;
        if (t.dir > 0 && t.x <= -t.w) t.x += t.w;
        if (t.dir < 0 && t.x >= 0) t.x -= t.w;
        t.el.style.transform = "translate3d(" + t.x.toFixed(2) + "px,0,0)";
      }
      if (scrollMoving) {
        mq.style.transform = "skewX(" + clamp(-vel * 0.12, -6, 6).toFixed(2) + "deg)";
      }
    }

    /* Scroll-velocity rotating badge (only when hero visible) */
    if (badgeSvg && heroVisible) {
      badgeAngle = (badgeAngle + 0.24 + clamp(vel * 0.1, -4.5, 4.5)) % 360;
      badgeSvg.style.transform = "rotate(" + badgeAngle.toFixed(2) + "deg)";
    }

    /* Scroll choreography runs ONLY when scroll position or velocity is changing */
    if (scrollMoving) {
      updateScrollChoreography(y);
      updateStatement(y);
      updateActive(y);

      if (!perfLite && layout.vw > 900) {
        for (var ci = 1; ci < cardEls.length; ci++) {
          var lag = clamp(vel * (ci === 2 ? 0.42 : 0.22), -16, 16);
          cardEls[ci].style.transform = Math.abs(lag) > 0.15 ? "translate3d(0," + lag.toFixed(1) + "px,0)" : "";
        }
      }
    }

    /* Damped 3D card tilt (runs only while hovering or settling back to 0) */
    for (var c = 0; c < cardStates.length; c++) {
      var st = cardStates[c];
      if (st.active || Math.abs(st.rx) > 0.02 || Math.abs(st.ry) > 0.02) {
        st.rx += (st.trx - st.rx) * 0.11;
        st.ry += (st.try - st.ry) * 0.11;
        st.wrap.style.setProperty("--rx", st.rx.toFixed(2) + "deg");
        st.wrap.style.setProperty("--ry", st.ry.toFixed(2) + "deg");
      }
    }

    /* Dual-layer cursor smoothing (sleeps once settled on pointer) */
    if (fine && started && cursorMoving) {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      cur.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0) translate(-50%,-50%)";
      curDot.style.transform = "translate3d(" + mx.toFixed(1) + "px," + my.toFixed(1) + "px,0) translate(-50%,-50%)";
      if (Math.abs(mx - cx) < 0.2 && Math.abs(my - cy) < 0.2) cursorMoving = false;
    }

    /* Hero flow field (30fps throttle on perfLite, pauses off-screen) */
    if (heroVisible) {
      flowTick++;
      if (!perfLite || (flowTick & 1) === 0) fstep(false);
    }

    rafId = requestAnimationFrame(frame);
  }

  document.addEventListener("visibilitychange", function () {
    pageHidden = document.hidden;
    prevNow = 0;
    if (!pageHidden && !reduce && !rafId) {
      rafId = requestAnimationFrame(frame);
    }
  });

  updateScrollChoreography(scrollY);
  updateActive(scrollY);
  updateStatement(scrollY);
  if (!reduce) rafId = requestAnimationFrame(frame);

  /* ==========================================================================
     18. COPY EMAIL MORPHING CHECKMARK
     ========================================================================== */
  var copyBtn = $("#copy"), addr = $("#addr"), copyLabel = $("#copyLabel"), copyTimer = null;
  copyBtn.addEventListener("click", async function () {
    var ok = false;
    try { await navigator.clipboard.writeText(addr.textContent.trim()); ok = true; }
    catch (err) {
      var range = document.createRange(); range.selectNodeContents(addr);
      var sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
    }
    copyBtn.classList.toggle("ok", ok);
    copyLabel.textContent = ok ? "Copied to clipboard" : "Press Ctrl+C";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () {
      copyBtn.classList.remove("ok");
      copyLabel.textContent = "Copy email";
    }, 2200);
  });

  intro();
})();
