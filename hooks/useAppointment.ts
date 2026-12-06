import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface AppointmentState {
  selectedStore: string | null;
  selectedDate: Date | null;
  selectedTime: string | null;
  selectedType: string | null;
  selectedStaff: string | null;
  setStore: (storeId: string | null) => void;
  setDate: (date: Date | null) => void;
  setTime: (time: string | null) => void;
  setType: (type: string | null) => void;
  setStaff: (staffId: string | null) => void;
  reset: () => void;
  getAvailableSlots: (storeId: string, date: Date, type: string) => string[];
}

export const useAppointmentStore = create<AppointmentState>()(
  subscribeWithSelector(
    immer((set) => ({
      selectedStore: null,
      selectedDate: null,
      selectedTime: null,
      selectedType: null,
      selectedStaff: null,

      setStore: (storeId) => set({ selectedStore: storeId, selectedStaff: null }),
      setDate: (date) => set({ selectedDate: date, selectedTime: null }),
      setTime: (time) => set({ selectedTime: time }),
      setType: (type) => set({ selectedType: type }),
      setStaff: (staffId) => set({ selectedStaff: staffId }),

      reset: () => set({
        selectedStore: null,
        selectedDate: null,
        selectedTime: null,
        selectedType: null,
        selectedStaff: null,
      }),

      getAvailableSlots: () => [], // Implemented in component with API call
    }))
  )
);

export default useAppointmentStore;