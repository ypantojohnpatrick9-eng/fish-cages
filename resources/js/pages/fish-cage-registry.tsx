import { Head, router } from '@inertiajs/react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ChevronDown, Edit3, Eye, Plus, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { MALALAG_BAY_CENTER, MALALAG_BAY_ZOOM } from '@/lib/map-location';

type CageStatus =
    | 'Active'
    | 'Inactive'
    | 'Pending Verification'
    | 'Correction Requested'
    | 'Rejected';

type RegistrationDecision = {
    id: number;
    previous_status: string | null;
    status: string;
    notes: string | null;
    created_at: string;
    actor?: { name: string } | null;
};

type CageDocument = {
    id: number;
    original_name: string;
    mime_type: string;
    size: number;
    created_at: string;
};

type RegistryCage = {
    id: number;
    cage_code: string;
    owner_name: string;
    contact: string | null;
    barangay: string;
    latitude: string | null;
    longitude: string | null;
    cage_type: string;
    species: string;
    dimensions: string | null;
    registration_date: string;
    status: CageStatus;
    registration_decisions?: RegistrationDecision[];
    documents?: CageDocument[];
};

type CageRecord = {
    recordId: number | null;
    id: string;
    owner: string;
    contact: string;
    barangay: string;
    latitude: string;
    longitude: string;
    cageType: string;
    species: string;
    dimensions: string;
    registrationDate: string;
    status: CageStatus;
    decisions: RegistrationDecision[];
    documents: CageDocument[];
};

const DEFAULT_CAGE_TYPES = ['Floating Rectangular', 'Rectangular'];
const DEFAULT_CAGE_DIMENSIONS = ['10m x 10m x 5m'];
const CUSTOM_OPTION = '__custom__';
const OTHER_SPECIES_OPTION = '__other__';

const emptyRecord: CageRecord = {
    recordId: null,
    id: '',
    owner: '',
    contact: '',
    barangay: '',
    latitude: '',
    longitude: '',
    cageType: '',
    species: '',
    dimensions: '',
    registrationDate: '',
    status: 'Pending Verification',
    decisions: [],
    documents: [],
};

function validCoordinatePair(
    latitude: string,
    longitude: string,
): [number, number] | null {
    if (!latitude.trim() || !longitude.trim()) return null;

    const lat = Number(latitude);
    const lng = Number(longitude);
    if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
    ) {
        return null;
    }

    return [lat, lng];
}

function CoordinatePicker({
    records,
    currentRecordId,
    latitude,
    longitude,
    onSelect,
}: {
    records: CageRecord[];
    currentRecordId: number | null;
    latitude: string;
    longitude: string;
    onSelect: (latitude: string, longitude: string) => void;
}) {
    const mapElement = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const selectedMarkerRef = useRef<L.CircleMarker | null>(null);
    const onSelectRef = useRef(onSelect);

    useEffect(() => {
        onSelectRef.current = onSelect;
    }, [onSelect]);

    useEffect(() => {
        if (!mapElement.current) return;

        const map = L.map(mapElement.current, {
            zoomControl: true,
            scrollWheelZoom: true,
        }).setView(MALALAG_BAY_CENTER, MALALAG_BAY_ZOOM);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
        }).addTo(map);

        records.forEach((record) => {
            if (record.recordId === currentRecordId) return;
            const coordinates = validCoordinatePair(
                record.latitude,
                record.longitude,
            );
            if (!coordinates) return;

            L.circleMarker(coordinates, {
                radius: 6,
                color: '#ffffff',
                weight: 2,
                fillColor: '#2878A5',
                fillOpacity: 0.9,
            })
                .bindTooltip(`Existing cage: ${record.id}`, {
                    direction: 'top',
                })
                .addTo(map);
        });

        map.on('click', ({ latlng }) => {
            onSelectRef.current(latlng.lat.toFixed(7), latlng.lng.toFixed(7));
        });
        mapRef.current = map;

        const resizeFrame = requestAnimationFrame(() => map.invalidateSize());

        return () => {
            cancelAnimationFrame(resizeFrame);
            map.remove();
            mapRef.current = null;
            selectedMarkerRef.current = null;
        };
    }, [currentRecordId, records]);

    useEffect(() => {
        const map = mapRef.current;
        const coordinates = validCoordinatePair(latitude, longitude);
        if (!map || !coordinates) {
            selectedMarkerRef.current?.remove();
            selectedMarkerRef.current = null;
            return;
        }

        if (selectedMarkerRef.current) {
            selectedMarkerRef.current.setLatLng(coordinates);
            return;
        }

        selectedMarkerRef.current = L.circleMarker(coordinates, {
            radius: 9,
            color: '#ffffff',
            weight: 3,
            fillColor: '#e11d48',
            fillOpacity: 1,
        })
            .bindTooltip('Selected cage location', {
                direction: 'top',
                permanent: true,
            })
            .addTo(map);
    }, [latitude, longitude]);

    return (
        <div className="mb-5">
            <p className="text-xs font-medium text-slate-600">
                Click the map to set the cage coordinates. Existing cages are
                blue; the selected location is red.
            </p>
            <div
                ref={mapElement}
                aria-label="Select fish cage location on the map"
                className="mt-2 h-64 rounded-lg border border-slate-200"
            />
        </div>
    );
}

