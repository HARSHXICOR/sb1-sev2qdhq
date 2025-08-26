export interface PickupRequest {
  id: string;
  userId: string;
  wasteTypes: string[];
  quantity: number;
  unit: 'kg' | 'bags';
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  status: 'pending' | 'assigned' | 'in-progress' | 'completed' | 'cancelled';
  agentId?: string;
  requestDate: Date;
  scheduledDate?: Date;
  completedDate?: Date;
  otp?: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
}

export interface Agent {
  id: string;
  name: string;
  phone: string;
  vehicleNumber: string;
  currentLocation: {
    lat: number;
    lng: number;
  };
  assignedRequests: string[];
}

export interface RecyclingCenter {
  id: string;
  name: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  acceptedWasteTypes: string[];
  operatingHours: string;
}