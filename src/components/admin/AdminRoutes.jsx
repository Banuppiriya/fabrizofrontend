import { Routes, Route } from 'react-router-dom';
import AdminContact from './pages/admin/AdminContact'; // adjust path if needed

function App() {
  return (
    <Routes>
      {/* Other admin routes */}
      <Route path="/admin/contact" element={<AdminContact />} />

      {/* Optional 404 fallback */}
      <Route path="*" element={<h1>404 - Page Not Found</h1>} />
    </Routes>
  );
}
