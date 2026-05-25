import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../lib/api";
import toast from "react-hot-toast";
import { ArrowLeft, Upload } from "lucide-react";

export default function LessonFormPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [pdfFile, setPdfFile] = useState(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    video_url: "",
    order: 0,
    duration_minutes: 0,
    weight: 0,
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (pdfFile) fd.append("pdf_file", pdfFile);
      await api.post(`/courses/${courseId}/lessons/`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Leçon créée !");
      navigate(`/courses/${courseId}`);
    } catch (err) {
      toast.error("Erreur lors de la création");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-display text-xl font-bold text-slate-800">
          Nouvelle leçon
        </h1>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Titre de la leçon *
            </label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Contenu *
            </label>
            <textarea
              className="input min-h-[200px] resize-y font-mono text-sm"
              value={form.content}
              onChange={(e) => set("content", e.target.value)}
              required
              placeholder="Contenu de la leçon..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              URL vidéo (optionnel)
            </label>
            <input
              className="input"
              type="url"
              value={form.video_url}
              onChange={(e) => set("video_url", e.target.value)}
              placeholder="https://www.youtube.com/embed/..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Fichier PDF (optionnel)
            </label>
            <label className="flex items-center gap-2 border-2 border-dashed border-slate-200 rounded-lg px-4 py-3 cursor-pointer hover:border-primary-300 transition">
              <Upload size={16} className="text-slate-400" />
              <span className="text-sm text-slate-500">
                {pdfFile ? pdfFile.name : "Choisir un PDF"}
              </span>
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => setPdfFile(e.target.files[0])}
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Ordre
              </label>
              <input
                type="number"
                className="input"
                min="0"
                value={form.order}
                onChange={(e) => set("order", parseInt(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Durée (minutes)
              </label>
              <input
                type="number"
                className="input"
                min="0"
                value={form.duration_minutes}
                onChange={(e) =>
                  set("duration_minutes", parseInt(e.target.value))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Poids (%)
              </label>
              <input
                type="number"
                className="input"
                min="0"
                max="100"
                value={form.weight}
                onChange={(e) => set("weight", parseFloat(e.target.value))}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary flex-1"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1"
            >
              {loading ? "Création..." : "Créer la leçon"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
