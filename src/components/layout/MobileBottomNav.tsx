import { Compass, Globe2, Home, Newspaper, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";

export function MobileBottomNav() {
  const { navigate, isActive } = useRouter();
  const { isRtl } = useI18n();
  const { isAuthenticated } = useAuth();

  const items = [
    {
      id: "home",
      to: "/",
      label: isRtl ? "الرئيسية" : "Home",
      icon: Home,
      active: isActive("/"),
    },
    {
      id: "map",
      to: "/map",
      label: isRtl ? "الكرة" : "Globe",
      icon: Globe2,
      active: isActive("/map"),
    },
    {
      id: "latest",
      to: "/latest",
      label: isRtl ? "الأحدث" : "Latest",
      icon: Newspaper,
      active: isActive("/latest"),
    },
    {
      id: "action",
      to: "/take-action",
      label: isRtl ? "تحرّك" : "Action",
      icon: Compass,
      active: isActive("/take-action", false),
    },
    {
      id: "portal",
      to: isAuthenticated ? "/portal" : "/portal/login",
      label: isRtl ? "البوابة" : "Portal",
      icon: ShieldCheck,
      active: isActive("/portal", false),
    },
  ];

  return (
    <nav
      aria-label={isRtl ? "التنقل السريع للجوال" : "Mobile bottom navigation"}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#1C2124]/12 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom,0px)] md:hidden shadow-[0_-8px_24px_rgba(28,33,36,0.08)]"
    >
      <div className="grid grid-cols-5 gap-1 px-2 py-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.to)}
              aria-current={item.active ? "page" : undefined}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[10px] font-bold transition-colors ${
                item.active
                  ? "bg-[#1C2124] text-[#FFD357]"
                  : "text-[#2C3236] hover:bg-[#FAF8F4]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
