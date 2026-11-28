import { Menu } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

interface NavbarProps {
  onMenuClick: () => void;
  pageTitle?: string;
}

const Navbar = ({ onMenuClick, pageTitle }: NavbarProps) => {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur-sm transition-colors duration-300 dark:border-slate-800 dark:bg-[#0d1117]/95">
      {/* Left — hamburger + breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Toggle sidebar"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <Menu size={18} />
        </button>

        {pageTitle && (
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            {pageTitle}
          </span>
        )}
      </div>

      {/* Right — theme toggle */}
      <div className="flex items-center gap-3">
        <ThemeToggle />
      </div>
    </header>
  );
};

export default Navbar;