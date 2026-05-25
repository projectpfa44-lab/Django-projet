import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'
import { GraduationCap, BookOpen } from 'lucide-react'
import clsx from 'clsx'

export default function MyCoursesPage() {
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/my-courses/').then(r => {
      setEnrollments(r.data.results || r.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-800">Mes formations</h1>
        <p className="text-slate-500 text-sm mt-1">{enrollments.length} formation{enrollments.length !== 1 ? 's' : ''} suivie{enrollments.length !== 1 ? 's' : ''}</p>
      </div>

      {enrollments.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Vous n'êtes inscrit à aucun cours</p>
          <Link to="/explore" className="btn-primary inline-flex items-center gap-2 mt-4">
            <BookOpen size={16} /> Explorer les cours
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrollments.map(({ id, course, progress, completed, enrolled_at }) => (
            <Link key={id} to={`/courses/${course.id}`} className="card overflow-hidden hover:shadow-md transition-shadow group flex flex-col">
              <div className="h-36 bg-gradient-to-br from-primary-100 to-primary-200 relative">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-10 h-10 text-primary-400" />
                  </div>
                )}
                {completed && (
                  <div className="absolute inset-0 bg-emerald-600/20 flex items-center justify-center">
                    <span className="badge bg-emerald-600 text-white">✓ Terminé</span>
                  </div>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-medium text-slate-800 line-clamp-2 group-hover:text-primary-600 transition-colors">{course.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{course.teacher?.first_name} {course.teacher?.last_name}</p>
                <div className="mt-auto pt-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Progression</span>
                    <span className={clsx('font-semibold', completed ? 'text-emerald-600' : 'text-primary-600')}>{Math.round(progress)}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={clsx('h-full rounded-full transition-all', completed ? 'bg-emerald-500' : 'bg-primary-500')}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-2">Inscrit le {new Date(enrolled_at).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
