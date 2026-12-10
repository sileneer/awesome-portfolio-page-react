import { useContext, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { Sun, Moon, SunMoon } from 'lucide';
import { GlassButton } from '@/components/liquid-glass';
import { sweepFrom, sweepPage, warmSweep } from '@/components/liquid-glass/glass-sweep';
import AppIcon from './AppIcon';
import { ThemeContext } from '../context/ThemeContext';

// `next` mirrors the cycle order in ThemeContext: light → dark → system → light.
const PREFERENCES = {
  light: { icon: Sun, label: 'Light mode', next: 'dark' },
  dark: { icon: Moon, label: 'Dark mode', next: 'system' },
  system: { icon: SunMoon, label: 'Follow system', next: 'light' },
};

// The wave's four colours, deep → pale: dusk going dark, daybreak going light.
const WAVES = {
  dark: ['#1e1b4b', '#4338ca', '#818cf8', '#c7d2fe'],
  light: ['#c2410c', '#f59e0b', '#fcd34d', '#fef3c7'],
};

const systemMode = () => (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

/**
 * Cycles the theme preference. When the rendered mode actually changes, the
 * whole page turns behind a wave of colour (Liquid Glass `sweepPage`) — the one
 * step that changes everything on the screen. Without WebGL, view transitions
 * or with reduced motion, it simply switches.
 */
const ThemeToggle = () => {
  const { mode, preference, cyclePreference } = useContext(ThemeContext);
  const ref = useRef(null);
  const { icon, label, next } = PREFERENCES[preference];
  const nextLabel = PREFERENCES[next].label.toLowerCase();

  // Build the sweep's picture of the page and its shaders while idle, so the
  // first turn does not drop frames.
  useEffect(() => {
    const button = ref.current?.querySelector('button');
    return button ? warmSweep(button, 'center') : undefined;
  }, []);

  const toggle = (event) => {
    const nextMode = next === 'system' ? systemMode() : next;
    const change = () => flushSync(cyclePreference);
    if (nextMode === mode) return cyclePreference();
    const played = sweepPage({ ...sweepFrom(event.currentTarget, 'center'), under: null, colors: WAVES[nextMode], change });
    if (!played) cyclePreference();
    return undefined;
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
        <AppIcon icon={icon} />
      </GlassButton>
    </span>
  );
};

export default ThemeToggle;
