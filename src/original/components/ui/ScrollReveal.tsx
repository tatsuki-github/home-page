import type { ReactNode } from 'react';
export function ScrollReveal({children,className=''}:{children:ReactNode;delay?:0|1|2|3|4;threshold?:number;className?:string}) {return <div className={className}>{children}</div>}
