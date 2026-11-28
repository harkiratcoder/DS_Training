import { useState } from "react";
import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

interface MainLayoutProps {
  children: ReactNode;
  onPredictionClick: () => void;
}

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Overview",
  "/prediction": "Predict Patient Stay",
  "/bulk-prediction": "Bulk Prediction",
  "/analytics": "Stay Analytics",
  "/model-evaluation": "Model Evaluation",
};

const MainLayout = ({
  children,
  onPredictionClick,
}: MainLayoutProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] ?? "";

  const sidebarWidth = collapsed ? "ml-[70px]" : "ml-[260px]";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-[#090d12] dark:text-white">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        onPredictionClick={onPredictionClick}
      />

      <div
        className={[
          "flex min-h-screen flex-col transition-all duration-300",
          sidebarWidth,
        ].join(" ")}
      >
        <Navbar
          onMenuClick={() => setCollapsed(!collapsed)}
          pageTitle={pageTitle}
        />

        <main className="flex-1 px-5 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;