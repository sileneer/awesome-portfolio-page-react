import React from 'react';
import { Box, Button, Container, Stack, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Compass, House } from 'lucide';
import AppIcon from '../AppIcon';
import PageIntro from '../PageIntro';
import { gradientCta } from '../../theme/variants';
import { buttonHeight, iconSize, pagePaddingTop } from '../../theme/tokens';

/**
 * Shown for any URL that does not match a page in navigation.json.
 *
 * Unknown URLs used to redirect silently to Home, which hid mistyped links
 * from both visitors and the site owner. This page says what happened and
 * offers the real pages instead.
 */
const NotFoundPage = ({ data }) => {
  const theme = useTheme();
  const { pathname } = useLocation();
  const otherPages = data.navigation.menuItems.filter((item) => item.path !== '/');

  return (
    <Box sx={{ pt: pagePaddingTop }}>
      <Container maxWidth="lg">
        <PageIntro
          icon={Compass}
          eyebrow="Error 404"
          title="Page not found"
          description={`There is no page at ${pathname}. The link may be mistyped, or the page may have moved.`}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ mt: 4, gap: 2, flexWrap: 'wrap' }}>
            <Button
              component={RouterLink}
              to="/"
              variant="contained"
              startIcon={<AppIcon icon={House} size={iconSize.control} />}
              sx={{
                ...gradientCta(theme),
                minHeight: buttonHeight.lg,
                px: 4,
                fontWeight: 700,
                '&:hover': { boxShadow: `0 0 20px ${alpha(theme.palette.primary.main, 0.4)}` },
              }}
            >
              Back to home
            </Button>
            {otherPages.map((item) => (
              <Button
                key={item.path}
                component={RouterLink}
                to={item.path}
                variant="outlined"
                sx={{ minHeight: buttonHeight.md, px: 3 }}
              >
                {item.name}
              </Button>
            ))}
          </Stack>
        </PageIntro>
      </Container>
    </Box>
  );
};

export default NotFoundPage;
