import { useEffect, useState } from "react";
import api from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import {
  BookOpen,
  Users,
  GraduationCap,
  Award,
  TrendingUp,
  ClipboardList,
} from "lucide-react";
import { Link } from "react-router-dom";

const StatCard = ({ icon: Icon, label, value, color, href }) => (
  <Link
    to={href || "#"}
    className="card p-5 hover:shadow-md transition-shadow group"
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-3xl font-display font-bold text-slate-800 mt-1">
          {value ?? "—"}
        </p>
      </div>
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}
      >
        <Icon className="w-5 h-5" />
      </div>
    </div>
  </Link>
);

const greetingByRole = {
  admin: {
    title: "Espace Administrateur",
    sub: "Gérez votre plateforme et suivez les performances globales.",
  },
  teacher: {
    title: "Espace Enseignant",
    sub: "Créez et gérez vos cours, suivez la progression de vos étudiants.",
  },
  student: {
    title: "Espace Étudiant",
    sub: "Continuez votre parcours d'apprentissage et progressez à votre rythme.",
  },
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [recentCourses, setRecentCourses] = useState([]);

  useEffect(() => {
    api.get("/auth/dashboard/stats/").then((r) => setStats(r.data));
    api
      .get("/courses/")
      .then((r) => setRecentCourses(r.data.results?.slice(0, 4) || []));
  }, []);

  const adminStats = stats
    ? [
        {
          icon: Users,
          label: "Utilisateurs",
          value: stats.total_users,
          color: "bg-primary-100 text-primary-600",
          href: "/users",
        },
        {
          icon: GraduationCap,
          label: "Enseignants",
          value: stats.total_teachers,
          color: "bg-amber-100 text-amber-600",
          href: "/users",
        },
        {
          icon: BookOpen,
          label: "Étudiants",
          value: stats.total_students,
          color: "bg-emerald-100 text-emerald-600",
          href: "/users",
        },
        {
          icon: ClipboardList,
          label: "Cours publiés",
          value: stats.total_courses,
          color: "bg-violet-100 text-violet-600",
          href: "/courses",
        },
      ]
    : [];

  const teacherStats = stats
    ? [
        {
          icon: BookOpen,
          label: "Mes cours",
          value: stats.my_courses,
          color: "bg-primary-100 text-primary-600",
          href: "/courses",
        },
        {
          icon: Users,
          label: "Étudiants inscrits",
          value: stats.total_students,
          color: "bg-emerald-100 text-emerald-600",
          href: "/students",
        },
        {
          icon: ClipboardList,
          label: "Leçons créées",
          value: stats.total_lessons,
          color: "bg-amber-100 text-amber-600",
        },
        {
          icon: Award,
          label: "Quiz créés",
          value: stats.total_quizzes,
          color: "bg-violet-100 text-violet-600",
        },
      ]
    : [];

  const studentStats = stats
    ? [
        {
          icon: BookOpen,
          label: "Formations suivies",
          value: stats.enrolled_courses,
          color: "bg-primary-100 text-primary-600",
          href: "/my-courses",
        },
        {
          icon: GraduationCap,
          label: "Formations terminées",
          value: stats.completed_courses,
          color: "bg-emerald-100 text-emerald-600",
          href: "/my-courses",
        },
        {
          icon: ClipboardList,
          label: "Quiz passés",
          value: stats.quiz_attempts,
          color: "bg-amber-100 text-amber-600",
        },
        {
          icon: TrendingUp,
          label: "Score moyen",
          value: stats.avg_score ? `${Math.round(stats.avg_score)}%` : "0%",
          color: "bg-violet-100 text-violet-600",
        },
      ]
    : [];

  const currentStats =
    { admin: adminStats, teacher: teacherStats, student: studentStats }[
      user?.role
    ] || [];
  const greeting = greetingByRole[user?.role] || {
    title: "Tableau de bord",
    sub: "",
  };

  const now = new Date();
  const hour = now.getHours();
  const timeGreeting =
    hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";
  const fullName = user?.fullName || user?.email?.split("@")[0] || "";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-widest text-primary-500 bg-primary-50 px-3 py-1 rounded-full">
              EMSI E-Learning
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-800 mt-2">
            {timeGreeting}, <span className="text-primary-600">{fullName}</span>
          </h1>
          <p className="text-slate-500 mt-1 text-sm">{greeting.sub}</p>
        </div>
        <div className="hidden sm:block text-right text-xs text-slate-400">
          <p className="mt-0.5">{greeting.title}</p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {currentStats.map((s, i) => (
          <StatCard key={i} {...s} />
        ))}
      </div>

      {/* Recent courses */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-slate-800">
            {user?.role === "student" ? "Explorer les cours" : "Cours récents"}
          </h2>
          <Link
            to={user?.role === "student" ? "/explore" : "/courses"}
            className="text-sm text-primary-600 font-medium hover:underline"
          >
            Voir tout →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recentCourses.map((course) => (
            <Link
              key={course.id}
              to={`/courses/${course.id}`}
              className="card hover:shadow-md transition-shadow overflow-hidden group"
            >
              <div className="h-32 bg-gradient-to-br from-primary-100 to-violet-100 relative">
                {course.thumbnail ? (
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-10 h-10 text-primary-400" />
                  </div>
                )}
                <span className="absolute top-2 right-2 badge bg-white/90 text-slate-600 text-xs shadow-sm">
                  {course.level === "beginner"
                    ? "Débutant"
                    : course.level === "intermediate"
                      ? "Intermédiaire"
                      : "Avancé"}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-slate-800 text-sm line-clamp-2 group-hover:text-primary-600 transition-colors">
                  {course.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {course.teacher?.first_name} {course.teacher?.last_name}
                </p>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                  <span>
                    {course.lessons_count} leçon
                    {course.lessons_count !== 1 ? "s" : ""}
                  </span>
                  <span>•</span>
                  <span>{course.enrolled_count} inscrits</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
