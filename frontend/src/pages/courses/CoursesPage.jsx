import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../lib/api'
import { useAuthStore } from '../../store/authStore'
import { Plus, Search, BookOpen, Users, Layers, Edit, Trash2, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const levelColors = {
  beginner: 'bg-emerald-100 text-emerald-700',
  intermediate: 'bg-amber-100 text-amber-700',
  advanced: 'bg-red-100 text-red-700',
}
const levelLabels = { beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Avancé' }

export default function CoursesPage({ explore = false }) {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [level, setLevel] = useState('')
  const [categories, setCategories] = useState([])
  const [category, setCategory] = useState('')

  const isTeacher = user?.role === 'teacher'
  const isAdmin = user?.role === 'admin'

  const fetchCourses = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (level) params.level = level
      if (category) params.category = category
      if (explore || user?.role === 'student') params.is_published = true
      const { data } = await api.get('/courses/', { params })
      setCourses(data.results || data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    api.get('/categories/').then(r => setCategories(r.data.results || r.data))
    fetchCourses()
  }, [])

  useEffect(() => {
    const t = setTimeout(fetchCourses, 300)
    return () => clearTimeout(t)
  }, [search, level, category])

  const togglePublish = async (course) => {
    try {
      await api.patch(`/courses/${course.id}/`, { is_published: !course.is_published })
      setCourses(cs => cs.map(c => c.id === course.id ? { ...c, is_published: !c.is_published } : c))
      toast.success(course.is_published ? 'Cours dépublié' : 'Cours publié !')
    } catch {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  const deleteCourse = async (id) => {
    if (!confirm('Supprimer ce cours ? Cette action est irréversible.')) return
    try {
      await api.delete(`/courses/${id}/`)
      setCourses(cs => cs.filter(c => c.id !== id))
      toast.success('Cours supprimé')
    } catch {
      toast.error('Erreur lors de la suppression')
    }
  }

  const enroll = async (courseId) => {
    try {
      await api.post(`/courses/${courseId}/enroll/`)
      toast.success('Inscription réussie !')
      navigate(`/courses/${courseId}`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erreur inscription')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">
            {explore ? 'Explorer les cours' : isTeacher ? 'Mes cours' : 'Tous les cours'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">{courses.length} cours disponibles</p>
        </div>
        {(isTeacher || isAdmin) && !explore && (
          <Link to="/courses/new" className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Nouveau cours
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Rechercher un cours..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="input sm:w-40" value={level} onChange={e => setLevel(e.target.value)}>
          <option value="">Tous niveaux</option>
          <option value="beginner">Débutant</option>
          <option value="intermediate">Intermédiaire</option>
          <option value="advanced">Avancé</option>
        </select>
        <select className="input sm:w-44" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">Toutes catégories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card overflow-hidden animate-pulse">
              <div className="h-36 bg-slate-100" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-slate-100 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Aucun cours trouvé</p>
          {(isTeacher || isAdmin) && (
            <Link to="/courses/new" className="btn-primary inline-flex items-center gap-2 mt-4">
              <Plus size={16} /> Créer un cours
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map(course => (
            <div key={course.id} className="card overflow-hidden hover:shadow-md transition-shadow group flex flex-col">
              <div className="h-36 bg-gradient-to-br from-primary-100 to-primary-200 relative shrink-0">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-10 h-10 text-primary-400" />
                  </div>
                )}
                <div className="absolute top-2 left-2 flex gap-1.5">
                  <span className={clsx('badge text-xs', levelColors[course.level])}>{levelLabels[course.level]}</span>
                  {(isTeacher || isAdmin) && !explore && (
                    <span className={clsx('badge text-xs', course.is_published ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500')}>
                      {course.is_published ? 'Publié' : 'Brouillon'}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-medium text-slate-800 line-clamp-2 group-hover:text-primary-600 transition-colors">{course.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{course.teacher?.first_name} {course.teacher?.last_name}</p>
                {course.category && (
                  <span className="text-xs text-slate-400">{course.category.icon} {course.category.name}</span>
                )}

                <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><Layers size={12} />{course.lessons_count} leçons</span>
                  <span className="flex items-center gap-1"><Users size={12} />{course.enrolled_count} inscrits</span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-50 flex items-center gap-2">
                  {(isTeacher || isAdmin) && !explore ? (
                    <>
                      <Link to={`/courses/${course.id}`} className="btn-secondary flex-1 text-xs py-1.5 text-center">
                        Gérer
                      </Link>
                      <button onClick={() => togglePublish(course)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition">
                        {course.is_published ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      <Link to={`/courses/${course.id}/edit`} className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition">
                        <Edit size={16} />
                      </Link>
                      <button onClick={() => deleteCourse(course.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition">
                        <Trash2 size={16} />
                      </button>
                    </>
                  ) : course.is_enrolled ? (
                    <Link to={`/courses/${course.id}`} className="btn-primary flex-1 text-xs py-1.5 text-center">
                      Continuer
                    </Link>
                  ) : (
                    <button onClick={() => enroll(course.id)} className="btn-primary flex-1 text-xs py-1.5">
                      S'inscrire
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
