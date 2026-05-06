import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import API from "../api";

export default function Dashboard() {
  const [company, setCompany] = useState("company1");
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);
  const [activeNav, setActiveNav] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toggleCompany = () => {
    setCompany((prev) => (prev === "company1" ? "company2" : "company1"));
  };
  // Date filter state
  const [dateFrom, setDateFrom] = useState("2026-04-01");
  const [dateTo, setDateTo] = useState("2026-04-30");
  const [activePreset, setActivePreset] = useState("This Month");

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const handleLogout = async () => {
    const toastId = toast.loading("Logging out...");
    try {
      await API.post("/logout");
      localStorage.removeItem("token");
      toast.success("Logged out successfully", { id: toastId });
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
      localStorage.removeItem("token");
      toast.error("Logout failed, session cleared locally", { id: toastId });
      navigate("/login");
    }
  };

  const handlePreset = (preset) => {
    setActivePreset(preset);
    const now = new Date();
    if (preset === "This Month") {
      setDateFrom(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`);
      setDateTo(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-30`);
    } else if (preset === "Last Month") {
      const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      setDateFrom(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`);
      setDateTo(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-30`);
    } else if (preset === "Last 7 Days") {
      const from = new Date(now); from.setDate(now.getDate() - 7);
      setDateFrom(from.toISOString().slice(0, 10));
      setDateTo(now.toISOString().slice(0, 10));
    } else if (preset === "Last 30 Days") {
      const from = new Date(now); from.setDate(now.getDate() - 30);
      setDateFrom(from.toISOString().slice(0, 10));
      setDateTo(now.toISOString().slice(0, 10));
    } else if (preset === "All Time") {
      setDateFrom("2020-01-01");
      setDateTo(now.toISOString().slice(0, 10));
    }
  };

  const activities = [
    { title: "Updated inventory counts after receiving supplier shipment", meta: "Inventory · Warehouse · 2026-04-29" },
    { title: "Uploaded packing list for INV-24031", meta: "Documents · Invoices · 2026-04-15" },
    { title: "Created invoice INV-24042 for Harborline Supplies Co.", meta: "Invoices · Sales · 2026-04-14" },
    { title: "Logged expense: Port handling & local transport", meta: "Payments · Expenses · 2026-04-10" },
    { title: "Marked invoice INV-24018 as paid", meta: "Payments · Invoices · 2026-04-03" },
  ];

  const quickActions = [
    { title: "Open buyers list", sub: "Click a row to view buyer profile + transactions", badge: "Buyers" },
    { title: "Review invoices", sub: "Paid / Unpaid status badges + detail view", badge: "Invoices" },
    { title: "Payments workspace", sub: "Mark invoices paid + add expenses (UI only)", badge: "Payments" },
    { title: "Inventory snapshot", sub: "Items, quantity, price with clean table layout", badge: "Inventory" },
  ];

  const stats = [
    { label: "Total Money In", sub: "This month (paid invoices)", badge: "Healthy", badgeClass: "green", value: "$8,985", note: "Based on marked-paid invoices in 2026-04." },
    { label: "Total Money Out", sub: "This month (expenses)", badge: "Tracked", badgeClass: "gray", value: "$600", note: "Includes port handling, fuel, and ops costs." },
    { label: "Pending Invoices", sub: "Awaiting payment", badge: "Attention", badgeClass: "orange", value: "3", note: "Click Invoices to review statuses." },
    { label: "Role", sub: "Simulated access level", badge: "Staff", badgeClass: "gray", value: "Staff", note: "Finance actions are limited in Payments.", large: true },
  ];

  const navItems = ["Overview", "Buyers", "Workers", "Inventory", "Invoices", "Payments", "Documents"];
  const datePresets = ["Last 7 Days", "Last 30 Days", "This Month", "Last Month", "All Time"];

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }

        /* ── Professional color palette ── */
        :root {
          --navy:       #0f2044;
          --navy-mid:   #162d5c;
          --royal:      #1a3a7c;
          --blue:       #1e4fa0;
          --blue-light: #2563c0;
          --accent:     #3b82f6;
          --accent2:    #60a5fa;
          --glass-bg:   rgba(255,255,255,0.09);
          --glass-bdr:  rgba(255,255,255,0.16);
          --text-white: #ffffff;
          --text-muted: rgba(255,255,255,0.5);
          --text-dim:   rgba(255,255,255,0.35);
          --green:      #34d399;
          --orange:     #fbbf24;
          --sidebar-w:  224px;
        }

        .dash-root {
          display: flex;
          min-height: 100vh;
          background: linear-gradient(150deg, var(--navy) 0%, var(--navy-mid) 35%, var(--royal) 65%, var(--blue) 100%);
          position: relative;
          overflow: hidden;
          font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
        }

        /* ── Background blobs ── */
        .dash-blob {
          position: fixed;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.15;
          pointer-events: none;
          animation: dashBlob 12s ease-in-out infinite;
          z-index: 0;
        }
        .dash-blob-1 { width: 520px; height: 520px; background: var(--accent); top: -130px; left: -110px; animation-delay: 0s; }
        .dash-blob-2 { width: 620px; height: 620px; background: #0a1628; bottom: -160px; right: -130px; animation-delay: -5s; }
        .dash-blob-3 { width: 360px; height: 360px; background: var(--accent2); bottom: 20%; left: 20%; animation-delay: -8s; }
        .dash-blob-4 { width: 290px; height: 290px; background: var(--navy); top: 40%; right: 25%; animation-delay: -2s; }

        @keyframes dashBlob {
          0%   { transform: translate(0,0) scale(1); }
          33%  { transform: translate(22px,-28px) scale(1.04); }
          66%  { transform: translate(-16px,16px) scale(0.97); }
          100% { transform: translate(0,0) scale(1); }
        }

        /* ══════════════════════════════
           HAMBURGER (mobile only)
        ══════════════════════════════ */
        .hamburger {
          display: none;
          position: fixed;
          top: 14px;
          left: 14px;
          z-index: 200;
          background: var(--glass-bg);
          border: 1px solid var(--glass-bdr);
          border-radius: 10px;
          padding: 8px 10px;
          cursor: pointer;
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          flex-direction: column;
          gap: 5px;
        }
        .hamburger span {
          display: block;
          width: 20px;
          height: 2px;
          background: white;
          border-radius: 2px;
          transition: all 0.3s;
        }

        /* Overlay for mobile sidebar */
        .sidebar-overlay {
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.45);
          z-index: 90;
          backdrop-filter: blur(2px);
        }

        /* ── Sidebar ── */
        .dash-sidebar {
          width: var(--sidebar-w);
          min-width: var(--sidebar-w);
          display: flex;
          flex-direction: column;
          position: relative;
          z-index: 100;
          background: rgba(10,22,50,0.55);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border-right: 1px solid var(--glass-bdr);
          transform: translateX(-30px);
          opacity: 0;
          transition: transform 0.7s cubic-bezier(0.22,1,0.36,1), opacity 0.7s ease;
        }
        .dash-sidebar.visible { transform: translateX(0); opacity: 1; }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 18px 16px 14px;
          border-bottom: 1px solid var(--glass-bdr);
        }
        .brand-icon {
          width: 36px; height: 36px;
          background: linear-gradient(135deg, var(--accent), var(--blue-light));
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.25);
          flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 16px;
        }
        .brand-name { font-size: 12px; font-weight: 700; color: var(--text-white); line-height: 1.3; }
        .brand-sub  { font-size: 10px; color: var(--text-muted); }

        .sidebar-section-label {
          padding: 14px 16px 6px;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--text-dim);
          font-weight: 600;
        }

        .sidebar-nav { flex: 1; padding: 4px 10px; }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 9px 12px;
          border-radius: 10px;
          font-size: 13px;
          cursor: pointer;
          margin-bottom: 2px;
          color: var(--text-muted);
          transition: background 0.2s, color 0.2s;
          border: 1px solid transparent;
        }
        .nav-item:hover { background: rgba(255,255,255,0.08); color: var(--text-white); }
        .nav-item.active {
          background: linear-gradient(135deg, rgba(59,130,246,0.25), rgba(37,99,192,0.2));
          color: var(--text-white);
          font-weight: 600;
          border-color: rgba(59,130,246,0.35);
        }

        .sidebar-footer {
          padding: 12px;
          border-top: 1px solid var(--glass-bdr);
        }
        .user-card {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 10px; border-radius: 12px;
          border: 1px solid var(--glass-bdr);
          background: rgba(255,255,255,0.06);
          margin-bottom: 8px;
        }
        .user-avatar {
          width: 30px; height: 30px; border-radius: 50%;
          background: linear-gradient(135deg, var(--accent), var(--blue-light));
          border: 1px solid rgba(255,255,255,0.25);
          flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 700; color: white;
        }
        .user-name  { font-size: 12px; font-weight: 600; color: var(--text-white); }
        .user-role  { font-size: 10px; color: var(--text-muted); }
        .footer-btns { display: flex; gap: 6px; }
        .footer-btn {
          flex: 1; font-size: 11px; padding: 6px;
          border-radius: 8px; border: 1px solid var(--glass-bdr);
          background: rgba(255,255,255,0.06); color: var(--text-muted);
          cursor: pointer; transition: background 0.2s, color 0.2s;
        }
        .footer-btn:hover { background: rgba(255,255,255,0.14); color: var(--text-white); }

        /* ── Main ── */
        .dash-main {
          flex: 1; display: flex; flex-direction: column;
          overflow: auto; position: relative; z-index: 10;
          min-width: 0;
        }

        /* ── Topbar ── */
        .dash-topbar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 16px 24px;
          background: rgba(10,22,50,0.45);
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--glass-bdr);
          transform: translateY(-20px); opacity: 0;
          transition: transform 0.6s cubic-bezier(0.22,1,0.36,1) 0.1s, opacity 0.6s ease 0.1s;
          position: sticky; top: 0; z-index: 50;
          gap: 12px;
        }
        .dash-topbar.visible { transform: translateY(0); opacity: 1; }

        .topbar-title { font-size: 15px; font-weight: 700; color: var(--text-white); }
        .topbar-sub   { font-size: 11px; color: var(--text-muted); margin-top: 1px; }

        .topbar-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
        .search-bar {
          display: flex; align-items: center; gap: 8px;
          padding: 7px 16px; border-radius: 999px;
          border: 1px solid var(--glass-bdr);
          background: rgba(255,255,255,0.08);
          font-size: 12px; color: var(--text-muted);
          min-width: 200px;
        }
        .role-pill {
          display: flex; align-items: center; gap: 6px;
          padding: 6px 14px; border-radius: 999px;
          border: 1px solid var(--glass-bdr);
          background: rgba(59,130,246,0.15);
          font-size: 12px; color: var(--text-white);
          white-space: nowrap;
        }
        .role-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent2); }

        /* ── Content ── */
        .dash-content { padding: 20px 24px; }

        /* ── Stat cards ── */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 16px;
        }

        .stat-card {
          padding: 16px; border-radius: 16px;
          background: rgba(255,255,255,0.08);
          backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
          border: 1px solid var(--glass-bdr);
          box-shadow: 0 8px 32px rgba(0,0,0,0.15);
          opacity: 0; transform: translateY(24px);
          transition: opacity 0.5s ease, transform 0.5s ease, box-shadow 0.2s, border-color 0.2s;
        }
        .stat-card:hover {
          box-shadow: 0 14px 44px rgba(0,0,0,0.25);
          transform: translateY(-3px) !important;
          border-color: rgba(59,130,246,0.4);
        }
        .stat-card.visible { opacity: 1; transform: translateY(0); }
        .stat-card.d1 { transition-delay: 0.2s; }
        .stat-card.d2 { transition-delay: 0.28s; }
        .stat-card.d3 { transition-delay: 0.36s; }
        .stat-card.d4 { transition-delay: 0.44s; }

        .stat-card-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; }
        .stat-label { font-size: 12px; font-weight: 600; color: var(--text-white); }
        .stat-sub   { font-size: 10px; color: var(--text-muted); margin-top: 2px; }

        .stat-badge {
          display: flex; align-items: center; gap: 5px;
          font-size: 10px; padding: 4px 10px;
          border-radius: 999px; white-space: nowrap; font-weight: 600;
        }
        .badge-green  { background: rgba(52,211,153,0.15); color: #34d399; border: 1px solid rgba(52,211,153,0.3); }
        .badge-gray   { background: rgba(255,255,255,0.08); color: var(--text-muted); border: 1px solid var(--glass-bdr); }
        .badge-orange { background: rgba(251,191,36,0.15); color: #fbbf24; border: 1px solid rgba(251,191,36,0.3); }

        .badge-dot { width: 6px; height: 6px; border-radius: 50%; }
        .dot-green  { background: #34d399; }
        .dot-gray   { background: rgba(255,255,255,0.4); }
        .dot-orange { background: #fbbf24; }

        .stat-value { font-size: 26px; font-weight: 700; color: var(--text-white); margin: 4px 0; animation: shimmer 0.8s ease forwards; }
        .stat-value.large { font-size: 30px; }
        .stat-note { font-size: 10px; color: var(--text-dim); }

        /* ── Bottom grid ── */
        .bottom-grid {
          display: grid; gap: 12px;
          grid-template-columns: 1fr 340px;
          margin-bottom: 16px;
        }

        .glass-panel {
          border-radius: 16px;
          background: rgba(255,255,255,0.07);
          backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
          border: 1px solid var(--glass-bdr);
          overflow: hidden; opacity: 0; transform: translateY(24px);
          transition: opacity 0.5s ease, transform 0.5s ease;
          box-shadow: 0 8px 32px rgba(0,0,0,0.12);
        }
        .glass-panel.visible { opacity: 1; transform: translateY(0); }
        .glass-panel.d5 { transition-delay: 0.52s; }
        .glass-panel.d6 { transition-delay: 0.6s; }

        .panel-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 16px; border-bottom: 1px solid var(--glass-bdr);
          gap: 10px;
        }
        .panel-title { font-size: 13px; font-weight: 700; color: var(--text-white); }
        .panel-sub   { font-size: 11px; color: var(--text-muted); margin-top: 2px; }

        .panel-btn {
          font-size: 11px; padding: 6px 14px; border-radius: 8px;
          border: 1px solid var(--glass-bdr);
          background: rgba(59,130,246,0.15); color: var(--accent2);
          cursor: pointer; transition: background 0.2s, color 0.2s;
          white-space: nowrap; flex-shrink: 0;
        }
        .panel-btn:hover { background: rgba(59,130,246,0.3); color: white; }

        .panel-demo-badge {
          display: flex; align-items: center; gap: 5px;
          font-size: 11px; padding: 5px 12px; border-radius: 999px;
          border: 1px solid var(--glass-bdr);
          color: var(--text-muted); background: rgba(255,255,255,0.06);
          white-space: nowrap; flex-shrink: 0;
        }

        .activity-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 12px 16px; border-bottom: 1px solid rgba(255,255,255,0.06);
          transition: background 0.2s; gap: 10px;
        }
        .activity-row:last-child { border-bottom: none; }
        .activity-row:hover { background: rgba(255,255,255,0.05); }
        .activity-title { font-size: 12px; font-weight: 500; color: var(--text-white); margin-bottom: 2px; }
        .activity-meta  { font-size: 11px; color: var(--text-muted); }
        .logged-badge {
          display: flex; align-items: center; gap: 5px;
          font-size: 11px; padding: 4px 12px; border-radius: 999px;
          border: 1px solid var(--glass-bdr);
          color: var(--text-muted); white-space: nowrap; flex-shrink: 0;
        }
        .logged-dot { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,0.35); }

        .action-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 12px 16px; border-bottom: 1px solid rgba(255,255,255,0.06);
          cursor: pointer; transition: background 0.2s; gap: 10px;
        }
        .action-row:last-child { border-bottom: none; }
        .action-row:hover { background: rgba(59,130,246,0.08); }
        .action-title { font-size: 12px; font-weight: 600; color: var(--text-white); margin-bottom: 2px; }
        .action-sub   { font-size: 11px; color: var(--text-muted); }
        .action-badge {
          display: flex; align-items: center; gap: 5px;
          font-size: 11px; padding: 4px 12px; border-radius: 999px;
          border: 1px solid rgba(59,130,246,0.3);
          color: var(--accent2); white-space: nowrap; flex-shrink: 0;
          background: rgba(59,130,246,0.1);
        }

        /* ══════════════════════════════
           DATE FILTER SECTION
        ══════════════════════════════ */
        .date-filter-section {
          border-radius: 16px;
          background: rgba(255,255,255,0.07);
          backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
          border: 1px solid var(--glass-bdr);
          box-shadow: 0 8px 32px rgba(0,0,0,0.12);
          opacity: 0; transform: translateY(24px);
          transition: opacity 0.5s ease 0.68s, transform 0.5s ease 0.68s;
          overflow: hidden;
          margin-bottom: 24px;
        }
        .date-filter-section.visible { opacity: 1; transform: translateY(0); }

        .date-filter-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 18px; border-bottom: 1px solid var(--glass-bdr);
          gap: 12px; flex-wrap: wrap;
        }
        .date-filter-title { font-size: 13px; font-weight: 700; color: var(--text-white); }
        .date-filter-sub   { font-size: 11px; color: var(--text-muted); margin-top: 2px; }

        .date-filter-body {
          padding: 16px 18px;
          display: flex; align-items: center; gap: 14px;
          flex-wrap: wrap;
        }

        .preset-group { display: flex; gap: 6px; flex-wrap: wrap; }
        .preset-btn {
          font-size: 11px; padding: 6px 14px;
          border-radius: 999px;
          border: 1px solid var(--glass-bdr);
          background: rgba(255,255,255,0.07);
          color: var(--text-muted);
          cursor: pointer; transition: all 0.2s; white-space: nowrap;
        }
        .preset-btn:hover { background: rgba(59,130,246,0.2); color: var(--text-white); border-color: rgba(59,130,246,0.4); }
        .preset-btn.active {
          background: linear-gradient(135deg, var(--accent), var(--blue-light));
          color: white; border-color: transparent;
          box-shadow: 0 4px 12px rgba(59,130,246,0.3);
        }

        .date-divider { width: 1px; height: 32px; background: var(--glass-bdr); flex-shrink: 0; }

        .date-range-group {
          display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
        }
        .date-label { font-size: 11px; color: var(--text-muted); white-space: nowrap; }
        .date-input {
          padding: 7px 12px; border-radius: 10px;
          border: 1px solid var(--glass-bdr);
          background: rgba(255,255,255,0.08);
          color: white; font-size: 12px; outline: none;
          transition: border-color 0.2s, background 0.2s;
          color-scheme: dark;
        }
        .date-input:focus {
          border-color: rgba(59,130,246,0.5);
          background: rgba(59,130,246,0.12);
          box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
        }
        .date-sep { color: var(--text-muted); font-size: 12px; }

        .apply-btn {
          padding: 7px 20px; border-radius: 10px;
          background: linear-gradient(135deg, var(--accent), var(--blue-light));
          border: none; color: white; font-size: 12px; font-weight: 600;
          cursor: pointer; transition: opacity 0.2s, transform 0.15s;
          box-shadow: 0 4px 14px rgba(59,130,246,0.3);
          white-space: nowrap;
        }
        .apply-btn:hover { opacity: 0.88; transform: translateY(-1px); }
        .apply-btn:active { transform: translateY(0); }

        .date-result-pill {
          display: flex; align-items: center; gap: 6px;
          padding: 5px 14px; border-radius: 999px;
          border: 1px solid rgba(52,211,153,0.3);
          background: rgba(52,211,153,0.1);
          font-size: 11px; color: #34d399; font-weight: 600;
          white-space: nowrap;
        }

        /* ── Pulse dot on active nav ── */
        @keyframes pulse {
          0%, 100% { opacity: 1; } 50% { opacity: 0.35; }
        }
        .pulse-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--accent2);
          animation: pulse 2s ease-in-out infinite;
          margin-left: auto;
        }

        @keyframes shimmer {
          0%  { opacity: 0.5; } 60% { opacity: 1; } 100% { opacity: 1; }
        }

        /* ══════════════════════════════
           RESPONSIVE BREAKPOINTS
        ══════════════════════════════ */

        /* ── Large screens: 2-col sidebar layout ── */
        @media (min-width: 1200px) {
          .stats-grid { grid-template-columns: repeat(4, 1fr); }
          .bottom-grid { grid-template-columns: 1fr 340px; }
        }

        /* ── Medium screens (tablets, 768–1199px) ── */
        @media (max-width: 1199px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .bottom-grid { grid-template-columns: 1fr; }
          .search-bar { min-width: 150px; }
        }

        /* ── Small tablets (600–767px) ── */
        @media (max-width: 767px) {
          .hamburger { display: flex; }
          .sidebar-overlay { display: block; }

          .dash-sidebar {
            position: fixed;
            top: 0; left: 0; height: 100vh;
            transform: translateX(-100%);
            opacity: 1;
            z-index: 150;
            transition: transform 0.35s cubic-bezier(0.22,1,0.36,1);
          }
          .dash-sidebar.visible { transform: translateX(-100%); }
          .dash-sidebar.sidebar-mobile-open { transform: translateX(0) !important; }

          .dash-main { width: 100%; }
          .dash-topbar { padding: 14px 16px 14px 56px; }
          .dash-content { padding: 14px 12px; }

          .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .bottom-grid { grid-template-columns: 1fr; }

          .search-bar { display: none; }
          .topbar-right { gap: 6px; }

          .date-filter-body { gap: 10px; }
          .date-divider { display: none; }
          .preset-group { gap: 5px; }
        }

        /* ── Mobile (< 480px) ── */
        @media (max-width: 479px) {
          .stats-grid { grid-template-columns: 1fr 1fr; gap: 8px; }
          .stat-value { font-size: 22px; }
          .stat-value.large { font-size: 24px; }
          .dash-content { padding: 12px 10px; }
          .date-range-group { flex-direction: column; align-items: flex-start; gap: 8px; }
          .date-sep { display: none; }
          .date-input { width: 100%; }
          .apply-btn { width: 100%; text-align: center; padding: 9px; }
          .panel-header { flex-direction: column; align-items: flex-start; }
        }

        /* ── Very small (< 360px) ── */
        @media (max-width: 360px) {
          .stats-grid { grid-template-columns: 1fr; }
          .stat-card-top { flex-direction: column; gap: 6px; }
        }
      `}</style>

      <div className="dash-root">
        {/* Background blobs */}
        <div className="dash-blob dash-blob-1" />
        <div className="dash-blob dash-blob-2" />
        <div className="dash-blob dash-blob-3" />
        <div className="dash-blob dash-blob-4" />

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Hamburger */}
        <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle sidebar">
          <span /><span /><span />
        </button>

        {/* ── SIDEBAR ── */}
        <aside className={`dash-sidebar ${mounted ? "visible" : ""} ${sidebarOpen ? "sidebar-mobile-open" : ""}`}>
          <div className="sidebar-brand">
            <div className="brand-icon">📦</div>
            <div>
              <div onClick={toggleCompany} style={{ cursor: "pointer" }}>
                {company === "company1" ? (
                  <>
                    <p className="brand-name">OT METAL STEEL (PVT) LIMITED</p>
                    {/* <p className="brand-sub">Click to switch → FARIDA ENTERPRISE</p> */}
                  </>
                ) : (
                  <>
                    <p className="brand-name">M/S. FARIDA ENTERPRISE</p>
                    {/* <p className="brand-sub">Click to switch → OT METAL STEEL</p> */}
                  </>
                )}
              </div>

              <p className="brand-sub">Management Dashboard</p>
            </div>
          </div>

          <p className="sidebar-section-label">Workspace</p>

          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <div
                key={item}
                className={`nav-item ${activeNav === item ? "active" : ""}`}
                onClick={() => { setActiveNav(item); setSidebarOpen(false); }}
              >
                {item}
                {activeNav === item && <span className="pulse-dot" />}
              </div>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="user-card">
              <div className="user-avatar">S</div>
              <div>
                <p className="user-name">Staff Account</p>
                <p className="user-role">owner@alloftech.demo</p>
              </div>
            </div>
            <div className="footer-btns">
              <button className="footer-btn" onClick={handleLogout}>Sign out</button>
              <button className="footer-btn">Reset</button>
            </div>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <main className="dash-main">
          {/* Topbar */}
          <div className={`dash-topbar ${mounted ? "visible" : ""}`}>
            <div>
              <p className="topbar-title">Dashboard</p>
              <p className="topbar-sub">Overview · {activePreset}</p>
            </div>
            <div className="topbar-right">
              <div className="search-bar">🔍 Search buyers, invoices, documents...</div>
              <div className="role-pill"><span className="role-dot" /> Staff</div>
            </div>
          </div>

          <div className="dash-content">
            {/* Stat Cards */}
            <div className="stats-grid">
              {stats.map((s, i) => {
                const delay = ["d1", "d2", "d3", "d4"][i];
                const badgeMap = { green: "badge-green", gray: "badge-gray", orange: "badge-orange" };
                const dotMap = { green: "dot-green", gray: "dot-gray", orange: "dot-orange" };
                return (
                  <div key={s.label} className={`stat-card ${delay} ${mounted ? "visible" : ""}`}>
                    <div className="stat-card-top">
                      <div>
                        <p className="stat-label">{s.label}</p>
                        <p className="stat-sub">{s.sub}</p>
                      </div>
                      <span className={`stat-badge ${badgeMap[s.badgeClass]}`}>
                        <span className={`badge-dot ${dotMap[s.badgeClass]}`} />
                        {s.badge}
                      </span>
                    </div>
                    <p className={`stat-value ${s.large ? "large" : ""}`}>{s.value}</p>
                    <p className="stat-note">{s.note}</p>
                  </div>
                );
              })}
            </div>

            {/* Bottom Grid */}
            <div className="bottom-grid">
              {/* Recent Activity */}
              <div className={`glass-panel d5 ${mounted ? "visible" : ""}`}>
                <div className="panel-header">
                  <div>
                    <p className="panel-title">Recent activity</p>
                    <p className="panel-sub">Last actions recorded in the demo workspace</p>
                  </div>
                  <button className="panel-btn">View documents</button>
                </div>
                {activities.map((a, i) => (
                  <div key={i} className="activity-row">
                    <div>
                      <p className="activity-title">{a.title}</p>
                      <p className="activity-meta">{a.meta}</p>
                    </div>
                    <span className="logged-badge">
                      <span className="logged-dot" /> Logged
                    </span>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className={`glass-panel d6 ${mounted ? "visible" : ""}`}>
                <div className="panel-header">
                  <div>
                    <p className="panel-title">Quick actions</p>
                    <p className="panel-sub">Fast navigation for client walkthrough</p>
                  </div>
                  <span className="panel-demo-badge">
                    <span className="logged-dot" /> Demo
                  </span>
                </div>
                {quickActions.map((q, i) => (
                  <div key={i} className="action-row">
                    <div>
                      <p className="action-title">{q.title}</p>
                      <p className="action-sub">{q.sub}</p>
                    </div>
                    <span className="action-badge">
                      <span className="logged-dot" /> {q.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* ══ DATE FILTER SECTION (bottom of page) ══ */}
            <div className={`date-filter-section ${mounted ? "visible" : ""}`}>
              <div className="date-filter-header">
                <div>
                  <p className="date-filter-title">📅 Date Filter</p>
                  <p className="date-filter-sub">Filter all dashboard data by a specific date range</p>
                </div>
                <div className="date-result-pill">
                  ✓ Showing: {dateFrom} → {dateTo}
                </div>
              </div>

              <div className="date-filter-body">
                {/* Preset buttons */}
                <div className="preset-group">
                  {datePresets.map((p) => (
                    <button
                      key={p}
                      className={`preset-btn ${activePreset === p ? "active" : ""}`}
                      onClick={() => handlePreset(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <div className="date-divider" />

                {/* Custom date range */}
                <div className="date-range-group">
                  <span className="date-label">From</span>
                  <input
                    type="date"
                    className="date-input"
                    value={dateFrom}
                    onChange={(e) => { setDateFrom(e.target.value); setActivePreset("Custom"); }}
                  />
                  <span className="date-sep">→</span>
                  <span className="date-label">To</span>
                  <input
                    type="date"
                    className="date-input"
                    value={dateTo}
                    onChange={(e) => { setDateTo(e.target.value); setActivePreset("Custom"); }}
                  />
                  <button
                    className="apply-btn"
                    onClick={() => toast.success(`Filtered: ${dateFrom} → ${dateTo}`)}
                  >
                    Apply Filter
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}