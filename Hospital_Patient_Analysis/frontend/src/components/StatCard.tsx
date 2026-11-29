import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
}

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
}: StatCardProps) => {
  return (
    <div
      className="
        flex items-center gap-5
        rounded-2xl
        border border-slate-200
        bg-white
        p-6
        shadow-sm
        transition-colors duration-300

        dark:border-[#1e2942]
        dark:bg-[#101a33]
      "
    >
      {/* Icon */}
      <div
        className="
          flex h-12 w-12
          shrink-0
          items-center justify-center
          rounded-xl
          bg-[#EAF8F0]
          text-[#0e6e60]
          border border-[#D2EFE0]
          dark:bg-teal-950/40
          dark:text-teal-300
          dark:border-teal-800/40
        "
      >
        <Icon size={22} />
      </div>

      {/* Information */}
      <div>
        <p
          className="
            text-sm font-semibold
            text-slate-500
            dark:text-slate-400
          "
        >
          {title}
        </p>

        <h3
          className="
            mt-1
            text-3xl font-bold
            text-slate-900
            dark:text-white
          "
        >
          {value}
        </h3>

        <p
          className="
            mt-1
            text-sm
            text-slate-500
            dark:text-slate-400
          "
        >
          {subtitle}
        </p>
      </div>
    </div>
  );
};

export default StatCard;