import { useEffect, useRef } from 'react'
import { HERO_VIDEO_MAX_WAIT_MS, reportModelReady } from '../lib/modelControls'
import { createHeroGrain } from './heroGrain'
import './Hero.css'

// Hero: film z drukowaniem domu w 3D na całym ekranie (zamiast dawnego modelu 3D, BackgroundModel).
// Tło filmu jest takie jak tło strony (#f0f0f0), więc film nie ma widocznych brzegów.
// Kolejność przy wejściu na stronę (żeby jak najszybciej dało się przewijać i klikać):
//  1. Hero jest narysowane: sygnał 'gotowe' (reportModelReady), plansza ładowania od razu schodzi falą,
//  2. film wczytuje się w tle i rusza w trakcie fali od pustego tła (dom się drukuje),
//  3. gdy film nie zdąży w HERO_VIDEO_MAX_WAIT_MS (wolne łącze), przerywamy jego pobieranie
//     i pokazujemy plakat z gotowym domem (bez późnego przeskoku do pustej klatki).
// Przy ograniczonym ruchu albo zablokowanym odtwarzaniu też zostaje sam plakat.
// nowy film = nowa nazwa pliku (przeglądarki trzymają stary kilka godzin)
const POSTER = '/hero/archinland-hero-2-poster.jpg'
const PLAY_DELAY_MS = 600 // film rusza chwilę po wczytaniu, gdy fala już odsłania Hero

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
    // zamiast filmu sam plakat; pobieranie filmu przerwane (mniej danych na telefonie)
    const showPoster = () => {
      video.poster = POSTER
      video.querySelectorAll('source').forEach((s) => s.remove())
      video.load()
    }

    // 1. Hero narysowane: plansza ładowania może schodzić
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => reportModelReady())
    })

    if (still) {
      showPoster()
      return () => cancelAnimationFrame(raf)
    }

    let timer = 0
    // 3. film nie zdążył: plakat z gotowym domem
    const late = window.setTimeout(() => {
      if (video.readyState >= 2) return
      video.removeEventListener('loadeddata', ready)
      showPoster()
    }, HERO_VIDEO_MAX_WAIT_MS)
    // 2. film gotowy: rusza w trakcie fali
    const ready = () => {
      clearTimeout(late)
      timer = window.setTimeout(() => {
        video.play().catch(() => {
          video.poster = POSTER // przeglądarka zablokowała odtwarzanie
        })
      }, PLAY_DELAY_MS)
    }
    if (video.readyState >= 2) ready()
    else video.addEventListener('loadeddata', ready, { once: true })
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      clearTimeout(late)
      video.removeEventListener('loadeddata', ready)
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
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
        >
          <source src="/hero/archinland-hero-2.webm" type="video/webm" />
          <source src="/hero/archinland-hero-2.mp4" type="video/mp4" />
        </video>
        <canvas ref={canvasRef} className="hero__video hero__grain" />
      </div>
    </section>
  )
}
