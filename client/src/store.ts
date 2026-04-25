import { create } from 'zustand';

export type ElementType = 'rectangle' | 'ellipse' | 'arrow' | 'line' | 'freeline' | 'text';
export type ToolType = ElementType | 'selection' | 'eraser';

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
  points?: { x: number; y: number }[];
}

interface CanvasState {
  elements: Element[];
  addElement: (element: Element) => void;
  removeElement: (id: string) => void;
  updateElement: (id: string, updates: Partial<Element>) => void;
  clearElements: () => void;
  selectedTool: ToolType;
  setSelectedTool: (tool: ToolType) => void;
  selectedElementId: string | null;
  setSelectedElementId: (id: string | null) => void;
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
  selectedTool: 'selection',
  setSelectedTool: (tool) => set({ selectedTool: tool }),
  selectedElementId: null,
  setSelectedElementId: (id) => set({ selectedElementId: id }),
}));
