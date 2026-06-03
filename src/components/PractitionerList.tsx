/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Practitioner, User, UserRole, MembershipStatus, NIGERIAN_STATES } from "../types";
import { 
  Briefcase, Search, Calendar, ChevronRight, Edit, 
  RotateCcw, ShieldCheck, ShieldAlert, CreditCard, X, Save 
} from "lucide-react";

interface PractitionerListProps {
  currentUser: User | null;
  onSelectPractitioner: (p: Practitioner) => void;
  systemRenewalFee: number;
}

export function PractitionerList({ currentUser, onSelectPractitioner, systemRenewalFee }: PractitionerListProps) {
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filtering and search configs
  const [searchText, setSearchText] = useState("");
  const [filterState, setFilterState] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterSpecialty, setFilterSpecialty] = useState("");

  // Edit Practitioner Modal State
  const [editingPractitioner, setEditingPractitioner] = useState<Practitioner | null>(null);
  const [editForm, setEditForm] = useState({
    firstName: "",
    surname: "",
    phone: "",
    email: "",
    specialty: "",
    practiceName: "",
    practiceAddress: ""
  });

  // Renewal Overlay State
  const [renewPractitioner, setRenewPractitioner] = useState<Practitioner | null>(null);
  const [renewalAmount, setRenewalAmount] = useState(systemRenewalFee);
  const [renewalReference, setRenewalReference] = useState("");
  const [renewalMethod, setRenewalMethod] = useState("Bank Transfer");

  const isAdmin = currentUser?.role === UserRole.SUPER_ADMIN;

  const fetchPractitioners = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/practitioners");
      if (res.ok) {
        const data = await res.json();
        setPractitioners(data);
      }
    } catch (e) {
      console.error("Failed to load practitioner registries from node:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPractitioners();
  }, []);

  useEffect(() => {
    setRenewalAmount(systemRenewalFee);
  }, [systemRenewalFee]);

  const handleStatusChange = async (practitionerId: string, itemStatus: MembershipStatus) => {
    const confirmation = window.confirm(`Confirm: Set membership status of this practitioner to ${itemStatus}?`);
    if (!confirmation) return;

    try {
      const res = await fetch(`/api/practitioners/${practitionerId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: itemStatus,
          authUser: currentUser
        })
      });

      if (res.ok) {
        fetchPractitioners();
        alert(`Status changed to ${itemStatus} successfully.`);
      } else {
        alert("Failed to alter status. Contact system admin.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (p: Practitioner) => {
    setEditingPractitioner(p);
    setEditForm({
      firstName: p.firstName,
      surname: p.surname,
      phone: p.phone,
      email: p.email,
      specialty: p.specialty,
      practiceName: p.practiceName,
      practiceAddress: p.practiceAddress
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPractitioner) return;

    try {
      const res = await fetch(`/api/practitioners/${editingPractitioner.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editForm,
          authUser: currentUser
        })
      });

      if (res.ok) {
        setEditingPractitioner(null);
        fetchPractitioners();
        alert("Details updated successfully.");
      } else {
        alert("Verification error while updating registry.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startRenewal = (p: Practitioner) => {
    setRenewPractitioner(p);
    setRenewalReference(`REN-${Date.now().toString().slice(-6)}`);
  };

  const handleConfirmRenewal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewPractitioner) return;

    if (!renewalReference.trim()) {
      alert("Please provide the transaction record reference suffix.");
      return;
    }

    try {
      const res = await fetch(`/api/practitioners/${renewPractitioner.id}/renew`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: renewalAmount,
          paymentMethod: renewalMethod,
          paymentReference: renewalReference,
          authUser: currentUser
        })
      });

      if (res.ok) {
        setRenewPractitioner(null);
        fetchPractitioners();
        alert("Renewal Success! Practice valid dates expanded for 12 months.");
      } else {
        alert("Renewal request rejected. Check reference sequence.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Run matching logic cascades
  const filteredList = practitioners.filter(p => {
    const term = searchText.toLowerCase();
    const searchMatches = 
      p.firstName.toLowerCase().includes(term) ||
      p.surname.toLowerCase().includes(term) ||
      p.registrationNumber.toLowerCase().includes(term) ||
      p.phone.includes(term) ||
      p.practiceName.toLowerCase().includes(term);

    const stateMatches = !filterState || p.state === filterState;
    const statusMatches = !filterStatus || p.status === filterStatus;
    const specialtyMatches = !filterSpecialty || p.specialty === filterSpecialty;

    // Agent limits: Non-admin agents can only browse/manage registrations matching their State Covered OR registered by them
    const stateObj = NIGERIAN_STATES.find(s => s.name.toLowerCase() === p.state.toLowerCase());
    const practitionerStateCode = stateObj ? stateObj.code : "";
    const agentGeographyMatch = isAdmin 
      ? true 
      : (p.registeredByAgentId === currentUser?.id || 
         (practitionerStateCode && practitionerStateCode.toUpperCase() === currentUser?.stateCovered.toUpperCase()) ||
         p.state.substring(0, 2).toUpperCase() === currentUser?.stateCovered.toUpperCase());

    return searchMatches && stateMatches && statusMatches && specialtyMatches && agentGeographyMatch;
  });

  // Extract listing of registered states and specialties dynamically
  const existingStates = Array.from(new Set(practitioners.map(p => p.state)));
  const existingSpecialties = Array.from(new Set(practitioners.map(p => p.specialty)));

  const getStatusBadgeClass = (status: MembershipStatus) => {
    switch (status) {
      case MembershipStatus.ACTIVE:
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
      case MembershipStatus.EXPIRED:
        return "bg-rose-50 text-rose-700 border border-rose-200";
      case MembershipStatus.SUSPENDED:
        return "bg-amber-50 text-amber-500 border border-amber-200";
    }
  };

  return (
    <div className="space-y-6" id="practitioner-regist-database-tab">
      
      {/* Title & Filters Banner */}
      <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4" id="registries-header">
        <div id="pract-list-meta">
          <h3 className="text-base font-display font-semibold text-slate-900 flex items-center gap-2">
            <Briefcase className="text-[#CE1126] w-5 h-5" />
            <span>NTHMWU Central License Registry</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {isAdmin 
              ? "Super administrative access: Reading licenses across all federal divisions in Nigeria." 
              : `Agency portal: Browsing practitioners registered within state division: ${currentUser?.stateCovered}.`
            }
          </p>
        </div>

        {/* Dense Filters panel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs" id="table-filter-selectors">
          
          {/* Text entry filtering */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text"
              placeholder="Search Name, Reg #, Tel..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full border border-slate-350 rounded-lg pl-8 p-1.5 focus:ring-1 focus:ring-[#008751] outline-none font-semibold"
              id="fld-search-registry"
            />
          </div>

          {/* State select */}
          {isAdmin && (
            <select
              value={filterState}
              onChange={(e) => setFilterState(e.target.value)}
              className="border border-slate-300 p-1.5 rounded-lg outline-none"
              id="sel-filter-state"
            >
              <option value="">-- All Registered States --</option>
              {existingStates.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          )}

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-slate-300 p-1.5 rounded-lg outline-none"
            id="sel-filter-status"
          >
            <option value="">-- All Memberships --</option>
            <option value="ACTIVE">ACTIVE ONLY</option>
            <option value="EXPIRED">EXPIRED ONLY</option>
            <option value="SUSPENDED">SUSPENDED ONLY</option>
          </select>

          {/* Specialty filter */}
          <select
            value={filterSpecialty}
            onChange={(e) => setFilterSpecialty(e.target.value)}
            className="border border-slate-300 p-1.5 rounded-lg outline-none"
            id="sel-filter-specialty"
          >
            <option value="">-- All Specialties --</option>
            {existingSpecialties.map(spec => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>

        </div>
      </div>

      {/* Renders tables list */}
      {isLoading ? (
        <div className="text-center p-12 text-slate-400 text-xs font-mono">Quering federal database clusters...</div>
      ) : filteredList.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center text-slate-400 text-xs shadow-xs" id="registries-empty-state">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="font-bold">No licensee registrations detected</p>
          <p className="text-slate-400 mt-1">Change filtering criteria or register a new traditional doctor.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs" id="registries-table-root">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs" id="practitioners-table">
              <thead className="bg-[#0B1E36] text-white border-b-2 border-[#008751]">
                <tr>
                  <th className="p-3 font-semibold">Avatar</th>
                  <th className="p-3 font-semibold">Reg Number</th>
                  <th className="p-3 font-semibold">Practitioner Name</th>
                  <th className="p-3 font-semibold">Specialization</th>
                  <th className="p-3 font-semibold">Origin Geography</th>
                  <th className="p-3 font-semibold">Expire Suffix</th>
                  <th className="p-3 font-semibold">Security Clearance</th>
                  <th className="p-3 font-semibold text-right">Operation Commands</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredList.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition" id={`p-row-${p.id}`}>
                    
                    {/* Passport thumbnail */}
                    <td className="p-3">
                      <div className="w-10 h-12 bg-slate-100 rounded overflow-hidden border border-slate-200 shadow-3xs flex items-center justify-center">
                        {p.passportPhoto ? (
                          <img src={p.passportPhoto} alt="face thumb" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <span className="text-[6px] font-bold text-slate-400 uppercase text-center">No Photo</span>
                        )}
                      </div>
                    </td>

                    {/* Suffix license */}
                    <td className="p-3 font-bold font-mono text-[#CE1126] text-[11px]">
                      {p.registrationNumber}
                    </td>

                    {/* Full Name */}
                    <td className="p-3 font-bold text-slate-800">
                      {p.surname.toUpperCase()}, {p.firstName}
                      <span className="block text-[10px] text-slate-400 font-normal mt-0.5">{p.phone}</span>
                    </td>

                    {/* Specialty */}
                    <td className="p-3 font-medium text-slate-700">
                      {p.specialty}
                      <span className="block text-[9px] text-slate-400 font-mono mt-0.5">{p.practiceName}</span>
                    </td>

                    {/* Origin geographic references */}
                    <td className="p-3 text-slate-500 font-medium">
                      {p.state}
                      <span className="block text-[10px] text-slate-400 mt-0.5">{p.lga} LGA</span>
                    </td>

                    {/* Expire calendar parameters */}
                    <td className="p-3 font-mono font-bold text-indigo-700">
                      {p.expiryDate.slice(0, 10)}
                    </td>

                    {/* Badge */}
                    <td className="p-3">
                      <span className={`px-2 py-0.5 font-extrabold rounded text-[9px] ${getStatusBadgeClass(p.status)}`}>
                        {p.status}
                      </span>
                    </td>

                    {/* Operational Commands buttons */}
                    <td className="p-3 text-right">
                      <div className="flex justify-end gap-1.5 items-center">
                        
                        <button
                          onClick={() => onSelectPractitioner(p)}
                          className="px-2.5 py-1 bg-[#0B1E36] text-white hover:bg-[#112D55] rounded-md font-bold text-[10px] transition"
                          title="Generate & View Printable PVC credentials"
                          id={`btn-view-${p.id}`}
                        >
                          Print PVC
                        </button>

                        <button
                          onClick={() => startEdit(p)}
                          className="p-1.5 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                          title="Modify registration"
                          id={`btn-edit-${p.id}`}
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => startRenewal(p)}
                          className="p-1.5 border border-slate-200 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                          title="Renew membership (Dues record)"
                          id={`btn-renew-${p.id}`}
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                        </button>

                        {isAdmin && (
                          <>
                            {p.status === MembershipStatus.ACTIVE ? (
                              <button
                                onClick={() => handleStatusChange(p.id, MembershipStatus.SUSPENDED)}
                                className="p-1.5 border border-slate-200 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                title="Suspend Practice permits"
                                id={`btn-suspend-${p.id}`}
                              >
                                <ShieldAlert className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleStatusChange(p.id, MembershipStatus.ACTIVE)}
                                className="p-1.5 border border-slate-200 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                                title="Reactivate permit status"
                                id={`btn-reactivate-${p.id}`}
                              >
                                <ShieldCheck className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EDIT MODAL DIALOG OVERLAY */}
      {editingPractitioner && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto" id="edit-overlay-modal">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xl w-full max-w-lg space-y-4 my-8" id="edit-modal-con">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <p className="text-[10px] font-semibold text-[#CE1126] uppercase tracking-wider font-mono">Central Registry Audit updates</p>
                <h4 className="text-base font-display font-semibold text-slate-900">Edit Practitioner Records</h4>
              </div>
              <button onClick={() => setEditingPractitioner(null)} className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs" id="practitioner-edit-form font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">First Name</label>
                  <input 
                    type="text" 
                    value={editForm.firstName}
                    onChange={(e) => setEditForm({...editForm, firstName: e.target.value})}
                    className="w-full border border-slate-350 p-2 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Surname</label>
                  <input 
                    type="text" 
                    value={editForm.surname}
                    onChange={(e) => setEditForm({...editForm, surname: e.target.value})}
                    className="w-full border border-slate-350 p-2 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Contact Phone</label>
                  <input 
                    type="tel" 
                    value={editForm.phone}
                    onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                    className="w-full border border-slate-350 p-2 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Email (Optional)</label>
                  <input 
                    type="email" 
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    className="w-full border border-slate-350 p-2 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Clinic specialty Certification</label>
                <input 
                  type="text"
                  value={editForm.specialty}
                  onChange={(e) => setEditForm({...editForm, specialty: e.target.value})}
                  className="w-full border border-slate-350 p-2 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Practice Care Complex name</label>
                <input 
                  type="text" 
                  value={editForm.practiceName}
                  onChange={(e) => setEditForm({...editForm, practiceName: e.target.value})}
                  className="w-full border border-slate-350 p-2 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Physical base coordinates address</label>
                <textarea 
                  value={editForm.practiceAddress}
                  onChange={(e) => setEditForm({...editForm, practiceAddress: e.target.value})}
                  className="w-full border border-slate-350 p-2 rounded-lg min-h-[60px]"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 mt-6">
                <button 
                  type="button" 
                  onClick={() => setEditingPractitioner(null)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Discard Changes
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Commit updates</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* RENEWAL OVERLAY MODAL */}
      {renewPractitioner && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto" id="renew-overlay-modal">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xl w-full max-w-md space-y-4 my-8" id="renew-modal-con">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <p className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider font-mono">Annual Membership Renewal</p>
                <h4 className="text-base font-display font-semibold text-slate-900">Dues Validation Checkout</h4>
              </div>
              <button onClick={() => setRenewPractitioner(null)} className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-900 text-white p-4 rounded-xl flex justify-between items-center text-xs">
              <div>
                <p className="text-slate-400">Practitioner Name</p>
                <p className="font-extrabold text-sm uppercase">{renewPractitioner.surname}, {renewPractitioner.firstName}</p>
                <p className="text-[10px] text-rose-400 mt-1">Expiry Date: {renewPractitioner.expiryDate.slice(0, 10)}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-400">Dues Amount</p>
                <p className="font-extrabold text-[#008751] text-base">₦{renewalAmount.toLocaleString()} NGN</p>
              </div>
            </div>

            <form onSubmit={handleConfirmRenewal} className="space-y-4 text-xs" id="renewal-checkout-form">
              <div>
                <label className="block text-slate-600 font-bold mb-1.5">Payment Method</label>
                <select 
                  value={renewalMethod}
                  onChange={(e) => setRenewalMethod(e.target.value)}
                  className="w-full border border-slate-350 p-2 rounded-lg"
                >
                  <option value="Cash Office Delivery">Cash Office Delivery</option>
                  <option value="Paystack">Paystack</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1.5">Slip Reference Suffix ID</label>
                <input 
                  type="text" 
                  value={renewalReference}
                  onChange={(e) => setRenewalReference(e.target.value)}
                  placeholder="e.g. SLP-REN-102934"
                  className="w-full border border-[#008751] p-2 rounded-lg font-mono font-bold"
                  required
                />
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-emerald-800 font-medium leading-relaxed text-[11px]">
                Upon recording, the system will append an additional 12 calendar months of practice permits, update status to ACTIVE, and enable live dynamic verification QR lookups instantly on physical licenses.
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 mt-6">
                <button 
                  type="button" 
                  onClick={() => setRenewPractitioner(null)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Renew Licenses</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
