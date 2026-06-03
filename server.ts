/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { 
  User, 
  UserRole, 
  Practitioner, 
  Payment, 
  MembershipRenewal, 
  AuditLog, 
  SystemSettings, 
  MembershipStatus,
  PaymentStatus 
} from "./src/types.js"; // Use js or standard relative resolution
import QRCode from "qrcode";

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Database filepath
const DB_FILE = path.join(process.cwd(), "db.json");

interface DBStructure {
  users: User[];
  practitioners: Practitioner[];
  payments: Payment[];
  renewals: MembershipRenewal[];
  auditLogs: AuditLog[];
  settings: SystemSettings;
}

// Ensure database file exists with initial beautiful seed data
const initialSettings: SystemSettings = {
  registrationFee: 10000,
  renewalFee: 10000,
  unionPresidentName: "Dr. Alhaji Aminu Dogara",
  unionSecretaryName: "Chief Mrs. Ogochukwu Nnadi",
  contactPhone: "+234 803 123 4567",
  contactEmail: "info@nthmwu.org.ng"
};

const initialUsers: User[] = [
  {
    id: "admin-01",
    username: "nthmwu-admin",
    fullName: "Super Admin (Emteezet)",
    role: UserRole.SUPER_ADMIN,
    stateCovered: "ALL",
    status: "ACTIVE",
    createdAt: "2026-01-10T08:00:00Z"
  },
  {
    id: "agent-kd",
    username: "nthmwu-kd-kd01-2026-00001",
    fullName: "Alhaji Ibrahim Musa",
    role: UserRole.AGENT,
    stateCovered: "KD",
    agencyCode: "KD01",
    status: "ACTIVE",
    createdAt: "2026-02-15T09:30:00Z"
  },
  {
    id: "agent-la",
    username: "nthmwu-lg-lg01-2026-00001",
    fullName: "Dr. Chioma Okey",
    role: UserRole.AGENT,
    stateCovered: "LA",
    agencyCode: "LA02",
    status: "ACTIVE",
    createdAt: "2026-03-01T10:45:00Z"
  },
  {
    id: "agent-kt",
    username: "kt_agent",
    fullName: "Mallam Kabir Bello",
    role: UserRole.AGENT,
    stateCovered: "KT",
    agencyCode: "KT01",
    status: "SUSPENDED",
    createdAt: "2026-03-10T14:20:00Z"
  }
];

// Sample past practitioners to show stats
const initialPractitioners: Practitioner[] = [
  {
    id: "pract-1",
    registrationNumber: "NTHMWU-KD-KD01-2026-00001",
    firstName: "Bature",
    surname: "Danjuma",
    gender: "Male",
    dob: "1978-05-12",
    phone: "08039876543",
    email: "bature.danjuma@gmail.com",
    state: "Kaduna",
    lga: "Zaria",
    residentialAddress: "No. 12 Unguwan Shanu, Zaria",
    practiceName: "Dogara Herbal Healing Home",
    specialty: "Herbal Therapist",
    practiceAddress: "Zaria-Kano Expressway, Kaduna State",
    yearsOfExperience: 22,
    passportPhoto: "", // Client can generate fallback avatar if blank
    amountPaid: 25000,
    paymentReference: "PAY-NTH-KD-88746",
    paymentMethod: "Bank Transfer",
    paymentDate: "2026-02-20T11:00:00Z",
    issueDate: "2026-02-20T00:00:00Z",
    expiryDate: "2027-02-20T00:00:00Z", // Active
    status: MembershipStatus.ACTIVE,
    registeredByAgentId: "agent-kd",
    registeredByAgentName: "Alhaji Ibrahim Musa",
    createdAt: "2026-02-20T11:00:00Z",
    updatedAt: "2026-02-20T11:00:00Z"
  },
  {
    id: "pract-2",
    registrationNumber: "NTHMWU-LA-LA02-2025-00002",
    firstName: "Funke",
    surname: "Adebanjo",
    gender: "Female",
    dob: "1984-09-24",
    phone: "08165551212",
    email: "funke.adebanjo@yahoo.com",
    state: "Lagos",
    lga: "Ikeja",
    residentialAddress: "14, Allen Avenue, Ikeja",
    practiceName: "Ewe Nla Traditional Maternity Clinic",
    specialty: "Traditional Birth Attendant",
    practiceAddress: "40 Oregun Road, Ikeja, Lagos State",
    yearsOfExperience: 15,
    passportPhoto: "",
    amountPaid: 25000,
    paymentReference: "PAY-NTH-LA-10123",
    paymentMethod: "POS",
    paymentDate: "2025-04-10T15:30:00Z",
    issueDate: "2025-04-10T00:00:00Z",
    expiryDate: "2026-04-10T00:00:00Z", // Expired
    status: MembershipStatus.EXPIRED,
    registeredByAgentId: "agent-la",
    registeredByAgentName: "Dr. Chioma Okey",
    createdAt: "2025-04-10T15:30:00Z",
    updatedAt: "2025-04-10T15:30:00Z"
  }
];

