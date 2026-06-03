/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, UserRole, NIGERIAN_STATES } from "../types";
import { 
  Users, UserPlus, ToggleLeft, ToggleRight, ShieldAlert, 
  Search, ShieldCheck, Edit3, Save, X, RefreshCw 
} from "lucide-react";

interface AgentListProps {
  currentUser: User | null;
}

export function AgentList({ currentUser }: AgentListProps) {
  const [agents, setAgents] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchText, setSearchText] = useState("");

  // Create Form State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [stateCovered, setStateCovered] = useState("KD");
  const [agencyCode, setAgencyCode] = useState("");
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState(false);

  // Edit State
  const [editingAgentId, setEditingAgentId] = useState<string | null>(null);
  const [editFullName, setEditFullName] = useState("");
  const [editStateCovered, setEditStateCovered] = useState("");
  const [editAgencyCode, setEditAgencyCode] = useState("");

  const fetchAgents = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/agents");
      if (res.ok) {
        const data = await res.json();
        setAgents(data);
      }
    } catch (e) {
      console.error("Failed to fetch agent registries:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError("");
    setCreateSuccess(false);

    if (!username.trim() || !fullName.trim() || !stateCovered) {
      setCreateError("All fields are strictly required to verify agent identity.");
      return;
    }

    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          fullName,
          stateCovered,
          agencyCode: agencyCode || `${stateCovered}01`,
          authUser: currentUser
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to provision new agent account.");
      }

      setCreateSuccess(true);
      setUsername("");
      setFullName("");
      setAgencyCode("");
      
      // Reload lists
      fetchAgents();
      setTimeout(() => {
        setShowCreateModal(false);
        setCreateSuccess(false);
      }, 1000);

    } catch (err: any) {
      setCreateError(err.message || "Network collision prevented creation.");
    }
  };

  const handleToggleStatus = async (agentId: string, currentStatus: "ACTIVE" | "SUSPENDED") => {
    const nextStatus = currentStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    const confirmAction = window.confirm(`Confirm: Do you want to set status of this agent to ${nextStatus}? This will immediately affect their validation capability.`);
    if (!confirmAction) return;

    try {
      const res = await fetch(`/api/agents/${agentId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          authUser: currentUser
        })
      });

      if (res.ok) {
        fetchAgents();
        alert(`Status altered successfully to: ${nextStatus}`);
      } else {
        alert("Failed to alter status. Contact server supervisor.");
      }
    } catch (err) {
      console.error("Error setting status:", err);
    }
  };

  const startEditAgent = (agent: User) => {
    setEditingAgentId(agent.id);
    setEditFullName(agent.fullName);
    setEditStateCovered(agent.stateCovered);
    setEditAgencyCode(agent.agencyCode || "");
  };

  const cancelEdit = () => {
    setEditingAgentId(null);
  };

  const handleSaveEdit = async (agentId: string) => {
    if (!editFullName.trim()) {
      alert("Name is required");
      return;
    }

    try {
      const res = await fetch(`/api/agents/${agentId}/details`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: editFullName,
          stateCovered: editStateCovered,
          agencyCode: editAgencyCode,
          authUser: currentUser
        })
      });

      if (res.ok) {
        setEditingAgentId(null);
        fetchAgents();
        alert("Agent record modified successfully.");
      } else {
        alert("Failed to updates agent details.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredAgents = agents.filter(a => 
    a.fullName.toLowerCase().includes(searchText.toLowerCase()) ||
    a.username.toLowerCase().includes(searchText.toLowerCase()) ||
    a.stateCovered.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6" id="agent-mgmt-root">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4" id="agent-head-panel">
        <div>
          <h3 className="text-base font-display font-semibold text-slate-900 flex items-center gap-2" id="agents-title">
            <Users className="text-[#CE1126] w-5 h-5 animate-pulse" />
            <span>Manage State Union Agents</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">Authorized clerks carrying out registrations across state divisions.</p>
        </div>

        <button 
          onClick={() => setShowCreateModal(true)}
          className="py-1.5 px-3.5 bg-[#0B1E36] hover:bg-[#112D55] text-white rounded-lg transition text-xs font-bold flex items-center gap-1.5"
          id="btn-open-create-agent"
        >
          <UserPlus className="w-4 h-4" />
          <span>Provision New Agent</span>
        </button>
      </div>

      {showCreateModal && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4" id="create-agent-form">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">New Agent Provisioning Form</p>
            <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleCreateAgent} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end text-xs">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Username (Lowercase ID)</label>
              <input 
                type="text"
                placeholder="e.g. kano_agent"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full border border-slate-300 p-2 rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Agent Full Name</label>
              <input 
                type="text"
                placeholder="e.g. Alhaji Sani Bello"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-slate-300 p-2 rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">State Covered</label>
              <select 
                value={stateCovered}
                onChange={(e) => {
                  setStateCovered(e.target.value);
                  setAgencyCode(`${e.target.value}01`);
                }}
                className="w-full border border-slate-300 p-2 rounded-lg"
              >
                {NIGERIAN_STATES.map(s => (
                  <option key={s.code} value={s.code}>{s.name} ({s.code})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Agency Code (PVD ID)</label>
              <input 
                type="text"
                placeholder="e.g. KN01"
                value={agencyCode}
                onChange={(e) => setAgencyCode(e.target.value)}
                className="w-full border border-slate-300 p-2 rounded-lg"
              />
            </div>

            <div className="sm:col-span-4 flex justify-end gap-2 mt-2">
              {createError && <span className="text-rose-600 self-center font-semibold mr-auto">{createError}</span>}
              {createSuccess && <span className="text-emerald-600 self-center font-semibold mr-auto">✓ Provisioned Successfully!</span>}
              
              <button 
                type="button" 
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-1.5 border border-slate-300 rounded-lg text-slate-600"
              >
                Discard
              </button>
              <button 
                type="submit"
                className="px-5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition"
              >
                Confirm Agent
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search filtering */}
      <div className="relative max-w-sm" id="agent-search-row">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
        <input 
          type="text"
          placeholder="Filter agents by name or state code..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="w-full border border-slate-350 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold"
          id="fld-search-agents"
        />
      </div>

      {isLoading ? (
        <div className="text-center p-8 text-slate-500 font-mono text-xs">Querying agent list...</div>
      ) : filteredAgents.length === 0 ? (
        <div className="text-center p-12 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">No union agents records match criteria.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200" id="agents-tbl-contain">
          <table className="w-full text-left border-collapse text-xs" id="agents-table">
            <thead className="bg-[#0B1E36] text-white border-b-2 border-[#008751]">
              <tr>
                <th className="p-3 font-semibold">User Details</th>
                <th className="p-3 font-semibold">Divisional Coverage</th>
                <th className="p-3 font-semibold">Agency Code</th>
                <th className="p-3 font-semibold">Creation Date</th>
                <th className="p-3 font-semibold">System Clear Pass</th>
                <th className="p-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAgents.map((agent) => (
                <tr key={agent.id} className="hover:bg-slate-50 transition" id={`agent-row-${agent.id}`}>
                  
                  {/* Name columns */}
                  <td className="p-3">
                    {editingAgentId === agent.id ? (
                      <input 
                        type="text" 
                        value={editFullName}
                        onChange={(e) => setEditFullName(e.target.value)}
                        className="border border-slate-300 p-1 rounded w-full font-bold"
                      />
                    ) : (
                      <div>
                        <p className="font-bold text-slate-800">{agent.fullName}</p>
                        <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">ID: @{agent.username}</span>
                      </div>
                    )}
                  </td>

                  {/* Coverage State */}
                  <td className="p-3">
                    {editingAgentId === agent.id ? (
                      <select 
                        value={editStateCovered}
                        onChange={(e) => setEditStateCovered(e.target.value)}
                        className="border border-slate-300 p-1 rounded"
                      >
                        {NIGERIAN_STATES.map(s => (
                          <option key={s.code} value={s.code}>{s.name} ({s.code})</option>
                        ))}
                      </select>
                    ) : (
                      <span className="bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded uppercase tracking-wider font-mono">
                        {agent.stateCovered}
                      </span>
                    )}
                  </td>

                  {/* Agency Code */}
                  <td className="p-3">
                    {editingAgentId === agent.id ? (
                      <input 
                        type="text" 
                        value={editAgencyCode}
                        onChange={(e) => setEditAgencyCode(e.target.value)}
                        className="border border-slate-300 p-1 rounded w-20 font-mono font-bold"
                      />
                    ) : (
                      <span className="font-mono text-slate-600 font-bold">{agent.agencyCode || "N/A"}</span>
                    )}
                  </td>

                  {/* Created At */}
                  <td className="p-3 text-slate-500 font-mono">
                    {new Date(agent.createdAt).toLocaleDateString()}
                  </td>

                  {/* Status column */}
                  <td className="p-3">
                    {agent.status === "ACTIVE" ? (
                      <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded border border-emerald-200 uppercase text-[9px] flex gap-1 items-center w-fit">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Clear Pass</span>
                      </span>
                    ) : (
                      <span className="bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded border border-rose-200 uppercase text-[9px] flex gap-1 items-center w-fit">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Suspended</span>
                      </span>
                    )}
                  </td>

                  {/* Actions buttons */}
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-1.5 items-center">
                      
                      {editingAgentId === agent.id ? (
                        <>
                          <button
                            onClick={() => handleSaveEdit(agent.id)}
                            className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                            title="Save Changes"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="p-1 text-slate-400 hover:bg-slate-100 rounded"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEditAgent(agent)}
                            className="p-1 text-slate-500 hover:bg-slate-100 rounded"
                            title="Edit Agent details"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          
                          <button 
                            onClick={() => handleToggleStatus(agent.id, agent.status)}
                            className="p-1 transition"
                            title={agent.status === "ACTIVE" ? "Suspend Credentials" : "Activate Credentials"}
                          >
                            {agent.status === "ACTIVE" ? (
                              <ToggleRight className="w-7 h-7 text-emerald-600 cursor-pointer" />
                            ) : (
                              <ToggleLeft className="w-7 h-7 text-slate-300 cursor-pointer" />
                            )}
                          </button>
                        </>
                      )}

                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
