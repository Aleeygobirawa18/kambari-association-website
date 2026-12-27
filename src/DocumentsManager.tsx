
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

type DocumentItem = {
  id: string
  title: string
  description: string | null
  file_url: string
  file_name: string | null
  is_published: boolean
  created_at: string
}

export default function DocumentsManager() {
  const [documents, setDocuments] = useState<DocumentItem[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  async function loadDocuments() {
    setLoading(true)

    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setMessage(error.message)
    } else {
      setDocuments(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadDocuments()
  }, [])

  async function addDocument(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!file) {
      setMessage('Please select a document to upload.')
      return
    }

    if (file.size > 20 * 1024 * 1024) {
      setMessage('File size must not exceed 20 MB.')
      return
    }

    setSaving(true)
    setMessage('')

    const filePath = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`

    try {
      const { error: uploadError } = await supabase.storage
        .from('kambari-documents')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data: urlData } = supabase.storage
        .from('kambari-documents')
        .getPublicUrl(filePath)

      const { error: insertError } = await supabase
        .from('documents')
        .insert({
          title,
          description,
          file_url: urlData.publicUrl,
          file_name: file.name,
          is_published: false
        })

      if (insertError) {
        await supabase.storage.from('kambari-documents').remove([filePath])
        throw insertError
      }

      setTitle('')
      setDescription('')
      setFile(null)

      const input = document.getElementById('document-file') as HTMLInputElement
      if (input) input.value = ''

      setMessage('Document uploaded successfully. It is currently unpublished.')
      await loadDocuments()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Document upload failed.')
    } finally {
      setSaving(false)
    }
  }

  async function togglePublish(item: DocumentItem) {
    const { error } = await supabase
      .from('documents')
      .update({ is_published: !item.is_published })
      .eq('id', item.id)

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Document publication status updated.')
      await loadDocuments()
    }
  }

  async function deleteDocument(item: DocumentItem) {
    if (!window.confirm(`Delete "${item.title}" permanently?`)) return

    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', item.id)

    if (error) {
      setMessage(error.message)
      return
    }

    if (item.file_url) {
      const marker = '/kambari-documents/'
      const filePath = item.file_url.split(marker)[1]?.split('?')[0]

      if (filePath) {
        const { error: storageError } = await supabase.storage
          .from('kambari-documents')
          .remove([decodeURIComponent(filePath)])

        if (storageError) {
          setMessage('Document record deleted, but its stored file could not be removed: ' + storageError.message)
          await loadDocuments()
          return
        }
      }
    }

    setMessage('Document deleted successfully.')
    await loadDocuments()
  }

  return (
    <section style={{ marginTop: 40 }}>
      <h2>Documents Management</h2>
      <p>Upload, publish and manage association documents.</p>

      <form onSubmit={addDocument}>
        <h3>Upload New Document</h3>

        <label>Document Title *</label>
        <input
          required
          value={title}
          onChange={e => setTitle(e.target.value)}
          style={fieldStyle}
          placeholder="Enter document title"
        />

        <label>Description</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          style={fieldStyle}
          rows={3}
          placeholder="Enter a short description"
        />

        <label>Select Document * (PDF, Word, etc.)</label>
        <input
          id="document-file"
          type="file"
          required
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
          onChange={e => setFile(e.target.files?.[0] || null)}
          style={fieldStyle}
        />

        <button type="submit" disabled={saving}>
          {saving ? 'Uploading...' : 'Upload Document'}
        </button>
      </form>

      <hr />

      <h3>Uploaded Documents</h3>

      {loading ? (
        <p>Loading documents...</p>
      ) : documents.length === 0 ? (
        <p>No documents uploaded yet.</p>
      ) : (
        documents.map(item => (
          <div key={item.id} style={cardStyle}>
            <h4>{item.title}</h4>
            <p>{item.description}</p>
            <p>File: {item.file_name}</p>
            <p>
              Status: {item.is_published ? 'Published' : 'Unpublished'}
            </p>

            <a href={item.file_url} target="_blank" rel="noreferrer">
              View Document
            </a>

            <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => togglePublish(item)}>
                {item.is_published ? 'Unpublish' : 'Publish'}
              </button>

              <button type="button" onClick={() => deleteDocument(item)}>
                Delete
              </button>
            </div>
          </div>
        ))
      )}

      {message && <p role="status">{message}</p>}
    </section>
  )
}

const fieldStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  maxWidth: 700,
  padding: 12,
  marginTop: 8,
  marginBottom: 18,
  border: '1px solid #ccc',
  borderRadius: 6,
  font: 'inherit'
}

const cardStyle: React.CSSProperties = {
  border: '1px solid #ddd',
  borderRadius: 8,
  padding: 18,
  marginBottom: 15
}
