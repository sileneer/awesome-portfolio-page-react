import { Heart } from 'lucide';
import AppIcon from './AppIcon';
import Container from './ui/Container';
import FrameRule from './ui/FrameRule';
import { useCurrentYear } from '../utils/useHydrated';

// The links are inline in a sentence, so WCAG's target-size rule does not apply
// (2.5.8 exempts targets in a sentence); they get vertical padding instead.
const link = 'inline-block py-2 font-medium text-fg underline decoration-line underline-offset-4 hover:decoration-current';

/**
 * The end of every page. Below `md` it also clears the navigation dock
 * (`mb-24`): this is the only place the bottom safe area is defined — pages
 * and <main> add no bottom padding.
 */
const Footer = ({ data }) => {
  const name = data?.personalInfo?.name ?? data?.navigation?.brand;
  const year = useCurrentYear();
  return (
    <footer className="mt-32 mb-24 md:mb-0">
      <FrameRule />
      <Container className="flex flex-col gap-2 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {year} {name}</p>
        <p>
          Crafted with <AppIcon icon={Heart} size={14} label="love" className="inline align-[-2px] text-rose-500" /> using{' '}
          <a className={link} href="https://react.dev" target="_blank" rel="noopener noreferrer">React</a>,{' '}
          <a className={link} href="https://liquidglass.onemorethink.dev" target="_blank" rel="noopener noreferrer">Liquid Glass UI</a>{' '}
          and the{' '}
          <a className={link} href="https://github.com/sileneer/awesome-portfolio-page-react" target="_blank" rel="noopener noreferrer">Awesome Portfolio Template</a>.
        </p>
      </Container>
    </footer>
  );
};

export default Footer;
