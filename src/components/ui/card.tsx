import * as React from 'react';
import { clsx as cn } from 'clsx';
const Card=React.forwardRef<HTMLDivElement,React.HTMLAttributes<HTMLDivElement>>(({className,...props},ref)=><div ref={ref} className={cn('rounded-lg bg-card text-card-foreground',className)} {...props}/>);
Card.displayName='Card';
export {Card};
