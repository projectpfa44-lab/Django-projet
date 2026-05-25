import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../../lib/api'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'
import {
  ArrowLeft, BookOpen, CheckCircle, Circle, FileText,
  PlayCircle, Award, Clock, Users, ChevronDown, ChevronUp, Plus
} from 'lucide-react'
import clsx from 'clsx'

export default function CourseDetailPage() {
  const { id } = useParams()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [enrollment, setEnrollment] = useState(null)
  const [lessonProgress, setLessonProgress] = useState({})
  const [activeLesson, setActiveLesson] = useState(null)
  const [expandedLesson, setExpandedLesson] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const { data } = await api.get(`/courses/${id}/`)
        setCourse(data)
        if (data.lessons?.length > 0) setActiveLesson(data.lessons[0])

        if (user?.role === 'student') {
          try {
            const { data: enrollData } = await api.get('/my-courses/')
            const e = (enrollData.results || enrollData).find(e => e.course.id === parseInt(id))
            setEnrollment(e || null)
          } catch {}
        }
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [id])

  const markComplete = async (lessonId) => {
    try {
      const { data } = await api.post(`/lessons/${lessonId}/complete/`)
      setLessonProgress(p => ({ ...p, [lessonId]: true }))
      if (enrollment) setEnrollment(e => ({ ...e, progress: data.progress }))
      toast.success('Leçon marquée comme terminée !')
    } catch {
      toast.error('Erreur')
    }
  }

  const enroll = async () => {
    try {
      const { data } = await api.post(`/courses/${id}/enroll/`)
      setEnrollment(data)
      toast.success('Inscription réussie !')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erreur')
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!course) return <div className="text-center py-16 text-slate-400">Cours introuvable</div>

  const isTeacherOwner = user?.role === 'teacher' && course.teacher?.id === user?.id
  const isAdmin = user?.role === 'admin'
  const isStudent = user?.role === 'student'
  const canManage = isTeacherOwner || isAdmin

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-xl font-bold text-slate-800 truncate">{course.title}</h1>
          <p className="text-sm text-slate-400">{course.teacher?.first_name} {course.teacher?.last_name}</p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <Link to={`/courses/${id}/lessons/new`} className="btn-secondary flex items-center gap-1 text-sm">
              <Plus size={14} /> Leçon
            </Link>
            <Link to={`/courses/${id}/quizzes/new`} className="btn-secondary flex items-center gap-1 text-sm">
              <Plus size={14} /> Quiz
            </Link>
            <Link to={`/courses/${id}/edit`} className="btn-primary text-sm">Modifier</Link>
          </div>
        )}
        {isStudent && !enrollment && (
          <button onClick={enroll} className="btn-primary">S'inscrire</button>
        )}
      </div>

      {/* Progress bar for enrolled students */}
      {enrollment && (
        <div className="card p-4 flex items-center gap-4">
          <div className="flex-1">
            <div className="flex justify-between text-sm mb-1.5">
              <span className="font-medium text-slate-700">Votre progression</span>
              <span className="text-primary-600 font-semibold">{Math.round(enrollment.progress)}%</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-500 rounded-full transition-all duration-500"
                style={{ width: `${enrollment.progress}%` }}
              />
            </div>
          </div>
          {enrollment.completed && (
            <div className="flex items-center gap-1.5 text-emerald-600 font-medium text-sm">
              <Award size={18} /> Terminé !
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Lesson viewer */}
        <div className="lg:col-span-2 space-y-4">
          {activeLesson ? (
            <div className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <h2 className="font-display text-lg font-semibold text-slate-800">{activeLesson.title}</h2>
                {enrollment && !lessonProgress[activeLesson.id] && (
                  <button
                    onClick={() => markComplete(activeLesson.id)}
                    className="btn-secondary flex items-center gap-1.5 text-sm shrink-0"
                  >
                    <CheckCircle size={14} /> Marquer terminé
                  </button>
                )}
                {lessonProgress[activeLesson.id] && (
                  <span className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
                    <CheckCircle size={14} /> Terminé
                  </span>
                )}
              </div>
              {activeLesson.video_url && (
                <div className="mb-4 aspect-video bg-slate-900 rounded-lg overflow-hidden">
                  <iframe src={activeLesson.video_url} className="w-full h-full" allowFullScreen />
                </div>
              )}
              <div className="prose prose-slate max-w-none text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {activeLesson.content}
              </div>
              {activeLesson.pdf_file && (
                <a
                  href={activeLesson.pdf_file}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 flex items-center gap-2 text-sm text-primary-600 hover:underline"
                >
                  <FileText size={16} /> Télécharger le PDF
                </a>
              )}
            </div>
          ) : (
            <div className="card p-12 text-center text-slate-400">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Sélectionnez une leçon</p>
            </div>
          )}

          {/* Quizzes */}
          {course.quizzes?.length > 0 && (
            <div className="card p-5">
              <h3 className="font-display font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Award size={18} className="text-primary-500" /> Quiz associés
              </h3>
              <div className="space-y-2">
                {course.quizzes.map(quiz => (
                  <div key={quiz.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition">
                    <div>
                      <p className="font-medium text-sm text-slate-700">{quiz.title}</p>
                      <p className="text-xs text-slate-400">{quiz.questions_count} questions • Score min : {quiz.passing_score}%</p>
                    </div>
                    {(enrollment || canManage) && (
                      <Link to={`/quiz/${quiz.id}`} className="btn-primary text-xs py-1.5 px-3">
                        {canManage ? 'Voir résultats' : 'Passer le quiz'}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Lesson list */}
        <div className="space-y-3">
          <div className="card overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-semibold text-slate-800 text-sm">Leçons ({course.lessons?.length || 0})</h3>
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <Clock size={12} />
                {course.lessons?.reduce((s, l) => s + (l.duration_minutes || 0), 0)} min
              </div>
            </div>
            <div className="divide-y divide-slate-50">
              {course.lessons?.length === 0 && (
                <p className="px-4 py-6 text-sm text-slate-400 text-center">Aucune leçon pour l'instant</p>
              )}
              {course.lessons?.map((lesson, idx) => (
                <button
                  key={lesson.id}
                  onClick={() => setActiveLesson(lesson)}
                  className={clsx(
                    'w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 transition',
                    activeLesson?.id === lesson.id && 'bg-primary-50'
                  )}
                >
                  <div className="mt-0.5 shrink-0">
                    {lessonProgress[lesson.id] ? (
                      <CheckCircle size={16} className="text-emerald-500" />
                    ) : (
                      <Circle size={16} className={activeLesson?.id === lesson.id ? 'text-primary-500' : 'text-slate-300'} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className={clsx('text-sm font-medium leading-snug', activeLesson?.id === lesson.id ? 'text-primary-700' : 'text-slate-700')}>
                      {idx + 1}. {lesson.title}
                    </p>
                    {lesson.duration_minutes > 0 && (
                      <p className="text-xs text-slate-400 mt-0.5">{lesson.duration_minutes} min</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Course info */}
          <div className="card p-4 space-y-2 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <Users size={15} className="text-slate-400" />
              <span>{course.enrolled_count} étudiants inscrits</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen size={15} className="text-slate-400" />
              <span>{course.lessons_count} leçons</span>
            </div>
            {course.category && (
              <div className="flex items-center gap-2">
                <span>{course.category.icon}</span>
                <span>{course.category.name}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
