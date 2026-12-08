import { Head } from '@inertiajs/react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
    ChevronDown,
    Filter,
    LocateFixed,
    MapPin,
    Search,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

type CageStatus = 'Active' | 'Pending Verification' | 'Inactive' | 'Removed';
type CageSource = 'Registered' | 'Detected';

type Cage = {
    id: string;
    owner: string;
    location: string;
    barangay: string;
    latitude: number;
    longitude: number;
    cageType: string;
    species: string;
    status: CageStatus;
    source: CageSource;
    lastInspection: string;
};

const cages: Cage[] = [
    { id: 'FC-2026-0248', owner: 'Juan Dela Cruz', location: 'Malalag Bay Zone A', barangay: 'Malalag Proper', latitude: 6.5948, longitude: 125.4026, cageType: 'Floating Rectangular', species: 'Milkfish', status: 'Active', source: 'Registered', lastInspection: '2026-11-28' },
    { id: 'FC-2026-0241', owner: 'Maria Santos', location: 'Coastal Marker 3', barangay: 'Lapu-lapu', latitude: 6.6012, longitude: 125.4094, cageType: 'Circular HDPE', species: 'Tilapia', status: 'Pending Verification', source: 'Registered', lastInspection: '2026-11-22' },
    { id: 'FC-2026-0236', owner: 'Pedro Ramirez', location: 'Bucana Coastal Zone', barangay: 'Bucana', latitude: 6.5869, longitude: 125.3971, cageType: 'Floating Rectangular', species: 'Milkfish', status: 'Inactive', source: 'Registered', lastInspection: '2026-10-30' },
    { id: 'FC-2026-0227', owner: 'Ana Villanueva', location: 'Pitu Bay Zone', barangay: 'Pitu', latitude: 6.6105, longitude: 125.3942, cageType: 'Square Net Pen', species: 'Grouper', status: 'Active', source: 'Registered', lastInspection: '2026-12-01' },
    { id: 'DET-2026-004', owner: 'Unassigned', location: 'Malalag Bay Detection', barangay: 'Malalag Proper', latitude: 6.5891, longitude: 125.4128, cageType: 'Detected Cage', species: 'Unknown', status: 'Pending Verification', source: 'Detected', lastInspection: 'Not inspected' },
    { id: 'DET-2026-007', owner: 'Unassigned', location: 'Coastal Detection Area', barangay: 'Lapu-lapu', latitude: 6.6071, longitude: 125.4162, cageType: 'Detected Cage', species: 'Unknown', status: 'Removed', source: 'Detected', lastInspection: 'Not inspected' },
];

const statusStyles: Record<CageStatus, { color: string; label: string }> = {
    Active: { color: '#22c55e', label: 'Active Fish Cage' },
    'Pending Verification': { color: '#f59e0b', label: 'Pending Verification' },
    Inactive: { color: '#ef4444', label: 'Inactive Fish Cage' },
    Removed: { color: '#94a3b8', label: 'Removed or Archived' },
};

