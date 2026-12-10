import { Link } from 'react-router-dom';
import Container from './ui/Container';
import ThemeToggle from './ThemeToggle';

const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

// The top of every page: the owner's mark on one end, the theme on the other.
// Plain, not fixed — the dock at the bottom is the persistent navigation.
const TopBar = ({ brand }) => (
  <header className="relative z-30">
    <Container className="flex h-20 items-center justify-between gap-4">
      <Link to="/" className="group flex min-h-10 items-center gap-3 rounded-full pr-2 font-semibold tracking-tight">
        <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-teal-400 via-indigo-500 to-fuchsia-500 text-[13px] font-bold text-white shadow-[0_6px_20px_-6px_rgb(99_102_241/0.7)]">
          {initials(brand)}
        </span>
        <span className="text-[15px]">{brand}</span>
      </Link>
      <ThemeToggle />
    </Container>
  </header>
);

export default TopBar;
