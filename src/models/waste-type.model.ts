export interface WasteType {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export const WASTE_TYPES: WasteType[] = [
  {
    id: 'paper',
    name: 'Paper',
    icon: '📄',
    color: '#2196F3',
    description: 'Newspapers, magazines, books, office paper'
  },
  {
    id: 'glass',
    name: 'Glass',
    icon: '🍶',
    color: '#4CAF50',
    description: 'Bottles, jars, containers'
  },
  {
    id: 'tin',
    name: 'Tin',
    icon: '🥫',
    color: '#FF9800',
    description: 'Cans, containers, metal items'
  },
  {
    id: 'eco-brick',
    name: 'Eco Brick',
    icon: '🧱',
    color: '#795548',
    description: 'Plastic bottles filled with non-recyclable waste'
  },
  {
    id: 'biodegradable',
    name: 'Kitchen Waste',
    icon: '🥬',
    color: '#8BC34A',
    description: 'Food scraps, organic waste'
  },
  {
    id: 'plastic',
    name: 'Plastic',
    icon: '♻️',
    color: '#E91E63',
    description: 'Bottles, containers, packaging'
  }
];