function cageIcon(status: CageStatus) {
    const color = statusStyles[status].color;

    return L.divIcon({
        className: 'fish-cage-marker',
        html: `<span style="display:block;width:18px;height:18px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 8px rgba(38,52,69,.35)"></span>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
    });
}

export default function FishCageMap() {
    const mapElement = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markersRef = useRef<L.Marker[]>([]);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<CageStatus | 'All'>('All');
    const [barangay, setBarangay] = useState('All Barangays');
    const [showRegistered, setShowRegistered] = useState(true);
    const [showDetected, setShowDetected] = useState(true);
    const [selected, setSelected] = useState<Cage>(cages[0]);

    const filteredCages = useMemo(() => cages.filter((cage) => {
        const matchesSearch = cage.id.toLowerCase().includes(search.toLowerCase())
            || cage.owner.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = status === 'All' || cage.status === status;
        const matchesBarangay = barangay === 'All Barangays' || cage.barangay === barangay;
        const matchesSource = cage.source === 'Registered' ? showRegistered : showDetected;

        return matchesSearch && matchesStatus && matchesBarangay && matchesSource;
    }), [barangay, search, showDetected, showRegistered, status]);

    useEffect(() => {
        if (!mapElement.current || mapRef.current) return;

        const map = L.map(mapElement.current, {
            zoomControl: true,
            scrollWheelZoom: true,
        }).setView([6.598, 125.403], 13);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
        }).addTo(map);

        mapRef.current = map;

        return () => {
            map.remove();
            mapRef.current = null;
        };
    }, []);

    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;

        markersRef.current.forEach((marker) => marker.remove());
        markersRef.current = [];

        filteredCages.forEach((cage) => {
            const marker = L.marker([cage.latitude, cage.longitude], {
                icon: cageIcon(cage.status),
            });

            marker.bindPopup(`
                <div style="min-width:210px;color:#263445">
                    <div style="font-weight:700;margin-bottom:6px">${cage.id}</div>
                    <div style="font-size:12px;line-height:1.55">
                        <strong>Owner:</strong> ${cage.owner}<br />
                        <strong>Location:</strong> ${cage.location}<br />
                        <strong>Coordinates:</strong> ${cage.latitude.toFixed(4)}, ${cage.longitude.toFixed(4)}<br />
                        <strong>Status:</strong> ${cage.status}
                    </div>
                    <button id="details-${cage.id}" style="margin-top:8px;border:0;border-radius:6px;background:#163A5F;color:white;padding:7px 9px;font-size:12px;cursor:pointer">
                        View complete cage information
                    </button>
                </div>
            `);
            marker.on('popupopen', () => {
                const button = document.getElementById(`details-${cage.id}`);
                button?.addEventListener('click', () => setSelected(cage), { once: true });
            });
            marker.on('click', () => setSelected(cage));
            marker.addTo(map);
            markersRef.current.push(marker);
        });
    }, [filteredCages]);

    const showAll = () => {
        setSearch('');
        setStatus('All');
        setBarangay('All Barangays');
        setShowRegistered(true);
        setShowDetected(true);
        mapRef.current?.setView([6.598, 125.403], 13);
    };

    return (
        <>
            <Head title="Fish Cage Map" />
            <div className="flex min-h-full flex-col gap-4 bg-[#F5F7FA] p-4 md:p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2878A5]">
                            GIS monitoring
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#263445]">
                            Fish Cage Map
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Prototype locations — not verified municipal records
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={showAll}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-[#263445] shadow-sm"
                    >
                        <LocateFixed className="size-4 text-[#2878A5]" />
                        Show all locations
                    </button>
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
                            <div className="relative min-w-[220px] flex-1">
                                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search fish cage ID or owner"
                                    className="h-9 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-[#2878A5]"
                                />
                            </div>
                            <label className="relative">
                                <Filter className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                <select
                                    value={status}
                                    onChange={(event) => setStatus(event.target.value as CageStatus | 'All')}
                                    className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-9 pr-8 text-sm text-slate-600 outline-none"
                                >
                                    <option>All</option>
                                    <option>Active</option>
                                    <option>Pending Verification</option>
                                    <option>Inactive</option>
                                    <option>Removed</option>
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-3 -translate-y-1/2 text-slate-400" />
                            </label>
                            <label className="relative">
                                <select
                                    value={barangay}
                                    onChange={(event) => setBarangay(event.target.value)}
                                    className="h-9 appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm text-slate-600 outline-none"
                                >
                                    <option>All Barangays</option>
                                    <option>Malalag Proper</option>
                                    <option>Lapu-lapu</option>
                                    <option>Bucana</option>
                                    <option>Pitu</option>
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-3 -translate-y-1/2 text-slate-400" />
                            </label>
                        </div>

                        <div className="relative h-[560px]">
                            <div ref={mapElement} className="absolute inset-0 z-0" />
                            <div className="absolute bottom-4 left-4 z-[500] rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
                                <p className="mb-2 text-xs font-semibold text-[#263445]">Map Legend</p>
                                <div className="grid gap-1.5 text-[11px] text-slate-600">
                                    {(Object.keys(statusStyles) as CageStatus[]).map((item) => (
                                        <div key={item} className="flex items-center gap-2">
                                            <span
                                                className="size-3 rounded-full border-2 border-white shadow"
                                                style={{ backgroundColor: statusStyles[item].color }}
                                            />
                                            {statusStyles[item].label}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <aside className="space-y-4">
                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                            <h2 className="font-semibold text-[#263445]">Map Layers</h2>
                            <div className="mt-3 space-y-3 text-sm text-slate-600">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={showRegistered}
                                        onChange={(event) => setShowRegistered(event.target.checked)}
                                        className="size-4 accent-[#163A5F]"
                                    />
                                    Registered cages
                                </label>
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={showDetected}
                                        onChange={(event) => setShowDetected(event.target.checked)}
                                        className="size-4 accent-[#20A39E]"
                                    />
                                    Detected cages
                                </label>
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                            <div className="flex items-center gap-2">
                                <MapPin className="size-4 text-[#2878A5]" />
                                <h2 className="font-semibold text-[#263445]">Selected Cage</h2>
                            </div>
                            <div className="mt-4 space-y-3 text-xs">
                                <div>
                                    <p className="text-slate-400">Fish Cage ID</p>
                                    <p className="mt-0.5 font-semibold text-[#263445]">{selected.id}</p>
                                </div>
                                <div>
                                    <p className="text-slate-400">Owner</p>
                                    <p className="mt-0.5 text-slate-700">{selected.owner}</p>
                                </div>
                                <div>
                                    <p className="text-slate-400">Location</p>
                                    <p className="mt-0.5 text-slate-700">{selected.location}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-slate-400">Latitude</p>
                                        <p className="mt-0.5 text-slate-700">{selected.latitude.toFixed(4)}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-400">Longitude</p>
                                        <p className="mt-0.5 text-slate-700">{selected.longitude.toFixed(4)}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-slate-400">Cage Type</p>
                                        <p className="mt-0.5 text-slate-700">{selected.cageType}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-400">Fish Species</p>
                                        <p className="mt-0.5 text-slate-700">{selected.species}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-slate-400">Registration Status</p>
                                    <p className="mt-0.5 font-medium text-slate-700">{selected.status}</p>
                                </div>
                                <div>
                                    <p className="text-slate-400">Last Inspection</p>
                                    <p className="mt-0.5 text-slate-700">{selected.lastInspection}</p>
                                </div>
                            </div>
                        </div>

                        <p className="text-[11px] leading-relaxed text-slate-400">
                            {filteredCages.length} of {cages.length} prototype markers displayed.
                        </p>
                    </aside>
                </div>
            </div>
        </>
    );
}