const initialPayments: Payment[] = [
  {
    id: "pay-1",
    practitionerId: "pract-1",
    practitionerName: "Bature Danjuma",
    agentId: "agent-kd",
    agentName: "Alhaji Ibrahim Musa",
    amount: 25000,
    date: "2026-02-20T11:00:00Z",
    method: "Bank Transfer",
    reference: "PAY-NTH-KD-88746",
    status: PaymentStatus.PAID
  },
  {
    id: "pay-2",
    practitionerId: "pract-2",
    practitionerName: "Funke Adebanjo",
    agentId: "agent-la",
    agentName: "Dr. Chioma Okey",
    amount: 25000,
    date: "2025-04-10T15:30:00Z",
    method: "POS",
    reference: "PAY-NTH-LA-10123",
    status: PaymentStatus.PAID
  }
];

const initialAuditLogs: AuditLog[] = [
  {
    id: "log-1",
    timestamp: "2026-01-10T08:05:00Z",
    userId: "admin-01",
    username: "admin",
    role: "SUPER_ADMIN",
    action: "SYSTEM_INITIALIZATION",
    details: "Super Admin initialized database with Nigerian rules"
  },
  {
    id: "log-2",
    timestamp: "2026-02-15T10:00:00Z",
    userId: "admin-01",
    username: "admin",
    role: "SUPER_ADMIN",
    action: "AGENT_CREATE",
    details: "Created Agent Alhaji Ibrahim Musa (KD)"
  }
];

function loadDB(): DBStructure {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(data);
      
      // Auto-validate status (expired members auto transition to EXPIRED, unless suspended)
      const now = new Date();
      if (parsed.practitioners && Array.isArray(parsed.practitioners)) {
        parsed.practitioners = parsed.practitioners.map((p: Practitioner) => {
          const expiryDate = new Date(p.expiryDate);
          if (p.status === MembershipStatus.ACTIVE && expiryDate < now) {
            p.status = MembershipStatus.EXPIRED;
            p.updatedAt = now.toISOString();
          }
          return p;
        });
      }

      // Auto-migrate standard user logins if present in the loaded file
      if (parsed.users && Array.isArray(parsed.users)) {
        let modified = false;
        parsed.users = parsed.users.map((u: User) => {
          if (u.username === "admin") {
            u.username = "nthmwu-admin";
            modified = true;
          } else if (u.username === "kd_agent") {
            u.username = "nthmwu-kd-kd01-2026-00001";
            modified = true;
          } else if (u.username === "la_agent") {
            u.username = "nthmwu-lg-lg01-2026-00001";
            modified = true;
          }
          return u;
        });
        if (modified) {
          // Commit modern usernames immediately back to the local save
          saveDB(parsed);
        }
      }

      return parsed;
    }
  } catch (error) {
    console.error("Error loading database file, falling back to seeds...", error);
  }

  const defaultDb: DBStructure = {
    users: initialUsers,
    practitioners: initialPractitioners,
    payments: initialPayments,
    renewals: [],
    auditLogs: initialAuditLogs,
    settings: initialSettings
  };
  saveDB(defaultDb);
  return defaultDb;
}

