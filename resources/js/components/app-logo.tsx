import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-9 items-center justify-center rounded-lg bg-[#E5EDF5] text-[#193B5A] shadow-sm">
                <AppLogoIcon className="size-5 fill-current text-[#193B5A]" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="truncate leading-tight font-semibold text-[#F3F6FA]">
                    FishCageMap
                </span>
                <span className="truncate text-[11px] text-slate-200">
                    Fish Cage Management
                </span>
            </div>
        </>
    );
}
