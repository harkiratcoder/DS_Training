import { Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="mt-12 rounded-3xl border border-slate-200 bg-white px-8 py-8 shadow-sm transition dark:border-[#2a313c] dark:bg-[#151a21]">
      <div className="border-t border-slate-200 pt-6 text-center dark:border-[#2a313c]">
        <p className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          StayWise &bull; Patient Stay &amp; Hospital Analytics Platform
        </p>

        <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
          Built with{" "}
          <Heart size={13} className="fill-violet-500 text-violet-500 inline mx-0.5" />{" "}
          using React &bull; Vite &bull; Tailwind CSS &bull; Flask &bull; XGBoost
        </p>

        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
          &copy; 2026 StayWise. For hospital capacity planning &amp; operational decision support only.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
