import { NavLink, useLocation } from "react-router-dom";

import {
  Activity,
  BarChart3,
  BrainCircuit,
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
      className={() =>
        [
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
          isActive
            ? "bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-200",
        ].join(" ")
      }
      title={collapsed ? label : undefined}
    >
      <Icon
        size={18}
        className={[
          "shrink-0",
          isActive
            ? "text-blue-600 dark:text-blue-400"
            : "text-slate-400 dark:text-slate-500",
        ].join(" ")}
      />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{label}</span>
          {badge && (
            <span className="rounded-md bg-gradient-to-r from-violet-600 to-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
              {badge}
            </span>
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
  if (collapsed) return <div className="my-2 h-px bg-slate-100 dark:bg-slate-800" />;
  return (
    <p className="mb-1 mt-5 px-3 text-[10px] font-bold tracking-widest text-slate-400 dark:text-slate-600 uppercase">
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
        "border-r border-slate-200 bg-white",
        "transition-all duration-300",
        "dark:border-slate-800 dark:bg-[#0d1117]",
        collapsed ? "w-[70px] px-3" : "w-[260px] px-4",
      ].join(" ")}
    >
      {/* ───── LOGO ───── */}

      <div
        className={[
          "flex shrink-0 items-center border-b border-slate-100 py-4 dark:border-slate-800",
          collapsed ? "justify-center" : "justify-between",
        ].join(" ")}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-sm shadow-blue-500/20">
            <Activity size={18} />
          </div>

          {!collapsed && (
            <div>
              <p className="text-[15px] font-bold leading-none text-slate-900 dark:text-white">
                StayWise
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-slate-400 dark:text-slate-500">
                Patient Stay &amp; Hospital Analytics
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
        <NavItem to="/prediction" icon={Sparkles} label="Predict Patient Stay" collapsed={collapsed} badge="AI" />
        <NavItem to="/bulk-prediction" icon={Upload} label="Bulk Prediction" collapsed={collapsed} />

        {/* Analytics */}
        <SectionLabel label="Analytics" collapsed={collapsed} />
        <NavItem to="/analytics" icon={BarChart3} label="Stay Analytics" collapsed={collapsed} />

        {/* Platform */}
        <SectionLabel label="Platform" collapsed={collapsed} />
        <NavItem to="/model-evaluation" icon={BrainCircuit} label="Model Evaluation" collapsed={collapsed} />

      </div>

      {/* ───── FOOTER TAG ───── */}

      {!collapsed && (
        <div className="shrink-0 border-t border-slate-100 py-4 dark:border-slate-800">
          <p className="text-center text-[10px] font-medium text-slate-400 dark:text-slate-600">
            StayWise v1.0 · ML-Powered
          </p>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;