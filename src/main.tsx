import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import Gallery from './Gallery.tsx'

// ?print-preview shows the printable style guide on screen (for checking the PDF layout).
if (location.search.includes('print-preview')) document.body.classList.add('print-preview')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {location.hash === '#gallery' ? <Gallery /> : <App />}
  </StrictMode>,
)
