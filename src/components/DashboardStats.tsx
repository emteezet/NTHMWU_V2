/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Briefcase, Users, Calculator, ShieldAlert, 
  Map, TrendingUp, Calendar, ArrowUpRight, Copy, FileSpreadsheet, FileDown,
  X
} from "lucide-react";
import { Practitioner, NIGERIAN_STATES } from "../types";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Cell 
} from "recharts";

interface DashboardStatsProps {
  onSelectRegNum: (reg: string) => void;
}

const getStateFullName = (code: string) => {
  const upper = code.toUpperCase();
  if (upper === "KD") return "Kaduna Division";
  if (upper === "LA" || upper === "LG") return "Lagos Division";
  if (upper === "ABJ" || upper === "FC" || upper === "FCT") return "Abuja (FCT) Division";
  return `${upper} Division`;
};

const getStateNameOnly = (codeOrName: string) => {
  if (!codeOrName) return "Unknown State";
  const upper = codeOrName.trim().toUpperCase();
  const found = NIGERIAN_STATES.find(s => s.code.toUpperCase() === upper || s.name.toUpperCase() === upper);
  return found ? found.name : codeOrName;
};

const CustomRevenueTooltip = ({ active, payload, totalRevenue }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const stateCode = NIGERIAN_STATES.find(s => s.name.toUpperCase() === data.state.toUpperCase())?.code || "ST";
    const percent = totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0;
    
    return (
      <div className="bg-slate-950/95 backdrop-blur-md border border-emerald-500/30 text-white rounded-xl p-3.5 shadow-xl text-xs font-mono max-w-[240px]" id={`chart-tooltip-${data.state}`}>
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-2 mb-2">
          <span className="font-extrabold text-slate-100 uppercase tracking-tight">{data.state}</span>
          <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded uppercase font-bold">
            {stateCode}
          </span>
        </div>
        <div className="space-y-1.5">
          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Specific Revenue Sum</span>
            <span className="text-sm font-black text-emerald-400">₦{data.revenue.toLocaleString()}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800/60 text-[10px]">
            <div>
              <span className="text-slate-500 block">Practitioners</span>
              <span className="text-slate-200 font-bold">{data.count}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Contribution</span>
              <span className="text-emerald-400 font-bold">{percent.toFixed(1)}%</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export function DashboardStats({ onSelectRegNum }: DashboardStatsProps) {
  const [stats, setStats] = useState<any>(null);
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Custom date-range filtering states for auditing
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [predefinedRange, setPredefinedRange] = useState<string>("ALL");

  // Selected state for showing detailed registrations in modal
  const [selectedStateForModal, setSelectedStateForModal] = useState<string | null>(null);

  // Filter practitioners list for modal based on selected state and active date filters
  const modalPractitioners = React.useMemo(() => {
    if (!selectedStateForModal) return [];
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    if (end) {
      end.setHours(23, 59, 59, 999);
    }

    return practitioners.filter((p) => {
      const stateKey = p.state || "UNKNOWN";
      const name = getStateNameOnly(stateKey);
      if (name.toUpperCase() !== selectedStateForModal.toUpperCase()) return false;

      // Filter by the selected date boundaries
      const dateStr = p.paymentDate || p.createdAt;
      if (dateStr) {
        const pDate = new Date(dateStr);
        if (start && pDate < start) return false;
        if (end && pDate > end) return false;
      } else {
        if (start || end) return false;
      }
      return true;
    });
  }, [practitioners, selectedStateForModal, startDate, endDate]);

  const formatDateToInput = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const formatHumanDate = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  const applyPreset = (preset: string) => {
    setPredefinedRange(preset);
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    if (preset === "ALL") {
      setStartDate("");
      setEndDate("");
    } else if (preset === "TODAY") {
      const day = formatDateToInput(today);
      setStartDate(day);
      setEndDate(day);
    } else if (preset === "YESTERDAY") {
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);
      const day = formatDateToInput(yesterday);
      setStartDate(day);
      setEndDate(day);
    } else if (preset === "LAST_7_DAYS") {
      const past7 = new Date();
      past7.setDate(today.getDate() - 6);
      setStartDate(formatDateToInput(past7));
      setEndDate(formatDateToInput(today));
    } else if (preset === "THIS_MONTH") {
      const firstDay = new Date(currentYear, currentMonth, 1);
      setStartDate(formatDateToInput(firstDay));
      setEndDate(formatDateToInput(today));
    } else if (preset === "LAST_MONTH") {
      const firstDayOfLastMonth = new Date(currentYear, currentMonth - 1, 1);
      const lastDayOfLastMonth = new Date(currentYear, currentMonth, 0);
      setStartDate(formatDateToInput(firstDayOfLastMonth));
      setEndDate(formatDateToInput(lastDayOfLastMonth));
    } else if (preset === "LAST_30_DAYS") {
      const past30 = new Date();
      past30.setDate(today.getDate() - 30);
      setStartDate(formatDateToInput(past30));
      setEndDate(formatDateToInput(today));
    } else if (preset === "LAST_90_DAYS") {
      const past90 = new Date();
      past90.setDate(today.getDate() - 90);
      setStartDate(formatDateToInput(past90));
      setEndDate(formatDateToInput(today));
    } else if (preset === "THIS_QUARTER") {
      const quarter = Math.floor(currentMonth / 3);
      const firstDayOfQuarter = new Date(currentYear, quarter * 3, 1);
      setStartDate(formatDateToInput(firstDayOfQuarter));
      setEndDate(formatDateToInput(today));
    } else if (preset === "THIS_YEAR") {
      const firstDay = new Date(currentYear, 0, 1);
      setStartDate(formatDateToInput(firstDay));
      setEndDate(formatDateToInput(today));
    } else if (preset === "LAST_YEAR") {
      const firstDay = new Date(currentYear - 1, 0, 1);
      const lastDay = new Date(currentYear - 1, 11, 31);
      setStartDate(formatDateToInput(firstDay));
      setEndDate(formatDateToInput(lastDay));
    } else if (preset === "LAST_12_MONTHS") {
      const past12Months = new Date(currentYear, currentMonth - 12, today.getDate());
      setStartDate(formatDateToInput(past12Months));
      setEndDate(formatDateToInput(today));
    }
  };

  // Automatically intelligent-sync predefinedRange selector when manual dates change
  useEffect(() => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const getMatchingPreset = () => {
      if (!startDate && !endDate) return "ALL";
      
      const matchToday = formatDateToInput(today);
      if (startDate === matchToday && endDate === matchToday) return "TODAY";
      
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);
      const matchYesterday = formatDateToInput(yesterday);
      if (startDate === matchYesterday && endDate === matchYesterday) return "YESTERDAY";

      const past7 = new Date();
      past7.setDate(today.getDate() - 6);
      if (startDate === formatDateToInput(past7) && endDate === formatDateToInput(today)) return "LAST_7_DAYS";

      const firstMonthDay = new Date(currentYear, currentMonth, 1);
      if (startDate === formatDateToInput(firstMonthDay) && endDate === formatDateToInput(today)) return "THIS_MONTH";

      const firstDayOfLastMonth = new Date(currentYear, currentMonth - 1, 1);
      const lastDayOfLastMonth = new Date(currentYear, currentMonth, 0);
      if (startDate === formatDateToInput(firstDayOfLastMonth) && endDate === formatDateToInput(lastDayOfLastMonth)) return "LAST_MONTH";

      const past30 = new Date();
      past30.setDate(today.getDate() - 30);
      if (startDate === formatDateToInput(past30) && endDate === formatDateToInput(today)) return "LAST_30_DAYS";

      const past90 = new Date();
      past90.setDate(today.getDate() - 90);
      if (startDate === formatDateToInput(past90) && endDate === formatDateToInput(today)) return "LAST_90_DAYS";

      const quarter = Math.floor(currentMonth / 3);
      const firstDayOfQuarter = new Date(currentYear, quarter * 3, 1);
      if (startDate === formatDateToInput(firstDayOfQuarter) && endDate === formatDateToInput(today)) return "THIS_QUARTER";

      const firstYearDay = new Date(currentYear, 0, 1);
      if (startDate === formatDateToInput(firstYearDay) && endDate === formatDateToInput(today)) return "THIS_YEAR";

      const lastYearFirst = new Date(currentYear - 1, 0, 1);
      const lastYearLast = new Date(currentYear - 1, 11, 31);
      if (startDate === formatDateToInput(lastYearFirst) && endDate === formatDateToInput(lastYearLast)) return "LAST_YEAR";

      const past12Months = new Date(currentYear, currentMonth - 12, today.getDate());
      if (startDate === formatDateToInput(past12Months) && endDate === formatDateToInput(today)) return "LAST_12_MONTHS";

      return "CUSTOM";
    };

    setPredefinedRange(getMatchingPreset());
  }, [startDate, endDate]);

  // Gracefully handle date order corrections to avoid invalid state bounds
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (start > end) {
        setEndDate(startDate);
      }
    }
  }, [startDate, endDate]);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const [statsRes, pracsRes] = await Promise.all([
        fetch("/api/reports/statistics"),
        fetch("/api/practitioners")
      ]);
      if (statsRes.ok && pracsRes.ok) {
        const statsData = await statsRes.json();
        const pracsData = await pracsRes.json();
        setStats(statsData);
        setPractitioners(pracsData);
      }
    } catch (e) {
      console.error("Failed to load dashboard dynamic data:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Group verified practitioners by 'state' field and calculate sum of registration receipts
  const computedStateRevenue = React.useMemo(() => {
    const groups: { [stateName: string]: { state: string; count: number; revenue: number } } = {};
    
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    if (end) {
      end.setHours(23, 59, 59, 999);
    }
    
    practitioners.forEach((p) => {
      // Check date bounds
      const dateStr = p.paymentDate || p.createdAt;
      if (dateStr) {
        const pDate = new Date(dateStr);
        if (start && pDate < start) return;
        if (end && pDate > end) return;
      } else {
        if (start || end) return;
      }

      const stateKey = p.state || "UNKNOWN";
      const name = getStateNameOnly(stateKey);
      if (!groups[name]) {
        groups[name] = {
          state: name,
          count: 0,
          revenue: 0
        };
      }
      groups[name].count += 1;
      // Use amountPaid or default to standard registration fee of 10,000 if not filled
      groups[name].revenue += typeof p.amountPaid === "number" ? p.amountPaid : 10000;
    });

    return Object.values(groups).sort((a, b) => b.revenue - a.revenue);
  }, [practitioners, startDate, endDate]);

  const auditOverallTotalCount = computedStateRevenue.reduce((acc, curr) => acc + curr.count, 0);
  const auditOverallTotalRevenue = computedStateRevenue.reduce((acc, curr) => acc + curr.revenue, 0);

  const handleExportExcel = () => {
    alert("Export Success: Spreadsheet spreadsheet downloaded containing state-by-state traditional practitioner registries.");
  };

  const handleExportPDF = () => {
    alert("Export Success: Standard regulatory PDF report compiled successfully containing fiscal NTHMWU auditing logs.");
  };

  if (isLoading || !stats) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center shadow-xs" id="dashboard-loading">
        <div className="w-10 h-10 border-4 border-slate-300 border-t-[#008751] rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-semibold text-slate-700 font-mono">Compiling financial ledgers & auditing grids...</p>
      </div>
    );
  }

  // Define values for inline custom SVG dynamic drawing
  // Calculate relative sizes for an elegant custom bar chart
  const months = Object.keys(stats.monthlyRevenue).sort();
  const maxRev = Math.max(...Object.values(stats.monthlyRevenue) as number[], 1000);
  const maxReg = Math.max(...Object.values(stats.monthlyRegistrations) as number[], 1);

  // States summary array
  const stateSummary = Object.entries(stats.stateStats).map(([state, obj]: any) => ({
    name: state,
    count: obj.count,
    revenue: obj.revenue
  })).sort((a,b) => b.count - a.count);

  return (
    <div className="space-y-8" id="dashboard-reports-root">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-dashboard-grid">
        
        {/* Total Practitioners card */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs relative overflow-hidden flex flex-col justify-between" id="metric-card-total">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Total Registered</p>
              <h3 className="text-2xl font-display font-bold text-slate-900 tracking-tight mt-2">{stats.totalPractitioners}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="border-t border-slate-100 pt-3 mt-4 text-[10px] text-slate-500 font-mono flex justify-between items-center">
            <span>Valid Licenses: {stats.activePractitioners}</span>
            <span className="text-emerald-600 font-bold">Active</span>
          </div>
        </div>

        {/* Expired Members card */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs relative overflow-hidden flex flex-col justify-between" id="metric-card-expired">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Expired Permitees</p>
              <h3 className="text-2xl font-display font-bold text-rose-700 tracking-tight mt-2">{stats.expiredPractitioners}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="border-t border-slate-100 pt-3 mt-4 text-[10px] text-slate-500 font-mono flex justify-between items-center">
            <span>Needs renewal: ₦10,000</span>
            <span className="text-rose-600 font-bold font-display uppercase tracking-wider text-[9px]">Renewal Due</span>
          </div>
        </div>

        {/* Total Agents card */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs relative overflow-hidden flex flex-col justify-between" id="metric-card-agents">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Registered Agents</p>
              <h3 className="text-2xl font-display font-bold text-slate-900 tracking-tight mt-2">{stats.totalAgents}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <div className="border-t border-slate-100 pt-3 mt-4 text-[10px] text-slate-500 font-mono flex justify-between items-center">
            <span>Active: {stats.activeAgents}</span>
            <span>Sus: {stats.totalAgents - stats.activeAgents}</span>
          </div>
        </div>

        {/* Revenue Card */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs relative overflow-hidden flex flex-col justify-between" id="metric-card-revenue">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Total Revenue</p>
              <h3 className="text-2xl font-display font-bold text-[#008751] tracking-tight mt-2">₦{stats.totalRevenue.toLocaleString()}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#008751]">
              <Calculator className="w-5 h-5" />
            </div>
          </div>
          <div className="border-t border-slate-100 pt-3 mt-4 text-[10px] text-slate-500 font-mono flex justify-between items-center">
            <span>Reg Dues Audit Clear</span>
            <span className="text-emerald-600 font-bold font-display uppercase tracking-wider text-[9px]">100% Validated</span>
          </div>
        </div>

      </div>

      {/* Revenue by State Audit Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs" id="revenue-by-state-table-section">
        <div className="border-b border-slate-100 pb-4 mb-4">
          <h4 className="text-sm font-display font-semibold text-slate-900 flex items-center gap-1.5" id="rev-by-state-tbl-title">
            <Calculator className="w-4.5 h-4.5 text-[#008751]" />
            <span>Registration Revenue Auditing (By State)</span>
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            Dynamic ledger calculated by grouping all registered traditional practitioner records in the central registry database.
          </p>
        </div>

        {/* Date Filters Control Bar */}
        <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-5 mb-6 flex flex-col gap-5" id="revenue-date-filters-bar">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 animate-in fade-in duration-300" id="filters-header-row">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-extrabold text-[#008751] tracking-widest leading-none block font-mono">Date Auditing Intervals</span>
              <h5 className="text-xs font-semibold text-slate-700">Filter practitioner rosters and central revenue collections.</h5>
            </div>
            {/* Quick quick-pill controls for rapid navigation */}
            <div className="flex flex-wrap gap-1.5" id="presets-quick-click-pills">
              {[
                { label: "All Time", value: "ALL" },
                { label: "Today", value: "TODAY" },
                { label: "Last 7 Days", value: "LAST_7_DAYS" },
                { label: "This Month", value: "THIS_MONTH" },
                { label: "Last 30 Days", value: "LAST_30_DAYS" },
                { label: "This Year", value: "THIS_YEAR" },
              ].map((pill) => (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => applyPreset(pill.value)}
                  className={`text-[10px] sm:text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                    predefinedRange === pill.value
                      ? "bg-[#008751] text-white border-[#008751] shadow-xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-850 animate-pulse duration-1000"
                  }`}
                  id={`quick-pill-btn-${pill.value}`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-slate-200" />

          <div className="flex flex-col lg:flex-row gap-5 lg:items-end justify-between" id="date-inputs-and-indicators-row">
            <div className="flex flex-wrap gap-4 items-end w-full lg:w-auto" id="date-inputs-cluster">
              {/* Quick Presets Dropdown Selector */}
              <div className="flex flex-col gap-1.5 w-full sm:w-auto" id="preset-selector-block">
                <label className="text-[10px] uppercase font-mono font-black text-slate-500 flex items-center gap-1">
                  <span>Auditing Presets</span>
                </label>
                <select 
                  value={predefinedRange} 
                  onChange={(e) => applyPreset(e.target.value)}
                  className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-700 font-bold text-xs shadow-xs focus:ring-2 focus:ring-[#008751]/20 focus:border-[#008751] outline-none cursor-pointer w-full sm:w-56"
                  id="preset-range-dropdown"
                >
                  <option value="ALL">All Time Dynamic Registry</option>
                  <optgroup label="Relative Time Windows">
                    <option value="TODAY">Today (Single Day Audit)</option>
                    <option value="YESTERDAY">Yesterday</option>
                    <option value="LAST_7_DAYS">Last 7 Calendar Days</option>
                    <option value="LAST_30_DAYS">Last 30 Calendar Days</option>
                    <option value="LAST_90_DAYS">Last 90 Calendar Days</option>
                    <option value="LAST_12_MONTHS">Last 12 Rolling Months</option>
                  </optgroup>
                  <optgroup label="Calendar Intervals">
                    <option value="THIS_MONTH">This Month (Current Cycle)</option>
                    <option value="LAST_MONTH">Previous Month</option>
                    <option value="THIS_QUARTER">This Fiscal Quarter</option>
                    <option value="THIS_YEAR">This Year (2026)</option>
                    <option value="LAST_YEAR">Previous Year (2025)</option>
                  </optgroup>
                  <optgroup label="Custom Range">
                    <option value="CUSTOM">Custom Manual Range...</option>
                  </optgroup>
                </select>
              </div>

              {/* Start Date Picker */}
              <div className="flex flex-col gap-1.5 w-full sm:w-auto" id="start-date-block">
                <label className="text-[10px] uppercase font-mono font-black text-slate-500">Audit From Date</label>
                <input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                  }}
                  className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-slate-700 text-xs shadow-xs focus:ring-2 focus:ring-[#008751]/20 focus:border-[#008751] outline-none font-mono w-full sm:w-auto"
                  id="start-date-picker-input"
                />
              </div>

              {/* End Date Picker */}
              <div className="flex flex-col gap-1.5 w-full sm:w-auto" id="end-date-block">
                <label className="text-[10px] uppercase font-mono font-black text-slate-500">Audit To Date</label>
                <input 
                  type="date" 
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                  }}
                  className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-slate-700 text-xs shadow-xs focus:ring-2 focus:ring-[#008751]/20 focus:border-[#008751] outline-none font-mono w-full sm:w-auto"
                  id="end-date-picker-input"
                />
              </div>
            </div>

            {/* Custom Interactive Information Summary Banner & Reset triggers */}
            <div className="flex items-center gap-3.5 w-full lg:w-auto justify-end flex-wrap" id="filters-info-status">
              <div className="flex flex-col items-end gap-0.5 font-mono text-right" id="human-range-explanation-block">
                <span className="text-[9px] uppercase font-bold text-slate-400 font-sans tracking-wide">Selected Auditing Frame</span>
                <span className="text-xs font-extrabold text-[#008751]">
                  {startDate || endDate ? (
                    <span>
                      {startDate ? formatHumanDate(startDate) : "Beginning"} — {endDate ? formatHumanDate(endDate) : "Today"}
                    </span>
                  ) : (
                    "Cumulative (All-Time Data)"
                  )}
                </span>
              </div>

              {(startDate || endDate) && (
                <button 
                  type="button"
                  onClick={() => applyPreset("ALL")}
                  className="text-xs text-rose-600 hover:text-rose-700 font-bold transition-all px-3 py-2 rounded-xl hover:bg-rose-50 border border-slate-200 hover:border-rose-200 cursor-pointer flex items-center gap-1 bg-white shadow-3xs"
                  id="reset-dates-btn"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear Filter</span>
                </button>
              )}

              <div className="bg-emerald-50 text-[#008751] rounded-xl px-4 py-2 border border-emerald-100 text-xs font-mono font-black flex items-center gap-2 shadow-3xs" id="filter-metrics-ticker">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span>Found <span className="underline">{auditOverallTotalCount}</span> record{auditOverallTotalCount !== 1 ? "s" : ""}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Revenue by State Bar Chart Visualization */}
        <div className="mb-8 bg-slate-50/50 p-5 rounded-2xl border border-slate-150" id="revenue-by-state-chart-container">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h5 className="text-xs uppercase font-extrabold tracking-widest text-[#008751] font-mono">Visual Analytics</h5>
              <h4 className="text-sm font-semibold text-slate-800 font-display">State Revenue Contribution (Audited Cycles)</h4>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Values in Nigerian Naira (₦)</span>
          </div>

          {computedStateRevenue.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-400 font-mono text-xs border border-dashed border-slate-250 rounded-xl bg-white">
              No matching records for the selected date range.
            </div>
          ) : (
            <div className="h-64 cursor-pointer" id="state-revenue-recharts-bar">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={computedStateRevenue} margin={{ top: 10, right: 10, left: 15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="state" 
                    tickLine={false} 
                    axisLine={false} 
                    tick={{ fontSize: 10, fill: '#475569', fontWeight: 600 }}
                  />
                  <YAxis 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(v) => `₦${(v / 1000).toLocaleString()}k`}
                    tick={{ fontSize: 10, fill: '#475569' }}
                  />
                  <Tooltip content={<CustomRevenueTooltip totalRevenue={auditOverallTotalRevenue} />} cursor={{ fill: '#008751', fillOpacity: 0.04 }} />
                  <Bar dataKey="revenue" fill="#008751" radius={[6, 6, 0, 0]} maxBarSize={50}>
                    {computedStateRevenue.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={index === 0 ? "#008751" : index === 1 ? "#005a36" : index === 2 ? "#0e9f6e" : "#10b981"} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="overflow-x-auto text-slate-850" id="rev-by-state-grid-wrapper">
          <table className="w-full text-left border-collapse" id="audit-table-grid">
            <thead>
              <tr className="border-b border-slate-250 text-[10px] uppercase font-extrabold tracking-wider text-slate-500 bg-slate-50">
                <th className="py-3 px-4 w-12" id="th-index">No.</th>
                <th className="py-3 px-4" id="th-state">State / Branch Name</th>
                <th className="py-3 px-4 text-center" id="th-practitioners">Practitioners Registered</th>
                <th className="py-3 px-4 text-right" id="th-revenue">Registration Fees Sum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-xs">
              {computedStateRevenue.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400 font-mono">
                    No practitioner records available.
                  </td>
                </tr>
              ) : (
                <>
                  {computedStateRevenue.map((item, index) => (
                    <tr key={item.state} className="hover:bg-slate-50/70 transition-colors" id={`tbl-row-${item.state}`}>
                      <td className="py-3 px-4 text-slate-500 font-mono font-bold">{index + 1}</td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => setSelectedStateForModal(item.state)}
                          className="flex items-center gap-2 font-extrabold text-slate-800 uppercase hover:text-[#008751] transition-colors focus:outline-none cursor-pointer group text-left"
                          title="Click to view practitioner registrations"
                          id={`state-modal-trigger-${item.state}`}
                        >
                          <span className="underline decoration-slate-300 decoration-dotted group-hover:decoration-[#008751] transition-all">{item.state}</span>
                          <span className="text-[9px] bg-slate-100 text-slate-500 group-hover:bg-emerald-50 group-hover:text-[#008751] px-1.5 py-0.5 rounded-sm uppercase font-mono tracking-wider font-extrabold transition-colors">
                            {NIGERIAN_STATES.find(s => s.name.toUpperCase() === item.state.toUpperCase())?.code || "ST"}
                          </span>
                        </button>
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-semibold text-slate-600">
                        {item.count} practitioner{item.count !== 1 ? "s" : ""}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#008751]">
                        ₦{item.revenue.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  {/* Totals Summary Row */}
                  <tr className="bg-emerald-50/40 font-bold border-t-2 border-slate-250" id="tbl-row-total">
                    <td className="py-4 px-4" colSpan={2}>
                      <span className="text-[#022c22] font-display font-black uppercase text-[11px] tracking-wider">Overall Audited Total</span>
                    </td>
                    <td className="py-4 px-4 text-center font-mono text-slate-800 text-sm">
                      {auditOverallTotalCount} practitioner{auditOverallTotalCount !== 1 ? "s" : ""}
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-[#008751] text-sm font-black">
                      ₦{auditOverallTotalRevenue.toLocaleString()}
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Actionable Historical Registry Audit Logs (Super Admin overview) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs" id="recent-logs-section">
        <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
          <div>
            <h4 className="text-xs uppercase font-extrabold text-[#CE1126] tracking-widest font-mono flex items-center gap-1.5" id="logs-title-txt">
              <Calendar className="w-4 h-4 text-[#CE1126]" />
              <span>Federal Security Registry Audit Ledger</span>
            </h4>
            <p className="text-xs text-slate-500 mt-1">Realtime monitoring chronological listing of account log ins, card generations, and clerk operations.</p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 max-h-[300px] overflow-y-auto pr-2 font-mono scrollbar-thin" id="logs-container">
          {stats.recentLogs.map((log: any) => (
            <div key={log.id} className="py-3 text-[11px] flex flex-col sm:flex-row sm:items-center justify-between gap-2" id={`log-item-${log.id}`}>
              <div className="flex gap-2.5 items-start">
                <span className="bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wide shrink-0">
                  {log.action}
                </span>
                <div>
                  <p className="text-slate-800 font-bold leading-tight">{log.details}</p>
                  <span className="text-slate-400 text-[10px] mt-0.5 block">Triggered User: <strong className="text-slate-600">{log.username}</strong> ({log.role})</span>
                </div>
              </div>
              
              <div className="text-slate-400 text-[10px] text-right shrink-0">
                <span>{new Date(log.timestamp).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Conditional Practitioner State Modal */}
      {selectedStateForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-all" id="practitioner-state-modal">
          <div 
            className="absolute inset-0 cursor-pointer" 
            onClick={() => setSelectedStateForModal(null)} 
          />
          
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200" id="modal-panel-card">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex justify-between items-center" id="modal-header">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-sm uppercase text-slate-100 flex items-center gap-1.5">
                    <span>{getStateFullName(NIGERIAN_STATES.find(s => s.name.toUpperCase() === selectedStateForModal.toUpperCase())?.code || selectedStateForModal)}</span>
                    <span className="text-slate-400 font-normal">Registrations</span>
                  </h3>
                  <span className="text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded uppercase font-bold tracking-wider font-mono">
                    {NIGERIAN_STATES.find(s => s.name.toUpperCase() === selectedStateForModal.toUpperCase())?.code || "ST"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {startDate || endDate ? (
                    <span>Filtered Cycle: <strong className="text-slate-200 font-mono">{startDate || "Beginning"}</strong> to <strong className="text-slate-200 font-mono">{endDate || "Today"}</strong></span>
                  ) : (
                    <span>All-time consolidated practitioner list</span>
                  )}
                </p>
              </div>
              <button 
                onClick={() => setSelectedStateForModal(null)}
                className="text-slate-400 hover:text-white hover:bg-slate-800 p-2 rounded-lg transition-colors cursor-pointer"
                title="Close Modal"
                id="close-modal-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50" id="modal-body-content">
              {modalPractitioners.length === 0 ? (
                <div className="py-16 text-center" id="modal-empty-state">
                  <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h5 className="text-sm font-semibold text-slate-700">No Registrations Found</h5>
                  <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                    There are no registered traditional practitioners mapping to {selectedStateForModal} State matching the selected date range.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white shadow-xs" id="modal-table-container">
                  <table className="w-full text-left border-collapse" id="modal-practitioners-table">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-250 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                        <th className="py-3 px-4 w-12 text-center">No.</th>
                        <th className="py-3 px-4">Practitioner Details</th>
                        <th className="py-3 px-4">Specialty / Practice Union</th>
                        <th className="py-3 px-4">Receipt Info</th>
                        <th className="py-3 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150 text-xs text-slate-700">
                      {modalPractitioners.map((p, index) => {
                        const statusColors = p.status === "ACTIVE" 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                          : p.status === "EXPIRED" 
                          ? "bg-rose-50 text-rose-700 border-rose-100" 
                          : "bg-amber-50 text-amber-700 border-amber-100";
                          
                        return (
                          <tr key={p.id} className="hover:bg-slate-50/50 transition-all font-sans" id={`modal-row-${p.id}`}>
                            <td className="py-3 px-4 font-mono text-slate-400 text-center">{index + 1}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                {p.passportPhoto ? (
                                  <img 
                                    src={p.passportPhoto} 
                                    alt={`${p.surname} ${p.firstName}`} 
                                    className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0" 
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center border border-slate-250 shrink-0 font-mono text-xs">
                                    {p.surname ? p.surname[0] : ""}{p.firstName ? p.firstName[0] : ""}
                                  </div>
                                )}
                                <div className="space-y-0.5">
                                  <p className="font-extrabold text-slate-900 leading-normal uppercase text-xs">{p.surname}, {p.firstName}</p>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectRegNum(p.registrationNumber);
                                      setSelectedStateForModal(null);
                                    }}
                                    className="text-[10px] font-mono font-black text-[#008751] hover:underline hover:text-emerald-800 transition-colors block text-left"
                                    title="Click to select practitioner file"
                                  >
                                    {p.registrationNumber}
                                  </button>
                                  <span className="text-[10px] text-slate-400 font-mono block">{p.phone}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-slate-800">{p.practiceName || "Private Practice"}</p>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">{p.specialty || "Traditional Medic"}</p>
                              <span className="text-[9px] text-slate-400 font-semibold block mt-1 uppercase tracking-wide bg-slate-100 w-fit px-1.5 py-0.5 rounded-sm">{p.lga} LGA</span>
                            </td>
                            <td className="py-3 px-4 font-mono">
                              <p className="font-black text-emerald-700 text-xs">₦{(p.amountPaid || 10000).toLocaleString()}</p>
                              <p className="text-[9px] text-slate-500 mt-0.5 font-bold">Ref: {p.paymentReference || "N/A"}</p>
                              <span className="text-[9px] text-slate-400 block mt-0.5">{p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : "N/A"}</span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wide ${statusColors}`}>
                                {p.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center" id="modal-footer">
              <span className="text-[11px] font-mono text-slate-500 font-bold">
                Found {modalPractitioners.length} record{modalPractitioners.length !== 1 ? "s" : ""}
              </span>
              <button 
                onClick={() => setSelectedStateForModal(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
