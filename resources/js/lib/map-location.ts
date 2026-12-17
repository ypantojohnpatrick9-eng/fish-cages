import type { FeatureCollection } from 'geojson';

export const MALALAG_BAY_CENTER: [number, number] = [6.6146824, 125.4051386];
export const MALALAG_BAY_ZOOM = 13;

// These are provisional display bounds, not an official municipal-waters boundary.
export const MALALAG_VIEW_BOUNDS: [[number, number], [number, number]] = [
    [6.55, 125.34],
    [6.68, 125.47],
];

// Populate only with an authorized municipal-waters GeoJSON FeatureCollection.
export const MALALAG_WATERS_BOUNDARY: FeatureCollection | null = null;

// OSM relation 12852978 contains these two maritime=yes administrative ways.
// They are map-derived reference lines, not an official municipal-waters polygon.
export const MALALAG_OSM_MARITIME_LINES: FeatureCollection = {
    type: 'FeatureCollection',
    features: [
        {
            type: 'Feature',
            properties: { osmWayId: '954810371', adminLevel: '4' },
            geometry: {
                type: 'LineString',
                coordinates: [
                    [125.4442942, 6.5782484],
                    [125.4054164, 6.6177175],
                ],
            },
        },
        {
            type: 'Feature',
            properties: { osmWayId: '954810372', adminLevel: '6' },
            geometry: {
                type: 'LineString',
                coordinates: [
                    [125.4054164, 6.6177175],
                    [125.3869579, 6.6036266],
                ],
            },
        },
    ],
};

// This stored point resolves to a residential street in OpenStreetMap. Keep the
// record, but suppress its marker until its GPS position is verified.
export const MALALAG_COORDINATES_NEEDING_REVIEW: Record<
    string,
    readonly [number, number]
> = {
    'FC-2026-0248': [6.5948, 125.4026],
};
