import { forwardRef, type AnchorHTMLAttributes } from 'react';
const Link=forwardRef<HTMLAnchorElement,AnchorHTMLAttributes<HTMLAnchorElement>>(function Link({children,...props},ref){return <a ref={ref} {...props}>{children}</a>});
export default Link;
