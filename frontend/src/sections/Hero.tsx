import { useEffect, useRef } from 'react'
import { LOADER_MAX_WAIT_MS, reportModelReady } from '../lib/modelControls'
import { createHeroGrain } from './heroGrain'
import './Hero.css'

// Hero: film z drukowaniem domu w 3D na całym ekranie (zamiast dawnego modelu 3D, BackgroundModel).
// Tło filmu (#f1f1f1) jest prawie takie jak tło strony, więc film nie ma widocznych brzegów.
// Film rusza raz, gdy zejdzie plansza ładowania, i zatrzymuje się na ostatniej klatce (gotowy dom).
// Plansza ładowania czeka na sygnał "gotowe" (reportModelReady), który wysyłamy, gdy film da się odtworzyć.
// Przy ograniczonym ruchu zostaje sam plakat (ostatnia klatka), bez odtwarzania.
const PLAY_DELAY_MS = 700 // plansza ładowania schodzi jeszcze chwilę po sygnale "gotowe"

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null) // film z ziarnem (WebGL), leży dokładnie na filmie

  // ziarno tylko na domu i cieniach (heroGrain.ts); bez WebGL zostaje zwykły film
  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    const grain = createHeroGrain(canvas, video, () => canvas.classList.add('is-on'))
    return () => grain?.dispose()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let timer = 0
    // film nie zdążył przed zejściem planszy (wolne łącze): przerywamy pobieranie (2,6 MB mniej
    // dla telefonu) i zostaje plakat z gotowym domem, bez przeskoku do pustej pierwszej klatki
    const late = window.setTimeout(() => {
      if (video.readyState >= 2) return
      video.removeEventListener('loadeddata', ready)
      video.querySelectorAll('source').forEach((s) => s.remove())
      video.load()
      reportModelReady()
    }, LOADER_MAX_WAIT_MS)
    const ready = () => {
      clearTimeout(late)
      reportModelReady()
      if (still) return
      timer = window.setTimeout(() => {
        video.play().catch(() => {
          // przeglądarka zablokowała odtwarzanie: zostaje plakat z gotowym domem
        })
      }, PLAY_DELAY_MS)
    }
    if (video.readyState >= 2) ready()
    else video.addEventListener('loadeddata', ready, { once: true })
    // bez filmu (błąd sieci, stara przeglądarka) strona i tak się pokaże
    // (przy kilku <source> błąd dostaje ostatnie źródło, nie sam film)
    const lastSource = video.querySelector('source:last-of-type')
    video.addEventListener('error', reportModelReady, { once: true })
    lastSource?.addEventListener('error', reportModelReady, { once: true })
    return () => {
      clearTimeout(timer)
      clearTimeout(late)
      video.removeEventListener('loadeddata', ready)
      video.removeEventListener('error', reportModelReady)
      lastSource?.removeEventListener('error', reportModelReady)
    }
  }, [])

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      {/* nagłówek strony tylko dla wyszukiwarek i czytników ekranu (na ekranie jest sam film) */}
      <h1 id="hero-title" className="visually-hidden">
        ARCHinLAND: Architecture in Land Development. Biuro architektoniczne Andrzej Kurka, Kamień Pomorski, od 1991
      </h1>

      <div className="hero__layer" aria-hidden="true">
        <video
          ref={videoRef}
          className="hero__video"
          poster="/hero/archinland-hero-poster.jpg"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
        >
          <source src="/hero/archinland-hero.webm" type="video/webm" />
          <source src="/hero/archinland-hero.mp4" type="video/mp4" />
        </video>
        <canvas ref={canvasRef} className="hero__video hero__grain" />
      </div>
    </section>
  )
}