function saveDB(db: DBStructure) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Error saving database file:", error);
  }
}

// Logger helper
function addLog(action: string, details: string, user?: { id: string; username: string; role: string }) {
  const db = loadDB();
  const newLog: AuditLog = {
    id: "log-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
    timestamp: new Date().toISOString(),
    userId: user?.id || "public-user",
    username: user?.username || "Public Portal",
    role: user?.role || "PUBLIC",
    action,
    details
  };
  db.auditLogs.unshift(newLog);
  saveDB(db);
}

// Serve uploaded asset files directly
app.get("/coat_of_arms.png", (req, res) => {
  const filePath = path.join(process.cwd(), "coat_of_arms.png");
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send("File not found");
  }
});

app.get("/nthmwu_logo.png", (req, res) => {
  const filePath = path.join(process.cwd(), "nthmwu_logo.png");
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send("File not found");
  }
});

app.get("/signature.png", (req, res) => {
  const filePath = path.join(process.cwd(), "signature.png");
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send("File not found");
  }
});

// --- REST API ENDPOINTS ---

// Check API status
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date() });
});

// Settings Getter and Setter
app.get("/api/settings", (req, res) => {
  const db = loadDB();
  res.json(db.settings);
});

app.put("/api/settings", (req, res) => {
  const db = loadDB();
  const { registrationFee, renewalFee, unionPresidentName, unionSecretaryName, contactPhone, contactEmail, authUser } = req.body;
  
  db.settings = {
    registrationFee: Number(registrationFee) || db.settings.registrationFee,
    renewalFee: Number(renewalFee) || db.settings.renewalFee,
    unionPresidentName: unionPresidentName || db.settings.unionPresidentName,
    unionSecretaryName: unionSecretaryName || db.settings.unionSecretaryName,
    contactPhone: contactPhone || db.settings.contactPhone,
    contactEmail: contactEmail || db.settings.contactEmail
  };
  
  saveDB(db);
  addLog("SETTINGS_UPDATE", "Updated union system settings", authUser);
  res.json({ success: true, settings: db.settings });
});

// Authentication
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  const db = loadDB();
  
  // Real check with mock password check (simple matching for demo)
  const matchedUser = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
  
  if (!matchedUser) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  if (matchedUser.status === "SUSPENDED") {
    return res.status(403).json({ message: "This agent account has been suspended" });
  }

  // Simple match check: password must match the username case-insensitively
  if (password.toLowerCase() !== username.toLowerCase()) {
    return res.status(401).json({ message: "Incorrect password constraint. Password must match the username." });
  }

  addLog("LOGIN", `Successfully logged in: ${matchedUser.fullName}`, {
    id: matchedUser.id,
    username: matchedUser.username,
    role: matchedUser.role
  });

  res.json({
    success: true,
    user: matchedUser
  });
});

// AGENTS API (Super Admin)
app.get("/api/agents", (req, res) => {
  const db = loadDB();
  // Filter out the superadmin from standard agents list to prevent self-deletion or editing
  const agents = db.users.filter(u => u.role === UserRole.AGENT);
  res.json(agents);
});

app.post("/api/agents", (req, res) => {
  const { username, fullName, stateCovered, agencyCode, authUser } = req.body;
  const db = loadDB();

  if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    return res.status(400).json({ message: "Username already exists" });
  }

  const newAgent: User = {
    id: "agent-" + Date.now(),
    username: username.toLowerCase().replace(/\s+/g, "_"),
    fullName,
    role: UserRole.AGENT,
    stateCovered,
    agencyCode: agencyCode || (stateCovered + "01"),
    status: "ACTIVE",
    createdAt: new Date().toISOString()
  };

  db.users.push(newAgent);
  saveDB(db);
  
  addLog("AGENT_CREATE", `Created Agent account for ${fullName} (${stateCovered})`, authUser);
  res.json({ success: true, agent: newAgent });
});

