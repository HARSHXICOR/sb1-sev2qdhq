import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface RoutePoint {
  lat: number;
  lng: number;
  address: string;
  wasteTypes: string[];
}

@Injectable({
  providedIn: 'root'
})
export class RouteService {

  optimizeRoute(points: RoutePoint[]): Observable<RoutePoint[]> {
    // Simple mock optimization - in real app would use Google Maps Directions API
    const optimized = [...points].sort((a, b) => {
      // Sort by latitude for simple optimization
      return a.lat - b.lat;
    });

    return of(optimized);
  }

  calculateDistance(point1: {lat: number, lng: number}, point2: {lat: number, lng: number}): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.deg2rad(point2.lat - point1.lat);
    const dLng = this.deg2rad(point2.lng - point1.lng);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(point1.lat)) * Math.cos(this.deg2rad(point2.lat)) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  getDirections(origin: {lat: number, lng: number}, destination: {lat: number, lng: number}): Observable<any> {
    // Mock directions - in real app would use Google Maps Directions API
    return of({
      route: [origin, destination],
      distance: this.calculateDistance(origin, destination),
      duration: this.calculateDistance(origin, destination) * 2 // rough estimate
    });
  }
}