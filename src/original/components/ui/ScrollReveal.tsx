import type { ReactNode } from 'react';
export function ScrollReveal({children,delay=0,className=''}:{children:ReactNode;delay?:0|1|2|3|4;threshold?:number;className?:string}) {return <div className={`scroll-reveal scroll-reveal-delay-${delay} ${className}`}>{children}</div>}
