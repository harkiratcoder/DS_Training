import { NavLink, useLocation } from "react-router-dom";

import {
  Activity,
  BarChart3,
  BrainCircuit,
  ChevronRight,
  History,
  LayoutDashboard,
  Sparkles,
  Upload,
} from "lucide-react";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onPredictionClick: () => void;
}

// =========================================================
// NAV LINK ITEM
// =========================================================

interface NavItemProps {
  to: string;
  icon: React.ElementType;
  label: string;
  collapsed: boolean;
  badge?: string;
}

const NavItem = ({
  to,
  icon: Icon,
  label,
  collapsed,
  badge,
}: NavItemProps) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <NavLink
      to={to}
      replace
      className={() =>
        [
          "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
          isActive
            ? "bg-[#18233c] text-white border border-[#233152] font-semibold shadow-sm"
            : "text-slate-400 hover:bg-white/5 hover:text-white",
        ].join(" ")
      }
      title={collapsed ? label : undefined}
    >
      <Icon
        size={18}
        className={[
          "shrink-0 transition-colors",
          isActive
            ? "text-teal-400"
            : "text-slate-400 group-hover:text-slate-200",
        ].join(" ")}
      />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{label}</span>
          {badge && (
            <span className="rounded-md bg-[#0e6e60]/30 border border-[#0e6e60]/50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-300">
              {badge}
            </span>
          )}
          {isActive && (
            <ChevronRight size={14} className="text-slate-400 shrink-0" />
          )}
        </>
      )}
    </NavLink>
  );
};

// =========================================================
// SECTION LABEL
// =========================================================

const SectionLabel = ({
  label,
  collapsed,
}: {
  label: string;
  collapsed: boolean;
}) => {
  if (collapsed) return <div className="my-2 h-px bg-slate-800" />;
  return (
    <p className="mb-1 mt-5 px-3 text-[10px] font-bold tracking-widest text-slate-500 uppercase">
      {label}
    </p>
  );
};

// =========================================================
// SIDEBAR
// =========================================================

const Sidebar = ({
  collapsed,
  onToggle: _onToggle,
  onPredictionClick: _onPredictionClick,
}: SidebarProps) => {
  return (
    <aside
      className={[
        "fixed left-0 top-0 z-40 flex h-screen flex-col",
        "border-r border-[#17223b] bg-[#0b1327] text-slate-200",
        "transition-all duration-300",
        collapsed ? "w-[70px] px-3" : "w-[260px] px-4",
      ].join(" ")}
    >
      {/* ───── LOGO ───── */}

      <div
        className={[
          "flex shrink-0 items-center border-b border-slate-800/80 py-4",
          collapsed ? "justify-center" : "justify-between",
        ].join(" ")}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#13223f] border border-teal-500/30 text-teal-400 shadow-sm">
            <Activity size={18} />
          </div>

          {!collapsed && (
            <div>
              <p className="text-[15px] font-bold leading-none text-white tracking-tight">
                StayWise
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-slate-400">
                Hospital Flow &amp; Analytics
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ───── NAV ───── */}

      <div className="flex-1 overflow-y-auto py-3">

        {/* Overview */}
        <SectionLabel label="Overview" collapsed={collapsed} />
        <NavItem to="/dashboard" icon={LayoutDashboard} label="Overview" collapsed={collapsed} />

        {/* Patient Stay Intelligence */}
        <SectionLabel label="Patient Stay Intelligence" collapsed={collapsed} />
        <NavItem to="/prediction" icon={Sparkles} label="Predict Patient Stay" collapsed={collapsed} />
        <NavItem to="/bulk-prediction" icon={Upload} label="Bulk Prediction" collapsed={collapsed} />
        <NavItem to="/prediction-history" icon={History} label="Prediction History" collapsed={collapsed} />

        {/* Analytics */}
        <SectionLabel label="Analytics" collapsed={collapsed} />
        <NavItem to="/analytics" icon={BarChart3} label="Stay Analytics" collapsed={collapsed} />

        {/* Platform */}
        <SectionLabel label="Platform" collapsed={collapsed} />
        <NavItem to="/model-evaluation" icon={BrainCircuit} label="Model Evaluation" collapsed={collapsed} />

      </div>

    </aside>
  );
};

export default Sidebar;
