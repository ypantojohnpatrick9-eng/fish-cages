import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGSVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <g
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path
                    d="M5 5.5h30v24H5zM12.5 5.5v24m7.5-24v5m7.5-5v24M5 13.5h30m-30 8h30"
                    strokeWidth="1.25"
                    opacity=".32"
                />
                <path
                    d="M7.5 16.3c5.1-5.1 12.8-5.7 19.1-1.6l6.4-3.6-1.4 7 1.4 7-6.4-3.6c-6.3 4.1-14 3.5-19.1-1.6L3.8 23l1.2-4.9-1.2-4.9 3.7 3.1Z"
                    fill="currentColor"
                    strokeWidth="1.15"
                />
                <circle cx="23.4" cy="17.8" r="1" fill="none" strokeWidth="1.2" />
                <path d="M4 33c3-2 5-2 8 0s5 2 8 0 5-2 8 0 5 2 8 0" strokeWidth="1.8" />
                <path d="M7 37c2.4-1.5 4-1.5 6.4 0s4 1.5 6.6 0 4-1.5 6.6 0 4 1.5 6.4 0" strokeWidth="1.5" opacity=".8" />
            </g>
        </svg>
    );
}