app.patch("/api/agents/:id/status", (req, res) => {
  const { id } = req.params;
  const { status, authUser } = req.body;
  const db = loadDB();

  const userIdx = db.users.findIndex(u => u.id === id);
  if (userIdx === -1) {
    return res.status(404).json({ message: "Agent not found" });
  }

  db.users[userIdx].status = status;
  saveDB(db);

  addLog("AGENT_STATUS_CHANGE", `Changed Agent ${db.users[userIdx].fullName} status to ${status}`, authUser);
  res.json({ success: true, agent: db.users[userIdx] });
});

app.patch("/api/agents/:id/details", (req, res) => {
  const { id } = req.params;
  const { fullName, stateCovered, agencyCode, authUser } = req.body;
  const db = loadDB();

  const userIdx = db.users.findIndex(u => u.id === id);
  if (userIdx === -1) {
    return res.status(404).json({ message: "Agent not found" });
  }

  db.users[userIdx].fullName = fullName || db.users[userIdx].fullName;
  db.users[userIdx].stateCovered = stateCovered || db.users[userIdx].stateCovered;
  db.users[userIdx].agencyCode = agencyCode || db.users[userIdx].agencyCode;
  
  saveDB(db);

  addLog("AGENT_UPDATE", `Updated Agent details for ${db.users[userIdx].fullName}`, authUser);
  res.json({ success: true, agent: db.users[userIdx] });
});


// PRACTITIONERS API
app.get("/api/practitioners", (req, res) => {
  const db = loadDB();
  res.json(db.practitioners);
});

// Search and Verify by Reg Number or QR
app.get("/api/practitioners/verify/:regNumber", (req, res) => {
  const { regNumber } = req.params;
  const db = loadDB();

  // Normalize search registration number
  const formattedRegNum = regNumber.trim().toUpperCase();

  const practitioner = db.practitioners.find(
    p => p.registrationNumber.toUpperCase() === formattedRegNum || 
         p.id === formattedRegNum
  );

  if (!practitioner) {
    return res.status(404).json({ success: false, message: "Practitioner not found" });
  }

  // Log public verification scan/lookup
  addLog("PUBLIC_VERIFICATION_LOOKUP", `Verified practitioner: ${practitioner.firstName} ${practitioner.surname} (${practitioner.registrationNumber})`, undefined);

  res.json({ success: true, practitioner });
});

// Auto registration sequence counter logic
function getNextRegNumber(stateCode: string, agencyCode: string, year: string, db: DBStructure): string {
  // Pattern: NTHMWU-STATE-STATE01-YEAR-IDnumber
  // Example: NTHMWU-KD-KD01-2026-00035
  const normalizedState = stateCode.toUpperCase();
  const normalizedAgency = agencyCode.toUpperCase();
  
  // Count practitioners with matching state, agency and year to find sequential suffix
  const prefix = `NTHMWU-${normalizedState}-${normalizedAgency}-${year}-`;
  
  const matches = db.practitioners
    .filter(p => p.registrationNumber.startsWith(prefix))
    .map(p => {
      const parts = p.registrationNumber.split("-");
      const numPart = parts[parts.length - 1];
      return parseInt(numPart, 10);
    });

  const nextSeq = matches.length > 0 ? Math.max(...matches) + 1 : 1;
  const paddedSeq = String(nextSeq).padStart(5, "0");
  
  return `${prefix}${paddedSeq}`;
}

