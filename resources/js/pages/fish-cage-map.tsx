import { Head } from '@inertiajs/react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { FeatureCollection, Geometry, Position } from 'geojson';
import {
    ChevronDown,
    FileText,
    Filter,
    LocateFixed,
    MapPin,
    Search,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    MALALAG_BAY_CENTER,
    MALALAG_BAY_ZOOM,
    MALALAG_COORDINATES_NEEDING_REVIEW,
    MALALAG_OSM_MARITIME_LINES,
    MALALAG_VIEW_BOUNDS,
    MALALAG_WATERS_BOUNDARY,
} from '@/lib/map-location';

type CageStatus =
    | 'Active'
    | 'Pending Verification'
    | 'Inactive'
    | 'Rejected'
    | 'Correction Requested';
type CageSource = 'Registered';

type RegistrationDecision = {
    id: number;
    status: string;
    notes: string | null;
    created_at: string;
    actor?: { name: string } | null;
};

type CageDocument = {
    id: number;
    original_name: string;
    size: number;
    created_at: string;
};

type RegisteredCage = {
    id: number;
    cage_code: string;
    owner_name: string;
    contact: string | null;
    location: string;
    barangay: string;
    latitude: string | number | null;
    longitude: string | number | null;
    cage_type: string;
    species: string;
    dimensions: string | null;
    status: CageStatus;
    registration_date: string;
    updated_at: string;
    registration_decisions?: RegistrationDecision[];
    documents?: CageDocument[];
};

type Cage = {
    recordId: number;
    id: string;
    owner: string;
    contact: string | null;
    location: string;
    barangay: string;
    latitude: number;
    longitude: number;
    cageType: string;
    species: string;
    dimensions: string | null;
    status: CageStatus;
    source: CageSource;
    registrationDate: string;
    updatedAt: string;
    decisions: RegistrationDecision[];
    documents: CageDocument[];
};

const statusStyles: Record<CageStatus, { color: string; label: string }> = {
    Active: { color: '#22c55e', label: 'Active Fish Cage' },
    'Pending Verification': { color: '#f59e0b', label: 'Pending Verification' },
    Inactive: { color: '#ef4444', label: 'Inactive Fish Cage' },
    Rejected: { color: '#94a3b8', label: 'Rejected Registration' },
    'Correction Requested': {
        color: '#0ea5e9',
        label: 'Correction Requested',
    },
};

function pointInRing(latitude: number, longitude: number, ring: Position[]) {
    let inside = false;

    for (
        let index = 0, previous = ring.length - 1;
        index < ring.length;
        previous = index, index += 1
    ) {
        const [currentLongitude, currentLatitude] = ring[index];
        const [previousLongitude, previousLatitude] = ring[previous];
        const crossesLatitude =
            currentLatitude > latitude !== previousLatitude > latitude;

        if (
            crossesLatitude &&
            longitude <
                ((previousLongitude - currentLongitude) *
                    (latitude - currentLatitude)) /
                    (previousLatitude - currentLatitude) +
                    currentLongitude
        ) {
            inside = !inside;
        }
    }

    return inside;
}

function pointInPolygon(
    latitude: number,
    longitude: number,
    rings: Position[][],
) {
    const [outerRing, ...holes] = rings;

    return Boolean(
        outerRing &&
        pointInRing(latitude, longitude, outerRing) &&
        !holes.some((hole) => pointInRing(latitude, longitude, hole)),
    );
}

function pointInGeometry(
    latitude: number,
    longitude: number,
    geometry: Geometry,
): boolean {
    switch (geometry.type) {
        case 'Polygon':
            return pointInPolygon(latitude, longitude, geometry.coordinates);
        case 'MultiPolygon':
            return geometry.coordinates.some((polygon) =>
                pointInPolygon(latitude, longitude, polygon),
            );
        case 'GeometryCollection':
            return geometry.geometries.some((item) =>
                pointInGeometry(latitude, longitude, item),
            );
        default:
            return false;
    }
}

