
import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'

type GalleryItem = {
  id: string
  title: string
  description: string | null
  image_url: string
  category: string | null
  display_order: number | null
  is_published: boolean | null
  created_at: string | null
}

export default function GalleryManager() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [displayOrder, setDisplayOrder] = useState('0')
  const [isPublished, setIsPublished] = useState(true)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchGallery()
  }, [])

  async function fetchGallery() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('gallery')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setItems(data || [])
    }

    setLoading(false)
  }

  function resetForm() {
    setTitle('')
    setDescription('')
    setCategory('')
    setDisplayOrder('0')
    setIsPublished(true)
    setSelectedFile(null)
    setEditingId(null)
  }

  function editItem(item: GalleryItem) {
    setEditingId(item.id)
    setTitle(item.title)
    setDescription(item.description || '')
    setCategory(item.category || '')
    setDisplayOrder(String(item.display_order ?? 0))
    setIsPublished(item.is_published ?? false)
    setSelectedFile(null)
    setMessage('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      let imageUrl = ''

      if (selectedFile) {
        const extension = selectedFile.name.split('.').pop()
        const filePath = `gallery/${crypto.randomUUID()}.${extension}`

        const { error: uploadError } = await supabase.storage
          .from('kambari-media')
          .upload(filePath, selectedFile)

        if (uploadError) throw uploadError

        const { data } = supabase.storage
          .from('kambari-media')
          .getPublicUrl(filePath)

        imageUrl = data.publicUrl
      }

      const galleryData = {
        title: title.trim(),
        description: description.trim() || null,
        category: category.trim() || null,
        display_order: Number(displayOrder),
        is_published: isPublished
      }

      if (editingId) {
        const updateData = {
          ...galleryData,
          ...(imageUrl ? { image_url: imageUrl } : {})
        }

        const { error } = await supabase
          .from('gallery')
          .update(updateData)
          .eq('id', editingId)

        if (error) throw error

        setMessage('Gallery item updated successfully.')
      } else {
        if (!imageUrl) {
          throw new Error('Please select an image.')
        }

        const { error } = await supabase
          .from('gallery')
          .insert({
            ...galleryData,
            image_url: imageUrl
          })

        if (error) throw error

        setMessage('Gallery item added successfully.')
      }

      resetForm()
      await fetchGallery()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function deleteItem(id: string) {
    if (!window.confirm('Are you sure you want to delete this gallery item?')) {
      return
    }

    setError('')
    setMessage('')

    const { error } = await supabase
      .from('gallery')
      .delete()
      .eq('id', id)

    if (error) {
      setError(error.message)
    } else {
      setMessage('Gallery item deleted successfully.')
      await fetchGallery()
    }
  }

  async function togglePublish(item: GalleryItem) {
    const { error } = await supabase
      .from('gallery')
      .update({ is_published: !(item.is_published ?? false) })
      .eq('id', item.id)

    if (error) {
      setError(error.message)
    } else {
      setMessage('Publishing status updated.')
      await fetchGallery()
    }
  }

  return (
    <section style={{ marginTop: 40 }}>
      <h2>Gallery Management</h2>
      <p>Add, edit, publish and manage website gallery photos.</p>

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'grid',
          gap: 14,
          maxWidth: 650,
          padding: 20,
          border: '1px solid #ddd',
          borderRadius: 12
        }}
      >
        <h3>{editingId ? 'Edit Gallery Item' : 'Add New Gallery Item'}</h3>

        <label>
          Photo Title *
          <input
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            style={{ width: '100%', padding: 10 }}
          />
        </label>

        <label>
          Description
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            style={{ width: '100%', padding: 10 }}
          />
        </label>

        <label>
          Category
          <input
            value={category}
            onChange={e => setCategory(e.target.value)}
            placeholder="e.g. Events, Culture, Community"
            style={{ width: '100%', padding: 10 }}
          />
        </label>

        <label>
          Display Order
          <input
            type="number"
            value={displayOrder}
            onChange={e => setDisplayOrder(e.target.value)}
            style={{ width: '100%', padding: 10 }}
          />
        </label>

        <label>
          Select Image {editingId ? '(Optional)' : '*'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required={!editingId}
            onChange={e => setSelectedFile(e.target.files?.[0] || null)}
          />
        </label>

        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            type="checkbox"
            checked={isPublished}
            onChange={e => setIsPublished(e.target.checked)}
          />
          Publish on website
        </label>

        {message && <p style={{ color: 'green' }}>{message}</p>}
        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button disabled={saving} type="submit">
          {saving ? 'Saving...' : editingId ? 'Update Gallery Item' : 'Add Gallery Item'}
        </button>

        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancel Editing
          </button>
        )}
      </form>

      <h3 style={{ marginTop: 30 }}>Existing Gallery Items</h3>

      {loading && <p>Loading gallery...</p>}

      {!loading && items.length === 0 && (
        <p>No gallery items found.</p>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 20
      }}>
        {items.map(item => (
          <article
            key={item.id}
            style={{
              border: '1px solid #ddd',
              borderRadius: 10,
              padding: 12
            }}
          >
            <img
              src={item.image_url}
              alt={item.title}
              style={{
                width: '100%',
                height: 180,
                objectFit: 'contain',
                background: '#f5f0e8'
              }}
            />

            <h3>{item.title}</h3>
            <p>{item.category || 'Uncategorised'}</p>
            <p>{item.description}</p>

            <p>
              Status: {item.is_published ? 'Published' : 'Unpublished'}
            </p>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => editItem(item)}>
                Edit
              </button>

              <button type="button" onClick={() => togglePublish(item)}>
                {item.is_published ? 'Unpublish' : 'Publish'}
              </button>

              <button
                type="button"
                onClick={() => deleteItem(item.id)}
                style={{ background: '#b42318', color: 'white' }}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}