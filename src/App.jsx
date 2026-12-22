import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Cursor from './components/Cursor'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Experiencia from './pages/Experiencia'
import Portafolio from './pages/Portafolio'
import Servicios from './pages/Servicios'
import { listenToClicks } from './sound/uiSound'
import { listenToPresses } from './hooks/pressEffect'

export default function App() {
  useEffect(() => listenToClicks(), [])
  useEffect(() => listenToPresses(), [])
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Cursor />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/experiencia" element={<Experiencia />} />
          <Route path="/portafolio" element={<Portafolio />} />
          <Route path="/servicios" element={<Servicios />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  )
}