// Generate base64 QR Code directly in Server
app.get("/api/qrcode", async (req, res) => {
  const { text } = req.query;
  if (!text) {
    return res.status(400).send("text query parameter required");
  }

  try {
    const dataUrl = await QRCode.toDataURL(String(text), {
      errorCorrectionLevel: "H",
      margin: 1,
      width: 256,
      color: {
        dark: "#111111",
        light: "#FFFFFF"
      }
    });
    res.json({ dataUrl });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

const stateCoordinates: Record<string, string> = {
  "Abia": "AB", "Adamawa": "AD", "Akwa Ibom": "AK", "Anambra": "AN", "Bauchi": "BA", "Bayelsa": "BY",
  "Benue": "BE", "Borno": "BO", "Cross River": "CR", "Delta": "DE", "Ebonyi": "EB", "Edo": "ED",
  "Ekiti": "EK", "Enugu": "EN", "FCT Abuja": "FC", "Gombe": "G0", "Imo": "IM", "Jigawa": "JI",
  "Kaduna": "KD", "Kano": "KN", "Katsina": "KT", "Kebbi": "KE", "Kogi": "KO", "Kwara": "KW",
  "Lagos": "LA", "Nasarawa": "NA", "Niger": "NI", "Ogun": "OG", "Ondo": "ON", "Osun": "OS",
  "Oyo": "OY", "Plateau": "PL", "Rivers": "RI", "Sokoto": "SO", "Taraba": "TA", "Yobe": "YO", "Zamfara": "ZA"
};

function getStateCode(stateName: string): string {
  if (!stateName) return "KD";
  const matched = Object.entries(stateCoordinates).find(([name]) => name.toLowerCase() === stateName.toLowerCase());
  if (matched) return matched[1];
  return stateName.substring(0, 2).toUpperCase();
}

// Handle registration (Agent / Admin)
app.post("/api/practitioners", (req, res) => {
  const db = loadDB();
  const { 
    firstName, surname, gender, dob, phone, email, 
    state, lga, residentialAddress, 
    practiceName, specialty, practiceAddress, yearsOfExperience, 
    passportPhoto, nationalId, certificate,
    paymentMethod, paymentReference, amountPaid,
    authUser
  } = req.body;

  if (!firstName || !surname || !phone || !state || !lga || !passportPhoto) {
    return res.status(400).json({ message: "Required fields are missing. Make sure first name, surname, phone, state, LGA, and passport photo are provided." });
  }

  // Retrieve current year from current local time input
  const currentYear = "2026"; // Consistent with project standard or system clock
  
  const stateCode = getStateCode(state); 
  const agencyCode = authUser?.agencyCode || `${stateCode}01`;

  // Seq generation
  const registrationNumber = getNextRegNumber(stateCode, agencyCode, currentYear, db);

  const issueDate = new Date().toISOString();
  const expiry = new Date();
  expiry.setFullYear(expiry.getFullYear() + 1); // 12 Months
  const expiryDate = expiry.toISOString();

  const newPractitioner: Practitioner = {
    id: "pract-" + Date.now(),
    registrationNumber,
    firstName,
    surname,
    gender,
    dob,
    phone,
    email: email || "",
    state,
    lga,
    residentialAddress,
    practiceName,
    specialty,
    practiceAddress,
    yearsOfExperience: Number(yearsOfExperience) || 0,
    passportPhoto, // Base64
    nationalId: nationalId || "",
    certificate: certificate || "",
    amountPaid: Number(amountPaid) || db.settings.registrationFee,
    paymentReference: paymentReference || `REF-MOCK-${Date.now()}`,
    paymentMethod: paymentMethod || "Cash",
    paymentDate: issueDate,
    issueDate,
    expiryDate,
    status: MembershipStatus.ACTIVE,
    registeredByAgentId: authUser?.id || "admin-01",
    registeredByAgentName: authUser?.fullName || "System Admin",
    createdAt: issueDate,
    updatedAt: issueDate
  };

  db.practitioners.push(newPractitioner);

  // Auto record matching payment
  const newPayment: Payment = {
    id: "pay-" + Date.now() + "-" + Math.floor(Math.random() * 100),
    practitionerId: newPractitioner.id,
    practitionerName: `${firstName} ${surname}`,
    agentId: authUser?.id || "admin-01",
    agentName: authUser?.fullName || "System Admin",
    amount: newPractitioner.amountPaid,
    date: issueDate,
    method: newPractitioner.paymentMethod,
    reference: newPractitioner.paymentReference,
    status: PaymentStatus.PAID
  };
  db.payments.push(newPayment);

  saveDB(db);

  addLog(
    "PRACTITIONER_REGISTER", 
    `Registered traditional practitioner ${firstName} ${surname} (${registrationNumber})`, 
    authUser
  );

  res.json({ success: true, practitioner: newPractitioner });
});

// Edit practitioner details (Admin / Agent)
app.patch("/api/practitioners/:id", (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  const index = db.practitioners.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Practitioner not found" });
  }

  const { 
    firstName, surname, gender, dob, phone, email, 
    state, lga, residentialAddress, 
    practiceName, specialty, practiceAddress, yearsOfExperience, 
    passportPhoto, nationalId, certificate, status,
    authUser 
  } = req.body;

  const current = db.practitioners[index];

  // Update fields if provided
  current.firstName = firstName || current.firstName;
  current.surname = surname || current.surname;
  current.gender = gender || current.gender;
  current.dob = dob || current.dob;
  current.phone = phone || current.phone;
  current.email = email || current.email;
  current.state = state || current.state;
  current.lga = lga || current.lga;
  current.residentialAddress = residentialAddress || current.residentialAddress;
  current.practiceName = practiceName || current.practiceName;
  current.specialty = specialty || current.specialty;
  current.practiceAddress = practiceAddress || current.practiceAddress;
  current.yearsOfExperience = yearsOfExperience !== undefined ? Number(yearsOfExperience) : current.yearsOfExperience;
  current.passportPhoto = passportPhoto || current.passportPhoto;
  current.nationalId = nationalId || current.nationalId;
  current.certificate = certificate || current.certificate;
  current.status = status || current.status;
  current.updatedAt = new Date().toISOString();

  saveDB(db);

  addLog(
    "PRACTITIONER_UPDATE", 
    `Updated details of ${current.firstName} ${current.surname} (${current.registrationNumber})`, 
    authUser
  );

  res.json({ success: true, practitioner: current });
});

// Membership Actions (Renew, Suspend, Activate)
app.post("/api/practitioners/:id/renew", (req, res) => {
  const { id } = req.params;
  const { amount, paymentMethod, paymentReference, authUser } = req.body;
  const db = loadDB();

  const idx = db.practitioners.findIndex(p => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ message: "Practitioner not found" });
  }

  const practitioner = db.practitioners[idx];
  const oldExpiry = practitioner.expiryDate;
  
  // Renew adds 12 months to the current expiry date (if in future) OR 12 months from today (if already expired)
  const baseDate = new Date(oldExpiry) > new Date() ? new Date(oldExpiry) : new Date();
  baseDate.setFullYear(baseDate.getFullYear() + 1);
  const newExpiry = baseDate.toISOString();

  practitioner.expiryDate = newExpiry;
  practitioner.status = MembershipStatus.ACTIVE;
  practitioner.updatedAt = new Date().toISOString();

  // Record renewal entry
  const renewal: MembershipRenewal = {
    id: "ren-" + Date.now(),
    practitionerId: practitioner.id,
    oldExpiry,
    newExpiry,
    renewedByUserId: authUser?.id || "admin-01",
    renewedByUserName: authUser?.fullName || "System Admin",
    amount: Number(amount) || db.settings.renewalFee,
    date: new Date().toISOString()
  };
  db.renewals.push(renewal);

  // Record payment entry
  const rPayment: Payment = {
    id: "pay-" + Date.now() + "-ren",
    practitionerId: practitioner.id,
    practitionerName: `${practitioner.firstName} ${practitioner.surname}`,
    agentId: authUser?.id || "admin-01",
    agentName: authUser?.fullName || "System Admin",
    amount: renewal.amount,
    date: renewal.date,
    method: paymentMethod || "Cash Delivery",
    reference: paymentReference || `REN-MOCK-${Date.now()}`,
    status: PaymentStatus.PAID
  };
  db.payments.push(rPayment);

  saveDB(db);

  addLog(
    "PRACTITIONER_RENEW", 
    `Renewed membership for ${practitioner.firstName} ${practitioner.surname} (${practitioner.registrationNumber}) until ${newExpiry.slice(0, 10)}`, 
    authUser
  );

  res.json({ success: true, practitioner });
});

