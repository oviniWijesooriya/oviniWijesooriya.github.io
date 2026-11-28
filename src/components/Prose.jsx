import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { renderMarkdown } from '../lib/content'
import Lightbox from './Lightbox'

/** Renders Markdown. In-site links go through the router, and pictures open in the photo viewer. */
export default function Prose({ markdown, className = '' }) {
  const navigate = useNavigate()
  const [viewer, setViewer] = useState({ photos: [], index: null })
  const onClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    const a = e.target.closest('a')
    const href = a?.getAttribute('href') || ''
    // a picture, or the link round it (which is what the keyboard activates)
    const img = e.target.closest('img') || (/\.(jpe?g|png|webp|avif)$/i.test(href) ? a.querySelector('img') : null)
    // a picture that links to another page still follows its link
    if (img && (!a || /\.(jpe?g|png|webp|avif)$/i.test(href))) {
      e.preventDefault()
      const all = [...e.currentTarget.querySelectorAll('img')]
      setViewer({ photos: all.map((i) => ({ src: i.getAttribute('src'), alt: i.alt })), index: all.indexOf(img) })
      return
    }
    if (href.startsWith('/')) {
      e.preventDefault()
      navigate(href)
    }
  }
  // Content is authored by the site owner in the repo, so it is trusted.
  // eslint-disable-next-line react/no-danger
  return (
    <>
      <div className={`prose ${className}`} onClick={onClick} dangerouslySetInnerHTML={{ __html: renderMarkdown(markdown) }} />
      {viewer.photos.length > 0 && <Lightbox {...viewer} title="Picture" onClose={() => setViewer((v) => ({ ...v, index: null }))} onChange={(index) => setViewer((v) => ({ ...v, index }))} />}
    </>
  )
}