function isWithinWatersBoundary(
    latitude: number,
    longitude: number,
    boundary: FeatureCollection,
) {
    return boundary.features.some(
        (feature) =>
            feature.geometry !== null &&
            pointInGeometry(latitude, longitude, feature.geometry),
    );
}

function isWithinProvisionalView(latitude: number, longitude: number) {
    const [[south, west], [north, east]] = MALALAG_VIEW_BOUNDS;

    return (
        latitude >= south &&
        latitude <= north &&
        longitude >= west &&
        longitude <= east
    );
}

function needsCoordinateReview(cage: Cage) {
    const flaggedCoordinates = MALALAG_COORDINATES_NEEDING_REVIEW[cage.id];

    return (
        flaggedCoordinates !== undefined &&
        cage.latitude === flaggedCoordinates[0] &&
        cage.longitude === flaggedCoordinates[1]
    );
}

function cageIcon(status: CageStatus) {
    const color = statusStyles[status].color;

    return L.divIcon({
        className: 'fish-cage-marker',
        html: `<span style="display:block;width:18px;height:18px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 8px rgba(38,52,69,.35)"></span>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
    });
}

function popupContent(cage: Cage, onViewDetails: () => void): HTMLElement {
    const container = document.createElement('div');
    container.style.minWidth = '210px';
    container.style.color = '#344256';

    const title = document.createElement('div');
    title.textContent = cage.id;
    title.style.cssText = 'font-weight:700;margin-bottom:6px';
    container.append(title);

    const details = document.createElement('div');
    details.style.cssText = 'font-size:12px;line-height:1.55';
    [
        ['Owner', cage.owner],
        ['Location', cage.location],
        [
            'Coordinates',
            `${cage.latitude.toFixed(4)}, ${cage.longitude.toFixed(4)}`,
        ],
        ['Status', cage.status],
    ].forEach(([label, value]) => {
        const row = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = `${label}: `;
        row.append(strong, document.createTextNode(value));
        details.append(row);
    });
    container.append(details);

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'View complete cage information';
    button.style.cssText =
        'margin-top:8px;border:0;border-radius:6px;background:#193B5A;color:white;padding:7px 9px;font-size:12px;cursor:pointer';
    button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        onViewDetails();
    });
    container.append(button);

    return container;
}

export default function FishCageMap({
    cages: registeredCages,
    missingCoordinates,
    canUpdateCoordinates,
}: {
    cages: RegisteredCage[];
    missingCoordinates: number;
    canUpdateCoordinates: boolean;
}) {
    const mapElement = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markersRef = useRef<L.Marker[]>([]);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<CageStatus | 'All'>('All');
    const [barangay, setBarangay] = useState('All Barangays');
    const [showRegistered, setShowRegistered] = useState(true);
    const [selected, setSelected] = useState<Cage | null>(null);
    const [detailsCage, setDetailsCage] = useState<Cage | null>(null);

    const cages = useMemo(
        () =>
            registeredCages.flatMap((cage) => {
                const latitude = Number(cage.latitude);
                const longitude = Number(cage.longitude);
                if (
                    cage.latitude === null ||
                    cage.longitude === null ||
                    (typeof cage.latitude === 'string' &&
                        cage.latitude.trim() === '') ||
                    (typeof cage.longitude === 'string' &&
                        cage.longitude.trim() === '') ||
                    !Number.isFinite(latitude) ||
                    !Number.isFinite(longitude) ||
                    latitude < -90 ||
                    latitude > 90 ||
                    longitude < -180 ||
                    longitude > 180
                ) {
                    return [];
                }

                return [
                    {
                        id: cage.cage_code,
                        recordId: cage.id,
                        owner: cage.owner_name,
                        contact: cage.contact,
                        location: cage.location,
                        barangay: cage.barangay,
                        latitude,
                        longitude,
                        cageType: cage.cage_type,
                        species: cage.species,
                        dimensions: cage.dimensions,
                        status: cage.status,
                        source: 'Registered' as const,
                        registrationDate: cage.registration_date.slice(0, 10),
                        updatedAt: cage.updated_at.slice(0, 10),
                        decisions: cage.registration_decisions ?? [],
                        documents: cage.documents ?? [],
                    },
                ];
            }),
        [registeredCages],
    );

    const mapCages = useMemo(() => {
        const boundary = MALALAG_WATERS_BOUNDARY;

        return cages.filter((cage) => {
            const withinArea = boundary
                ? isWithinWatersBoundary(
                      cage.latitude,
                      cage.longitude,
                      boundary,
                  )
                : isWithinProvisionalView(cage.latitude, cage.longitude);

            return withinArea && !needsCoordinateReview(cage);
        });
    }, [cages]);
    const outOfAreaCount = useMemo(
        () =>
            cages.filter((cage) =>
                MALALAG_WATERS_BOUNDARY
                    ? !isWithinWatersBoundary(
                          cage.latitude,
                          cage.longitude,
                          MALALAG_WATERS_BOUNDARY,
                      )
                    : !isWithinProvisionalView(cage.latitude, cage.longitude),
            ).length,
        [cages],
    );
    const reviewCages = useMemo(
        () => cages.filter(needsCoordinateReview),
        [cages],
    );

    const filteredCages = useMemo(
        () =>
            mapCages.filter((cage) => {
                const matchesSearch =
                    cage.id.toLowerCase().includes(search.toLowerCase()) ||
                    cage.owner.toLowerCase().includes(search.toLowerCase());
                const matchesStatus =
                    status === 'All' || cage.status === status;
                const matchesBarangay =
                    barangay === 'All Barangays' || cage.barangay === barangay;
                const matchesSource =
                    cage.source === 'Registered' && showRegistered;

                return (
                    matchesSearch &&
                    matchesStatus &&
                    matchesBarangay &&
                    matchesSource
                );
            }),
        [barangay, mapCages, search, showRegistered, status],
    );
    const barangays = useMemo(
        () => [...new Set(mapCages.map((cage) => cage.barangay))].sort(),
        [mapCages],
    );

    useEffect(() => {
        if (!mapElement.current || mapRef.current) return;

        const osmMaritimeUnderlay = L.geoJSON(MALALAG_OSM_MARITIME_LINES, {
            style: {
                color: '#ffffff',
                weight: 5,
                opacity: 0.95,
            },
            interactive: false,
        });
        const osmMaritimeLines = L.geoJSON(MALALAG_OSM_MARITIME_LINES, {
            style: {
                color: '#0f766e',
                weight: 2.5,
                dashArray: '7 6',
                opacity: 0.95,
            },
            interactive: false,
        });
        const officialBoundary = MALALAG_WATERS_BOUNDARY
            ? L.geoJSON(MALALAG_WATERS_BOUNDARY, {
                  style: {
                      color: '#16827F',
                      weight: 2,
                      fillColor: '#20A39E',
                      fillOpacity: 0.06,
                  },
              })
            : null;
        const boundaryBounds = officialBoundary?.getBounds();
        const focusBounds =
            boundaryBounds?.isValid() === true
                ? boundaryBounds
                : osmMaritimeLines.getBounds();
        const map = L.map(mapElement.current, {
            zoomControl: true,
            scrollWheelZoom: true,
            minZoom: 13,
            maxBounds: focusBounds.pad(0.3),
            maxBoundsViscosity: 1,
        });
        map.fitBounds(focusBounds, { maxZoom: 14 });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution:
                '&copy; OpenStreetMap contributors; <a href="https://www.openstreetmap.org/relation/12852978">Malalag boundary relation</a>',
            maxZoom: 19,
        }).addTo(map);

        if (officialBoundary) {
            officialBoundary.addTo(map);
        } else {
            osmMaritimeUnderlay.addTo(map);
            osmMaritimeLines.addTo(map);
        }

        mapRef.current = map;
        const resizeObserver = new ResizeObserver(() => {
            map.invalidateSize({ pan: true, animate: false });
        });
        resizeObserver.observe(mapElement.current);

        return () => {
            resizeObserver.disconnect();
            map.remove();
            mapRef.current = null;
        };
    }, []);

    useEffect(() => {
        setSelected((current) =>
            current && filteredCages.some((cage) => cage.id === current.id)
                ? current
                : (filteredCages[0] ?? null),
        );
    }, [filteredCages]);

    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;

        markersRef.current.forEach((marker) => marker.remove());
        markersRef.current = [];

        filteredCages.forEach((cage) => {
            const marker = L.marker([cage.latitude, cage.longitude], {
                icon: cageIcon(cage.status),
            });

            marker.bindPopup(
                popupContent(cage, () => {
                    setSelected(cage);
                    setDetailsCage(cage);
                }),
            );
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
        const bounds = L.latLngBounds(
            mapCages.map((cage) => L.latLng(cage.latitude, cage.longitude)),
        );
        if (bounds.isValid()) {
            mapRef.current?.fitBounds(bounds.pad(0.1), { maxZoom: 14 });
        } else {
            const maritimeBounds = MALALAG_WATERS_BOUNDARY
                ? L.geoJSON(MALALAG_WATERS_BOUNDARY).getBounds()
                : L.geoJSON(MALALAG_OSM_MARITIME_LINES).getBounds();
            if (maritimeBounds.isValid()) {
                mapRef.current?.fitBounds(maritimeBounds.pad(0.1), {
                    maxZoom: 14,
                });
            } else {
                mapRef.current?.setView(MALALAG_BAY_CENTER, MALALAG_BAY_ZOOM);
            }
        }
    };

    return (
        <>
            <Head title="Fish Cage Map" />
            <Dialog
                open={detailsCage !== null}
                onOpenChange={(open) => {
                    if (!open) setDetailsCage(null);
                }}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                    {detailsCage && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="text-[#344256]">
                                    {detailsCage.id}
                                </DialogTitle>
                                <DialogDescription>
                                    Complete, read-only fish cage record
                                    information.
                                </DialogDescription>
                            </DialogHeader>

                            <dl className="grid gap-x-6 gap-y-4 border-y border-slate-100 py-5 sm:grid-cols-2">
                                {[
                                    ['Owner', detailsCage.owner],
                                    [
                                        'Contact information',
                                        detailsCage.contact,
                                    ],
                                    ['Barangay', detailsCage.barangay],
                                    ['Specific location', detailsCage.location],
                                    [
                                        'Latitude',
                                        detailsCage.latitude.toFixed(7),
                                    ],
                                    [
                                        'Longitude',
                                        detailsCage.longitude.toFixed(7),
                                    ],
                                    ['Cage type', detailsCage.cageType],
                                    ['Fish species', detailsCage.species],
                                    ['Cage dimensions', detailsCage.dimensions],
                                    [
                                        'Registration date',
                                        detailsCage.registrationDate,
                                    ],
                                    ['Registration status', detailsCage.status],
                                    [
                                        'Last record update',
                                        detailsCage.updatedAt,
                                    ],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <dt className="text-xs font-medium text-slate-500">
                                            {label}
                                        </dt>
                                        <dd className="mt-1 text-sm break-words text-[#344256]">
                                            {value || 'Not recorded'}
                                        </dd>
                                    </div>
                                ))}
                            </dl>

                            <section>
                                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#344256]">
                                    <FileText className="size-4 text-[#316D9E]" />
                                    Supporting documents
                                </h3>
                                {detailsCage.documents.length > 0 ? (
                                    <ul className="mt-2 space-y-2">
                                        {detailsCage.documents.map(
                                            (document) => (
                                                <li key={document.id}>
                                                    <a
                                                        href={`/fish-cage-documents/${document.id}`}
                                                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#316D9E] hover:bg-slate-50"
                                                    >
                                                        <span className="break-all">
                                                            {
                                                                document.original_name
                                                            }
                                                        </span>
                                                        <span className="shrink-0 text-xs text-slate-500">
                                                            {Math.ceil(
                                                                document.size /
                                                                    1024,
                                                            )}{' '}
                                                            KB
                                                        </span>
                                                    </a>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                ) : (
                                    <p className="mt-2 text-sm text-slate-500">
                                        No supporting documents uploaded.
                                    </p>
                                )}
                            </section>

                            <section>
                                <h3 className="text-sm font-semibold text-[#344256]">
                                    Registration history
                                </h3>
                                {detailsCage.decisions.length > 0 ? (
                                    <ol className="mt-2 space-y-2">
                                        {detailsCage.decisions.map(
                                            (decision) => (
                                                <li
                                                    key={decision.id}
                                                    className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                                                >
                                                    <div className="flex flex-wrap justify-between gap-2 text-xs">
                                                        <span className="font-semibold text-[#344256]">
                                                            {decision.status}
                                                        </span>
                                                        <span className="text-slate-500">
                                                            {decision.created_at.slice(
                                                                0,
                                                                10,
                                                            )}
                                                            {decision.actor
                                                                ?.name
                                                                ? ` · ${decision.actor.name}`
                                                                : ''}
                                                        </span>
                                                    </div>
                                                    {decision.notes && (
                                                        <p className="mt-1 text-sm whitespace-pre-wrap text-slate-600">
                                                            {decision.notes}
                                                        </p>
                                                    )}
                                                </li>
                                            ),
                                        )}
                                    </ol>
                                ) : (
                                    <p className="mt-2 text-sm text-slate-500">
                                        No workflow decisions recorded.
                                    </p>
                                )}
                            </section>
                        </>
                    )}
                </DialogContent>
            </Dialog>
            <div className="flex min-h-full flex-col gap-4 bg-[#F3F6FA] p-4 md:p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                            GIS monitoring
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                            Fish Cage Map
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Malalag Bay fish cage locations
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={showAll}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-[#344256] shadow-sm"
                    >
                        <LocateFixed className="size-4 text-[#316D9E]" />
                        Show all locations
                    </button>
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
                            <div className="relative min-w-[220px] flex-1">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500" />
                                <input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search fish cage ID or owner"
                                    className="h-9 w-full rounded-lg border border-slate-200 pr-3 pl-9 text-sm outline-none focus:border-[#3979B7]"
                                />
                            </div>
                            <label className="relative">
                                <Filter className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500" />
                                <select
                                    value={status}
                                    onChange={(event) =>
                                        setStatus(
                                            event.target.value as
                                                | CageStatus
                                                | 'All',
                                        )
                                    }
                                    className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pr-8 pl-9 text-sm text-slate-600 outline-none"
                                >
                                    <option>All</option>
                                    <option>Active</option>
                                    <option>Pending Verification</option>
                                    <option>Inactive</option>
                                    <option>Rejected</option>
                                </select>
                                <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-slate-500" />
                            </label>
                            <label className="relative">
                                <select
                                    value={barangay}
                                    onChange={(event) =>
                                        setBarangay(event.target.value)
                                    }
                                    className="h-9 appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm text-slate-600 outline-none"
                                >
                                    <option>All Barangays</option>
                                    {barangays.map((item) => (
                                        <option key={item}>{item}</option>
                                    ))}
                                </select>
                                <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-slate-500" />
                            </label>
                        </div>

                        <div className="relative h-[min(70vh,560px)] min-h-[360px]">
                            <div
                                ref={mapElement}
                                className="absolute inset-0 z-0"
                            />
                            <p className="absolute top-4 right-4 z-[500] max-w-[min(85%,24rem)] rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-[11px] leading-relaxed text-slate-600 shadow">
                                {MALALAG_WATERS_BOUNDARY
                                    ? 'Authorized municipal waters boundary'
                                    : 'OSM maritime administrative lines — illustrative only, not an official municipal-waters boundary'}
                            </p>
                            <div className="absolute bottom-4 left-4 z-[500] rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
                                <p className="mb-2 text-xs font-semibold text-[#344256]">
                                    Map Legend
                                </p>
                                <div className="grid gap-1.5 text-[11px] text-slate-600">
                                    <div className="flex items-center gap-2">
                                        <span className="w-4 border-t-2 border-dashed border-teal-700" />
                                        OSM maritime lines (illustrative)
                                    </div>
                                    {(
                                        Object.keys(
                                            statusStyles,
                                        ) as CageStatus[]
                                    ).map((item) => (
                                        <div
                                            key={item}
                                            className="flex items-center gap-2"
                                        >
                                            <span
                                                className="size-3 rounded-full border-2 border-white shadow"
                                                style={{
                                                    backgroundColor:
                                                        statusStyles[item]
                                                            .color,
                                                }}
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
                            <h2 className="font-semibold text-[#344256]">
                                Map Layers
                            </h2>
                            <div className="mt-3 space-y-3 text-sm text-slate-600">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={showRegistered}
                                        onChange={(event) =>
                                            setShowRegistered(
                                                event.target.checked,
                                            )
                                        }
                                        className="size-4 accent-[#193B5A]"
                                    />
                                    Registered cages
                                </label>
                                {missingCoordinates > 0 && (
                                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                                        {missingCoordinates} authorized
                                        record(s) have missing coordinates and
                                        are not shown.
                                    </p>
                                )}
                                {mapCages.length < cages.length && (
                                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">
                                        {outOfAreaCount > 0 && (
                                            <>
                                                {outOfAreaCount} coordinate
                                                record(s) are outside the{' '}
                                                {MALALAG_WATERS_BOUNDARY
                                                    ? 'configured waters boundary'
                                                    : 'provisional Malalag viewing area'}
                                                .{' '}
                                            </>
                                        )}
                                        {reviewCages.length > 0 && (
                                            <>
                                                Verify the GPS location for{' '}
                                                {reviewCages
                                                    .map((cage) => cage.id)
                                                    .join(', ')}
                                                .
                                            </>
                                        )}{' '}
                                        These records remain in the registry;
                                        only their map markers are hidden.
                                    </p>
                                )}
                                {canUpdateCoordinates && (
                                    <a
                                        href="/fish-cage-registry"
                                        className="inline-flex text-xs font-semibold text-[#316D9E] hover:underline"
                                    >
                                        Add or update coordinates in the
                                        registry
                                    </a>
                                )}
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                            <div className="flex items-center gap-2">
                                <MapPin className="size-4 text-[#316D9E]" />
                                <h2 className="font-semibold text-[#344256]">
                                    Selected Cage
                                </h2>
                            </div>
                            {selected ? (
                                <div className="mt-4 space-y-3 text-xs">
                                    <div>
                                        <p className="text-slate-500">
                                            Fish Cage ID
                                        </p>
                                        <p className="mt-0.5 font-semibold text-[#344256]">
                                            {selected.id}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Owner</p>
                                        <p className="mt-0.5 text-slate-700">
                                            {selected.owner}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">
                                            Location
                                        </p>
                                        <p className="mt-0.5 text-slate-700">
                                            {selected.location}
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <p className="text-slate-500">
                                                Latitude
                                            </p>
                                            <p className="mt-0.5 text-slate-700">
                                                {selected.latitude.toFixed(4)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-slate-500">
                                                Longitude
                                            </p>
                                            <p className="mt-0.5 text-slate-700">
                                                {selected.longitude.toFixed(4)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <p className="text-slate-500">
                                                Cage Type
                                            </p>
                                            <p className="mt-0.5 text-slate-700">
                                                {selected.cageType}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-slate-500">
                                                Fish Species
                                            </p>
                                            <p className="mt-0.5 text-slate-700">
                                                {selected.species}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">
                                            Registration Status
                                        </p>
                                        <p className="mt-0.5 font-medium text-slate-700">
                                            {selected.status}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">
                                            Registration Date
                                        </p>
                                        <p className="mt-0.5 text-slate-700">
                                            {selected.registrationDate}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <p className="mt-4 text-sm text-slate-500">
                                    No geocoded cages match the selected
                                    filters.
                                </p>
                            )}
                        </div>

                        <p className="text-[11px] leading-relaxed text-slate-500">
                            {filteredCages.length} of {mapCages.length}{' '}
                            registered markers displayed.
                        </p>
                    </aside>
                </div>
            </div>
        </>
    );
}
