import { cn } from '../../utils/cn';

// A hairline across the page frame (see `Wallpaper`), with a small ring where
// it meets each frame line: the frame's joints. Decorative.
const marker = 'absolute -top-[5px] hidden size-[9px] rounded-full border border-line bg-bg lg:block';

const FrameRule = ({ className }) => (
  <div aria-hidden="true" className={cn('relative mx-auto w-[min(100%-2.5rem,82rem)] border-t border-line', className)}>
    <span className={cn(marker, '-left-[5px]')} />
    <span className={cn(marker, '-right-[5px]')} />
  </div>
);

export default FrameRule;
