import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface ShowroomCameraState {
  position: [number, number, number];
  target: [number, number, number];
  zone?: string;
  mode: 'first-person' | 'orbit' | 'guided' | 'dollhouse';
  isTransitioning: boolean;
}

interface FloorPlanState {
  currentFloor: 0 | 1;
  zoom: number;
  pan: { x: number; y: number };
  selectedZone?: string;
  hoveredZone?: string;
  isDragging: boolean;
  dragStart?: { x: number; y: number };
}

interface ShowroomStore {
  camera: ShowroomCameraState;
  floorPlan: FloorPlanState;
  zones: Array<{
    id: string;
    name: string;
    slug: string;
    floor: number;
    position: [number, number, number];
    planPosition: { x: number; y: number };
    planPolygon?: any;
    color: string;
    icon?: string;
    image?: string;
    isActive: boolean;
    sortOrder: number;
    metadata?: any;
  }>;
  hotspots: Array<{
    id: string;
    zoneId: string;
    name: string;
    position3d: [number, number, number];
    position2d: { x: number; y: number };
    type: 'PRODUCT' | 'INFO' | 'VIDEO' | 'AR_TRYON';
    productIds: string[];
    isActive: boolean;
    metadata?: any;
  }>;
  setCameraPosition: (position: [number, number, number]) => void;
  setCameraTarget: (target: [number, number, number]) => void;
  setCameraZone: (zone: string | undefined) => void;
  setCameraMode: (mode: ShowroomCameraState['mode']) => void;
  setTransitioning: (value: boolean) => void;
  flyToZone: (zoneSlug: string) => void;
  syncFromFloorPlan: (position: { x: number; y: number }, zone?: string) => void;
  syncToFloorPlan: () => { x: number; y: number; zone?: string };
  setFloor: (floor: 0 | 1) => void;
  setFloorPlanZoom: (zoom: number) => void;
  setFloorPlanPan: (pan: { x: number; y: number }) => void;
  setSelectedZone: (zone: string | undefined) => void;
  setHoveredZone: (zone: string | undefined) => void;
  setDragging: (value: boolean, start?: { x: number; y: number }) => void;
  registerZones: (zones: ShowroomStore['zones']) => void;
  registerHotspots: (hotspots: ShowroomStore['hotspots']) => void;
}

const defaultCamera: ShowroomCameraState = {
  position: [0, 2.5, 15],
  target: [0, 1.5, 0],
  mode: 'first-person',
  isTransitioning: false,
};

const defaultFloorPlan: FloorPlanState = {
  currentFloor: 0,
  zoom: 1,
  pan: { x: 0, y: 0 },
  isDragging: false,
};

export const useShowroomStore = create<ShowroomStore>()(
  subscribeWithSelector(
    immer((set, get) => ({
      camera: defaultCamera,
      floorPlan: defaultFloorPlan,
      zones: [],
      hotspots: [],

      setCameraPosition: (position) => set((state) => { state.camera.position = position; }),
      setCameraTarget: (target) => set((state) => { state.camera.target = target; }),
      setCameraZone: (zone) => set((state) => { state.camera.zone = zone; }),
      setCameraMode: (mode) => set((state) => { state.camera.mode = mode; }),
      setTransitioning: (value) => set((state) => { state.camera.isTransitioning = value; }),

      flyToZone: (zoneSlug) => {
        const zone = get().zones.find(z => z.slug === zoneSlug);
        if (!zone) return;

        set((state) => {
          state.camera.isTransitioning = true;
          state.camera.zone = zoneSlug;
          state.floorPlan.selectedZone = zoneSlug;
          state.floorPlan.currentFloor = zone.floor as 0 | 1;
        });
      },

      syncFromFloorPlan: (position, zone) => set((state) => {
        state.floorPlan.pan = position;
        if (zone) {
          state.floorPlan.selectedZone = zone;
          state.camera.zone = zone;
        }
      }),

      syncToFloorPlan: () => {
        const { camera, zones } = get();
        const zone = zones.find(z => z.slug === camera.zone);
        return {
          x: zone?.planPosition.x || 50,
          y: zone?.planPosition.y || 50,
          zone: camera.zone,
        };
      },

      setFloor: (floor) => set((state) => {
        state.floorPlan.currentFloor = floor;
      }),

      setFloorPlanZoom: (zoom) => set((state) => {
        state.floorPlan.zoom = Math.max(0.5, Math.min(5, zoom));
      }),

      setFloorPlanPan: (pan) => set((state) => {
        state.floorPlan.pan = pan;
      }),

      setSelectedZone: (zone) => set((state) => {
        state.floorPlan.selectedZone = zone;
      }),

      setHoveredZone: (zone) => set((state) => {
        state.floorPlan.hoveredZone = zone;
      }),

      setDragging: (value, start) => set((state) => {
        state.floorPlan.isDragging = value;
        if (start) state.floorPlan.dragStart = start;
      }),

      registerZones: (zones) => set({ zones }),
      registerHotspots: (hotspots) => set({ hotspots }),
    }))
  )
);