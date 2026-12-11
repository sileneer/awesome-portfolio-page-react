import { useContext, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { Sun, Moon } from 'lucide';
import { GlassButton } from '@/components/liquid-glass';
import { sweepFrom, sweepPage, warmSweep } from '@/components/liquid-glass/glass-sweep';
import AppIcon from './AppIcon';
import { ThemeContext } from '../context/ThemeContext';
import { useHydrated } from '../utils/useHydrated';

// What the button shows (the mode now) and where a press takes it.
const MODES = {
  light: { icon: Sun, label: 'Light mode', next: 'dark' },
  dark: { icon: Moon, label: 'Dark mode', next: 'light' },
};

// The wave's four colours, deep → pale: dusk going dark, daybreak going light.
const WAVES = {
  dark: ['#1e1b4b', '#4338ca', '#818cf8', '#c7d2fe'],
  light: ['#c2410c', '#f59e0b', '#fcd34d', '#fef3c7'],
};

/**
 * Switches between light and dark. Every press changes the rendered mode, so
 * every press turns the whole page behind a wave of colour (Liquid Glass
 * `sweepPage`) — the one step that changes everything on the screen — both
 * ways. Without WebGL, view transitions or with reduced motion, it simply
 * switches.
 *
 * Until the first press the site follows the OS theme (`preference` is
 * 'system'); a press stores the explicit opposite of what is shown. It is not
 * a three-way cycle on purpose: a "follow system" step that matched the mode
 * on screen changed nothing visible, so one press in three seemed to do
 * nothing (dark → system on a dark OS).
 */
const ThemeToggle = () => {
  const { mode, setPreference } = useContext(ThemeContext);
  const hydrated = useHydrated();
  const ref = useRef(null);
  const { icon, label, next } = MODES[mode] ?? MODES.light;
  const nextLabel = MODES[next].label.toLowerCase();

  // Build the sweep's picture of the page and its shaders while idle, so the
  // first turn does not drop frames.
  useEffect(() => {
    const button = ref.current?.querySelector('button');
    return button ? warmSweep(button, 'center') : undefined;
  }, []);

  const toggle = (event) => {
    const change = () => flushSync(() => setPreference(next));
    const played = sweepPage({ ...sweepFrom(event.currentTarget, 'center'), under: null, colors: WAVES[next], change });
    if (!played) setPreference(next);
  };

  return (
    <span ref={ref} className="inline-flex">
      <GlassButton
        onClick={toggle}
        aria-label={`Theme: ${label}. Switch to ${nextLabel}.`}
        title={`Theme: ${label}`}
        size="lg"
        className="w-12 !px-0"
      >
        {/* Keyed on hydration: the prerendered sun is swapped for the real
            icon at once, not morphed into it as a press would. */}
        <AppIcon key={hydrated ? 'live' : 'prerendered'} icon={icon} />
      </GlassButton>
    </span>
  );
};

export default ThemeToggle;
