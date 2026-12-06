import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface GoldRate {
  metal: string;
  purity: string;
  buyPrice: number;
  sellPrice: number;
  change24h: number;
  changePercent: number;
  updatedAt: string;
}

interface GoldRateState {
  rates: Record<string, GoldRate>;
  isLoading: boolean;
  lastUpdated: string | null;
  setRates: (rates: Record<string, GoldRate>) => void;
  updateRate: (key: string, rate: GoldRate) => void;
  setLoading: (loading: boolean) => void;
  getRate: (metal: string, purity: string) => GoldRate | null;
  getCurrentGoldPrice: (purity: string) => number;
  getCurrentSilverPrice: () => number;
}

export const useGoldRateStore = create<GoldRateState>()(
  subscribeWithSelector(
    immer((set, get) => ({
      rates: {},
      isLoading: false,
      lastUpdated: null,

      setRates: (rates) => set({
        rates,
        lastUpdated: new Date().toISOString(),
        isLoading: false,
      }),

      updateRate: (key, rate) => set((state) => {
        state.rates[key] = rate;
        state.lastUpdated = new Date().toISOString();
      }),

      setLoading: (loading) => set({ isLoading: loading }),

      getRate: (metal, purity) => {
        const key = `${metal}_${purity}`;
        return get().rates[key] || null;
      },

      getCurrentGoldPrice: (purity) => {
        const rate = get().getRate('GOLD', purity);
        return rate?.sellPrice || 0;
      },

      getCurrentSilverPrice: () => {
        const rate = get().getRate('SILVER', '999');
        return rate?.sellPrice || 0;
      },
    }))
  )
);

export default useGoldRateStore;