function toCageRecord(record: RegistryCage): CageRecord {
    return {
        recordId: record.id,
        id: record.cage_code,
        owner: record.owner_name,
        contact: record.contact ?? '',
        barangay: record.barangay,
        latitude: record.latitude ?? '',
        longitude: record.longitude ?? '',
        cageType: record.cage_type,
        species: record.species,
        dimensions: record.dimensions ?? '',
        registrationDate: record.registration_date.slice(0, 10),
        status: record.status,
        decisions: record.registration_decisions ?? [],
        documents: record.documents ?? [],
    };
}

export default function FishCageRegistry({
    records: registryRecords,
    speciesOptions,
    canCreate,
    canApprove,
}: {
    records: RegistryCage[];
    speciesOptions: string[];
    canCreate: boolean;
    canApprove: boolean;
}) {
    const records = useMemo(
        () => registryRecords.map(toCageRecord),
        [registryRecords],
    );
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<CageStatus | 'All'>('All');
    const [barangay, setBarangay] = useState('All Barangays');
    const [dialogMode, setDialogMode] = useState<
        'create' | 'edit' | 'view' | null
    >(null);
    const [formRecord, setFormRecord] = useState<CageRecord>(emptyRecord);
    const [formError, setFormError] = useState('');
    const [supportingFiles, setSupportingFiles] = useState<File[]>([]);
    const [customCageType, setCustomCageType] = useState(false);
    const [customDimensions, setCustomDimensions] = useState(false);
    const [customSpecies, setCustomSpecies] = useState(false);

    const filteredRecords = useMemo(
        () =>
            records.filter((record) => {
                const matchesSearch =
                    record.id.toLowerCase().includes(search.toLowerCase()) ||
                    record.owner.toLowerCase().includes(search.toLowerCase());
                const matchesStatus =
                    status === 'All' || record.status === status;
                const matchesBarangay =
                    barangay === 'All Barangays' ||
                    record.barangay === barangay;
                return matchesSearch && matchesStatus && matchesBarangay;
            }),
        [barangay, records, search, status],
    );
    const barangays = useMemo(
        () => [...new Set(records.map((record) => record.barangay))].sort(),
        [records],
    );
    const cageTypeChoices = useMemo(
        () =>
            [
                ...new Set([
                    ...DEFAULT_CAGE_TYPES,
                    ...records.map((record) => record.cageType.trim()),
                ]),
            ]
                .filter(Boolean)
                .sort(),
        [records],
    );
    const dimensionChoices = useMemo(
        () =>
            [
                ...new Set([
                    ...DEFAULT_CAGE_DIMENSIONS,
                    ...records.map((record) => record.dimensions.trim()),
                ]),
            ]
                .filter(Boolean)
                .sort(),
        [records],
    );

    const openCreate = () => {
        const year = new Date().getFullYear();
        setFormRecord({
            ...emptyRecord,
            id: `FC-${year}-${String(records.length + 249).padStart(4, '0')}`,
            registrationDate: new Date().toISOString().slice(0, 10),
        });
        setCustomCageType(false);
        setCustomDimensions(false);
        setCustomSpecies(false);
        setSupportingFiles([]);
        setFormError('');
        setDialogMode('create');
    };

    const openRecord = (record: CageRecord, mode: 'edit' | 'view') => {
        setFormRecord({ ...record });
        setCustomCageType(!cageTypeChoices.includes(record.cageType));
        setCustomDimensions(
            Boolean(record.dimensions) &&
                !dimensionChoices.includes(record.dimensions),
        );
        setCustomSpecies(!speciesOptions.includes(record.species));
        setSupportingFiles([]);
        setFormError('');
        setDialogMode(mode);
    };

    const submitForm = (event: FormEvent) => {
        event.preventDefault();
        const requiredFields = [
            formRecord.id,
            formRecord.owner,
            formRecord.contact,
            formRecord.barangay,
            formRecord.latitude,
            formRecord.longitude,
            formRecord.cageType,
            formRecord.species,
            formRecord.registrationDate,
        ];

        if (requiredFields.some((value) => !value.trim())) {
            setFormError('Complete all required registration fields.');
            return;
        }

        if (
            !window.confirm(
                dialogMode === 'edit'
                    ? 'Save changes to this fish cage record?'
                    : 'Submit this fish cage registration?',
            )
        ) {
            return;
        }

        const payload =
            dialogMode === 'create'
                ? (() => {
                      const formData = new FormData();
                      formData.append('cage_code', formRecord.id);
                      formData.append('owner_name', formRecord.owner);
                      formData.append('contact', formRecord.contact);
                      formData.append('barangay', formRecord.barangay);
                      formData.append('latitude', formRecord.latitude);
                      formData.append('longitude', formRecord.longitude);
                      formData.append('cage_type', formRecord.cageType);
                      formData.append(
                          'species',
                          customSpecies
                              ? OTHER_SPECIES_OPTION
                              : formRecord.species,
                      );
                      if (customSpecies) {
                          formData.append('custom_species', formRecord.species);
                      }
                      formData.append('dimensions', formRecord.dimensions);
                      formData.append(
                          'registration_date',
                          formRecord.registrationDate,
                      );
                      supportingFiles.forEach((file) =>
                          formData.append('supporting_documents[]', file),
                      );
                      return formData;
                  })()
                : {
                      cage_code: formRecord.id,
                      owner_name: formRecord.owner,
                      contact: formRecord.contact || null,
                      barangay: formRecord.barangay,
                      latitude: formRecord.latitude,
                      longitude: formRecord.longitude,
                      cage_type: formRecord.cageType,
                      species: customSpecies
                          ? OTHER_SPECIES_OPTION
                          : formRecord.species,
                      ...(customSpecies
                          ? { custom_species: formRecord.species }
                          : {}),
                      dimensions: formRecord.dimensions || null,
                      registration_date: formRecord.registrationDate,
                  };
        const options = {
            preserveScroll: true,
            onSuccess: () => setDialogMode(null),
            onError: (errors: Record<string, string>) => {
                setFormError(
                    Object.values(errors)[0] ??
                        'The fish cage could not be saved.',
                );
            },
        };

        if (dialogMode === 'edit' && formRecord.recordId !== null) {
            router.patch(
                `/fish-cages/${formRecord.recordId}`,
                payload,
                options,
            );
        } else {
            router.post('/fish-cages', payload, options);
        }
    };

    const updateStatus = (record: CageRecord, nextStatus: CageStatus) => {
        if (record.recordId === null || nextStatus === 'Pending Verification')
            return;
        if (!window.confirm(`Change ${record.id} status to ${nextStatus}?`))
            return;
        const needsNotes =
            nextStatus === 'Rejected' || nextStatus === 'Correction Requested';
        const notes = needsNotes
            ? window.prompt(
                  nextStatus === 'Correction Requested'
                      ? 'Describe the corrections the owner must make.'
                      : 'Provide a brief rejection reason.',
              )
            : null;
        if (needsNotes && !notes?.trim()) return;
        router.post(
            `/fish-cages/${record.recordId}/approve`,
            { status: nextStatus, notes: notes?.trim() || null },
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <>
            <Head title="Fish Cage Registry" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                            Registration management
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                            Fish Cage Registry
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Registered fish cage records
                        </p>
                    </div>
                    {canCreate && (
                        <button
                            type="button"
                            onClick={openCreate}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white shadow-sm"
                        >
                            <Plus className="size-4" />
                            Register Fish Cage
                        </button>
                    )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                    <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-4">
                        <div className="relative min-w-[220px] flex-1">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500" />
                            <input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search cage ID or owner"
                                className="h-10 w-full rounded-lg border border-slate-200 pr-3 pl-9 text-sm outline-none focus:border-[#3979B7]"
                            />
                        </div>
                        <label className="relative">
                            <select
                                value={status}
                                onChange={(event) =>
                                    setStatus(
                                        event.target.value as
                                            | CageStatus
                                            | 'All',
                                    )
                                }
                                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm text-slate-600 outline-none"
                            >
                                <option>All</option>
                                <option>Active</option>
                                <option>Inactive</option>
                                <option>Pending Verification</option>
                                <option>Correction Requested</option>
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
                                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm text-slate-600 outline-none"
                            >
                                <option>All Barangays</option>
                                {barangays.map((item) => (
                                    <option key={item}>{item}</option>
                                ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-slate-500" />
                        </label>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[960px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs tracking-wide text-slate-500 uppercase">
                                    <th className="px-4 py-3 font-semibold">
                                        Cage ID
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Owner
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Barangay
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Species
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Registered
                                    </th>
                                    <th className="px-4 py-3 text-right font-semibold">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredRecords.map((record) => (
                                    <tr
                                        key={record.id}
                                        className="text-slate-700 hover:bg-slate-50/60"
                                    >
                                        <td className="px-4 py-3 font-semibold text-[#344256]">
                                            {record.id}
                                        </td>
                                        <td className="px-4 py-3">
                                            {record.owner}
                                        </td>
                                        <td className="px-4 py-3">
                                            {record.barangay}
                                        </td>
                                        <td className="px-4 py-3">
                                            {record.species}
                                        </td>
                                        <td className="px-4 py-3">
                                            <select
                                                value={record.status}
                                                disabled={!canApprove}
                                                onChange={(event) =>
                                                    updateStatus(
                                                        record,
                                                        event.target
                                                            .value as CageStatus,
                                                    )
                                                }
                                                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600"
                                            >
                                                <option>Active</option>
                                                <option>Inactive</option>
                                                <option>
                                                    Pending Verification
                                                </option>
                                                <option>
                                                    Correction Requested
                                                </option>
                                                <option>Rejected</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">
                                            {record.registrationDate}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openRecord(
                                                            record,
                                                            'view',
                                                        )
                                                    }
                                                    className="rounded-md p-2 text-slate-500 hover:bg-[#EAF0F6] hover:text-[#316D9E]"
                                                    title="View cage"
                                                >
                                                    <Eye className="size-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openRecord(
                                                            record,
                                                            'edit',
                                                        )
                                                    }
                                                    className="rounded-md p-2 text-slate-500 hover:bg-[#EAF0F6] hover:text-[#316D9E]"
                                                    title="Edit cage"
                                                >
                                                    <Edit3 className="size-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredRecords.length === 0 && (
                            <div className="py-12 text-center text-sm text-slate-500">
                                No fish cage records match the selected filters.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {dialogMode && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/40 p-4">
                    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <div>
                                <p className="text-xs font-semibold tracking-wide text-[#316D9E] uppercase">
                                    {dialogMode === 'view'
                                        ? 'Fish cage information'
                                        : 'Fish cage record'}
                                </p>
                                <h2 className="mt-1 text-lg font-semibold text-[#344256]">
                                    {dialogMode === 'create'
                                        ? 'Register Fish Cage'
                                        : formRecord.id}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDialogMode(null)}
                                className="rounded-md px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
                            >
                                Close
                            </button>
                        </div>

                        {dialogMode === 'view' ? (
                            <div className="p-5">
                                <div className="grid gap-5 sm:grid-cols-2">
                                    {[
                                        ['Owner', formRecord.owner],
                                        [
                                            'Contact Information',
                                            formRecord.contact,
                                        ],
                                        ['Barangay', formRecord.barangay],
                                        ['Latitude', formRecord.latitude],
                                        ['Longitude', formRecord.longitude],
                                        ['Cage Type', formRecord.cageType],
                                        ['Fish Species', formRecord.species],
                                        [
                                            'Cage Dimensions',
                                            formRecord.dimensions,
                                        ],
                                        [
                                            'Date of Registration',
                                            formRecord.registrationDate,
                                        ],
                                        ['Status', formRecord.status],
                                    ].map(([label, value]) => (
                                        <div key={label}>
                                            <p className="text-xs text-slate-500">
                                                {label}
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-[#344256]">
                                                {value}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-6">
                                    <h3 className="text-sm font-semibold text-[#344256]">
                                        Supporting Documents
                                    </h3>
                                    {formRecord.documents.length === 0 ? (
                                        <p className="mt-2 text-xs text-slate-500">
                                            No supporting documents uploaded.
                                        </p>
                                    ) : (
                                        <div className="mt-2 space-y-2">
                                            {formRecord.documents.map(
                                                (document) => (
                                                    <a
                                                        key={document.id}
                                                        href={`/fish-cage-documents/${document.id}`}
                                                        className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#316D9E]"
                                                    >
                                                        <span>
                                                            {
                                                                document.original_name
                                                            }
                                                        </span>
                                                        <span className="text-slate-500">
                                                            {Math.ceil(
                                                                document.size /
                                                                    1024,
                                                            )}{' '}
                                                            KB
                                                        </span>
                                                    </a>
                                                ),
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6">
                                    <h3 className="text-sm font-semibold text-[#344256]">
                                        Registration History
                                    </h3>
                                    {formRecord.decisions.length === 0 ? (
                                        <p className="mt-2 text-xs text-slate-500">
                                            No workflow decisions recorded.
                                        </p>
                                    ) : (
                                        <div className="mt-2 space-y-2">
                                            {[...formRecord.decisions]
                                                .sort((a, b) =>
                                                    b.created_at.localeCompare(
                                                        a.created_at,
                                                    ),
                                                )
                                                .map((decision) => (
                                                    <div
                                                        key={decision.id}
                                                        className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                                                    >
                                                        <div className="flex justify-between gap-3 text-xs">
                                                            <span className="font-semibold text-[#344256]">
                                                                {
                                                                    decision.status
                                                                }
                                                            </span>
                                                            <span className="text-slate-500">
                                                                {decision.created_at.slice(
                                                                    0,
                                                                    10,
                                                                )}
                                                            </span>
                                                        </div>
                                                        {decision.notes && (
                                                            <p className="mt-1 text-xs text-slate-600">
                                                                {decision.notes}
                                                            </p>
                                                        )}
                                                        {decision.actor && (
                                                            <p className="mt-1 text-[11px] text-slate-500">
                                                                By{' '}
                                                                {
                                                                    decision
                                                                        .actor
                                                                        .name
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={submitForm} className="p-5">
                                {formError && (
                                    <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                        {formError}
                                    </div>
                                )}
                                <CoordinatePicker
                                    records={records}
                                    currentRecordId={formRecord.recordId}
                                    latitude={formRecord.latitude}
                                    longitude={formRecord.longitude}
                                    onSelect={(latitude, longitude) =>
                                        setFormRecord((current) => ({
                                            ...current,
                                            latitude,
                                            longitude,
                                        }))
                                    }
                                />
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {(
                                        [
                                            ['id', 'Fish Cage ID', true],
                                            ['owner', 'Owner Name', true],
                                            [
                                                'contact',
                                                'Contact Information',
                                                true,
                                            ],
                                            ['barangay', 'Barangay', true],
                                            ['latitude', 'Latitude', true],
                                            ['longitude', 'Longitude', true],
                                            ['cageType', 'Cage Type', true],
                                            ['species', 'Fish Species', true],
                                            [
                                                'dimensions',
                                                'Cage Dimensions',
                                                false,
                                            ],
                                            [
                                                'registrationDate',
                                                'Date of Registration',
                                                true,
                                            ],
                                        ] as [
                                            Exclude<
                                                keyof CageRecord,
                                                | 'recordId'
                                                | 'status'
                                                | 'decisions'
                                                | 'documents'
                                            >,
                                            string,
                                            boolean,
                                        ][]
                                    ).map(([field, label, required]) => (
                                        <label
                                            key={field}
                                            className="text-xs font-medium text-slate-600"
                                        >
                                            {label}
                                            {required && (
                                                <span className="ml-1 text-rose-500">
                                                    *
                                                </span>
                                            )}
                                            {field === 'species' ? (
                                                <>
                                                    <select
                                                        required
                                                        value={
                                                            customSpecies
                                                                ? OTHER_SPECIES_OPTION
                                                                : formRecord.species
                                                        }
                                                        onChange={(event) => {
                                                            const isCustom =
                                                                event.target
                                                                    .value ===
                                                                OTHER_SPECIES_OPTION;
                                                            setCustomSpecies(
                                                                isCustom,
                                                            );
                                                            setFormRecord(
                                                                (current) => ({
                                                                    ...current,
                                                                    species:
                                                                        isCustom
                                                                            ? ''
                                                                            : event
                                                                                  .target
                                                                                  .value,
                                                                }),
                                                            );
                                                        }}
                                                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#344256] outline-none focus:border-[#3979B7]"
                                                    >
                                                        <option
                                                            value=""
                                                            disabled
                                                        >
                                                            Select a species
                                                        </option>
                                                        {speciesOptions.map(
                                                            (species) => (
                                                                <option
                                                                    key={
                                                                        species
                                                                    }
                                                                    value={
                                                                        species
                                                                    }
                                                                >
                                                                    {species}
                                                                </option>
                                                            ),
                                                        )}
                                                        <option
                                                            value={
                                                                OTHER_SPECIES_OPTION
                                                            }
                                                        >
                                                            Other
                                                        </option>
                                                    </select>
                                                    {customSpecies && (
                                                        <>
                                                            <span className="mt-2 block">
                                                                Specify Fish
                                                                Species
                                                            </span>
                                                            <input
                                                                required
                                                                maxLength={100}
                                                                value={
                                                                    formRecord.species
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    setFormRecord(
                                                                        (
                                                                            current,
                                                                        ) => ({
                                                                            ...current,
                                                                            species:
                                                                                event
                                                                                    .target
                                                                                    .value,
                                                                        }),
                                                                    )
                                                                }
                                                                className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-[#344256] outline-none focus:border-[#3979B7]"
                                                            />
                                                        </>
                                                    )}
                                                </>
                                            ) : field === 'cageType' ? (
                                                <>
                                                    <select
                                                        required
                                                        value={
                                                            customCageType
                                                                ? CUSTOM_OPTION
                                                                : formRecord.cageType
                                                        }
                                                        onChange={(event) => {
                                                            const isCustom =
                                                                event.target
                                                                    .value ===
                                                                CUSTOM_OPTION;
                                                            setCustomCageType(
                                                                isCustom,
                                                            );
                                                            setFormRecord(
                                                                (current) => ({
                                                                    ...current,
                                                                    cageType:
                                                                        isCustom
                                                                            ? ''
                                                                            : event
                                                                                  .target
                                                                                  .value,
                                                                }),
                                                            );
                                                        }}
                                                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#344256] outline-none focus:border-[#3979B7]"
                                                    >
                                                        <option
                                                            value=""
                                                            disabled
                                                        >
                                                            Select a cage type
                                                        </option>
                                                        {cageTypeChoices.map(
                                                            (choice) => (
                                                                <option
                                                                    key={choice}
                                                                    value={
                                                                        choice
                                                                    }
                                                                >
                                                                    {choice}
                                                                </option>
                                                            ),
                                                        )}
                                                        <option
                                                            value={
                                                                CUSTOM_OPTION
                                                            }
                                                        >
                                                            Other (enter
                                                            manually)
                                                        </option>
                                                    </select>
                                                    {customCageType && (
                                                        <input
                                                            required
                                                            value={
                                                                formRecord.cageType
                                                            }
                                                            onChange={(event) =>
                                                                setFormRecord(
                                                                    (
                                                                        current,
                                                                    ) => ({
                                                                        ...current,
                                                                        cageType:
                                                                            event
                                                                                .target
                                                                                .value,
                                                                    }),
                                                                )
                                                            }
                                                            placeholder="Enter cage type"
                                                            className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-[#344256] outline-none focus:border-[#3979B7]"
                                                        />
                                                    )}
                                                </>
                                            ) : field === 'dimensions' ? (
                                                <>
                                                    <select
                                                        value={
                                                            customDimensions
                                                                ? CUSTOM_OPTION
                                                                : formRecord.dimensions
                                                        }
                                                        onChange={(event) => {
                                                            const isCustom =
                                                                event.target
                                                                    .value ===
                                                                CUSTOM_OPTION;
                                                            setCustomDimensions(
                                                                isCustom,
                                                            );
                                                            setFormRecord(
                                                                (current) => ({
                                                                    ...current,
                                                                    dimensions:
                                                                        isCustom ||
                                                                        event
                                                                            .target
                                                                            .value ===
                                                                            ''
                                                                            ? ''
                                                                            : event
                                                                                  .target
                                                                                  .value,
                                                                }),
                                                            );
                                                        }}
                                                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#344256] outline-none focus:border-[#3979B7]"
                                                    >
                                                        <option value="">
                                                            Select dimensions
                                                            (optional)
                                                        </option>
                                                        {dimensionChoices.map(
                                                            (choice) => (
                                                                <option
                                                                    key={choice}
                                                                    value={
                                                                        choice
                                                                    }
                                                                >
                                                                    {choice}
                                                                </option>
                                                            ),
                                                        )}
                                                        <option
                                                            value={
                                                                CUSTOM_OPTION
                                                            }
                                                        >
                                                            Other (enter
                                                            manually)
                                                        </option>
                                                    </select>
                                                    {customDimensions && (
                                                        <input
                                                            value={
                                                                formRecord.dimensions
                                                            }
                                                            onChange={(event) =>
                                                                setFormRecord(
                                                                    (
                                                                        current,
                                                                    ) => ({
                                                                        ...current,
                                                                        dimensions:
                                                                            event
                                                                                .target
                                                                                .value,
                                                                    }),
                                                                )
                                                            }
                                                            placeholder="Enter dimensions"
                                                            className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-[#344256] outline-none focus:border-[#3979B7]"
                                                        />
                                                    )}
                                                </>
                                            ) : (
                                                <input
                                                    type={
                                                        field ===
                                                        'registrationDate'
                                                            ? 'date'
                                                            : 'text'
                                                    }
                                                    value={formRecord[field]}
                                                    onChange={(event) =>
                                                        setFormRecord(
                                                            (current) => ({
                                                                ...current,
                                                                [field]:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-[#344256] outline-none focus:border-[#3979B7]"
                                                />
                                            )}
                                        </label>
                                    ))}
                                </div>
                                {dialogMode === 'create' && (
                                    <label className="mt-4 block text-xs font-medium text-slate-600">
                                        Supporting Documents
                                        <input
                                            type="file"
                                            multiple
                                            accept=".pdf,.jpg,.jpeg,.png"
                                            onChange={(event) =>
                                                setSupportingFiles(
                                                    Array.from(
                                                        event.target.files ??
                                                            [],
                                                    ),
                                                )
                                            }
                                            className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                        />
                                        <span className="mt-1 block text-[11px] text-slate-500">
                                            PDF or images only, up to 5 MB each.
                                        </span>
                                    </label>
                                )}
                                <div className="mt-5 flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setDialogMode(null)}
                                        className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-600"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="h-10 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white"
                                    >
                                        {dialogMode === 'edit'
                                            ? 'Save Changes'
                                            : 'Add Fish Cage'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
