import { BrowserRouter, Route, Routes } from 'react-router-dom';
import UploadPage from '../pages/UploadPage';
import AnalysisPage from '../pages/AnalysisPage';
import MapRecommendPage from '../pages/MapRecommendPage';
import SpotDetailPage from '../pages/SpotDetailPage';
import RoutePlannerPage from '../pages/RoutePlannerPage';
import BottomNav from '../components/layout/BottomNav';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-dvh bg-[#ECECEF] sm:px-4">
        <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-x-hidden bg-white sm:border-x sm:border-black/5">
          <main className="min-h-0 flex-1">
            <Routes>
              <Route path="/" element={<UploadPage />} />
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/analysis" element={<AnalysisPage />} />
              <Route path="/map" element={<MapRecommendPage />} />
              <Route path="/detail/:spotId" element={<SpotDetailPage />} />
              <Route path="/spot/:id" element={<SpotDetailPage />} />
              <Route path="/route" element={<RoutePlannerPage />} />
            </Routes>
          </main>
          <BottomNav />
        </div>
      </div>
    </BrowserRouter>
  );
}
