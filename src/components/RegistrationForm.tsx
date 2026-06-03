/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { NIGERIAN_STATES, Practitioner, MembershipStatus, User } from "../types";
import { 
  CheckCircle, FileText, Camera, Upload, 
  CreditCard, UserCheck, ChevronRight, ChevronLeft, ShieldAlert, Coins 
} from "lucide-react";

interface RegistrationFormProps {
  currentUser: User | null;
  onSuccess: (practitioner: Practitioner) => void;
  systemFee: number;
}

export function RegistrationForm({ currentUser, onSuccess, systemFee }: RegistrationFormProps) {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [logoError, setLogoError] = useState(false);

  // Step 1: Personal Info
  const [firstName, setFirstName] = useState("");
  const [surname, setSurname] = useState("");
  const [gender, setGender] = useState<"Male" | "Female" | "Other">("Male");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [stateName, setStateName] = useState("");
  const [lgaList, setLgaList] = useState<string[]>([]);
  const [lgaValue, setLgaValue] = useState("");
  const [residentialAddress, setResidentialAddress] = useState("");

  // Step 2: Professional Info
  const [practiceName, setPracticeName] = useState("");
  const [specialty, setSpecialty] = useState("Traditional Healer");
  const [practiceAddress, setPracticeAddress] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState<number>(3);

  // Step 3: Uploads & Images (using Base64 values)
  const [passportPhoto, setPassportPhoto] = useState<string>("");
  const [nationalId, setNationalId] = useState<string>("");
  const [certificate, setCertificate] = useState<string>("");

  // Step 4: Payment
  const [paymentAmount, setPaymentAmount] = useState<number>(systemFee);
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash Office Delivery");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));

  // Initialize payment amount with current registration fee setting
  useEffect(() => {
    setPaymentAmount(systemFee);
  }, [systemFee]);

  // Handle Nigeria State selection & dynamic listing of LGAs
  useEffect(() => {
    if (!stateName) {
      setLgaList([]);
      setLgaValue("");
      return;
    }
    const matched = NIGERIAN_STATES.find(s => s.name === stateName);
    if (matched) {
      setLgaList(matched.lgas);
      setLgaValue(matched.lgas[0] || "");
    }
  }, [stateName]);



  // Read uploaded files as Base64 helper
  const handleFileRead = (e: React.ChangeEvent<HTMLInputElement>, type: "passport" | "national" | "cert") => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    // Simple file validation limit to ~5MB
    if (file.size > 5 * 1024 * 1024) {
      alert("File size must not exceed 5MB to optimize PVC database synchronization.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        if (type === "passport") setPassportPhoto(reader.result);
        if (type === "national") setNationalId(reader.result);
        if (type === "cert") setCertificate(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNextStep = () => {
    // Validate Current Steps
    if (step === 1) {
      if (!firstName.trim() || !surname.trim() || !dob || !phone.trim() || !stateName || !lgaValue || !residentialAddress.trim()) {
        setErrorMessage("Please fill all required fields in Step 1 before proceeding.");
        return;
      }
    }
    if (step === 2) {
      if (!practiceName.trim() || !practiceAddress.trim()) {
        setErrorMessage("Please fill in healthcare practice name and practice location address.");
        return;
      }
    }
    if (step === 3) {
      if (!passportPhoto) {
        setErrorMessage("Upload of a high quality Passport Photograph is strictly required for printable membership credentials.");
        return;
      }
    }
    if (step === 4) {
      if (!paymentReference.trim()) {
        setErrorMessage("Payment verification requires a valid Transaction Slip reference ID.");
        return;
      }
    }

    setErrorMessage("");
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setErrorMessage("");
    setStep(prev => prev - 1);
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/practitioners", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          firstName,
          surname,
          gender,
          dob,
          phone,
          email,
          state: stateName,
          lga: lgaValue,
          residentialAddress,
          practiceName,
          specialty,
          practiceAddress,
          yearsOfExperience,
          passportPhoto,
          nationalId,
          certificate,
          paymentMethod,
          paymentReference,
          amountPaid: paymentAmount,
          authUser: currentUser
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to submit traditional practitioner registration.");
      }

      const result = await response.json();
      if (result.success && result.practitioner) {
        onSuccess(result.practitioner);
      } else {
        throw new Error("Unrecognized server response wrapper.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Something went wrong. Please check your data connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm max-w-4xl mx-auto overflow-hidden" id="registration-form-root">
      
      {/* Visual Form Head banner */}
      <div className="bg-[#0B1E36] p-6 text-white border-b-4 border-[#008751]" id="form-top-banner">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center overflow-hidden shadow-sm border border-white/20 pr-0.5 pb-0.5">
            {!logoError ? (
              <img 
                src="/nthmwu_logo.png" 
                alt="Logo" 
                className="w-8 h-8 object-contain" 
                onError={() => setLogoError(true)}
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-xl">🇳🇬</span>
            )}
          </div>
          <div>
            <span className="text-[10px] text-[#10B981] font-bold tracking-widest uppercase font-mono">NTHMWU Central Portal Registry</span>
            <h2 className="text-xl font-display font-semibold text-white tracking-tight" id="form-main-title">New Practitioner Registration Profile</h2>
          </div>
        </div>

        {/* Dynamic MultiStep Progress Progress */}
        <div className="grid grid-cols-5 gap-2 mt-6" id="wizard-step-progress-row">
          {[
            { stepNum: 1, label: "Personal", icon: UserCheck },
            { stepNum: 2, label: "Professional", icon: FileText },
            { stepNum: 3, label: "Documents", icon: Camera },
            { stepNum: 4, label: "Receipt/Fees", icon: CreditCard },
            { stepNum: 5, label: "Verification", icon: CheckCircle }
          ].map((item) => (
            <div 
              key={item.stepNum} 
              className={`flex flex-col items-center pb-2 border-b-2 text-center transition ${
                step >= item.stepNum ? "border-[#008751] text-white" : "border-slate-800 text-slate-500"
              }`}
            >
              <item.icon className={`w-5 h-5 mb-1 ${step === item.stepNum ? "text-[#10B981]" : ""}`} />
              <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline">{item.label}</span>
              <span className="text-[9px] font-mono sm:hidden">S{item.stepNum}</span>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmitRegistration} className="p-6 sm:p-8" id="practitioner-regist-form">
        
        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl p-4 mb-6 flex gap-3 items-start" id="error-alert">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Validation Alert</p>
              <p className="text-xs mt-0.5">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* STEP 1: Personal Information */}
        {step === 1 && (
          <div className="space-y-6" id="form-step-1">
            <h3 className="text-base font-display font-semibold text-slate-900 border-b border-slate-100 pb-2">Step 1: Bio-Data & Primary Location</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-firstname">First Name <span className="text-rose-500">*</span></label>
                <input 
                  type="text" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Bature"
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                  required
                />
              </div>

               <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-surname">Surname <span className="text-rose-500">*</span></label>
                <input 
                  type="text" 
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  placeholder="e.g. Danjuma"
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-gender">Gender <span className="text-rose-500">*</span></label>
                <select 
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-dob">Date of Birth <span className="text-rose-500">*</span></label>
                <input 
                  type="date" 
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-phone">Phone Number <span className="text-rose-500">*</span></label>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 08039876543"
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-email">Email Address</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. bature@gmail.com"
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-state">State of Origin <span className="text-rose-500">*</span></label>
                  <select 
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                    required
                  >
                    <option value="">-- Choose State --</option>
                    {NIGERIAN_STATES.map(s => (
                      <option key={s.code} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-lga">LGA <span className="text-rose-500">*</span></label>
                  <select 
                    value={lgaValue}
                    disabled={!stateName}
                    onChange={(e) => setLgaValue(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none disabled:bg-slate-100"
                    required
                  >
                    {!stateName ? (
                      <option value="">Select state first</option>
                    ) : (
                      lgaList.map(lga => (
                        <option key={lga} value={lga}>{lga}</option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-resaddress">Residential Address <span className="text-rose-500">*</span></label>
              <textarea 
                value={residentialAddress}
                onChange={(e) => setResidentialAddress(e.target.value)}
                placeholder="No. 12 Unguwan Shanu, Kaduna, Nigeria"
                className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none min-h-[80px]"
                required
              />
            </div>
          </div>
        )}

        {/* STEP 2: Professional Information */}
        {step === 2 && (
          <div className="space-y-6" id="form-step-2">
            <h3 className="text-base font-display font-semibold text-slate-900 border-b border-slate-100 pb-2">Step 2: Healthcare Practice & Experience</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-practice">Healthcare Practice Name <span className="text-rose-500">*</span></label>
                <input 
                  type="text" 
                  value={practiceName}
                  onChange={(e) => setPracticeName(e.target.value)}
                  placeholder="e.g. Dogara Herbal Healing Home"
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-years">Years of Experience <span className="text-rose-500">*</span></label>
                <input 
                  type="number" 
                  value={yearsOfExperience}
                  onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                  min="1"
                  max="100"
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-practiceadd">Practice Address / Physical Base Location <span className="text-rose-500">*</span></label>
              <textarea 
                value={practiceAddress}
                onChange={(e) => setPracticeAddress(e.target.value)}
                placeholder="Clinic compound/consultation complex address"
                className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none min-h-[80px]"
                required
              />
            </div>
          </div>
        )}

        {/* STEP 3: Uploads */}
        {step === 3 && (
          <div className="space-y-6" id="form-step-3">
            <div>
              <h3 className="text-base font-display font-semibold text-slate-900" id="uploads-step-title">Step 3: Upload Portrait Photo & Credentials</h3>
              <p className="text-xs text-slate-500 mt-1">Provide a portrait photo showing your full face with clean illumination. It will be printed directly on the CR80 PVC card credentials.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              
              {/* Portrait Photo Upload */}
              <div className="space-y-4">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Passport Photograph <span className="text-rose-500">*</span></label>
                
                <div className="flex items-center gap-4">
                  {passportPhoto ? (
                    <div className="w-24 h-32 border-2 border-[#008751] rounded-lg overflow-hidden shrink-0 relative bg-slate-50">
                      <img src={passportPhoto} alt="Passport preview" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => setPassportPhoto("")}
                        className="absolute bottom-1 left-1 right-1 bg-red-600 hover:bg-red-700 text-white font-semibold text-[8px] rounded py-1 uppercase tracking-wide transition"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="w-24 h-32 border border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-center p-2 text-slate-400 bg-slate-50 shrink-0">
                      <Camera className="w-8 h-8 text-slate-300 mb-1" />
                      <span className="text-[8px] leading-tight font-semibold uppercase">Pending Passport Selection</span>
                    </div>
                  )}

                  <div className="flex-1 space-y-2">
                    <label className="cursor-pointer bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs py-2 px-4 rounded-lg block text-center transition">
                      <Upload className="w-4 h-4 inline-block mr-1.5 text-[#008751]" />
                      Browse Files
                      <input 
                        type="file" 
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileRead(e, "passport")}
                      />
                    </label>
                    <p className="text-[10px] text-slate-400">Accepts PNG, JPG, JPEG up to 5MB.</p>
                  </div>
                </div>


              </div>

              {/* Optional Documents */}
              <div className="space-y-6 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest border-b border-slate-200 pb-1.5">Supporting Credentials (Optional)</p>
                
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">National I.D. / NIN Document</label>
                  <div className="flex items-center gap-3">
                    <input 
                      type="file" 
                      accept="image/*,application/pdf"
                      onChange={(e) => handleFileRead(e, "national")}
                      className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-slate-200 file:text-slate-700 hover:file:bg-slate-300"
                    />
                    {nationalId && (
                      <span className="text-[10.5px] text-emerald-600 font-semibold shrink-0">✓ Uploaded</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Herbalism / Traditional Training Certificate</label>
                  <div className="flex items-center gap-3">
                    <input 
                      type="file" 
                      accept="image/*,application/pdf"
                      onChange={(e) => handleFileRead(e, "cert")}
                      className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-slate-200 file:text-slate-700 hover:file:bg-slate-300"
                    />
                    {certificate && (
                      <span className="text-[10.5px] text-emerald-600 font-semibold shrink-0">✓ Uploaded</span>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* STEP 4: Payment Information */}
        {step === 4 && (
          <div className="space-y-6" id="form-step-4">
            <h3 className="text-base font-display font-semibold text-slate-900 border-b border-slate-100 pb-2">Step 4: Union Membership Dues Receipt</h3>
            
            <div className="bg-[#0B1E36] p-5 rounded-xl text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center text-[#10B981]">
                  <Coins className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-rose-400 font-bold uppercase tracking-wider">Compulsory Central Registration Fee</p>
                  <h4 className="text-xl font-black">₦{paymentAmount.toLocaleString()} <span className="text-xs font-normal text-slate-300">NGN</span></h4>
                </div>
              </div>
              <div className="text-slate-400 text-[10px] max-w-xs">
                <span>The registration dues cover 12 calendar months of full practice validation credentials. All fees must be deposited directly to Kaduna Central Union banks.</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-paymethod">Payment Method <span className="text-rose-500">*</span></label>
                <select 
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                >
                  <option value="Cash Office Delivery">Cash Office Delivery</option>
                  <option value="Paystack">Paystack</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-payref">Transaction Reference Suffix <span className="text-rose-500">*</span></label>
                <input 
                  type="text" 
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="e.g. TXN-NTH-88390234"
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5" id="lbl-paydate">Date Deposited <span className="text-rose-500">*</span></label>
                <input 
                  type="date" 
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#008751] outline-none"
                  required
                />
              </div>
            </div>
            
            <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-lg p-4 font-medium flex gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0 text-amber-600" />
              <span>Agents and Clerks are strictly instructed to double-check bank slip references before finalizing submission to prevent credential cancellation audits.</span>
            </div>
          </div>
        )}

        {/* STEP 5: Confirmation */}
        {step === 5 && (
          <div className="space-y-6" id="form-step-5">
            <h3 className="text-base font-display font-semibold text-slate-900 border-b border-slate-100 pb-2">Step 5: Information Accuracy Confirmation</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-5 rounded-2xl border border-slate-200 text-xs">
              
              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px] text-[#1E3A8A]">Personal Profile Summary</h4>
                <div className="space-y-1 text-slate-600">
                  <p><strong>Full Name:</strong> {surname.toUpperCase()}, {firstName}</p>
                  <p><strong>Birth Date:</strong> {dob}</p>
                  <p><strong>Gender / Tel:</strong> {gender} / {phone}</p>
                  <p><strong>Email:</strong> {email || "No Email Registered"}</p>
                  <p><strong>Geography:</strong> {stateName} State, {lgaValue} LGA</p>
                  <p><strong>Resident Location:</strong> {residentialAddress}</p>
                </div>
              </div>

              <div className="space-y-3 border-t md:border-t-0 md:border-l border-slate-200 pt-3 md:pt-0 md:pl-6">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px] text-[#1E3A8A]">Professional Specialty</h4>
                <div className="space-y-1 text-slate-600">
                  <p><strong>Practice:</strong> {practiceName}</p>
                  <p><strong>Years Valid:</strong> {yearsOfExperience} Years Clinical Exp</p>
                  <p><strong>Practice Base:</strong> {practiceAddress}</p>
                  <p className="mt-2 text-rose-800"><strong>Dues Registered:</strong> ₦{paymentAmount.toLocaleString()} NGN ({paymentMethod})</p>
                  <p className="text-slate-800 truncate"><strong>Ref Slip Code:</strong> {paymentReference}</p>
                </div>
              </div>

            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-800 text-xs flex gap-3">
              <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
              <div>
                <p className="font-bold">Ready to Register Suffix</p>
                <p className="mt-0.5">Clicking "Finalize registration" below will auto-generate your sequential registration ID number, register your practicing details into standard Nigerian federal grids, and produce downloadable front/back credentials.</p>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Navigation Panel */}
        <div className="flex justify-between items-center border-t border-slate-100 pt-6 mt-8" id="wizard-navigation-buttons">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrevStep}
              className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition text-slate-600 text-xs font-semibold flex items-center gap-1"
              id="btn-back-step"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back Section</span>
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="px-5 py-2 bg-[#008751] hover:bg-[#007043] text-white rounded-lg transition text-xs font-bold flex items-center gap-1"
              id="btn-next-step"
            >
              <span>Continue Form</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white rounded-lg transition text-xs font-bold flex items-center gap-1.5 shadow-md"
              id="btn-submit-registration"
            >
              <span>{isSubmitting ? "Generating Registration Suffix..." : "Finalize & Generate PVC ID"}</span>
              <UserCheck className="w-4 h-4" />
            </button>
          )}
        </div>

      </form>
    </div>
  );
}
