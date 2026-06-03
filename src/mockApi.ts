/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import QRCode from "qrcode";
import { User, UserRole, Practitioner, Payment, MembershipRenewal, AuditLog, SystemSettings, MembershipStatus, PaymentStatus } from "./types";

interface DBStructure {
  users: User[];
  practitioners: Practitioner[];
  payments: Payment[];
  renewals: MembershipRenewal[];
  auditLogs: AuditLog[];
  settings: SystemSettings;
}

const DB_KEY = "nthmwu_db";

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
    passportPhoto: "", 
    amountPaid: 25000,
    paymentReference: "PAY-NTH-KD-88746",
    paymentMethod: "Bank Transfer",
    paymentDate: "2026-02-20T11:00:00Z",
    issueDate: "2026-02-20T00:00:00Z",
    expiryDate: "2027-02-20T00:00:00Z", 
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
    expiryDate: "2026-04-10T00:00:00Z", 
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

function getNextRegNumber(stateCode: string, agencyCode: string, year: string, db: DBStructure): string {
  const normalizedState = stateCode.toUpperCase();
  const normalizedAgency = agencyCode.toUpperCase();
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

function getDB(): DBStructure {
  const data = localStorage.getItem(DB_KEY);
  if (data) {
    try {
      const parsed = JSON.parse(data);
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
      return parsed;
    } catch (e) {
      console.error("Failed to parse mock database, resetting...", e);
    }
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
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function addLog(db: DBStructure, action: string, details: string, user?: { id: string; username: string; role: string }) {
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

// Global fetch override setup
const originalFetch = window.fetch;
let useMock = false;

const checkServerHealth = async () => {
  if (window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
    useMock = true;
    console.log("[Mock API] Redirecting API requests to client-side localStorage mock backend (Vercel/Cloud host detected).");
    return;
  }
  
  try {
    const res = await originalFetch("/api/health", { method: "GET" });
    if (!res.ok) {
      useMock = true;
      console.log("[Mock API] Local backend health failed. Using client-side mock backend.");
    } else {
      console.log("[Mock API] Local backend is active. Forwarding API requests to Express server.");
    }
  } catch (e) {
    useMock = true;
    console.log("[Mock API] Local backend server is unreachable. Using client-side mock backend.");
  }
};

checkServerHealth();

window.fetch = async function (input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const urlStr = typeof input === "string" ? input : (input instanceof URL ? input.href : input.url);
  
  if (!urlStr.includes("/api/") || !useMock) {
    return originalFetch.apply(this, arguments as any);
  }
  
  let pathname = "";
  let searchParams = new URLSearchParams();
  try {
    const urlObj = new URL(urlStr, window.location.origin);
    pathname = urlObj.pathname;
    searchParams = urlObj.searchParams;
  } catch (e) {
    const match = urlStr.match(/\/api\/[^\?]+/);
    pathname = match ? match[0] : "";
  }
  
  const method = init?.method?.toUpperCase() || "GET";
  const body = init?.body ? JSON.parse(init.body as string) : {};
  
  try {
    const res = await handleMockRequest(method, pathname, searchParams, body);
    return new Response(JSON.stringify(res.data), {
      status: res.status,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ message: err.message || "Internal Mock Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

async function handleMockRequest(method: string, pathname: string, searchParams: URLSearchParams, body: any): Promise<{ status: number; data: any }> {
  const db = getDB();
  
  // 1. Health check
  if (pathname === "/api/health" && method === "GET") {
    return { status: 200, data: { status: "healthy", timestamp: new Date() } };
  }
  
  // 2. Settings Getter & Setter
  if (pathname === "/api/settings") {
    if (method === "GET") {
      return { status: 200, data: db.settings };
    }
    if (method === "PUT") {
      const { registrationFee, renewalFee, unionPresidentName, unionSecretaryName, contactPhone, contactEmail, authUser } = body;
      db.settings = {
        registrationFee: Number(registrationFee) || db.settings.registrationFee,
        renewalFee: Number(renewalFee) || db.settings.renewalFee,
        unionPresidentName: unionPresidentName || db.settings.unionPresidentName,
        unionSecretaryName: unionSecretaryName || db.settings.unionSecretaryName,
        contactPhone: contactPhone || db.settings.contactPhone,
        contactEmail: contactEmail || db.settings.contactEmail
      };
      saveDB(db);
      addLog(db, "SETTINGS_UPDATE", "Updated union system settings", authUser);
      return { status: 200, data: { success: true, settings: db.settings } };
    }
  }
  
  // 3. Authentication
  if (pathname === "/api/auth/login" && method === "POST") {
    const { username, password } = body;
    const matchedUser = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    
    if (!matchedUser) {
      return { status: 401, data: { message: "Invalid credentials" } };
    }
    if (matchedUser.status === "SUSPENDED") {
      return { status: 403, data: { message: "This agent account has been suspended" } };
    }
    if (password.toLowerCase() !== username.toLowerCase()) {
      return { status: 401, data: { message: "Incorrect password constraint. Password must match the username." } };
    }
    
    addLog(db, "LOGIN", `Successfully logged in: ${matchedUser.fullName}`, {
      id: matchedUser.id,
      username: matchedUser.username,
      role: matchedUser.role
    });
    
    return { status: 200, data: { success: true, user: matchedUser } };
  }
  
  // 4. Agents (Super Admin)
  if (pathname === "/api/agents" && method === "GET") {
    const agents = db.users.filter(u => u.role === UserRole.AGENT);
    return { status: 200, data: agents };
  }
  
  if (pathname === "/api/agents" && method === "POST") {
    const { username, fullName, stateCovered, agencyCode, authUser } = body;
    if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      return { status: 400, data: { message: "Username already exists" } };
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
    
    addLog(db, "AGENT_CREATE", `Created Agent account for ${fullName} (${stateCovered})`, authUser);
    return { status: 200, data: { success: true, agent: newAgent } };
  }
  
  const agentStatusMatch = pathname.match(/\/api\/agents\/([^\/]+)\/status/);
  if (agentStatusMatch && method === "PATCH") {
    const id = agentStatusMatch[1];
    const { status, authUser } = body;
    const userIdx = db.users.findIndex(u => u.id === id);
    if (userIdx === -1) {
      return { status: 404, data: { message: "Agent not found" } };
    }
    
    db.users[userIdx].status = status;
    saveDB(db);
    
    addLog(db, "AGENT_STATUS_CHANGE", `Changed Agent ${db.users[userIdx].fullName} status to ${status}`, authUser);
    return { status: 200, data: { success: true, agent: db.users[userIdx] } };
  }
  
  const agentDetailsMatch = pathname.match(/\/api\/agents\/([^\/]+)\/details/);
  if (agentDetailsMatch && method === "PATCH") {
    const id = agentDetailsMatch[1];
    const { fullName, stateCovered, agencyCode, authUser } = body;
    const userIdx = db.users.findIndex(u => u.id === id);
    if (userIdx === -1) {
      return { status: 404, data: { message: "Agent not found" } };
    }
    
    db.users[userIdx].fullName = fullName || db.users[userIdx].fullName;
    db.users[userIdx].stateCovered = stateCovered || db.users[userIdx].stateCovered;
    db.users[userIdx].agencyCode = agencyCode || db.users[userIdx].agencyCode;
    saveDB(db);
    
    addLog(db, "AGENT_UPDATE", `Updated Agent details for ${db.users[userIdx].fullName}`, authUser);
    return { status: 200, data: { success: true, agent: db.users[userIdx] } };
  }
  
  // 5. Practitioners List
  if (pathname === "/api/practitioners" && method === "GET") {
    return { status: 200, data: db.practitioners };
  }
  
  // 6. Register Practitioner
  if (pathname === "/api/practitioners" && method === "POST") {
    const { 
      firstName, surname, gender, dob, phone, email, 
      state, lga, residentialAddress, 
      practiceName, specialty, practiceAddress, yearsOfExperience, 
      passportPhoto, nationalId, certificate,
      paymentMethod, paymentReference, amountPaid,
      authUser
    } = body;
    
    if (!firstName || !surname || !phone || !state || !lga || !passportPhoto) {
      return { status: 400, data: { message: "Required fields are missing. Make sure first name, surname, phone, state, LGA, and passport photo are provided." } };
    }
    
    const currentYear = "2026";
    const stateCode = getStateCode(state);
    const agencyCode = authUser?.agencyCode || `${stateCode}01`;
    const registrationNumber = getNextRegNumber(stateCode, agencyCode, currentYear, db);
    
    const issueDate = new Date().toISOString();
    const expiry = new Date();
    expiry.setFullYear(expiry.getFullYear() + 1);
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
      passportPhoto,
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
    
    addLog(db, "PRACTITIONER_REGISTER", `Registered traditional practitioner ${firstName} ${surname} (${registrationNumber})`, authUser);
    return { status: 200, data: { success: true, practitioner: newPractitioner } };
  }
  
  // 7. Verify / Search Practitioner
  const verifyMatch = pathname.match(/\/api\/practitioners\/verify\/([^\/]+)/);
  if (verifyMatch && method === "GET") {
    const regNumber = decodeURIComponent(verifyMatch[1]);
    const formattedRegNum = regNumber.trim().toUpperCase();
    const practitioner = db.practitioners.find(
      p => p.registrationNumber.toUpperCase() === formattedRegNum || p.id === formattedRegNum
    );
    
    if (!practitioner) {
      return { status: 404, data: { success: false, message: "Practitioner not found" } };
    }
    
    addLog(db, "PUBLIC_VERIFICATION_LOOKUP", `Verified practitioner: ${practitioner.firstName} ${practitioner.surname} (${practitioner.registrationNumber})`, undefined);
    return { status: 200, data: { success: true, practitioner } };
  }
  
  // 8. Update Practitioner details
  const practitionerUpdateMatch = pathname.match(/\/api\/practitioners\/([^\/]+)$/);
  if (practitionerUpdateMatch && method === "PATCH") {
    const id = practitionerUpdateMatch[1];
    const index = db.practitioners.findIndex(p => p.id === id);
    if (index === -1) {
      return { status: 404, data: { message: "Practitioner not found" } };
    }
    
    const current = db.practitioners[index];
    const { 
      firstName, surname, gender, dob, phone, email, 
      state, lga, residentialAddress, 
      practiceName, specialty, practiceAddress, yearsOfExperience, 
      passportPhoto, nationalId, certificate, status,
      authUser 
    } = body;
    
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
    
    addLog(db, "PRACTITIONER_UPDATE", `Updated details of ${current.firstName} ${current.surname} (${current.registrationNumber})`, authUser);
    return { status: 200, data: { success: true, practitioner: current } };
  }
  
  // 9. Renew Practitioner Membership
  const renewMatch = pathname.match(/\/api\/practitioners\/([^\/]+)\/renew/);
  if (renewMatch && method === "POST") {
    const id = renewMatch[1];
    const idx = db.practitioners.findIndex(p => p.id === id);
    if (idx === -1) {
      return { status: 404, data: { message: "Practitioner not found" } };
    }
    
    const practitioner = db.practitioners[idx];
    const { amount, paymentMethod, paymentReference, authUser } = body;
    const oldExpiry = practitioner.expiryDate;
    
    const baseDate = new Date(oldExpiry) > new Date() ? new Date(oldExpiry) : new Date();
    baseDate.setFullYear(baseDate.getFullYear() + 1);
    const newExpiry = baseDate.toISOString();
    
    practitioner.expiryDate = newExpiry;
    practitioner.status = MembershipStatus.ACTIVE;
    practitioner.updatedAt = new Date().toISOString();
    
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
    
    addLog(db, "PRACTITIONER_RENEW", `Renewed membership for ${practitioner.firstName} ${practitioner.surname} (${practitioner.registrationNumber}) until ${newExpiry.slice(0, 10)}`, authUser);
    return { status: 200, data: { success: true, practitioner } };
  }
  
  // 10. Override status
  const overrideMatch = pathname.match(/\/api\/practitioners\/([^\/]+)\/status/);
  if (overrideMatch && method === "POST") {
    const id = overrideMatch[1];
    const idx = db.practitioners.findIndex(p => p.id === id);
    if (idx === -1) {
      return { status: 404, data: { message: "Practitioner not found" } };
    }
    
    const { status, authUser } = body;
    const practitioner = db.practitioners[idx];
    practitioner.status = status;
    practitioner.updatedAt = new Date().toISOString();
    saveDB(db);
    
    addLog(db, "PRACTITIONER_STATUS_OVERRIDE", `Changed user status of ${practitioner.firstName} ${practitioner.surname} to ${status}`, authUser);
    return { status: 200, data: { success: true, practitioner } };
  }
  
  // 11. Generate base64 QR Code directly in Serverless/Browser
  if (pathname === "/api/qrcode" && method === "GET") {
    const text = searchParams.get("text");
    if (!text) {
      return { status: 400, data: { error: "text query parameter required" } };
    }
    
    const dataUrl = await QRCode.toDataURL(String(text), {
      errorCorrectionLevel: "H",
      margin: 1,
      width: 256,
      color: {
        dark: "#111111",
        light: "#FFFFFF"
      }
    });
    return { status: 200, data: { dataUrl } };
  }
  
  // 12. Statistics and Audit Logs
  if (pathname === "/api/reports/statistics" && method === "GET") {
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
    
    const stateStats: { [state: string]: { count: number; revenue: number } } = {};
    practitioners.forEach(p => {
      if (!stateStats[p.state]) {
        stateStats[p.state] = { count: 0, revenue: 0 };
      }
      stateStats[p.state].count += 1;
      stateStats[p.state].revenue += p.amountPaid;
    });
    
    const monthlyRevenue: { [month: string]: number } = {};
    const monthlyRegistrations: { [month: string]: number } = {};
    
    payments.forEach(p => {
      if (p.status === PaymentStatus.PAID) {
        const monthYear = p.date.slice(0, 7);
        monthlyRevenue[monthYear] = (monthlyRevenue[monthYear] || 0) + p.amount;
      }
    });
    
    practitioners.forEach(p => {
      const monthYear = p.createdAt.slice(0, 7);
      monthlyRegistrations[monthYear] = (monthlyRegistrations[monthYear] || 0) + 1;
    });
    
    return {
      status: 200,
      data: {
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
      }
    };
  }
  
  if (pathname === "/api/payments" && method === "GET") {
    return { status: 200, data: db.payments };
  }
  
  if (pathname === "/api/audit-logs" && method === "GET") {
    return { status: 200, data: db.auditLogs };
  }
  
  return { status: 404, data: { message: "Mock API endpoint not found" } };
}
