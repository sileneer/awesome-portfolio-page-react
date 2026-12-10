import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Compass, House } from 'lucide';
import { GlassButton, GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass';
import AppIcon from '../AppIcon';
import PageIntro from '../PageIntro';
import Container from '../ui/Container';
import Label from '../ui/Label';

/**
 * Shown for any URL that does not match a page in navigation.json.
 *
 * Unknown URLs used to redirect silently to Home, which hid mistyped links
 * from both visitors and the site owner. This page says what happened and
 * offers the real pages instead: one tinted way home, and the rest as one
 * body of glass.
 */
const NotFoundPage = ({ data }) => {
  const { pathname } = useLocation();
  const otherPages = data.navigation.menuItems.filter((item) => item.path !== '/');

  return (
    <Container className="pt-8 sm:pt-14">
      <PageIntro
        icon={Compass}
        eyebrow="Error 404"
        title="Page not found"
        description={`There is no page at ${pathname}. The link may be mistyped, or the page may have moved.`}
      >
        <div className="mt-10 flex flex-col items-start gap-8">
          <GlassButton asChild size="lg" material="tinted" icon={<AppIcon icon={House} />} className="bg-accent text-white">
            <RouterLink to="/">Back to home</RouterLink>
          </GlassButton>
          {otherPages.length > 0 && (
            <nav aria-label="Other pages" className="relative isolate max-w-full">
              <Label className="mb-3">Or try one of these</Label>
              <div className="relative isolate">
                <div aria-hidden="true" className="ribbon absolute inset-x-0 -inset-y-3 -z-10 rounded-[40px]" />
                <GlassButtonGroup aria-label="Pages" material="clear" size="lg" className="max-w-full flex-wrap">
                  {otherPages.map((item) => (
                    <GlassButtonGroupItem key={item.path} asChild>
                      <RouterLink to={item.path}>{item.name}</RouterLink>
                    </GlassButtonGroupItem>
                  ))}
                </GlassButtonGroup>
              </div>
            </nav>
          )}
        </div>
      </PageIntro>
    </Container>
  );
};

export default NotFoundPage;
