import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-9 items-center justify-center rounded-lg bg-[#163A5F] text-white shadow-sm">
                <AppLogoIcon className="size-5 fill-current text-white" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="truncate leading-tight font-semibold text-[#163A5F]">
                    FishCageMap
                </span>
                <span className="truncate text-[11px] text-slate-500">
                    Fish Cage Management
                </span>
            </div>
        </>
    );
}
