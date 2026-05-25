import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import toast from "react-hot-toast";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Connexion réussie !");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Identifiants incorrects");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-400/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 shadow-lg"
            style={{ background: "#2d2a6e" }}
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 80 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Graduation cap */}
              <polygon
                points="40,8 70,22 40,30 10,22"
                fill="white"
                opacity="0.95"
              />
              <rect
                x="55"
                y="22"
                width="3"
                height="14"
                rx="1.5"
                fill="white"
                opacity="0.8"
              />
              <ellipse
                cx="56.5"
                cy="37"
                rx="3"
                ry="2"
                fill="white"
                opacity="0.7"
              />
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
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-800">
            EduFlow
          </h1>
          <p className="text-slate-500 mt-1">Connectez-vous à votre espace</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-10"
                  placeholder="vous@exemple.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-10 pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5"
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Pas encore de compte ?{" "}
            <Link
              to="/register"
              className="text-primary-600 font-medium hover:underline"
            >
              S'inscrire
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
