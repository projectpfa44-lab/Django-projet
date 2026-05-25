import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../lib/api'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'
import { ArrowLeft, Award, CheckCircle, XCircle, Users } from 'lucide-react'
import clsx from 'clsx'

export default function QuizPage() {
  const { quizId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [quiz, setQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [attempts, setAttempts] = useState([])

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        // Find quiz - we need to get it from the course
        // For now, search via attempts endpoint
        const { data: attemptsData } = await api.get(`/quizzes/${quizId}/attempt/`)
        setAttempts(attemptsData)
      } catch {}

      // Try to fetch quiz from courses
      try {
        const { data: courses } = await api.get('/courses/')
        const allCourses = courses.results || courses
        for (const course of allCourses) {
          const { data: courseDetail } = await api.get(`/courses/${course.id}/`)
          const q = courseDetail.quizzes?.find(q => q.id === parseInt(quizId))
          if (q) {
            setQuiz(q)
            break
          }
        }
      } catch {}
      setLoading(false)
    }
    fetchQuiz()
  }, [quizId])

  const handleAnswer = (questionId, answerId) => {
    setAnswers(a => ({ ...a, [questionId]: answerId }))
  }

  const handleSubmit = async () => {
    if (!quiz) return
    const unanswered = quiz.questions.filter(q => !answers[q.id])
    if (unanswered.length > 0) {
      toast.error(`Veuillez répondre à toutes les questions (${unanswered.length} restante${unanswered.length > 1 ? 's' : ''})`)
      return
    }
    setSubmitting(true)
    try {
      const payload = { answers: {} }
      Object.entries(answers).forEach(([qId, aId]) => {
        payload.answers[qId] = aId
      })
      const { data } = await api.post(`/quizzes/${quizId}/attempt/`, payload)
      setResult(data)
      toast.success('Quiz soumis !')
    } catch {
      toast.error('Erreur lors de la soumission')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!quiz) return (
    <div className="text-center py-16 text-slate-400">
      <p>Quiz introuvable</p>
      <button onClick={() => navigate(-1)} className="btn-secondary mt-4">Retour</button>
    </div>
  )

  // Teacher/admin: show results
  if (user?.role !== 'student') {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">
            <ArrowLeft size={18} />
          </button>
          <h1 className="font-display text-xl font-bold text-slate-800">Résultats : {quiz.title}</h1>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users size={18} className="text-primary-500" />
            <h2 className="font-semibold text-slate-800">{attempts.length} tentative{attempts.length !== 1 ? 's' : ''}</h2>
          </div>
          {attempts.length === 0 ? (
            <p className="text-slate-400 text-sm">Aucune tentative pour l'instant</p>
          ) : (
            <div className="space-y-2">
              {attempts.map(a => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                  <div>
                    <p className="font-medium text-sm text-slate-700">{a.student}</p>
                    <p className="text-xs text-slate-400">{new Date(a.attempted_at).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={clsx('font-bold', a.passed ? 'text-emerald-600' : 'text-red-500')}>
                      {a.score}%
                    </span>
                    {a.passed ? <CheckCircle size={16} className="text-emerald-500" /> : <XCircle size={16} className="text-red-400" />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  if (result) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card p-8 text-center">
          <div className={clsx('w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4',
            result.passed ? 'bg-emerald-100' : 'bg-red-100'
          )}>
            {result.passed
              ? <Award className="w-10 h-10 text-emerald-600" />
              : <XCircle className="w-10 h-10 text-red-500" />}
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-800">
            {result.passed ? 'Félicitations !' : 'Continuez vos efforts !'}
          </h2>
          <p className="text-slate-500 mt-2">
            {result.passed ? 'Vous avez réussi ce quiz.' : `Score insuffisant. Score minimum : ${quiz.passing_score}%`}
          </p>
          <div className="text-5xl font-display font-bold mt-6 mb-2"
            style={{ color: result.passed ? '#10b981' : '#ef4444' }}>
            {result.score}%
          </div>
          <p className="text-slate-400 text-sm">{result.correct} / {result.total} bonnes réponses</p>

          <div className="mt-8 space-y-3 text-left">
            {quiz.questions.map(q => {
              const r = result.results[q.id]
              return (
                <div key={q.id} className={clsx('p-3 rounded-lg flex items-start gap-3',
                  r?.is_correct ? 'bg-emerald-50' : 'bg-red-50'
                )}>
                  {r?.is_correct
                    ? <CheckCircle size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                    : <XCircle size={16} className="text-red-400 mt-0.5 shrink-0" />}
                  <p className="text-sm text-slate-700">{q.text}</p>
                </div>
              )
            })}
          </div>

          <button onClick={() => navigate(-1)} className="btn-primary mt-6">Retour au cours</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-display text-xl font-bold text-slate-800">{quiz.title}</h1>
          <p className="text-sm text-slate-400">{quiz.questions?.length} questions • Score minimum : {quiz.passing_score}%</p>
        </div>
      </div>

      {quiz.description && (
        <div className="card p-4 text-sm text-slate-600 bg-primary-50 border-primary-100">
          {quiz.description}
        </div>
      )}

      <div className="space-y-5">
        {quiz.questions?.map((q, idx) => (
          <div key={q.id} className="card p-5">
            <p className="font-medium text-slate-800 mb-3">
              <span className="text-primary-500 font-bold mr-2">{idx + 1}.</span>
              {q.text}
            </p>
            <div className="space-y-2">
              {q.answers?.map(a => (
                <label
                  key={a.id}
                  className={clsx(
                    'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition',
                    answers[q.id] === a.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                  )}
                >
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    value={a.id}
                    checked={answers[q.id] === a.id}
                    onChange={() => handleAnswer(q.id, a.id)}
                    className="text-primary-600"
                  />
                  <span className="text-sm text-slate-700">{a.text}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="btn-primary w-full py-3 text-base"
      >
        {submitting ? 'Soumission...' : 'Soumettre le quiz'}
      </button>
    </div>
  )
}
