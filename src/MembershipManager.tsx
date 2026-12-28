
import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'

type MembershipPhoto = {
  id: string
  caption: string
  image_url: string
  display_order: number | null
  is_published: boolean | null
  created_at: string | null
}

export default function MembershipManager() {
  const [items, setItems] = useState<MembershipPhoto[]>([])
  const [caption, setCaption] = useState('Community Member')
  const [displayOrder, setDisplayOrder] = useState('0')
  const [isPublished, setIsPublished] = useState(true)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPhotos()
  }, [])

  async function fetchPhotos() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('membership_photos')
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
    setCaption('Community Member')
    setDisplayOrder('0')
    setIsPublished(true)
    setSelectedFile(null)
    setEditingId(null)
  }

  function editPhoto(item: MembershipPhoto) {
    setEditingId(item.id)
    setCaption(item.caption)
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
        if (!selectedFile.type.startsWith('image/')) {
          throw new Error('Please select a valid image.')
        }

        const extension = selectedFile.name.split('.').pop()
        const filePath = `membership/${crypto.randomUUID()}.${extension}`

        const { error: uploadError } = await supabase.storage
          .from('kambari-media')
          .upload(filePath, selectedFile)

        if (uploadError) throw uploadError

        const { data } = supabase.storage
          .from('kambari-media')
          .getPublicUrl(filePath)

        imageUrl = data.publicUrl
      }

      const photoData = {
        caption: caption.trim(),
        display_order: Number(displayOrder),
        is_published: isPublished
      }

      if (editingId) {
        const updateData = {
          ...photoData,
          ...(imageUrl ? { image_url: imageUrl } : {})
        }

        const { error } = await supabase
          .from('membership_photos')
          .update(updateData)
          .eq('id', editingId)

        if (error) throw error

        setMessage('Membership photo updated successfully.')
      } else {
        if (!imageUrl) {
          throw new Error('Please select a photo.')
        }

        const { error } = await supabase
          .from('membership_photos')
          .insert({
            ...photoData,
            image_url: imageUrl
          })

        if (error) throw error

        setMessage('Membership photo uploaded successfully.')
      }

      resetForm()
      await fetchPhotos()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function deletePhoto(id: string) {
    if (!window.confirm('Are you sure you want to delete this membership photo?')) {
      return
    }

    setError('')
    setMessage('')

    const { error } = await supabase
      .from('membership_photos')
      .delete()
      .eq('id', id)

    if (error) {
      setError(error.message)
    } else {
      setMessage('Membership photo deleted successfully.')
      await fetchPhotos()
    }
  }

  async function togglePublish(item: MembershipPhoto) {
    const { error } = await supabase
      .from('membership_photos')
      .update({ is_published: !(item.is_published ?? false) })
      .eq('id', item.id)

    if (error) {
      setError(error.message)
    } else {
      setMessage('Publishing status updated.')
      await fetchPhotos()
    }
  }

  return (
    <section style={{ marginTop: 40 }}>
      <h2>Membership Photo Management</h2>
      <p>Upload, edit, publish, hide and delete membership photographs.</p>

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
        <h3>{editingId ? 'Edit Membership Photo' : 'Upload New Membership Photo'}</h3>

        <label>
          Photo Caption *
          <input
            required
            value={caption}
            onChange={e => setCaption(e.target.value)}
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
          Select Photo {editingId ? '(Optional)' : '*'}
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
          {saving ? 'Saving...' : editingId ? 'Update Photo' : 'Upload Photo'}
        </button>

        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancel Editing
          </button>
        )}
      </form>

      <h3 style={{ marginTop: 30 }}>Existing Membership Photos</h3>

      {loading && <p>Loading membership photos...</p>}

      {!loading && items.length === 0 && (
        <p>No membership photos found.</p>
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
              alt={item.caption}
              style={{
                width: '100%',
                height: 200,
                objectFit: 'contain',
                background: '#f5f0e8'
              }}
            />

            <h3>{item.caption}</h3>

            <p>
              Status: {item.is_published ? 'Published' : 'Unpublished'}
            </p>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => editPhoto(item)}>
                Edit
              </button>

              <button type="button" onClick={() => togglePublish(item)}>
                {item.is_published ? 'Unpublish' : 'Publish'}
              </button>

              <button
                type="button"
                onClick={() => deletePhoto(item.id)}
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
