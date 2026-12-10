import { cn } from '../../utils/cn';

// The page column: one max width and one gutter for every page.
const Container = ({ as: Tag = 'div', className, children, ...rest }) => (
  <Tag className={cn('mx-auto w-full max-w-[76rem] px-5 sm:px-8', className)} {...rest}>{children}</Tag>
);

export default Container;
