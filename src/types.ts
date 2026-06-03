/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  AGENT = "AGENT"
}

export enum MembershipStatus {
  ACTIVE = "ACTIVE",
  EXPIRED = "EXPIRED",
  SUSPENDED = "SUSPENDED"
}

export enum PaymentStatus {
  PAID = "PAID",
  PENDING = "PENDING",
  FAILED = "FAILED"
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  stateCovered: string; // e.g. "KD" for Kaduna, "KT" for Katsina, "ALL" for Admin
  agencyCode?: string;   // e.g. "KD01"
  status: "ACTIVE" | "SUSPENDED";
  createdAt: string;
}

export interface Practitioner {
  id: string;
  registrationNumber: string; // Unique generated: e.g. NTHMWU-KD-KD01-2026-00035
  firstName: string;
  surname: string;
  gender: "Male" | "Female" | "Other";
  dob: string;
  phone: string;
  email: string;
  state: string; // Nigerian State
  lga: string;   // Nigerian LGA
  residentialAddress: string;
  practiceName: string;
  specialty: string; // e.g., Herbal therapist, Bone setter, Traditional Birth Attendant
  practiceAddress: string;
  yearsOfExperience: number;
  passportPhoto: string; // Base64 or URL
  nationalId?: string;   // Optional base64 or status
  certificate?: string;  // Optional base64 or status
  amountPaid: number;
  paymentReference: string;
  paymentMethod: string;
  paymentDate: string;
  expiryDate: string;
  issueDate: string;
  status: MembershipStatus;
  registeredByAgentId: string;
  registeredByAgentName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  practitionerId: string;
  practitionerName: string;
  agentId: string;
  agentName: string;
  amount: number;
  date: string;
  method: string;
  reference: string;
  status: PaymentStatus;
}

export interface MembershipRenewal {
  id: string;
  practitionerId: string;
  oldExpiry: string;
  newExpiry: string;
  renewedByUserId: string;
  renewedByUserName: string;
  amount: number;
  date: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  username: string;
  role: string;
  action: string;
  details: string;
}

export interface SystemSettings {
  registrationFee: number;
  renewalFee: number;
  unionPresidentName: string;
  unionSecretaryName: string;
  contactPhone: string;
  contactEmail: string;
}

// Pre-configured Nigerian States and sample LGAs for registration
export const NIGERIAN_STATES = [
  { code: "AB", name: "Abia", lgas: ["Aba North", "Aba South", "Arochukwu", "Ohafia", "Umuahia North"] },
  { code: "AD", name: "Adamawa", lgas: ["Demsa", "Ganye", "Mubi North", "Mubi South", "Yola North"] },
  { code: "AK", name: "Akwa Ibom", lgas: ["Eket", "Ikot Ekpene", "Oron", "Uyo", "Abak"] },
  { code: "AN", name: "Anambra", lgas: ["Awka North", "Awka South", "Onitsha North", "Onitsha South", "Nnewi North"] },
  { code: "BA", name: "Bauchi", lgas: ["Bauchi", "Azare", "Misau", "Katagum", "Tafawa Balewa"] },
  { code: "BY", name: "Bayelsa", lgas: ["Yenagoa", "Brass", "Ogbia", "Sagbama"] },
  { code: "BE", name: "Benue", lgas: ["Makurdi", "Gboko", "Otukpo", "Katsina-Ala"] },
  { code: "BO", name: "Borno", lgas: ["Maiduguri", "Biu", "Bama", "Gwoza"] },
  { code: "CR", name: "Cross River", lgas: ["Calabar Municipal", "Calabar South", "Ikom", "Ogoja", "Obudu"] },
  { code: "DE", name: "Delta", lgas: ["Asaba", "Warri South", "Sapele", "Ughelli North", "Agbor"] },
  { code: "EB", name: "Ebonyi", lgas: ["Abakaliki", "Afikpo North", "Onueke", "Ishielu"] },
  { code: "ED", name: "Edo", lgas: ["Benin City", "Uromi", "Auchi", "Ekpoma"] },
  { code: "EK", name: "Ekiti", lgas: ["Ado-Ekiti", "Ikere", "Oye", "Ijero"] },
  { code: "EN", name: "Enugu", lgas: ["Enugu North", "Enugu South", "Nsukka", "Udi"] },
  { code: "FC", name: "FCT Abuja", lgas: ["AMAC", "Bwari", "Gwagwalada", "Kuje", "Abaji"] },
  { code: "G0", name: "Gombe", lgas: ["Gombe", "Kaltungo", "Dukku", "Yashikira"] },
  { code: "IM", name: "Imo", lgas: ["Owerri Municipal", "Orlu", "Okigwe", "Mbaitoli"] },
  { code: "JI", name: "Jigawa", lgas: ["Dutse", "Hadejia", "Kazaure", "Gumel", "Ringim"] },
  { code: "KD", name: "Kaduna", lgas: ["Kaduna North", "Kaduna South", "Zaria", "Sabon Gari", "Kafanchan"] },
  { code: "KN", name: "Kano", lgas: ["Kano Municipal", "Fagge", "Gwale", "Nassarawa", "Tarauni", "Dala"] },
  { code: "KT", name: "Katsina", lgas: ["Katsina", "Funtua", "Daura", "Malumfashi", "Dutsin-Ma"] },
  { code: "KE", name: "Kebbi", lgas: ["Birnin Kebbi", "Argungu", "Yauri", "Zuru"] },
  { code: "KO", name: "Kogi", lgas: ["Lokoja", "Okene", "Idah", "Kabba", "Anyigba"] },
  { code: "KW", name: "Kwara", lgas: ["Ilorin West", "Ilorin East", "Ilorin South", "Offa", "Omu-Aran"] },
  { code: "LA", name: "Lagos", lgas: ["Ikeja", "Lagos Island", "Alimosho", "Surulere", "Badagry", "Epe", "Ikorodu"] },
  { code: "NA", name: "Nasarawa", lgas: ["Lafia", "Keffi", "Akwanga", "Karu", "Nasarawa"] },
  { code: "NI", name: "Niger", lgas: ["Minna", "Bida", "Suleja", "Kontagora", "Chanchaga"] },
  { code: "OG", name: "Ogun", lgas: ["Abeokuta South", "Ijebu Ode", "Sagamu", "Ota", "Abeokuta North"] },
  { code: "ON", name: "Ondo", lgas: ["Akure South", "Owo", "Ondo West", "Okitipupa", "Ikare"] },
  { code: "OS", name: "Osun", lgas: ["Osogbo", "Ile-Ife", "Ilesa East", "Ede North", "Iwo"] },
  { code: "OY", name: "Oyo", lgas: ["Ibadan North", "Ibadan South-West", "Ogbomosho North", "Oyo East", "Saki West"] },
  { code: "PL", name: "Plateau", lgas: ["Jos North", "Jos South", "Bukuru", "Pankshin", "Shendam"] },
  { code: "RI", name: "Rivers", lgas: ["Port Harcourt", "Obio-Akpor", "Bonny", "Bori", "Degema"] },
  { code: "SO", name: "Sokoto", lgas: ["Sokoto North", "Sokoto South", "Wamako", "Gwadabawa"] },
  { code: "TA", name: "Taraba", lgas: ["Jalingo", "Wukari", "Gembu", "Bali"] },
  { code: "YO", name: "Yobe", lgas: ["Damaturu", "Potiskum", "Gashua", "Nguru"] },
  { code: "ZA", name: "Zamfara", lgas: ["Gusau", "Kaura Namoda", "Talata Mafara", "Anka"] }
];
