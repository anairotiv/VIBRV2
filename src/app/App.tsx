import { RouterProvider } from 'react-router';
import { router } from './routes';
import { MusicProvider } from './context/MusicContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LiquidBackground } from './components/LiquidBackground';
import { Toaster } from 'sonner';

function AppInner() {
  const { bgPage, text } = useTheme();
  return (
    <div style={{ minHeight: '100vh', fontFamily: '"DM Sans", sans-serif', fontWeight: 300, color: text, background: bgPage }}>
      <LiquidBackground />
      <div className="relative z-10">
        <RouterProvider router={router} />
      </div>
      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MusicProvider>
        {/* MARKER-MAKE-KIT-INVOKED */}
        <AppInner />
      </MusicProvider>
    </ThemeProvider>
  );
}
