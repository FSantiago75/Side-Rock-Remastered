import { ozzbornSectionLoaders } from './Pages/OzzbornPage/sectionLoaders'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { RouteFallback } from './Components/RouteFallback/RouteFallback'
import { RouteFavicon } from './Components/RouteFavicon/RouteFavicon'
import { ExperienceIntro } from './Components/ExperienceIntro/ExperienceIntro'
import { sideRockSectionLoaders } from './Pages/SideRockPage/sectionLoaders'
import {
  SIDE_ROCK_BASE_PATH,
  sideRockPath,
} from './Pages/SideRockPage/sectionConstants'
import {
  EXPERIENCE_ROUTES,
  EXPERIENCE_AVAILABILITY,
  LEGACY_EXPERIENCE_ROUTES,
} from './config/experiences'
import {
  OZZBORN_BASE_PATH,
  ozzbornPath,
} from './Pages/OzzbornPage/sectionConstants'
import {
  ACOUSTIC_BASE_PATH,
  acousticPath,
} from './Pages/AcousticPage/sectionConstants'

const HomePage = lazy(() =>
  import('./Pages/HomePage').then((module) => ({ default: module.HomePage })),
)
const AcousticShellPage = lazy(() =>
  import('./Pages/AcousticPage/AcousticShellPage').then((module) => ({
    default: module.AcousticShellPage,
  })),
)
const AcousticSummaryPage = lazy(() =>
  import('./Pages/AcousticPage/Pages/Summary/AcousticSummaryPage').then((module) => ({
    default: module.AcousticSummaryPage,
  })),
)
const AcousticGalleryPage = lazy(() =>
  import('./Pages/AcousticPage/Pages/Gallery/AcousticGalleryPage').then((module) => ({
    default: module.AcousticGalleryPage,
  })),
)
const AcousticRepertoirePage = lazy(() =>
  import('./Pages/AcousticPage/Pages/Repertoire/AcousticRepertoirePage').then((module) => ({
    default: module.AcousticRepertoirePage,
  })),
)
const OzzbornSummaryPage = lazy(ozzbornSectionLoaders.resumo)
const OzzbornMembersPage = lazy(ozzbornSectionLoaders.integrantes)
const OzzbornRepertoirePage = lazy(ozzbornSectionLoaders.repertorio)
const OzzbornGalleryPage = lazy(ozzbornSectionLoaders.galeria)
const SummaryPage = lazy(sideRockSectionLoaders.resumo)
const MembersPage = lazy(sideRockSectionLoaders.integrantes)
const RepertoirePage = lazy(sideRockSectionLoaders.repertorio)
const GalleryPage = lazy(sideRockSectionLoaders.galeria)
const NotFound = lazy(() =>
  import('./Pages/NotFound').then((module) => ({ default: module.NotFound })),
)

function App() {
  return (
    <BrowserRouter>
      <RouteFavicon />
      <ExperienceIntro>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path={EXPERIENCE_ROUTES.catalog} element={<HomePage />} />
          {EXPERIENCE_AVAILABILITY.acoustic ? (
            <>
              <Route path={ACOUSTIC_BASE_PATH} element={<Navigate to={acousticPath('resumo')} replace />} />
              <Route path={acousticPath('resumo')} element={<AcousticSummaryPage />} />
              <Route path={acousticPath('integrantes')} element={<AcousticShellPage />} />
              <Route path={acousticPath('repertorio')} element={<AcousticRepertoirePage />} />
              <Route path={acousticPath('galeria')} element={<AcousticGalleryPage />} />
            </>
          ) : (
            <Route path={`${ACOUSTIC_BASE_PATH}/*`} element={<Navigate to={EXPERIENCE_ROUTES.catalog} replace />} />
          )}
          <Route
            path={OZZBORN_BASE_PATH}
            element={<Navigate to={ozzbornPath('resumo')} replace />}
          />
          <Route path={ozzbornPath('resumo')} element={<OzzbornSummaryPage />} />
          <Route path={ozzbornPath('integrantes')} element={<OzzbornMembersPage />} />
          <Route path={ozzbornPath('repertorio')} element={<OzzbornRepertoirePage />} />
          <Route path={ozzbornPath('galeria')} element={<OzzbornGalleryPage />} />
          <Route
            path={LEGACY_EXPERIENCE_ROUTES.ozzborn}
            element={<Navigate to={EXPERIENCE_ROUTES.ozzborn} replace />}
          />
          <Route
            path={SIDE_ROCK_BASE_PATH}
            element={<Navigate to={sideRockPath('resumo')} replace />}
          />
          <Route path={sideRockPath('resumo')} element={<SummaryPage />} />
          <Route
            path={sideRockPath('integrantes')}
            element={<MembersPage />}
          />
          <Route
            path={`${SIDE_ROCK_BASE_PATH}/musica`}
            element={<Navigate to={sideRockPath('repertorio')} replace />}
          />
          <Route
            path={sideRockPath('repertorio')}
            element={<RepertoirePage />}
          />
          <Route path={sideRockPath('galeria')} element={<GalleryPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      </ExperienceIntro>
    </BrowserRouter>
  )
}

export default App
