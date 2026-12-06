import SideNav from './SideNav';
import BottomNav from './BottomNav';

const AppShell = ({ children }) => {
  return (
    <div className="min-h-screen bg-canvas text-ink lg:flex">
      <SideNav />
      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[720px] px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:max-w-[1120px] lg:px-8 lg:pb-10 lg:pt-8">
          {children}
        </div>
      </main>
      <BottomNav />
    </div>
  );
};

export default AppShell;
