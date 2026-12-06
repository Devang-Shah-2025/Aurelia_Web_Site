import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface ProductViewerState {
  currentModel: string | null;
  currentMaterial: 'yellow' | 'white' | 'rose' | 'platinum';
  currentStone?: string;
  autoRotate: boolean;
  showWireframe: boolean;
  showEnvironment: boolean;
  cameraPosition: [number, number, number];
  setModel: (model: string | null) => void;
  setMaterial: (material: ProductViewerState['currentMaterial']) => void;
  setStone: (stone?: string) => void;
  toggleAutoRotate: () => void;
  toggleWireframe: () => void;
  toggleEnvironment: () => void;
  setCameraPosition: (position: [number, number, number]) => void;
  reset: () => void;
}

const defaultViewerState: ProductViewerState = {
  currentModel: null,
  currentMaterial: 'yellow',
  currentStone: undefined,
  autoRotate: true,
  showWireframe: false,
  showEnvironment: true,
  cameraPosition: [0, 0, 3],
};

export const useProductViewerStore = create<ProductViewerState>()(
  subscribeWithSelector(
    (set) => ({
      ...defaultViewerState,

      setModel: (model) => set({ currentModel: model }),
      setMaterial: (material) => set({ currentMaterial: material }),
      setStone: (stone) => set({ currentStone: stone }),
      toggleAutoRotate: () => set((state) => { state.autoRotate = !state.autoRotate; }),
      toggleWireframe: () => set((state) => { state.showWireframe = !state.showWireframe; }),
      toggleEnvironment: () => set((state) => { state.showEnvironment = !state.showEnvironment; }),
      setCameraPosition: (position) => set({ cameraPosition: position }),
      reset: () => set(defaultViewerState),
    })
  )
);

export default useProductViewerStore;