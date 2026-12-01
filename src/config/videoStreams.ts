import manifest from './videoStreams.json'

const streams: Record<string, string> = manifest

export function getVideoStream(source: string): string {
  const stream = streams[source]
  if (!stream) throw new Error(`Missing video stream: ${source}. Run npm run videos:prepare.`)
  return stream
}

export function getVideoStreams(band: 'sideRock' | 'ozzborn') {
  return Object.fromEntries(Object.entries(streams)
    .filter(([source]) => source.startsWith(`${band}/media/booking/`))
    .map(([source, stream]) => [`../../../../../assets/${source}`, stream]))
}
