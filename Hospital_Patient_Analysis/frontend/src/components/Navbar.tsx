import { Menu } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

interface NavbarProps {
  onMenuClick: () => void;
  pageTitle?: string;
}

const Navbar = ({ onMenuClick, pageTitle }: NavbarProps) => {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 px-6 backdrop-blur-sm transition-colors duration-300 dark:border-[#17223b] dark:bg-[#0b1327]/95">
      {/* Left — hamburger + title */}
      <div className="flex items-center gap-3.5">
        <button
          onClick={onMenuClick}
          aria-label="Toggle sidebar"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:border-[#1e2942] dark:bg-[#101a33] dark:text-slate-400 dark:hover:bg-[#18233c] dark:hover:text-slate-200 shadow-sm"
        >
          <Menu size={17} />
        </button>

        {pageTitle && (
          <div className="leading-tight">
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {pageTitle}
            </span>
          </div>
        )}
      </div>

      {/* Right — only light/dark mode switch */}
      <div className="flex items-center">
        <ThemeToggle />
      </div>
    </header>
  );
};

export default Navbar;
