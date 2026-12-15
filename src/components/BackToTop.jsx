import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide';
import { GlassButton } from '@/components/liquid-glass';
import AppIcon from './AppIcon';

// A clear glass button that appears once the page has been scrolled a while.
// Omitting `behavior` inherits `html { scroll-behavior }`, which index.css
// already switches to `auto` under prefers-reduced-motion.
const BackToTop = () => {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 480);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (!shown) return null;
  return (
    <div className="fixed right-4 bottom-[5.5rem] z-40 motion-safe:animate-enter md:right-8 md:bottom-8">
      <GlassButton aria-label="Scroll back to top" className="w-10 !px-0" onClick={() => window.scrollTo({ top: 0 })}>
        <AppIcon icon={ArrowUp} />
      </GlassButton>
    </div>
  );
};

export default BackToTop;
