/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Practitioner, MembershipStatus } from "../types";
import { Shield, CheckCircle2, AlertTriangle, XCircle, Search, HelpCircle, ArrowLeft, RefreshCw } from "lucide-react";

interface PublicVerifyProps {
  initialRegNum?: string;
  onBackToPortal?: () => void;
}

export function PublicVerify({ initialRegNum = "", onBackToPortal }: PublicVerifyProps) {
  const [regInput, setRegInput] = useState(initialRegNum);
  const [practitioner, setPractitioner] = useState<Practitioner | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    if (initialRegNum) {
      handleSearch(initialRegNum);
    }
  }, [initialRegNum]);

  const handleSearch = async (targetNumber: string) => {
    if (!targetNumber.trim()) return;
    setIsLoading(true);
    setErrorText("");
    setHasSearched(true);
    setPractitioner(null);

    try {
      const formatted = encodeURIComponent(targetNumber.trim().toUpperCase());
      const response = await fetch(`/api/practitioners/verify/${formatted}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("REJECTED: Registration number does not exist in the Nigerian NTHMWU central server.");
        }
        throw new Error("Connection failed. Please check central gateway state.");
      }

      const data = await response.json();
      if (data.success && data.practitioner) {
        setPractitioner(data.practitioner);
      } else {
        throw new Error("Invalid format received from verification server.");
      }
    } catch (err: any) {
      setErrorText(err.message || "Failed to complete verification query.");
    } finally {
      setIsLoading(false);
    }
  };

  const statusBadge = (status: MembershipStatus) => {
    switch (status) {
      case MembershipStatus.ACTIVE:
        return (
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-400 text-emerald-400 px-4 py-2.5 rounded-xl font-bold tracking-wider text-sm mt-1 uppercase shadow-sm" id="verify-badge-active">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>LEGITIMATE ACTIVE MEMBER</span>
          </div>
        );
      case MembershipStatus.EXPIRED:
        return (
          <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-400 text-rose-400 px-4 py-2.5 rounded-xl font-bold tracking-wider text-sm mt-1 uppercase shadow-sm" id="verify-badge-expired">
            <XCircle className="w-5 h-5 text-rose-500" />
            <span>REGISTRATION EXPIRED (UNAUTHENTICATED)</span>
          </div>
        );
      case MembershipStatus.SUSPENDED:
        return (
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-400 text-amber-400 px-4 py-2.5 rounded-xl font-bold tracking-wider text-sm mt-1 uppercase shadow-sm" id="verify-badge-suspended">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <span>PRACTICE PERMIT SUSPENDED</span>
          </div>
        );
    }
  };

  const getStatusOutlineColor = (status: MembershipStatus) => {
    switch (status) {
      case MembershipStatus.ACTIVE: return "border-emerald-500/30 ring-4 ring-emerald-500/10 bg-emerald-950/20";
      case MembershipStatus.EXPIRED: return "border-rose-500/30 ring-4 ring-rose-500/10 bg-rose-950/20";
      case MembershipStatus.SUSPENDED: return "border-amber-500/30 ring-4 ring-amber-500/10 bg-amber-950/20";
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 p-4" id="public-verify-portal-wrapper">
      
      {/* Decorative Brand Header */}
      <div className="text-center space-y-2" id="verify-brand">
        <div className="inline-flex w-16 h-16 bg-white rounded-full items-center justify-center border-4 border-emerald-500 shadow-sm mb-2 overflow-hidden">
          {!logoError ? (
            <img 
              src="/coat_of_arms.png" 
              alt="Nigeria Coat Of Arms" 
              className="w-12 h-12 object-contain" 
              onError={() => setLogoError(true)}
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="text-2xl select-none">🇳🇬</span>
          )}
        </div>
        <h2 className="text-2xl font-display font-semibold text-slate-900 tracking-tight" id="verify-portal-heading">NTHMWU Central Verification Portal</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
          The federal authority system to verify traditional healers, bone setters, and traditional obstetric clinics licensed across Nigeria. Authorized by NTHMWU Union and Central Ministry rules.
        </p>
      </div>

      {/* Verification Lookup Input Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4" id="lookup-entry-card">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest leading-none">Enter State Registration Suffix</label>
        
        <div className="flex gap-2" id="lookup-box-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text"
              value={regInput}
              onChange={(e) => setRegInput(e.target.value)}
              placeholder="NTHMWU-KD-KD01-2026-00001"
              onKeyDown={(e) => e.key === "Enter" && handleSearch(regInput)}
              className="w-full border border-slate-300 rounded-lg pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-[#008751] outline-none font-semibold font-mono tracking-wide"
              id="fld-regnum-verify"
            />
          </div>
          
          <button
            onClick={() => handleSearch(regInput)}
            disabled={isLoading || !regInput.trim()}
            className="px-6 bg-[#008751] hover:bg-[#007043] active:scale-95 disabled:bg-slate-300 text-white font-bold rounded-lg text-xs transition flex items-center justify-center gap-1.5"
            id="btn-confirm-query"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <span>Verify Legitimacy</span>
            )}
          </button>
        </div>

        <p className="text-[10px] text-slate-400 flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Note: Registration sequence is case-insensitive and can be located on the front of official PVC licenses.</span>
        </p>
      </div>

      {/* Query Status Outcomes */}
      {isLoading && (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm" id="lookup-loading-box">
          <RefreshCw className="w-8 h-8 text-[#008751] animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-slate-700">Connecting to Union Registers database...</p>
          <span className="text-xs text-slate-400 mt-1 block font-mono">Validating secure cryptographic state checksums</span>
        </div>
      )}

      {!isLoading && errorText && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-6 shadow-sm text-center space-y-4" id="lookup-notfound-box">
          <XCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <div className="space-y-1">
            <h4 className="font-display font-semibold text-base">Practitioner Certificate Rejected</h4>
            <p className="text-xs text-rose-700 max-w-sm mx-auto leading-relaxed">{errorText}</p>
          </div>
          <p className="text-[10px] text-slate-400">If this is an error, please direct the practitioner to contact their State Union Clerk for payment audits.</p>
        </div>
      )}

      {!isLoading && hasSearched && practitioner && (
        <div 
          className={`bg-slate-900 border text-white rounded-xl p-6 shadow-xl space-y-6 transition-all duration-300 ${getStatusOutlineColor(practitioner.status)}`}
          id="verification-results-card"
        >
          {/* Status Ribbon Indicator */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/10 pb-4 gap-4" id="verify-result-ribbon">
            <div>
              <p className="text-[9px] text-[#CE1126] font-bold uppercase tracking-widest font-mono">Registry Search Verification Outcome</p>
              <h3 className="text-xl font-display font-bold mt-0.5">{practitioner.registrationNumber}</h3>
            </div>
            {statusBadge(practitioner.status)}
          </div>

          <div className="flex flex-col sm:flex-row gap-6 mt-4" id="verify-results-body">
            
            {/* Passport Showcase */}
            <div className="flex flex-col items-center shrink-0 mx-auto sm:mx-0" id="verify-avatar-case">
              <div className="w-32 h-40 border-4 border-slate-800 rounded-xl bg-slate-800 overflow-hidden shadow-inner relative flex items-center justify-center">
                {practitioner.passportPhoto ? (
                  <img 
                    src={practitioner.passportPhoto} 
                    alt="Union Member face" 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider text-center p-4">No Registered Passport</div>
                )}
              </div>
              <span className="text-[9px] text-slate-500 mt-2 tracking-wider uppercase font-bold font-mono">Central Photo Scan</span>
            </div>

            {/* Practitioner fields database values */}
            <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-xs text-slate-300" id="verify-fields-grid">
              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5">Sur/First Name</label>
                <p className="text-sm font-semibold text-white uppercase">{practitioner.surname.toUpperCase()}, {practitioner.firstName}</p>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5">Assigned Specialty</label>
                <p className="text-sm font-semibold text-white">{practitioner.specialty}</p>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5">State of Practice</label>
                <p className="text-sm font-semibold text-white">{practitioner.state} State ({practitioner.lga} LGA)</p>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5">Healthcare Practice Comp</label>
                <p className="text-sm font-semibold text-white truncate">{practitioner.practiceName}</p>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5">Issue Authority Date</label>
                <p className="text-xs font-mono font-bold text-slate-200">{practitioner.issueDate.slice(0, 10)}</p>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5">Dues Clearance Expiry</label>
                <p className="text-xs font-mono font-bold text-rose-400">{practitioner.expiryDate.slice(0, 10)}</p>
              </div>

              <div className="sm:col-span-2 border-t border-white/5 pt-3">
                <label className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5">Practice Physical Address</label>
                <p className="text-xs text-slate-400 italic font-medium leading-relaxed">{practitioner.practiceAddress}</p>
              </div>
            </div>

          </div>

          <div className="border-t border-white/5 pt-4 flex justify-between items-center text-[10px] text-slate-500 font-mono" id="verify-author">
            <span>Clerk Registry: {practitioner.registeredByAgentName}</span>
            <span>SYSTEM STATE SECURE</span>
          </div>

        </div>
      )}

      {/* Show back options */}
      {onBackToPortal && (
        <div className="text-center" id="verify-exit-panel">
          <button
            onClick={onBackToPortal}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 rounded-xl transition shadow-xs"
            id="btn-return-landing"
          >
            <ArrowLeft className="w-4 h-4 text-[#008751]" />
            <span>Return to Union Administration Gateway</span>
          </button>
        </div>
      )}

    </div>
  );
}
