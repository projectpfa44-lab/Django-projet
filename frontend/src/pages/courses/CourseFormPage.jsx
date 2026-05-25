import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { ArrowLeft, Upload } from 'lucide-react'

export default function CourseFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({
    title: '', description: '', level: 'beginner',
    category_id: '', is_published: false,
  })
  const [thumbnail, setThumbnail] = useState(null)
  const [thumbnailPreview, setThumbnailPreview] = useState(null)

  useEffect(() => {
    api.get('/categories/').then(r => setCategories(r.data.results || r.data))
    if (isEdit) {
      api.get(`/courses/${id}/`).then(({ data }) => {
        setForm({
          title: data.title, description: data.description,
          level: data.level, category_id: data.category?.id || '',
          is_published: data.is_published,
        })
        if (data.thumbnail) setThumbnailPreview(data.thumbnail)
      })
    }
  }, [id])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (thumbnail) fd.append('thumbnail', thumbnail)

      if (isEdit) {
        await api.patch(`/courses/${id}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Cours mis à jour !')
      } else {
        const { data } = await api.post('/courses/', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Cours créé !')
        navigate(`/courses/${data.id}`)
        return
      }
      navigate(`/courses/${id}`)
    } catch (err) {
      const errors = err.response?.data
      if (errors) Object.values(errors).forEach(m => toast.error(Array.isArray(m) ? m[0] : m))
      else toast.error('Erreur')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-display text-xl font-bold text-slate-800">
          {isEdit ? 'Modifier le cours' : 'Nouveau cours'}
        </h1>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Titre du cours *</label>
            <input className="input" value={form.title} onChange={e => set('title', e.target.value)} required placeholder="ex: Introduction à Python" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description *</label>
            <textarea className="input min-h-[120px] resize-y" value={form.description} onChange={e => set('description', e.target.value)} required placeholder="Décrivez le contenu de ce cours..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Niveau</label>
              <select className="input" value={form.level} onChange={e => set('level', e.target.value)}>
                <option value="beginner">Débutant</option>
                <option value="intermediate">Intermédiaire</option>
                <option value="advanced">Avancé</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Catégorie</label>
              <select className="input" value={form.category_id} onChange={e => set('category_id', e.target.value)}>
                <option value="">Sans catégorie</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Image de couverture</label>
            {thumbnailPreview && (
              <img src={thumbnailPreview} alt="preview" className="h-32 w-full object-cover rounded-lg mb-2" />
            )}
            <label className="flex items-center gap-2 border-2 border-dashed border-slate-200 rounded-lg px-4 py-3 cursor-pointer hover:border-primary-300 transition">
              <Upload size={16} className="text-slate-400" />
              <span className="text-sm text-slate-500">{thumbnail ? thumbnail.name : 'Choisir une image'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={e => {
                const f = e.target.files[0]
                if (f) { setThumbnail(f); setThumbnailPreview(URL.createObjectURL(f)) }
              }} />
            </label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="published"
              checked={form.is_published}
              onChange={e => set('is_published', e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded"
            />
            <label htmlFor="published" className="text-sm font-medium text-slate-700">
              Publier ce cours (visible par les étudiants)
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Annuler</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Enregistrement...' : isEdit ? 'Mettre à jour' : 'Créer le cours'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
