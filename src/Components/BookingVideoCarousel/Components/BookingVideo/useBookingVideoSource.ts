import { useEffect, useRef, useState } from 'react'

export function useBookingVideoSource(src: string) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let disposed = false
    let disposeStream: (() => void) | undefined
    const fail = () => { if (!disposed) setFailed(true) }
    video.addEventListener('error', fail)

    async function load() {
      if (!video || disposed) return
      if (!src.endsWith('.m3u8')) {
        video.src = src
        return
      }
      try {
        const { default: Hls } = await import('hls.js/light')
        if (disposed) return
        if (!Hls.isSupported()) {
          if (video.canPlayType('application/vnd.apple.mpegurl')) video.src = src
          else fail()
          return
        }
        const stream = new Hls({ maxBufferLength: 10, backBufferLength: 10 })
        disposeStream = () => stream.destroy()
        stream.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) { fail(); stream.destroy() }
        })
        stream.loadSource(src)
        stream.attachMedia(video)
      } catch { fail() }
    }

    // Keep offscreen carousel slides from downloading media before they are needed.
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect()
        void load()
      }
    }, { rootMargin: '200px' })
    observer.observe(video)

    return () => {
      disposed = true
      observer.disconnect()
      video.removeEventListener('error', fail)
      disposeStream?.()
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [src])

  return { videoRef, failed }
}
