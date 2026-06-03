/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, UserRole, Practitioner, MembershipStatus } from "./types";
import { RegistrationForm } from "./components/RegistrationForm";
import { PractitionerList } from "./components/PractitionerList";
import { AgentList } from "./components/AgentList";
import { DashboardStats } from "./components/DashboardStats";
import { OfficialIDCard } from "./components/OfficialIDCard";
import { PublicVerify } from "./components/PublicVerify";
import { 
  Shield, LogOut, LayoutDashboard, UserCheck, 
  Settings, Key, AlertCircle, FileText, Search, CreditCard, ExternalLink, Menu, X, Loader2
} from "lucide-react";

export default function App() {
  // Authentication & Simulation States
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("nthmwu_user");
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("nthmwu_user") !== null;
  });
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState<string>(() => {
    const saved = localStorage.getItem("nthmwu_user");
    if (saved) {
      try {
        const u = JSON.parse(saved);
        return u.role === UserRole.SUPER_ADMIN ? "dashboard" : "register";
      } catch {
        return "dashboard";
      }
    }
    return "dashboard";
  });
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // System Globals
  const [systemSettings, setSystemSettings] = useState({
    registrationFee: 10000,
    renewalFee: 10000,
    unionPresidentName: "Dr. Alhaji Aminu Dogara",
    unionSecretaryName: "Chief Mrs. Ogochukwu Nnadi",
    contactPhone: "+234 803 123 4567",
    contactEmail: "info@nthmwu.org.ng"
  });

  // Printing Overlay States
  const [selectedPractitioner, setSelectedPractitioner] = useState<Practitioner | null>(null);
  
  // Mobile navigation trigger
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Logo asset error states
  const [coatOfArmError, setCoatOfArmError] = useState(false);
  const [nthmwuLogoError, setNthmwuLogoError] = useState(false);

  // Directly check Router URL patterns for QR code scanner verification routing: e.g. /verify/NTHMWU-KD-KD01-2026-00001
  const [verificationRegNumInput, setVerificationRegNumInput] = useState("");
  const [showPublicVerifyPortal, setShowPublicVerifyPortal] = useState(false);

  // Handle URL changes to capture QR-scanned endpoints
  useEffect(() => {
    const handleUrlRouting = () => {
      const path = window.location.pathname;
      if (path.startsWith("/verify/")) {
        const extractedReg = decodeURIComponent(path.substring(8));
        setVerificationRegNumInput(extractedReg);
        setShowPublicVerifyPortal(true);
      } else if (path.includes("verify")) {
        setShowPublicVerifyPortal(true);
      }
    };
    
    // Initial check
    handleUrlRouting();

    window.addEventListener("popstate", handleUrlRouting);
    return () => window.removeEventListener("popstate", handleUrlRouting);
  }, []);

  // Fetch central settings from backend on initialization
  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setSystemSettings(data);
      }
    } catch (e) {
      console.error("Failed to load union constants:", e);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Custom standard credential submit
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!usernameInput.trim() || !passwordInput.trim()) {
      setLoginError("Both security coordinates are required.");
      return;
    }

    setIsLoggingIn(true);
    try {
      // Simulate slight network delay so the loading spinner visual is fully rendered and noticed
      await new Promise(resolve => setTimeout(resolve, 800));

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: usernameInput,
          password: passwordInput
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Invalid state parameters.");
      }

      const data = await res.json();
      if (data.success && data.user) {
        localStorage.setItem("nthmwu_user", JSON.stringify(data.user));
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        setActiveTab(data.user.role === UserRole.SUPER_ADMIN ? "dashboard" : "register");
      }
    } catch (err: any) {
      setLoginError(err.message || "Central gateway connection collision.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Instant simulation helper function to assist speedy review
  const loginAsMockRole = async (role: "admin" | "kd_agent" | "la_agent" | "kt_agent" | "public") => {
    setLoginError("");
    setShowPublicVerifyPortal(false);

    if (role === "public") {
      setShowPublicVerifyPortal(true);
      setVerificationRegNumInput("");
      return;
    }

    try {
      let username = "";
      if (role === "admin") {
        username = "NTHMWU-ADMIN";
      } else if (role === "kd_agent") {
        username = "NTHMWU-KD-KD01-2026-00001";
      } else if (role === "la_agent") {
        username = "NTHMWU-LG-LG01-2026-00001";
      } else {
        username = role;
      }
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password: username }) // Password matches username for quick access
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem("nthmwu_user", JSON.stringify(data.user));
        setIsAuthenticated(true);
        setCurrentUser(data.user);
        setActiveTab(data.user.role === UserRole.SUPER_ADMIN ? "dashboard" : "register");
        setMobileMenuOpen(false);
      } else {
        const err = await res.json();
        alert(`Failed to authenticate mock profile: ${err.message}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("nthmwu_user");
    setCurrentUser(null);
    setIsAuthenticated(false);
    setUsernameInput("");
    setPasswordInput("");
    setActiveTab("dashboard");
    setMobileMenuOpen(false);
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...systemSettings,
          authUser: currentUser
        })
      });

      if (res.ok) {
        alert("Central Union settings and fees updated successfully.");
        fetchSettings();
      } else {
        alert("Failed to save changes.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Routing and access logic
  const isSuperAdmin = currentUser?.role === UserRole.SUPER_ADMIN;

  // Render Public Verify Portal is user clicks Verification or is deep linked
  if (showPublicVerifyPortal) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] text-slate-800 font-sans flex flex-col justify-between" id="app-public-container">
        <div className="flex-1 py-12 px-4">
          <PublicVerify 
            initialRegNum={verificationRegNumInput} 
            onBackToPortal={() => {
              setShowPublicVerifyPortal(false);
              setVerificationRegNumInput("");
              // Rewrite address bar cleanly if they had entered /verify/...
              window.history.pushState({}, "", "/");
            }}
          />
        </div>

        <footer className="bg-[#0B1E36] py-6 border-t border-slate-800 text-center text-[10px] text-slate-500 font-mono" id="public-footer">
          <p>© 2026 NIGERIAN TRADITIONAL HERBAL MEDICINE WORKERS UNION (NTHMWU)</p>
          <p className="mt-1">ENGINE CREDENTIAL MANAGEMENT BY EMTEEZET TECHNOLOGIES LTD</p>
        </footer>
      </div>
    );
  }

  return (
    <div className={`bg-[#F8F9FA] text-slate-800 font-sans flex flex-col ${isAuthenticated && !showPublicVerifyPortal ? "h-screen overflow-hidden" : "min-h-screen"}`} id="app-root-shell">
      
      {/* Renders authentication page if not logged-in */}
      {!isAuthenticated ? (
        <div className="flex-1 flex items-center justify-center p-4 py-16" id="auth-main-stage">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full shadow-md overflow-hidden" id="login-card-hull">
            
            <div className="bg-[#0B1E36] p-6 text-white text-center border-b-4 border-[#008751]" id="login-brand-head">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center mx-auto mb-3 border border-emerald-600/35 overflow-hidden shadow-sm">
                {!coatOfArmError ? (
                  <img 
                    src="/coat_of_arms.png" 
                    alt="Nigeria Coat Of Arms" 
                    className="w-11 h-11 object-contain" 
                    onError={() => setCoatOfArmError(true)}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="text-xl">🇳🇬</span>
                )}
              </div>
              <p className="text-[10px] font-bold text-[#10B981] tracking-widest uppercase">Federation of Nigeria Union</p>
              <h2 className="text-xl font-display font-semibold mt-1">NTHMWU Central Registry</h2>
              <span className="text-[9px] text-slate-400 font-mono block mt-1">Practice Authorization & ID Manager</span>
            </div>
 
            <form onSubmit={handleLogin} className="p-6 sm:p-8 space-y-5 text-xs font-semibold" id="auth-form">
              {loginError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-800 p-3.5 rounded-lg flex gap-2" id="login-error-msg">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0 text-rose-600" />
                  <span className="text-xs leading-snug">{loginError}</span>
                </div>
              )}
 
              <div className="space-y-1">
                <label className="block text-slate-600 font-bold" id="lbl-usr">Assigned Username</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="e.g. NTHMWU-KD-KD01-2026-00001"
                    className="w-full border border-slate-350 p-2.5 pl-3.5 rounded-lg outline-none focus:ring-1 focus:ring-[#008751]"
                    required
                  />
                </div>
                <p className="text-[9px] text-slate-400 mt-1 font-mono">Use NTHMWU-ADMIN, NTHMWU-KD-KD01-2026-00001, or NTHMWU-LG-LG01-2026-00001</p>
              </div>
 
              <div className="space-y-1">
                <label className="block text-slate-600 font-bold" id="lbl-pwd">Account Secure Cipher</label>
                <input 
                  type="password" 
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Password is same as Username"
                  className="w-full border border-slate-350 p-2.5 pl-3.5 rounded-lg outline-none focus:ring-1 focus:ring-[#008751]"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-2.5 bg-[#0B1E36] hover:bg-[#112D55] active:scale-95 disabled:opacity-75 disabled:cursor-not-allowed text-white font-bold rounded-lg transition tracking-wide text-xs mt-3.5 flex items-center justify-center gap-1.5 shadow-sm"
                id="btn-login-commit"
              >
                {isLoggingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#10B981]" />
                ) : (
                  <Key className="w-4 h-4" />
                )}
                <span>{isLoggingIn ? "Authenticating Session..." : "Authorized Sign In"}</span>
              </button>

              <div className="border-t border-slate-100 pt-4 text-center" id="login-footer">
                <p className="text-[10px] text-slate-400 leading-normal">
                  Are you a public user looking to inspect traditional license authenticity?<br />
                  <button 
                    type="button" 
                    onClick={() => setShowPublicVerifyPortal(true)}
                    className="font-bold text-[#008751] hover:underline mt-1 inline-flex items-center gap-1"
                    id="btn-switch-publicverify"
                  >
                    <span>Click here to access Verification Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </p>
              </div>
            </form>

          </div>
        </div>
      ) : (
        /* STANDARD DUAL ADMIN/AGENT PORTAL SCREEN */
        <div className="flex-1 flex flex-col md:flex-row relative min-h-0" id="portal-frame">
          
          {/* Mobile Top Header (Only visible below md) */}
          <div className="flex md:hidden items-center justify-between bg-[#0B1E36] text-white p-4 border-b border-[#008751]/20 shrink-0" id="mobile-top-bar">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
                aria-label="Toggle menu"
                id="btn-mobile-menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <div className="flex items-center gap-1.5 ml-1">
                <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center overflow-hidden">
                  {!nthmwuLogoError ? (
                    <img 
                      src="/nthmwu_logo.png" 
                      alt="Union Logo" 
                      className="w-5 h-5 object-contain" 
                      onError={() => setNthmwuLogoError(true)}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-[10px]">🇳🇬</span>
                  )}
                </div>
                <span className="font-extrabold text-xs tracking-tight">NTHMWU PORTAL</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPublicVerifyPortal(true)}
                className="p-1.5 border border-slate-700 hover:bg-slate-800 rounded-lg text-slate-300 transition text-[10px] font-bold"
                id="btn-quick-verify-mobile"
              >
                <Search className="w-3.5 h-3.5 text-[#10B981]" />
              </button>
              <button 
                onClick={handleLogout}
                className="p-1.5 text-rose-400 hover:bg-slate-800 rounded-lg transition"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Mobile Navigation Backdrop Sidebar Overlay */}
          {mobileMenuOpen && (
            <div 
              className="fixed inset-0 bg-black/60 z-30 md:hidden transition-opacity duration-300" 
              onClick={() => setMobileMenuOpen(false)}
              id="mobile-menu-backdrop"
            />
          )}

          {/* Side Bar Navigation Panel (Desktop / Mobile slide-over) */}
          <aside 
            className={`bg-[#0B1E36] text-slate-300 flex flex-col justify-between p-4 shrink-0 border-r border-[#008751]/20
              fixed inset-y-0 left-0 z-40 w-64 transform transition-transform duration-350 ease-in-out
              md:relative md:translate-x-0 md:inset-auto md:flex md:w-64 h-full
              ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
            `} 
            id="portal-sidebar"
          >
            <div className="space-y-6">
              
              {/* Brand Header */}
              <div className="border-b border-slate-800 pb-4 flex justify-between items-center pt-2 px-2" id="sidebar-brand">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center overflow-hidden">
                    {!nthmwuLogoError ? (
                      <img 
                        src="/nthmwu_logo.png" 
                        alt="NTHMWU Registry" 
                        className="w-6 h-6 object-contain" 
                        onError={() => setNthmwuLogoError(true)}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="text-xs">🇳🇬</span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-sm m-0 leading-tight">NTHMWU PORTAL</h3>
                    <span className="text-[8px] font-mono text-[#CE1126] uppercase font-bold tracking-wider leading-none block mt-0.5">FEDERAL REGISTRY</span>
                  </div>
                </div>
                {/* Close menu button on mobile */}
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="md:hidden p-1 text-slate-400 hover:text-white rounded transition"
                  id="btn-close-sidebar-mobile"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Login profile badge */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3" id="sidebar-agent-badge">
                <p className="text-[9px] font-black text-[#10B981] uppercase tracking-wider">Account Active</p>
                <h4 className="text-xs font-bold text-white mt-1 leading-normal truncate">{currentUser?.fullName}</h4>
                <p className="text-[10px] font-mono text-slate-400 mt-0.5">Role: {currentUser?.role} {currentUser?.stateCovered !== "ALL" && `(${currentUser?.stateCovered})`}</p>
              </div>

              {/* Secure navigation nodes */}
              <nav className="space-y-1.5 text-xs font-semibold" id="sidebar-nav">
                
                {/* Super Admin Nav only */}
                {isSuperAdmin && (
                  <>
                    <button 
                      onClick={() => { setActiveTab("dashboard"); setMobileMenuOpen(false); }}
                      className={`w-full text-left p-2.5 rounded-lg transition flex items-center gap-2.5 ${activeTab === "dashboard" ? "bg-[#008751] text-white" : "hover:bg-slate-900 text-slate-400"}`}
                      id="opt-nav-dash"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Ledgers overview</span>
                    </button>

                    <button 
                      onClick={() => { setActiveTab("agents"); setMobileMenuOpen(false); }}
                      className={`w-full text-left p-2.5 rounded-lg transition flex items-center gap-2.5 ${activeTab === "agents" ? "bg-[#008751] text-white" : "hover:bg-slate-900 text-slate-400"}`}
                      id="opt-nav-agents"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Manage Agents</span>
                    </button>
                  </>
                )}

                {/* Shared Practitioner Registry list */}
                <button 
                  onClick={() => { setActiveTab("practitioners"); setMobileMenuOpen(false); }}
                  className={`w-full text-left p-2.5 rounded-lg transition flex items-center gap-2.5 ${activeTab === "practitioners" ? "bg-[#008751] text-white" : "hover:bg-slate-900 text-slate-400"}`}
                  id="opt-nav-practioners"
                >
                  <FileText className="w-4 h-4" />
                  <span>Licensed Practitioners</span>
                </button>

                {/* Interactive registration Wizard */}
                <button 
                  onClick={() => { setActiveTab("register"); setMobileMenuOpen(false); }}
                  className={`w-full text-left p-2.5 rounded-lg transition flex items-center gap-2.5 ${activeTab === "register" ? "bg-[#008751] text-white" : "hover:bg-slate-900 text-slate-400"}`}
                  id="opt-nav-register"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Register Practitioner</span>
                </button>

                {/* Settings Panel */}
                {isSuperAdmin && (
                  <button 
                    onClick={() => { setActiveTab("settings"); setMobileMenuOpen(false); }}
                    className={`w-full text-left p-2.5 rounded-lg transition flex items-center gap-2.5 ${activeTab === "settings" ? "bg-[#008751] text-white" : "hover:bg-slate-900 text-slate-400"}`}
                    id="opt-nav-settings"
                  >
                    <Settings className="w-4 h-4" />
                    <span>System settings</span>
                  </button>
                )}

              </nav>
            </div>

            {/* Logout trigger */}
            <div className="border-t border-slate-800 pt-4" id="sidebar-logout">
              <button 
                onClick={handleLogout}
                className="w-full text-left p-2 rounded-lg text-rose-400 hover:bg-slate-900/50 hover:text-rose-300 text-xs font-semibold flex items-center gap-2.5 transition"
                id="btn-logout"
              >
                <LogOut className="w-4 h-4" />
                <span>Secure logout</span>
              </button>
            </div>

          </aside>

          {/* MAIN CHASSIS STAGE WORK AREA */}
          <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto" id="main-content-canvas">
            
            {/* Header displaying sub-view title */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 border border-slate-200 rounded-xl" id="panel-state-status">
              <div>
                <h1 className="text-xl font-display font-semibold text-slate-900 capitalize tracking-tight" id="main-chassis-heading">
                  {activeTab === "dashboard" && "Central Registry Dashboard Overview"}
                  {activeTab === "agents" && "Agents Credentials Provisioning Ledger"}
                  {activeTab === "practitioners" && "Federal Traditional licensed practitioners Database"}
                  {activeTab === "register" && "NTHMWU Multi-Step Licensing wizard"}
                  {activeTab === "settings" && "Central Union constants Configuration settings"}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  NTHMWU National Registry portal • Powered by Emteezet Technologies Ltd.
                </p>
              </div>
              <div className="flex gap-2" id="quick-link-bar">
                <button
                  type="button"
                  onClick={() => setShowPublicVerifyPortal(true)}
                  className="px-4 py-1.5 border border-slate-350 hover:bg-slate-50 rounded-lg text-slate-700 text-xs font-bold inline-flex items-center gap-1 shadow-2xs"
                  id="btn-quick-verify"
                >
                  <Search className="w-3.5 h-3.5 text-[#008751]" />
                  <span>Public Portal View</span>
                </button>
              </div>
            </div>

            {/* VIEWS SWITCH MULTIPLEXER */}
            <div id="portal-multiplexer-views">
              {activeTab === "dashboard" && isSuperAdmin && (
                <div id="view-dashboard">
                  <DashboardStats onSelectRegNum={(reg) => {
                    setVerificationRegNumInput(reg);
                    setShowPublicVerifyPortal(true);
                  }} />
                </div>
              )}

              {activeTab === "agents" && isSuperAdmin && (
                <div id="view-agents">
                  <AgentList currentUser={currentUser} />
                </div>
              )}

              {activeTab === "practitioners" && (
                <div id="view-practitioners">
                  <PractitionerList 
                    currentUser={currentUser} 
                    onSelectPractitioner={(p) => setSelectedPractitioner(p)}
                    systemRenewalFee={systemSettings.renewalFee}
                  />
                </div>
              )}

              {activeTab === "register" && (
                <div id="view-registration-form">
                  <RegistrationForm 
                    currentUser={currentUser} 
                    systemFee={systemSettings.registrationFee}
                    onSuccess={(practitioner) => {
                      // Autoload ID card preview upon registration completion
                      setSelectedPractitioner(practitioner);
                      // Move view inside registrations database
                      setActiveTab("practitioners");
                    }}
                  />
                </div>
              )}

              {activeTab === "settings" && isSuperAdmin && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs max-w-2xl mx-auto" id="view-settings">
                  <div className="border-b border-slate-100 pb-3 mb-6">
                    <h3 className="text-sm font-bold text-slate-800">Configure Central Union Rules & Constants</h3>
                    <p className="text-xs text-slate-500 mt-1">These constants govern auto values across all agent licensing processes in Nigeria provinces.</p>
                  </div>

                  <form onSubmit={handleUpdateSettings} className="space-y-4 text-xs font-semibold" id="sys-settings-form">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-600 mb-1.5">Compulsory Core Registration Fee (₦ NGN)</label>
                        <input 
                          type="number"
                          value={systemSettings.registrationFee}
                          onChange={(e) => setSystemSettings({...systemSettings, registrationFee: parseInt(e.target.value) || 0})}
                          className="w-full border border-slate-350 p-2.5 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1.5">Annual Membership Renewal Fee (₦ NGN)</label>
                        <input 
                          type="number"
                          value={systemSettings.renewalFee}
                          onChange={(e) => setSystemSettings({...systemSettings, renewalFee: parseInt(e.target.value) || 0})}
                          className="w-full border border-slate-350 p-2.5 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-600 mb-1.5">Union President Name (For Card signature)</label>
                        <input 
                          type="text"
                          value={systemSettings.unionPresidentName}
                          onChange={(e) => setSystemSettings({...systemSettings, unionPresidentName: e.target.value})}
                          className="w-full border border-slate-350 p-2.5 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1.5">Union Secretary General Name (For Card signature)</label>
                        <input 
                          type="text"
                          value={systemSettings.unionSecretaryName}
                          onChange={(e) => setSystemSettings({...systemSettings, unionSecretaryName: e.target.value})}
                          className="w-full border border-slate-350 p-2.5 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-600 mb-1.5">Central Contact Support Hotline</label>
                        <input 
                          type="text"
                          value={systemSettings.contactPhone}
                          onChange={(e) => setSystemSettings({...systemSettings, contactPhone: e.target.value})}
                          className="w-full border border-slate-350 p-2.5 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1.5">Central Support Email Contact</label>
                        <input 
                          type="email"
                          value={systemSettings.contactEmail}
                          onChange={(e) => setSystemSettings({...systemSettings, contactEmail: e.target.value})}
                          className="w-full border border-slate-350 p-2.5 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100 mt-6">
                      <button 
                        type="submit"
                        className="py-2.5 px-6 bg-[#008751] hover:bg-[#007043] font-bold text-white rounded-lg flex items-center gap-1.5 tracking-wide shadow-sm"
                        id="btn-settings-save"
                      >
                        <Settings className="w-4 h-4 animation-spin" />
                        <span>Save Union Constants</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

          </main>

        </div>
      )}

      {/* ID CARD MODAL LIGHTBOX DIALOG OVERLAY */}
      {selectedPractitioner && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto" id="id-card-overlay-lightbox">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl w-full max-w-4xl space-y-4 my-8 relative" id="card-modal-con">
            <div className="flex justify-between items-center border-b border-slate-105 pb-3">
              <div>
                <span className="text-[9px] font-black tracking-widest text-[#CE1126] uppercase">NTHMWU PVC Registry Printing Office</span>
                <h4 className="text-base font-extrabold text-slate-850 mt-0.5">Physical Card Delivery Preview</h4>
              </div>
              <button 
                onClick={() => setSelectedPractitioner(null)} 
                className="p-1 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 rounded-lg text-xs font-bold transition flex items-center gap-1"
                id="btn-close-cardlightbox"
              >
                <X className="w-4 h-4" />
                <span>Return to database</span>
              </button>
            </div>

            <div className="p-1" id="lightbox-card-render-area">
              <OfficialIDCard 
                practitioner={selectedPractitioner} 
                onRefresh={async () => {
                  try {
                    const response = await fetch(`/api/practitioners/verify/${selectedPractitioner.id}`);
                    if (response.ok) {
                      const data = await response.json();
                      if (data.success && data.practitioner) {
                        setSelectedPractitioner(data.practitioner);
                      }
                    }
                  } catch (err) {
                    console.error("Failed to re-query practitioner details for card update:", err);
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Developer Logo Info Footer strip */}
      <footer className="bg-[#0B1E36] border-t border-[#008751]/20 text-center py-5 text-[10px] text-slate-400 font-mono space-y-1.5 shadow-inner mt-auto" id="app-footer">
        <p>© 2026 Nigerian Traditional Herbal Medicine Workers Union (NTHMWU) Central Authority</p>
        <p className="text-slate-500">Traditional Practitioner Credential Licensing Engine developed by <span className="text-[#CE1126] font-bold">EMTEEZET TECHNOLOGIES LTD</span></p>
      </footer>
      
    </div>
  );
}

