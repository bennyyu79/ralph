import { create } from 'zustand';

export type ElementType = 'rectangle' | 'ellipse' | 'arrow' | 'line' | 'freeline' | 'text';

export interface Element {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  strokeColor: string;
  fillColor: string;
  strokeWidth: number;
  text?: string;
}

interface CanvasState {
  elements: Element[];
  addElement: (element: Element) => void;
  removeElement: (id: string) => void;
  updateElement: (id: string, updates: Partial<Element>) => void;
  clearElements: () => void;
}

export const useCanvasStore = create<CanvasState>((set) => ({
  elements: [],
  addElement: (element) =>
    set((state) => ({ elements: [...state.elements, element] })),
  removeElement: (id) =>
    set((state) => ({ elements: state.elements.filter((e) => e.id !== id) })),
  updateElement: (id, updates) =>
    set((state) => ({
      elements: state.elements.map((e) =>
        e.id === id ? { ...e, ...updates } : e
      ),
    })),
  clearElements: () => set({ elements: [] }),
}));
