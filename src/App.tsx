import { Route, Routes } from 'react-router-dom'
import { AppProvider } from './lib/store.tsx'
import { Layout } from './components/Layout.tsx'
import { Home } from './pages/Home.tsx'
import { Scan } from './pages/Scan.tsx'
import { Explore } from './pages/Explore.tsx'
import { HairstyleDetail } from './pages/HairstyleDetail.tsx'
import { ColourStudio } from './pages/ColourStudio.tsx'
import { Studio } from './pages/Studio.tsx'
import { PreviewPage } from './pages/PreviewPage.tsx'
import { Saved } from './pages/Saved.tsx'
import { Profile } from './pages/Profile.tsx'
import { SignIn } from './pages/SignIn.tsx'

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="scan" element={<Scan />} />
          <Route path="explore" element={<Explore />} />
          <Route path="style/:id" element={<HairstyleDetail />} />
          <Route path="colour" element={<ColourStudio />} />
          <Route path="studio/:id" element={<Studio />} />
          <Route path="preview" element={<PreviewPage />} />
          <Route path="saved" element={<Saved />} />
          <Route path="profile" element={<Profile />} />
          <Route path="signin" element={<SignIn />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </AppProvider>
  )
}
