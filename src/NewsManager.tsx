
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

type NewsArticle = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  image_url: string | null
  is_published: boolean
  published_at: string | null
  created_at: string
}

export default function NewsManager() {
  const [articles, setArticles] = useState<NewsArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [currentImage, setCurrentImage] = useState('')

  async function loadArticles() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setArticles((data || []) as NewsArticle[])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadArticles()
  }, [])

  function makeSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  function resetForm() {
    setEditingId(null)
    setTitle('')
    setSlug('')
    setExcerpt('')
    setContent('')
    setImage(null)
    setCurrentImage('')

    const input = document.getElementById(
      'news-image'
    ) as HTMLInputElement | null

    if (input) input.value = ''
  }

  function editArticle(article: NewsArticle) {
    setEditingId(article.id)
    setTitle(article.title)
    setSlug(article.slug)
    setExcerpt(article.excerpt || '')
    setContent(article.content)
    setCurrentImage(article.image_url || '')
    setImage(null)
    setError('')
    setMessage('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    setError('')
    setMessage('')

    if (!title.trim() || !content.trim()) {
      setError('Please enter the article title and content.')
      return
    }

    setSaving(true)

    try {
      let imageUrl = currentImage

      if (image) {
        const extension = image.name.split('.').pop() || 'jpg'
        const filePath = `news/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}.${extension}`

        const { error: uploadError } = await supabase.storage
          .from('kambari-media')
          .upload(filePath, image, {
            cacheControl: '3600',
            upsert: false,
          })

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage
          .from('kambari-media')
          .getPublicUrl(filePath)

        imageUrl = urlData.publicUrl
      }

      const articleData = {
        title: title.trim(),
        slug: makeSlug(slug || title),
        excerpt: excerpt.trim() || null,
        content: content.trim(),
        image_url: imageUrl || null,
      }

      if (editingId) {
        const { error: updateError } = await supabase
          .from('news')
          .update(articleData)
          .eq('id', editingId)

        if (updateError) throw updateError

        setMessage('News article updated successfully.')
      } else {
        const { error: insertError } = await supabase
          .from('news')
          .insert(articleData)

        if (insertError) throw insertError

        setMessage('News article added successfully.')
      }

      resetForm()
      await loadArticles()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function togglePublish(article: NewsArticle) {
    setError('')
    setMessage('')

    const newStatus = !article.is_published

    const { error } = await supabase
      .from('news')
      .update({
        is_published: newStatus,
        published_at: newStatus
          ? new Date().toISOString()
          : null,
      })
      .eq('id', article.id)

    if (error) {
      setError(error.message)
      return
    }

    setMessage(
      newStatus
        ? 'Article published successfully.'
        : 'Article unpublished successfully.'
    )

    await loadArticles()
  }

  async function deleteArticle(article: NewsArticle) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${article.title}"?`
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    const { error } = await supabase
      .from('news')
      .delete()
      .eq('id', article.id)

    if (error) {
      setError(error.message)
      return
    }

    setMessage('Article deleted successfully.')

    if (editingId === article.id) resetForm()

    await loadArticles()
  }

  return (
    <section style={{ marginTop: '40px' }}>
      <h2>News Management</h2>
      <p>
        Add, edit, publish and manage association news articles.
      </p>

      {error && (
        <p style={{ color: 'red' }}>{error}</p>
      )}

      {message && (
        <p style={{ color: 'green' }}>{message}</p>
      )}

      <form onSubmit={handleSubmit}>
        <h3>
          {editingId ? 'Edit News Article' : 'Add New News Article'}
        </h3>

        <label htmlFor="news-title">Article Title *</label>
        <input
          id="news-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            if (!editingId) setSlug(makeSlug(e.target.value))
          }}
          required
          style={{ display: 'block', width: '100%', marginBottom: '15px' }}
        />

        <label htmlFor="news-slug">Article URL Slug</label>
        <input
          id="news-slug"
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          style={{ display: 'block', width: '100%', marginBottom: '15px' }}
        />

        <label htmlFor="news-excerpt">Short Summary</label>
        <textarea
          id="news-excerpt"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          rows={3}
          style={{ display: 'block', width: '100%', marginBottom: '15px' }}
        />

        <label htmlFor="news-content">Full Article Content *</label>
        <textarea
          id="news-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={8}
          required
          style={{ display: 'block', width: '100%', marginBottom: '15px' }}
        />

        <label htmlFor="news-image">Featured Photograph</label>
        <input
          id="news-image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
          style={{ display: 'block', marginBottom: '15px' }}
        />

        {currentImage && !image && (
          <p>Current photograph is saved. Select another to replace it.</p>
        )}

        {image && (
          <p>Selected: {image.name}</p>
        )}

        <button type="submit" disabled={saving}>
          {saving
            ? 'Saving...'
            : editingId
              ? 'Update Article'
              : 'Add News Article'}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            style={{ marginLeft: '10px' }}
          >
            Cancel Edit
          </button>
        )}
      </form>

      <hr style={{ margin: '30px 0' }} />

      <h3>Existing News Articles</h3>

      {loading ? (
        <p>Loading news articles...</p>
      ) : articles.length === 0 ? (
        <p>No news articles found.</p>
      ) : (
        articles.map((article) => (
          <article
            key={article.id}
            style={{
              padding: '20px',
              marginBottom: '20px',
              border: '1px solid #ddd',
              borderRadius: '10px',
            }}
          >
            {article.image_url && (
              <img
                src={article.image_url}
                alt={article.title}
                style={{
                  width: '100%',
                  maxWidth: '350px',
                  height: '200px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                }}
              />
            )}

            <h3>{article.title}</h3>
            <p>{article.excerpt}</p>
            <p>
              Status: {article.is_published ? 'Published' : 'Unpublished'}
            </p>

            <button onClick={() => editArticle(article)}>
              Edit
            </button>

            <button
              onClick={() => togglePublish(article)}
              style={{ marginLeft: '8px' }}
            >
              {article.is_published ? 'Unpublish' : 'Publish'}
            </button>

            <button
              onClick={() => deleteArticle(article)}
              style={{
                marginLeft: '8px',
                background: '#b42318',
                color: 'white',
              }}
            >
              Delete
            </button>
          </article>
        ))
      )}
    </section>
  )
}
