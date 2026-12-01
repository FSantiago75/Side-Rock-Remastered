import { SIDE_ROCK_QUICK_WHATSAPP_URL } from '../../../bookingContact'
import { getVideoStream } from '../../../../../config/videoStreams'
import promotionalPoster from '../../../../../assets/sideRock/media/booking/promotionalVideo-first-frame.webp'
import anniversaryPoster from '../../../../../assets/sideRock/media/booking/Participação Lenadro Dalle.webp'
import isThisLovePoster from "../../../../../assets/sideRock/media/booking/Is This Love - Dinossauro's.webp"
import manInTheBoxPoster from '../../../../../assets/sideRock/media/booking/Man in The Box - Jump.webp'
import sweetChildPoster from "../../../../../assets/sideRock/media/booking/Sweet Child'O Mine na Harley-Davidson.webp"
import welcomeToTheJunglePoster from '../../../../../assets/sideRock/media/booking/Welcome to The Jungle na Harley-Davidson.webp'
import dontCryPoster from "../../../../../assets/sideRock/media/booking/Don't Cry com Radiophonica.webp"

const promotionalVideo = getVideoStream('sideRock/media/booking/promotionalVideo.web.mp4')
const anniversaryVideo = getVideoStream('sideRock/media/booking/Participação Lenadro Dalle.mp4')
const isThisLoveVideo = getVideoStream("sideRock/media/booking/Is This Love - Dinossauro's.mp4")
const manInTheBoxVideo = getVideoStream('sideRock/media/booking/Man in the Box - Jump - atualizado.mp4')
const sweetChildVideo = getVideoStream("sideRock/media/booking/Sweet Child'O Mine na Harley-Davidson.mp4")
const welcomeToTheJungleVideo = getVideoStream('sideRock/media/booking/Welcome to The Jungle na Harley-Davidson.mp4')
const dontCryVideo = getVideoStream("sideRock/media/booking/Don't Cry com Radiophonica.mp4")

export const SIDE_ROCK_BOOKING = {
  manager: 'Vanessa',
  location: 'Jundiaí / SP',
  whatsappUrl: SIDE_ROCK_QUICK_WHATSAPP_URL,
  instagramUrl: 'https://www.instagram.com/bandasiderock',
  videos: [
    {
      src: promotionalVideo,
      poster: promotionalPoster,
      context: 'Vídeo promocional na Jump',
      title: 'Even Flow',
      href: 'https://www.instagram.com/reel/DHl9VzfxAWq/',
    },
    { src: sweetChildVideo, poster: sweetChildPoster, context: 'Harley-Davidson Itupeva', title: 'Sweet Child O’ Mine' },
    { src: dontCryVideo, poster: dontCryPoster, context: 'Jump com Radiophonica', title: 'Don’t Cry' },
    { src: welcomeToTheJungleVideo, poster: welcomeToTheJunglePoster, context: 'Harley-Davidson Itupeva', title: 'Welcome to the Jungle' },
    { src: anniversaryVideo, poster: anniversaryPoster, context: null, title: 'Aniversário da Side Rock com Leandro Dalle' },
    { src: isThisLoveVideo, poster: isThisLovePoster, context: 'Show no Dinossauro’s', title: 'Is This Love' },
    { src: manInTheBoxVideo, poster: manInTheBoxPoster, context: 'Show na Jump', title: 'Man in the Box' },
  ],
} as const
