import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label="Toggle theme"
      className="
        flex
        h-9
        w-9
        items-center
        justify-center
        rounded-xl
        border
        border-slate-200
        bg-white
        text-slate-700
        shadow-sm
        transition-all
        duration-200
        hover:bg-slate-50
        dark:border-[#1e2942]
        dark:bg-[#101a33]
        dark:text-slate-200
        dark:hover:bg-[#18233c]
      "
    >
      {theme === "dark" ? (
        <Sun
          size={16}
          className="text-amber-400"
        />
      ) : (
        <Moon
          size={16}
          className="text-slate-600"
        />
      )}
    </button>
  );
};

export default ThemeToggle;