app.post("/api/practitioners/:id/status", (req, res) => {
  const { id } = req.params;
  const { status, authUser } = req.body; // MembershipStatus: ACTIVE, SUSPENDED, EXPIRED
  const db = loadDB();

  const idx = db.practitioners.findIndex(p => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ message: "Practitioner not found" });
  }

  const practitioner = db.practitioners[idx];
  practitioner.status = status;
  practitioner.updatedAt = new Date().toISOString();

  saveDB(db);

  addLog(
    "PRACTITIONER_STATUS_OVERRIDE", 
    `Changed user status of ${practitioner.firstName} ${practitioner.surname} to ${status}`, 
    authUser
  );

  res.json({ success: true, practitioner });
});

// PAYMENTS & STATISTICS REPORT API
app.get("/api/reports/statistics", (req, res) => {
  const db = loadDB();
  const practitioners = db.practitioners;
  const payments = db.payments;
  const agents = db.users.filter(u => u.role === UserRole.AGENT);

  const totalPractitioners = practitioners.length;
  const activePractitioners = practitioners.filter(p => p.status === MembershipStatus.ACTIVE).length;
  const expiredPractitioners = practitioners.filter(p => p.status === MembershipStatus.EXPIRED).length;
  const suspendedPractitioners = practitioners.filter(p => p.status === MembershipStatus.SUSPENDED).length;
  const totalAgents = agents.length;
  const activeAgents = agents.filter(a => a.status === "ACTIVE").length;

  const totalRevenue = payments.reduce((acc, curr) => curr.status === PaymentStatus.PAID ? acc + curr.amount : acc, 0);

  // Stats by State
  const stateStats: { [state: string]: { count: number; revenue: number } } = {};
  practitioners.forEach(p => {
    if (!stateStats[p.state]) {
      stateStats[p.state] = { count: 0, revenue: 0 };
    }
    stateStats[p.state].count += 1;
    stateStats[p.state].revenue += p.amountPaid;
  });

  // Monthly stats
  const monthlyRevenue: { [month: string]: number } = {};
  const monthlyRegistrations: { [month: string]: number } = {};
  
  payments.forEach(p => {
    if (p.status === PaymentStatus.PAID) {
      const monthYear = p.date.slice(0, 7); // YYYY-MM
      monthlyRevenue[monthYear] = (monthlyRevenue[monthYear] || 0) + p.amount;
    }
  });

  practitioners.forEach(p => {
    const monthYear = p.createdAt.slice(0, 7);
    monthlyRegistrations[monthYear] = (monthlyRegistrations[monthYear] || 0) + 1;
  });

  res.json({
    totalPractitioners,
    activePractitioners,
    expiredPractitioners,
    suspendedPractitioners,
    totalAgents,
    activeAgents,
    totalRevenue,
    stateStats,
    monthlyRevenue,
    monthlyRegistrations,
    recentLogs: db.auditLogs.slice(0, 10)
  });
});

app.get("/api/payments", (req, res) => {
  const db = loadDB();
  res.json(db.payments);
});

app.get("/api/audit-logs", (req, res) => {
  const db = loadDB();
  res.json(db.auditLogs);
});


// Start server function and apply Vite Dev Middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Vite middleware for rendering Dev files React frontend on port 3000
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    
    app.use(vite.middlewares);
    console.log("Vite development server middleware mounted.");
  } else {
    // Serve static files in production after build
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files serving from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`-----------------------------------------------------------------`);
    console.log(` NTHMWU Database & Registration Management Server is Running `);
    console.log(` Host: 0.0.0.0`);
    console.log(` Port: ${PORT}`);
    console.log(` URL: http://localhost:${PORT}`);
    console.log(`-----------------------------------------------------------------`);
  });
}

startServer();
