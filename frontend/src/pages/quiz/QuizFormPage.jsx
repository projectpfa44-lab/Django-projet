import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../lib/api";
import toast from "react-hot-toast";
import { ArrowLeft, Plus, Trash2, Check } from "lucide-react";

const emptyQuestion = () => ({
  text: "",
  order: 0,
  answers: [
    { text: "", is_correct: false },
    { text: "", is_correct: false },
    { text: "", is_correct: false },
    { text: "", is_correct: false },
  ],
});

export default function QuizFormPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    passing_score: 70,
    weight: 0,
  });
  const [questions, setQuestions] = useState([emptyQuestion()]);

  const setFormField = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const updateQuestion = (qi, k, v) =>
    setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, [k]: v } : q)));
  const updateAnswer = (qi, ai, k, v) =>
    setQuestions((qs) =>
      qs.map((q, i) =>
        i !== qi
          ? q
          : {
              ...q,
              answers: q.answers.map((a, j) =>
                j === ai ? { ...a, [k]: v } : a,
              ),
            },
      ),
    );
  const setCorrect = (qi, ai) =>
    setQuestions((qs) =>
      qs.map((q, i) =>
        i !== qi
          ? q
          : {
              ...q,
              answers: q.answers.map((a, j) => ({
                ...a,
                is_correct: j === ai,
              })),
            },
      ),
    );

  const handleSubmit = async (e) => {
    e.preventDefault();
    for (const q of questions) {
      if (!q.text.trim()) {
        toast.error("Toutes les questions doivent avoir un texte");
        return;
      }
      if (!q.answers.some((a) => a.is_correct)) {
        toast.error(`La question "${q.text}" doit avoir une bonne réponse`);
        return;
      }
      if (q.answers.some((a) => !a.text.trim())) {
        toast.error("Toutes les réponses doivent avoir un texte");
        return;
      }
    }
    setLoading(true);
    try {
      await api.post(`/courses/${courseId}/quizzes/`, { ...form, questions });
      toast.success("Quiz créé !");
      navigate(`/courses/${courseId}`);
    } catch {
      toast.error("Erreur lors de la création");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-display text-xl font-bold text-slate-800">
          Nouveau quiz
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-slate-700">
            Informations générales
          </h2>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Titre du quiz *
            </label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => setFormField("title", e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              className="input"
              value={form.description}
              onChange={(e) => setFormField("description", e.target.value)}
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Score minimum pour réussir (%)
            </label>
            <input
              type="number"
              className="input w-32"
              min="0"
              max="100"
              value={form.passing_score}
              onChange={(e) =>
                setFormField("passing_score", parseInt(e.target.value))
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Poids dans le cours (%)
            </label>
            <input
              type="number"
              className="input w-32"
              min="0"
              max="100"
              value={form.weight}
              onChange={(e) =>
                setFormField("weight", parseFloat(e.target.value))
              }
            />
          </div>
        </div>

        {questions.map((q, qi) => (
          <div key={qi} className="card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-700">
                Question {qi + 1}
              </h3>
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setQuestions((qs) => qs.filter((_, i) => i !== qi))
                  }
                  className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
            <input
              className="input"
              placeholder="Texte de la question..."
              value={q.text}
              onChange={(e) => updateQuestion(qi, "text", e.target.value)}
              required
            />
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                Réponses (cliquez sur ✓ pour la bonne réponse)
              </p>
              {q.answers.map((a, ai) => (
                <div key={ai} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCorrect(qi, ai)}
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition ${a.is_correct ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-200 hover:border-emerald-300"}`}
                  >
                    {a.is_correct && <Check size={13} />}
                  </button>
                  <input
                    className="input text-sm"
                    placeholder={`Réponse ${ai + 1}`}
                    value={a.text}
                    onChange={(e) =>
                      updateAnswer(qi, ai, "text", e.target.value)
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() => setQuestions((qs) => [...qs, emptyQuestion()])}
          className="btn-secondary w-full flex items-center justify-center gap-2"
        >
          <Plus size={16} /> Ajouter une question
        </button>

        <div className="flex gap-3">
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
            {loading ? "Création..." : "Créer le quiz"}
          </button>
        </div>
      </form>
    </div>
  );
}
