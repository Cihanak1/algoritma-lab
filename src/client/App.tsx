import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage.js';
import { ExamWorkspacePage } from './pages/ExamWorkspacePage.js';
import { ResultPage } from './pages/ResultPage.js';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sinav/:attemptId" element={<ExamWorkspacePage />} />
        <Route path="/sonuc/:attemptId" element={<ResultPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
