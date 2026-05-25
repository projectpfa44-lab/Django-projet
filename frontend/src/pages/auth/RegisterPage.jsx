import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../lib/api";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "",
    username: "",
    first_name: "",
    last_name: "",
    password: "",
    password2: "",
    role: "student",
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password2) {
      toast.error("Les mots de passe ne correspondent pas");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/register/", form);
      toast.success("Compte créé ! Connectez-vous.");
      navigate("/login");
    } catch (err) {
      const errors = err.response?.data;
      if (errors) {
        Object.values(errors).forEach((msg) =>
          toast.error(Array.isArray(msg) ? msg[0] : msg),
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-400/10 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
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
            Créer un compte
          </h1>
          <p className="text-slate-500 mt-1">
            Rejoignez EduFlow dès aujourd'hui
          </p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Prénom
                </label>
                <input
                  className="input"
                  value={form.first_name}
                  onChange={(e) => set("first_name", e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Nom
                </label>
                <input
                  className="input"
                  value={form.last_name}
                  onChange={(e) => set("last_name", e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Nom d'utilisateur
              </label>
              <input
                className="input"
                value={form.username}
                onChange={(e) => set("username", e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Adresse e-mail
              </label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Je suis
              </label>
              <select
                className="input"
                value={form.role}
                onChange={(e) => set("role", e.target.value)}
              >
                <option value="student">Étudiant</option>
                <option value="teacher">Enseignant</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Mot de passe
              </label>
              <input
                type="password"
                className="input"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Confirmer le mot de passe
              </label>
              <input
                type="password"
                className="input"
                value={form.password2}
                onChange={(e) => set("password2", e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 mt-2"
            >
              {loading ? "Création..." : "Créer mon compte"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Déjà un compte ?{" "}
            <Link
              to="/login"
              className="text-primary-600 font-medium hover:underline"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
