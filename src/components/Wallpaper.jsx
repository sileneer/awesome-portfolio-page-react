// The colour behind everything (see `.wallpaper` in index.css): what every
// clear glass control on the page bends. Over it, from `lg` up, the page frame:
// two hairlines a little outside the content column, as on a drawing sheet
// (`FrameRule` draws the joints). Fixed, decorative, unfocusable.
const Wallpaper = () => (
  <>
    <div aria-hidden="true" className="wallpaper pointer-events-none fixed inset-0 -z-10" />
    <div aria-hidden="true" className="pointer-events-none fixed inset-y-0 left-1/2 -z-10 hidden w-[min(100%-2.5rem,82rem)] -translate-x-1/2 border-x border-line lg:block" />
  </>
);

export default Wallpaper;
