/**
 * Optical left edge for large headings.
 *
 * In Geist, letters that open with a straight stem (L, F, P, R…) carry a left
 * side bearing of about 0.08em. At heading sizes that puts the stem visibly
 * right of the body text below, which shares the same box edge. Such headings
 * get `optical-edge` (index.css), a pull of 0.07em, so ink lines up with ink.
 * Round and diagonal letters (O, A, T, J…) already sit close to the edge and
 * are left alone.
 */
const STEM_START = /^[BDEFHIKLMNPRÉÈÊËÍÌÎÏbhiklmnpru]/;

export const opticalEdge = (text) =>
  (typeof text === 'string' && STEM_START.test(text.trimStart()) ? 'optical-edge' : undefined);
