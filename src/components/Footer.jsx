import { Heart } from 'lucide';
import AppIcon from './AppIcon';
import Container from './ui/Container';

// The links are inline in a sentence, so WCAG's target-size rule does not apply
// (2.5.8 exempts targets in a sentence); they get vertical padding instead.
const link = 'inline-block py-2 font-medium text-link underline-offset-4 hover:underline';

const Footer = () => (
  // mb-28: clearance for the fixed navigation dock. This is the only place the
  // bottom safe area is defined — pages and <main> add no bottom padding.
  <footer className="mt-auto mb-28 border-t border-line pt-8">
    <Container>
      <p className="flex flex-wrap items-center justify-center gap-x-1.5 text-center text-sm text-muted">
        Crafted with <AppIcon icon={Heart} size={14} label="love" className="text-rose-500" /> using
        <a className={link} href="https://react.dev" target="_blank" rel="noopener noreferrer">React</a>
        &amp;
        <a className={link} href="https://liquidglass.onemorethink.dev" target="_blank" rel="noopener noreferrer">Liquid Glass UI</a>
        <span aria-hidden="true">·</span>
        <a className={link} href="https://github.com/sileneer/awesome-portfolio-page-react" target="_blank" rel="noopener noreferrer">Awesome Portfolio Template</a>
      </p>
    </Container>
  </footer>
);

export default Footer;
