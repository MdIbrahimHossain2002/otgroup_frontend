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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const userRole = localStorage.getItem("userRole") || "owner";
  const userName = userRole === "owner" ? "Super Admin" : "Staff User";
  const userEmail = userRole === "owner" ? "admin@alloftech.demo" : "staff@alloftech.demo";
  const toggleCompany = () => {
    setCompany((prev) => (prev === "company1" ? "company2" : "company1"));
  };
  // Date filter state
  const [dateFrom, setDateFrom] = useState("2026-04-01");
  const [dateTo, setDateTo] = useState("2026-04-30");
  const [activePreset, setActivePreset] = useState("This Month");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Simulation data states
  const [dashboardStats, setDashboardStats] = useState([
    { label: "Total Money In", sub: "This month (paid invoices)", badge: "Healthy", badgeClass: "green", value: "$8,985", note: "Based on marked-paid invoices." },
    { label: "Total Money Out", sub: "This month (expenses)", badge: "Tracked", badgeClass: "gray", value: "$600", note: "Includes port handling and ops costs." },
    { label: "Pending Invoices", sub: "Awaiting payment", badge: "Attention", badgeClass: "orange", value: "3", note: "Click Invoices to review statuses." },
    { label: "Role", sub: "Simulated access level", badge: userRole.charAt(0).toUpperCase() + userRole.slice(1), badgeClass: "gray", value: userRole.charAt(0).toUpperCase() + userRole.slice(1), note: userRole === "owner" ? "Full access." : "Finance actions are limited.", large: true },
  ]);

  const [dashboardActivities, setDashboardActivities] = useState([
    { title: "Updated inventory counts after receiving supplier shipment", meta: "Inventory · Warehouse · 2026-04-29" },
    { title: "Uploaded packing list for INV-24031", meta: "Documents · Invoices · 2026-04-15" },
    { title: "Created invoice INV-24042 for Harborline Supplies Co.", meta: "Invoices · Sales · 2026-04-14" },
    { title: "Logged expense: Port handling & local transport", meta: "Payments · Expenses · 2026-04-10" },
    { title: "Marked invoice INV-24018 as paid", meta: "Payments · Invoices · 2026-04-03" },
  ]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Simulate data fetching when date changes
  useEffect(() => {
    if (!mounted) return;

    setIsRefreshing(true);
    const timer = setTimeout(() => {
      // Simulate changing values based on preset
      setDashboardStats(prev => prev.map(s => {
        if (s.label === "Role") return s;
        if (s.label.includes("Money")) {
          const val = Math.floor(Math.random() * 5000) + 3000;
          return { ...s, value: `$${val.toLocaleString()}` };
        }
        if (s.label === "Pending Invoices") {
          return { ...s, value: Math.floor(Math.random() * 10).toString() };
        }
        return s;
      }));

      setIsRefreshing(false);
      toast.success(`Data updated for: ${activePreset}`, { duration: 1500 });
    }, 600);

    return () => clearTimeout(timer);
  }, [dateFrom, dateTo, activePreset]);

  const handleLogout = async () => {
    const toastId = toast.loading("Logging out...");
    try {
      await API.post("/logout");
      localStorage.removeItem("token");
      localStorage.removeItem("userRole");
      toast.success("Logged out successfully", { id: toastId });
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
      localStorage.removeItem("token");
      localStorage.removeItem("userRole");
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


  const quickActions = [
    { title: "Open buyers list", sub: "Click a row to view buyer profile + transactions", badge: "Buyers" },
    { title: "Review invoices", sub: "Paid / Unpaid status badges + detail view", badge: "Invoices" },
    { title: "Payments workspace", sub: "Mark invoices paid + add expenses (UI only)", badge: "Payments" },
    { title: "Inventory snapshot", sub: "Items, quantity, price with clean table layout", badge: "Inventory" },
  ];
  const navItems = ["Overview", "Buyers", "Workers", "Inventory", "Invoices", "Payments", "Documents"];
  const datePresets = ["Last 7 Days", "Last 30 Days", "This Month", "Last Month", "All Time"];

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }

        /* ── Professional color palette ── */
        :root {
  /* Main background - Grey scale */
  --bg-main:    #f3f4f6;
  --bg-sidebar: #111827;

  /* Accent */
  --accent:     #2563eb;
  --accent-light: #dbeafe;

  /* Card Styles */
  --card-bg:    #ffffff;
  --card-bdr:   #e5e7eb;
  --card-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);

  /* Text */
  --text-primary: #111827;
  --text-secondary: #4b5563;
  --text-muted: #9ca3af;

  /* Status */
  --green:      #10b981;
  --orange:     #f59e0b;

  --sidebar-w:  230px;
  --sidebar-collapsed-w: 68px;
}

        .dash-root {
          display: flex;
          min-height: 100vh;
          background-color: var(--bg-main);
          position: relative;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
        }



        /* ══════════════════════════════
           HAMBURGER (mobile only)
        ══════════════════════════════ */
        .hamburger {
          display: none;
          position: fixed;
          top: 12px;
          left: 12px;
          z-index: 200;
          background: #ffffff;
          border: 1px solid var(--card-bdr);
          border-radius: 8px;
          padding: 10px;
          cursor: pointer;
          flex-direction: column;
          gap: 4px;
          box-shadow: var(--card-shadow);
        }
        .hamburger span {
          display: block;
          width: 20px;
          height: 2px;
          background: var(--text-primary);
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
          background: var(--bg-sidebar);
          border-right: 1px solid var(--card-bdr);
          transform: translateX(-30px);
          opacity: 0;
          transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), transform 0.5s ease, opacity 0.5s ease;
          overflow: hidden;
        }
        .dash-sidebar.visible { transform: translateX(0); opacity: 1; }
        .dash-sidebar.collapsed {
          width: var(--sidebar-collapsed-w);
          min-width: var(--sidebar-collapsed-w);
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 20px 16px;
          height: 64px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          position: sticky;
          top: 0;
          background: var(--bg-sidebar);
          z-index: 10;
        }
        .brand-icon {
          width: 32px; height: 32px;
          background: var(--accent);
          border-radius: 8px;
          flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px;
          color: white;
        }
        .brand-name { font-size: 13px; font-weight: 700; color: white; line-height: 1.3; white-space: nowrap; transition: opacity 0.2s; }
        .brand-sub  { font-size: 11px; color: var(--text-muted); white-space: nowrap; transition: opacity 0.2s; }

        .collapsed .brand-name,
        .collapsed .brand-sub,
        .collapsed .sidebar-section-label,
        .collapsed .user-name,
        .collapsed .user-role,
        .collapsed .footer-btn span {
          opacity: 0;
          pointer-events: none;
          width: 0;
          display: none;
        }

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
          gap: 12px;
          padding: 10px 12px;
          border-radius: 8px;
          font-size: 13.5px;
          cursor: pointer;
          margin-bottom: 4px;
          color: #94a3b8;
          transition: all 0.2s ease;
          position: relative;
        }
        .nav-item:hover { background: rgba(255,255,255,0.05); color: white; }
        .nav-item.active {
          background: rgba(37, 99, 235, 0.1);
          color: white;
          font-weight: 500;
        }
        .nav-item.active::before {
          content: "";
          position: absolute;
          left: 0; top: 20%; bottom: 20%;
          width: 3px;
          background: var(--accent);
          border-radius: 0 4px 4px 0;
        }
        .nav-text {
          transition: opacity 0.2s;
          white-space: nowrap;
        }
        .collapsed .nav-text {
          opacity: 0;
          display: none;
        }
        .collapsed .nav-item {
          justify-content: center;
          padding: 12px 0;
        }
        .nav-icon {
          font-size: 16px;
          flex-shrink: 0;
          width: 20px;
          text-align: center;
          display: flex; align-items: center; justify-content: center;
        }

        .sidebar-footer {
          padding: 12px;
          border-top: 1px solid var(--glass-bdr);
        }
        .user-card {
          display: flex; align-items: center; gap: 10px;
          padding: 10px; border-radius: 10px;
          background: rgba(255,255,255,0.03);
          margin-bottom: 12px;
        }
        .user-avatar {
          width: 28px; height: 28px; border-radius: 6px;
          background: var(--accent);
          flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 700; color: white;
        }
        .user-name  { font-size: 12px; font-weight: 600; color: white; }
        .user-role  { font-size: 10px; color: var(--text-muted); }
        .footer-btns { display: flex; gap: 6px; }
        .footer-btn {
          flex: 1; font-size: 11.5px; padding: 8px;
          border-radius: 6px; border: 1px solid rgba(255,255,255,0.1);
          background: transparent; color: #94a3b8;
          cursor: pointer; transition: all 0.2s;
          display: flex; align-items: center; justify-content: center; gap: 6px;
        }
        .footer-btn:hover { background: rgba(255,255,255,0.05); color: white; border-color: rgba(255,255,255,0.2); }

        /* ── Main ── */
        .dash-main {
          flex: 1; display: flex; flex-direction: column;
          overflow: auto; position: relative; z-index: 10;
          min-width: 0;
        }

        /* ── Topbar ── */
        .dash-topbar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 12px 24px;
          background: #ffffff;
          border-bottom: 1px solid var(--card-bdr);
          transform: translateY(-20px); opacity: 0;
          transition: transform 0.4s ease, opacity 0.4s ease;
          position: sticky; 
          top: 0; 
          z-index: 100; /* Higher z-index for stickiness */
          gap: 12px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
        }
        .dash-topbar.visible { transform: translateY(0); opacity: 1; }

        .topbar-left { display: flex; align-items: center; gap: 16px; }
        .sidebar-toggle {
          background: #ffffff;
          border: 1px solid var(--card-bdr);
          color: var(--text-secondary);
          width: 36px; height: 36px;
          border-radius: 8px;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }
        .sidebar-toggle:hover { 
          background: #f9fafb; 
          color: var(--accent);
          border-color: var(--accent-light);
          transform: scale(1.05);
        }
        .toggle-icon {
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .sidebar-toggle.collapsed-btn .toggle-icon {
          transform: rotate(180deg);
        }

        .topbar-title { font-size: 18px; font-weight: 700; color: var(--text-primary); }
        .topbar-sub   { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }

        .topbar-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
        .search-bar {
          display: flex; align-items: center; gap: 8px;
          padding: 7px 16px; border-radius: 999px;
          border: 1px solid var(--glass-bdr);
          background: rgba(112, 107, 107, 0.08);
          font-size: 12px; color: var(--text-muted);
          min-width: 200px;
        }
        .role-pill {
          display: flex; align-items: center; gap: 6px;
          padding: 6px 14px; border-radius: 999px;
          border: 1px solid var(--card-bdr);
          background: var(--accent-light);
          font-size: 12px; color: var(--accent);
          white-space: nowrap;
        }
        .role-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }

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
          padding: 24px; border-radius: 12px;
          background: var(--card-bg);
          border: 1px solid var(--card-bdr);
          box-shadow: var(--card-shadow);
          opacity: 0; transform: translateY(20px);
          transition: opacity 0.4s ease, transform 0.4s ease, box-shadow 0.2s;
          position: relative;
        }
        .stat-card.refreshing {
          opacity: 0.6;
          pointer-events: none;
          filter: grayscale(0.2);
        }
        .stat-card:hover {
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          transform: translateY(-2px) !important;
        }
        .stat-card.visible { opacity: 1; transform: translateY(0); }
        .stat-card.d1 { transition-delay: 0.2s; }
        .stat-card.d2 { transition-delay: 0.28s; }
        .stat-card.d3 { transition-delay: 0.36s; }
        .stat-card.d4 { transition-delay: 0.44s; }

        .stat-card-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; }
        .stat-label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
        .stat-sub   { font-size: 11px; color: var(--text-muted); margin-top: 2px; }

        .stat-badge {
          display: flex; align-items: center; gap: 5px;
          font-size: 11px; padding: 4px 10px;
          border-radius: 999px; white-space: nowrap; font-weight: 600;
        }
        .badge-green  { background: #ecfdf5; color: #10b981; border: 1px solid #d1fae5; }
        .badge-gray   { background: #f3f4f6; color: #6b7280; border: 1px solid #e5e7eb; }
        .badge-orange { background: #fffbeb; color: #f59e0b; border: 1px solid #fef3c7; }

        .badge-dot { width: 6px; height: 6px; border-radius: 50%; }
        .dot-green  { background: #10b981; }
        .dot-gray   { background: #9ca3af; }
        .dot-orange { background: #f59e0b; }

        .stat-value { font-size: 28px; font-weight: 700; color: var(--text-primary); margin: 8px 0; }
        .stat-value.large { font-size: 32px; }
        .stat-note { font-size: 11px; color: var(--text-muted); }

        /* ── Bottom grid ── */
        .bottom-grid {
          display: grid; gap: 12px;
          grid-template-columns: 1fr 340px;
          margin-bottom: 16px;
        }

        .glass-panel {
          border-radius: 12px;
          background: var(--card-bg);
          border: 1px solid var(--card-bdr);
          overflow: hidden; opacity: 0; transform: translateY(20px);
          transition: opacity 0.4s ease, transform 0.4s ease;
          box-shadow: var(--card-shadow);
        }
        .glass-panel.visible { opacity: 1; transform: translateY(0); }
        .glass-panel.d5 { transition-delay: 0.52s; }
        .glass-panel.d6 { transition-delay: 0.6s; }

        .panel-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 16px 20px; border-bottom: 1px solid var(--card-bdr);
          gap: 10px;
        }
        .panel-title { font-size: 15px; font-weight: 700; color: var(--text-primary); }
        .panel-sub   { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }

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
          padding: 14px 20px; border-bottom: 1px solid var(--card-bdr);
          transition: background 0.2s; gap: 10px;
        }
        .activity-row:last-child { border-bottom: none; }
        .activity-row:hover { background: #f9fafb; }
        .activity-title { font-size: 13px; font-weight: 500; color: var(--text-primary); margin-bottom: 2px; }
        .activity-meta  { font-size: 12px; color: var(--text-secondary); }
        .logged-badge {
          display: flex; align-items: center; gap: 5px;
          font-size: 11px; padding: 4px 12px; border-radius: 999px;
          border: 1px solid var(--card-bdr);
          color: var(--text-secondary); white-space: nowrap; flex-shrink: 0;
          background: #f3f4f6;
        }
        .logged-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--text-muted); }

        .action-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 20px; border-bottom: 1px solid var(--card-bdr);
          cursor: pointer; transition: background 0.2s; gap: 10px;
        }
        .action-row:last-child { border-bottom: none; }
        .action-row:hover { background: var(--accent-light); }
        .action-title { font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 2px; }
        .action-sub   { font-size: 12px; color: var(--text-secondary); }
        .action-badge {
          display: flex; align-items: center; gap: 5px;
          font-size: 11px; padding: 4px 12px; border-radius: 999px;
          border: 1px solid var(--accent-light);
          color: var(--accent); white-space: nowrap; flex-shrink: 0;
          background: #eff6ff;
        }

        /* ══════════════════════════════
           DATE FILTER SECTION
        ══════════════════════════════ */
        .date-filter-section {
          border-radius: 12px;
          background: var(--card-bg);
          border: 1px solid var(--card-bdr);
          box-shadow: var(--card-shadow);
          opacity: 0; transform: translateY(20px);
          transition: opacity 0.4s ease 0.4s, transform 0.4s ease 0.4s;
          overflow: hidden;
          margin-bottom: 24px;
        }
        .date-filter-section.visible { opacity: 1; transform: translateY(0); }

        .date-filter-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 16px 20px; border-bottom: 1px solid var(--card-bdr);
          gap: 12px; flex-wrap: wrap;
        }
        .date-filter-title { font-size: 15px; font-weight: 700; color: var(--text-primary); }
        .date-filter-sub   { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }

        .date-filter-body {
          padding: 16px 18px;
          display: flex; align-items: center; gap: 14px;
          flex-wrap: wrap;
        }

        .preset-group { display: flex; gap: 6px; flex-wrap: wrap; }
        .preset-btn {
          font-size: 11px; padding: 6px 14px;
          border-radius: 999px;
          border: 1px solid var(--card-bdr);
          background: #f9fafb;
          color: var(--text-secondary);
          cursor: pointer; transition: all 0.2s; white-space: nowrap;
        }
        .preset-btn:hover { background: #f3f4f6; color: var(--text-primary); }
        .preset-btn.active {
          background: var(--accent);
          color: white; border-color: var(--accent);
        }

        .date-divider { width: 1px; height: 32px; background: var(--card-bdr); flex-shrink: 0; }

        .date-range-group {
          display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
        }
        .date-label { font-size: 11px; color: var(--text-muted); white-space: nowrap; }
        .date-input {
          padding: 8px 12px; border-radius: 8px;
          border: 1px solid var(--card-bdr);
          background: #ffffff;
          color: var(--text-primary); font-size: 12px; outline: none;
          transition: border-color 0.2s;
        }
        .date-input:focus {
          border-color: rgba(59,130,246,0.5);
          background: rgba(59,130,246,0.12);
          box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
        }
        .date-sep { color: var(--text-muted); font-size: 12px; }

        .apply-btn {
          padding: 8px 20px; border-radius: 8px;
          background: var(--accent);
          border: none; color: white; font-size: 12px; font-weight: 600;
          cursor: pointer; transition: opacity 0.2s;
          white-space: nowrap;
        }
        .apply-btn:hover { opacity: 0.88; transform: translateY(-1px); }
        .apply-btn:active { transform: translateY(0); }

        .date-result-pill {
          display: flex; align-items: center; gap: 6px;
          padding: 5px 14px; border-radius: 999px;
          border: 1px solid #d1fae5;
          background: #ecfdf5;
          font-size: 11px; color: #10b981; font-weight: 600;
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
          .dash-topbar { padding: 12px 20px; }
          .dash-content { padding: 16px 20px; }
        }

        /* ── Small tablets (600–767px) ── */
        @media (max-width: 767px) {
          .hamburger { display: flex; }
          .sidebar-overlay { display: block; }
          .sidebar-toggle { display: none; }

          .dash-sidebar {
            position: fixed;
            top: 0; left: 0; height: 100vh;
            transform: translateX(-100%);
            opacity: 1;
            z-index: 150;
            transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            width: 240px; /* Minimized responsive width */
            background: var(--bg-sidebar);
            box-shadow: 20px 0 50px rgba(0,0,0,0.15);
          }
          .dash-sidebar.visible { transform: translateX(-100%); }
          .dash-sidebar.sidebar-mobile-open { transform: translateX(0) !important; }

          .dash-main { width: 100%; }
          .dash-topbar { padding: 12px 16px 12px 64px; }
          .dash-content { padding: 16px 12px; }

          .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .bottom-grid { grid-template-columns: 1fr; }

          .search-bar { display: none; }
          .topbar-right { display: flex; align-items: center; gap: 8px; }
          .role-pill { font-size: 10px; padding: 4px 8px; }

          .date-filter-body { gap: 12px; }
          .date-divider { display: none; }
          .preset-group { gap: 6px; }
        }

        /* ── Mobile (< 480px) ── */
        @media (max-width: 479px) {
          .stats-grid { grid-template-columns: 1fr; gap: 12px; }
          .stat-value { font-size: 24px; }
          .stat-value.large { font-size: 28px; }
          .dash-content { padding: 16px 12px; }
          .date-range-group { flex-direction: column; align-items: stretch; gap: 12px; width: 100%; }
          .date-sep { display: none; }
          .date-input { width: 100%; height: 40px; }
          .panel-header { flex-direction: column; align-items: flex-start; gap: 12px; }
          .topbar-right { display: none; }
        }

        /* ── Very small (< 360px) ── */
        @media (max-width: 360px) {
          .stats-grid { grid-template-columns: 1fr; }
          .stat-card-top { flex-direction: column; gap: 6px; }
        }
      `}</style>

      <div className="dash-root">

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Hamburger */}
        <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle sidebar">
          <span /><span /><span />
        </button>

        {/* ── SIDEBAR ── */}
        <aside className={`dash-sidebar ${mounted ? "visible" : ""} ${sidebarOpen ? "sidebar-mobile-open" : ""} ${sidebarCollapsed ? "collapsed" : ""}`}>
          <div className="sidebar-brand">
            <div className="brand-icon">📦</div>
            <div className="brand-info">
              <div onClick={toggleCompany} style={{ cursor: "pointer" }}>
                {company === "company1" ? (
                  <p className="brand-name">OT METAL STEEL</p>
                ) : (
                  <p className="brand-name">FARIDA ENTERPRISE</p>
                )}
              </div>
              <p className="brand-sub">Management</p>
            </div>
          </div>

          <p className="sidebar-section-label">Workspace</p>

          <nav className="sidebar-nav">
            {navItems.map((item) => {
              const icons = {
                Overview: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" /></svg>,
                Buyers: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
                Workers: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><polyline points="16 11 18 13 22 9" /></svg>,
                Inventory: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>,
                Invoices: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
                Payments: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
                Documents: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
              };
              return (
                <div
                  key={item}
                  className={`nav-item ${activeNav === item ? "active" : ""}`}
                  onClick={() => { setActiveNav(item); setSidebarOpen(false); }}
                  title={sidebarCollapsed ? item : ""}
                >
                  <span className="nav-icon">{icons[item] || "•"}</span>
                  <span className="nav-text">{item}</span>
                  {!sidebarCollapsed && activeNav === item && <span className="pulse-dot" />}
                </div>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <div className="user-card">
              <div className="user-avatar">{userName.charAt(0)}</div>
              <div className="user-info">
                <p className="user-name">{userName}</p>
                <p className="user-role">{userEmail}</p>
              </div>
            </div>
            <div className="footer-btns">
              <button className="footer-btn" onClick={handleLogout} title="Sign out">
                🚪 <span>Sign out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <main className="dash-main">
          {/* Topbar */}
          <div className={`dash-topbar ${mounted ? "visible" : ""}`}>
            <div className="topbar-left">
              <button
                className={`sidebar-toggle ${sidebarCollapsed ? "collapsed-btn" : ""}`}
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                aria-label="Toggle Sidebar"
              >
                <div className="toggle-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="11 17 6 12 11 7" />
                    <polyline points="18 17 13 12 18 7" />
                  </svg>
                </div>
              </button>
              <div>
                <p className="topbar-title">Dashboard</p>
                <p className="topbar-sub">Overview · {activePreset}</p>
              </div>
            </div>
            <div className="topbar-right">
              <div className="search-bar">🔍 Search buyers, invoices, documents...</div>
              <div className="role-pill"><span className="role-dot" /> {userRole.charAt(0).toUpperCase() + userRole.slice(1)}</div>
            </div>
          </div>

          <div className="dash-content">
            {/* ══ DATE FILTER SECTION (Moved to Top) ══ */}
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
                </div>
              </div>
            </div>
            {/* Stat Cards */}
            <div className="stats-grid">
              {dashboardStats.map((s, i) => {
                const delay = ["d1", "d2", "d3", "d4"][i];
                const badgeMap = { green: "badge-green", gray: "badge-gray", orange: "badge-orange" };
                const dotMap = { green: "dot-green", gray: "dot-gray", orange: "dot-orange" };
                return (
                  <div key={s.label} className={`stat-card ${delay} ${mounted ? "visible" : ""} ${isRefreshing ? "refreshing" : ""}`}>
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
              <div className={`glass-panel d5 ${mounted ? "visible" : ""} ${isRefreshing ? "refreshing" : ""}`}>
                <div className="panel-header">
                  <div>
                    <p className="panel-title">Recent activity</p>
                    <p className="panel-sub">Last actions recorded in the demo workspace</p>
                  </div>
                  <button className="panel-btn">View documents</button>
                </div>
                {dashboardActivities.map((a, i) => (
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

          </div>
        </main>
      </div>
    </>
  );
}