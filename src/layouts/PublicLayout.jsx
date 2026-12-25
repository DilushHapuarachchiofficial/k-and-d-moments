import { Outlet } from 'react-router-dom';
import { Footer } from '../components/Footer.jsx';
import { Header } from '../components/Header.jsx';
import { SoundToggle } from '../components/SoundToggle.jsx';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory-warm">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <SoundToggle />
    </div>
  );
}
