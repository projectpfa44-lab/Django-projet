import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Tag,
  Bell,
} from "lucide-react";
import { useState } from "react";
import clsx from "clsx";

const navItems = {
  admin: [
    { to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
    { to: "/courses", icon: BookOpen, label: "Cours" },
    { to: "/categories", icon: Tag, label: "Catégories" },
    { to: "/users", icon: Users, label: "Utilisateurs" },
  ],
  teacher: [
    { to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
    { to: "/courses", icon: BookOpen, label: "Mes cours" },
    { to: "/students", icon: Users, label: "Mes étudiants" },
  ],
  student: [
    { to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
    { to: "/explore", icon: BookOpen, label: "Explorer" },
    { to: "/my-courses", icon: GraduationCap, label: "Mes formations" },
  ],
};

const roleColors = {
  admin: { bg: "bg-rose-500/20", text: "text-rose-300", dot: "bg-rose-400" },
  teacher: { bg: "bg-sky-500/20", text: "text-sky-300", dot: "bg-sky-400" },
  student: {
    bg: "bg-emerald-500/20",
    text: "text-emerald-300",
    dot: "bg-emerald-400",
  },
};

const roleLabels = {
  admin: "Administrateur",
  teacher: "Enseignant",
  student: "Étudiant",
};

// Book + Graduation Cap Logo
const BookCapIcon = ({ size = 36 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Graduation cap */}
    <polygon points="40,8 70,22 40,30 10,22" fill="white" opacity="0.95" />
    <rect
      x="55"
      y="22"
      width="3"
      height="14"
      rx="1.5"
      fill="white"
      opacity="0.8"
    />
    <ellipse cx="56.5" cy="37" rx="3" ry="2" fill="white" opacity="0.7" />
    {/* Open book left page */}
    <path
      d="M12 28 Q12 62 40 65 L40 38 Q28 36 12 28Z"
      fill="#b8b5d8"
      opacity="0.85"
    />
    <rect
      x="18"
      y="42"
      width="14"
      height="2.5"
      rx="1.2"
      fill="#6c67b0"
      opacity="0.7"
    />
    <rect
      x="18"
      y="48"
      width="11"
      height="2.5"
      rx="1.2"
      fill="#6c67b0"
      opacity="0.7"
    />
    <rect
      x="18"
      y="54"
      width="13"
      height="2.5"
      rx="1.2"
      fill="#6c67b0"
      opacity="0.7"
    />
    {/* Open book right page */}
    <path
      d="M68 28 Q68 62 40 65 L40 38 Q52 36 68 28Z"
      fill="#9490c4"
      opacity="0.75"
    />
  </svg>
);

export default function Layout({ children }) {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = navItems[user?.role] || [];
  const role = user?.role || "student";
  const rc = roleColors[role];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = (user?.fullName || user?.email || "?")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  /* ── Sidebar inner content ── */
  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className={clsx(
          "flex items-center py-5 transition-all duration-300",
          collapsed && !isMobile ? "justify-center px-3" : "gap-3 px-4",
        )}
      >
        <Link to="/dashboard" className="shrink-0">
          <BookCapIcon size={36} />
        </Link>
        {(!collapsed || isMobile) && (
          <div className="flex flex-col leading-none overflow-hidden">
            <span className="font-bold text-white text-[15px] tracking-wide whitespace-nowrap">
              EMSI
            </span>
            <span className="text-white/40 text-[10px] tracking-widest uppercase mt-0.5">
              E-Learning
            </span>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="mx-4 h-px bg-white/8 mb-3" />

      {/* User card */}
      <div
        className={clsx(
          "mx-3 mb-4 rounded-2xl transition-all duration-300 overflow-hidden",
          rc.bg,
          "border border-white/10",
        )}
      >
        <div
          className={clsx(
            "flex items-center p-3 gap-3",
            collapsed && !isMobile && "justify-center",
          )}
        >
          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center font-bold text-white text-sm">
              {initials}
            </div>
            <span
              className={clsx(
                "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#0f172a]",
                rc.dot,
              )}
            />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-white text-[13px] font-semibold truncate leading-tight">
                {user?.fullName || user?.email}
              </p>
              <p className={clsx("text-[11px] mt-0.5 font-medium", rc.text)}>
                {roleLabels[role]}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Nav label */}
      {(!collapsed || isMobile) && (
        <p className="px-5 text-[10px] text-white/30 uppercase tracking-widest font-semibold mb-2">
          Navigation
        </p>
      )}

      {/* Nav items */}
      <nav className="flex-1 px-2 space-y-0.5 overflow-y-auto">
        {items.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              onClick={() => isMobile && setMobileOpen(false)}
              title={collapsed && !isMobile ? label : undefined}
              className={clsx(
                "group relative flex items-center rounded-xl text-sm transition-all duration-150",
                collapsed && !isMobile
                  ? "justify-center p-3"
                  : "gap-3 px-3.5 py-2.5",
                isActive
                  ? "bg-white/15 text-white font-semibold"
                  : "text-white/60 hover:text-white hover:bg-white/8 font-medium",
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-violet-400" />
              )}
              <Icon size={18} className="shrink-0" />
              {(!collapsed || isMobile) && (
                <>
                  <span className="flex-1">{label}</span>
                  {isActive && (
                    <ChevronRight size={13} className="text-white/40" />
                  )}
                </>
              )}
              {collapsed && !isMobile && (
                <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50 shadow-xl border border-white/10">
                  {label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Divider */}
      <div className="mx-4 h-px bg-white/8 mt-3" />

      {/* Bottom actions */}
      <div className="px-2 py-3 space-y-0.5">
        <Link
          to="/profile"
          title={collapsed && !isMobile ? "Paramètres" : undefined}
          className={clsx(
            "group relative flex items-center rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/8 font-medium transition-all",
            collapsed && !isMobile
              ? "justify-center p-3"
              : "gap-3 px-3.5 py-2.5",
          )}
        >
          <Settings size={18} className="shrink-0" />
          {(!collapsed || isMobile) && <span>Paramètres</span>}
          {collapsed && !isMobile && (
            <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50 shadow-xl border border-white/10">
              Paramètres
            </span>
          )}
        </Link>

        <button
          onClick={handleLogout}
          title={collapsed && !isMobile ? "Déconnexion" : undefined}
          className={clsx(
            "group relative w-full flex items-center rounded-xl text-sm text-rose-400/80 hover:text-rose-300 hover:bg-white/8 font-medium transition-all",
            collapsed && !isMobile
              ? "justify-center p-3"
              : "gap-3 px-3.5 py-2.5",
          )}
        >
          <LogOut size={18} className="shrink-0" />
          {(!collapsed || isMobile) && <span>Déconnexion</span>}
          {collapsed && !isMobile && (
            <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50 shadow-xl border border-white/10">
              Déconnexion
            </span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* ── Desktop Sidebar ── */}
      <aside
        className={clsx(
          "hidden lg:flex flex-col shrink-0 transition-all duration-300 ease-in-out relative",
          collapsed ? "w-[72px]" : "w-64",
        )}
        style={{
          background:
            "linear-gradient(170deg, #1e1b4b 0%, #312e81 40%, #1d4ed8 100%)",
        }}
      >
        <SidebarContent />

        {/* Toggle button */}
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="absolute -right-3.5 top-[72px] z-10 w-7 h-7 rounded-full bg-indigo-600 hover:bg-indigo-500 border-2 border-slate-50 flex items-center justify-center text-white shadow-lg transition-colors"
        >
          {collapsed ? <ChevronRight size={13} /> : <X size={11} />}
        </button>
      </aside>

      {/* ── Mobile Sidebar Overlay ── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="relative w-64 h-full shadow-2xl"
            style={{
              background:
                "linear-gradient(170deg, #1e1b4b 0%, #312e81 40%, #1d4ed8 100%)",
            }}
          >
            <button
              className="absolute top-4 right-4 p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10"
              onClick={() => setMobileOpen(false)}
            >
              <X size={18} />
            </button>
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center gap-4 px-4 lg:px-6 py-3.5 bg-white border-b border-slate-100 shadow-sm">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition"
          >
            <Menu size={20} />
          </button>

          <div className="flex-1" />

          {/* Avatar */}
          <div className="flex items-center gap-2.5">
            <div
              className={clsx(
                "w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold",
                role === "admin"
                  ? "bg-rose-500"
                  : role === "teacher"
                    ? "bg-sky-500"
                    : "bg-emerald-500",
              )}
            >
              {initials}
            </div>
            <div className="hidden md:flex flex-col leading-none">
              <span className="text-slate-700 text-[13px] font-semibold">
                {user?.fullName?.split(" ")[0] || "Utilisateur"}
              </span>
              <span className="text-slate-400 text-[11px]">
                {roleLabels[role]}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
