import { Sun } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn(
                'rounded-lg border border-slate-200 bg-slate-50 p-4',
                className,
            )}
            {...props}
        >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#193B5A]">
                <Sun className="size-4 text-[#316D9E]" />
                Light marine theme
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
                The application uses one consistent light theme across maps,
                records, and account settings.
            </p>
        </div>
    );
}
