/**
 * GlassCard draws its drop shadow on a span just behind the glass, the same in
 * both themes, so on a dark page it cannot show. Pass CARD_SHADOW in a
 * GlassCard's className to move the shadow onto the card itself (the span is
 * dropped): the library's two soft layers on a light page, a deeper pair that
 * still reads over colour on a dark one. (`!` beats the engine's own
 * `box-shadow: none !important` on a drawn control.)
 */
export const CARD_SHADOW = '[&>span:first-of-type]:hidden !shadow-glass dark:!shadow-glass-dark';

/**
 * The page's one primary action: a large tinted GlassButton in the accent.
 * The glass engine clears a ready control's own background and paints the
 * tint on its canvas; the important fill keeps the accent in the DOM under
 * the canvas too, so the white label never depends on the canvas having drawn
 * (and the glass looks the same over it).
 */
export const PRIMARY = '!bg-accent text-white';
