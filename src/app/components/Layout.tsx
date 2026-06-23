import { Outlet } from 'react-router';
import BottomNav from './BottomNav';

export default function Layout() {
  return (
    <div className="relative h-full w-full">
      <Outlet />
      <BottomNav />
    </div>
  );
}
