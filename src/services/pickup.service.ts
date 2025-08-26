import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { PickupRequest, User, Agent } from '../models/pickup-request.model';

@Injectable({
  providedIn: 'root'
})
export class PickupService {
  private pickupRequestsSubject = new BehaviorSubject<PickupRequest[]>([]);
  public pickupRequests$ = this.pickupRequestsSubject.asObservable();

  private mockRequests: PickupRequest[] = [
    {
      id: '1',
      userId: 'user1',
      wasteTypes: ['plastic', 'paper'],
      quantity: 5,
      unit: 'kg',
      location: {
        lat: 40.7128,
        lng: -74.0060,
        address: '123 Main St, New York, NY'
      },
      status: 'pending',
      requestDate: new Date('2024-01-15'),
      otp: '1234'
    },
    {
      id: '2',
      userId: 'user1',
      wasteTypes: ['glass', 'tin'],
      quantity: 3,
      unit: 'bags',
      location: {
        lat: 40.7580,
        lng: -73.9855,
        address: '456 Park Ave, New York, NY'
      },
      status: 'completed',
      requestDate: new Date('2024-01-10'),
      completedDate: new Date('2024-01-12')
    }
  ];

  constructor() {
    this.pickupRequestsSubject.next(this.mockRequests);
  }

  createPickupRequest(request: Omit<PickupRequest, 'id' | 'status' | 'requestDate' | 'otp'>): Observable<PickupRequest> {
    const newRequest: PickupRequest = {
      ...request,
      id: Date.now().toString(),
      status: 'pending',
      requestDate: new Date(),
      otp: this.generateOTP()
    };

    const currentRequests = this.pickupRequestsSubject.value;
    this.pickupRequestsSubject.next([...currentRequests, newRequest]);

    return of(newRequest);
  }

  getPickupHistory(userId: string): Observable<PickupRequest[]> {
    const userRequests = this.mockRequests.filter(req => req.userId === userId);
    return of(userRequests);
  }

  getAgentTasks(agentId: string): Observable<PickupRequest[]> {
    const agentRequests = this.mockRequests.filter(req => req.agentId === agentId);
    return of(agentRequests);
  }

  getAllRequests(): Observable<PickupRequest[]> {
    return this.pickupRequests$;
  }

  verifyOTP(requestId: string, otp: string): Observable<boolean> {
    const request = this.mockRequests.find(req => req.id === requestId);
    return of(request?.otp === otp);
  }

  completePickup(requestId: string): Observable<PickupRequest> {
    const requests = this.pickupRequestsSubject.value;
    const updatedRequests = requests.map(req => 
      req.id === requestId 
        ? { ...req, status: 'completed' as const, completedDate: new Date() }
        : req
    );
    this.pickupRequestsSubject.next(updatedRequests);
    
    const completedRequest = updatedRequests.find(req => req.id === requestId)!;
    return of(completedRequest);
  }

  private generateOTP(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }
}