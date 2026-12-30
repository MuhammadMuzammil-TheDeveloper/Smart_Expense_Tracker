import { Outlet } from 'react-router';
import JarStory from '../components/JarStory.jsx';
import Logo from '../components/Logo.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

// Login, registration and password reset.
const AuthLayout = () => (
  <div className="grid min-h-dvh lg:grid-cols-2">
    <aside className="brand-panel hidden flex-col gap-6 p-10 lg:flex xl:p-14">
      <Logo />
      <p className="max-w-sm text-3xl leading-tight font-display font-extrabold tracking-tight text-balance xl:text-4xl">
        Spend with the whole month in view
      </p>
      <div className="my-auto">
        <JarStory />
      </div>
    </aside>

    <div className="flex flex-col px-5 sm:px-8">
      <header className="flex items-center justify-between py-5 lg:justify-end">
        <div className="lg:hidden">
          <Logo />
        </div>
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8 lg:pb-24">
        <Outlet />
      </main>
    </div>
  </div>
);

export default AuthLayout;
