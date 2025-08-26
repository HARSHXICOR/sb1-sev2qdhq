import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { GoogleMapsModule } from '@angular/google-maps';
import { PickupService } from '../../../services/pickup.service';
import { RouteService } from '../../../services/route.service';
import { PickupRequest } from '../../../models/pickup-request.model';
import { WASTE_TYPES } from '../../../models/waste-type.model';

@Component({
  selector: 'app-agent-map',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatCardModule, GoogleMapsModule],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>🗺️ Route Map</h1>
        <p>Optimized pickup route for today</p>
      </div>

      <div class="content">
        <div class="map-controls">
          <button mat-raised-button color="primary" (click)="optimizeRoute()">
            ⚡ Optimize Route
          </button>
          <button mat-stroked-button (click)="resetView()">
            🎯 Reset View
          </button>
        </div>

        <div class="map-section">
          <google-map
            class="route-map"
            height="500px"
            width="100%"
            [center]="mapCenter"
            [zoom]="12"
            [options]="mapOptions"
          >
            <!-- Agent location marker -->
            <map-marker
              [position]="agentLocation"
              [options]="agentMarkerOptions"
            ></map-marker>

            <!-- Pickup location markers -->
            <map-marker
              *ngFor="let task of pendingTasks; trackBy: trackByTaskId"
              [position]="{ lat: task.location.lat, lng: task.location.lng }"
              [options]="getMarkerOptions(task)"
            ></map-marker>
          </google-map>
        </div>

        <div class="route-info">
          <mat-card>
            <mat-card-header>
              <mat-card-title>📋 Route Summary</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="route-stats">
                <div class="stat">
                  <span class="stat-label">Total Stops:</span>
                  <span class="stat-value">{{ pendingTasks.length }}</span>
                </div>
                <div class="stat">
                  <span class="stat-label">Est. Distance:</span>
                  <span class="stat-value">{{ totalDistance }} km</span>
                </div>
                <div class="stat">
                  <span class="stat-label">Est. Time:</span>
                  <span class="stat-value">{{ estimatedTime }} hours</span>
                </div>
              </div>
              
              <div class="route-list">
                <h4>Pickup Sequence:</h4>
                <div 
                  *ngFor="let task of optimizedRoute; let i = index" 
                  class="route-item"
                >
                  <div class="route-number">{{ i + 1 }}</div>
                  <div class="route-details">
                    <strong>#{{ task.id }}</strong>
                    <p>{{ task.location.address }}</p>
                    <div class="waste-types">
                      <span 
                        *ngFor="let wasteTypeId of task.wasteTypes"
                        class="waste-chip"
                      >
                        {{ getWasteTypeIcon(wasteTypeId) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .content {
      padding: 20px 0;
    }
    
    .map-controls {
      display: flex;
      gap: 12px;
      margin-bottom: 20px;
      justify-content: center;
    }
    
    .map-section {
      margin-bottom: 24px;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    
    .route-map {
      width: 100%;
    }
    
    .route-stats {
      display: flex;
      justify-content: space-around;
      margin-bottom: 20px;
      padding: 16px;
      background: var(--background-light);
      border-radius: 8px;
    }
    
    .stat {
      text-align: center;
    }
    
    .stat-label {
      display: block;
      font-size: 0.9rem;
      color: var(--text-secondary);
      margin-bottom: 4px;
    }
    
    .stat-value {
      display: block;
      font-size: 1.5rem;
      font-weight: bold;
      color: var(--primary-green);
    }
    
    .route-list h4 {
      margin-bottom: 16px;
      color: var(--text-primary);
    }
    
    .route-item {
      display: flex;
      align-items: center;
      padding: 12px;
      margin-bottom: 8px;
      background: white;
      border-radius: 8px;
      border-left: 4px solid var(--primary-green);
    }
    
    .route-number {
      background: var(--primary-green);
      color: white;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      margin-right: 12px;
      flex-shrink: 0;
    }
    
    .route-details {
      flex: 1;
    }
    
    .route-details p {
      margin: 4px 0;
      color: var(--text-secondary);
      font-size: 0.9rem;
    }
    
    .waste-types {
      margin-top: 8px;
    }
    
    .waste-chip {
      display: inline-block;
      margin-right: 4px;
      font-size: 1.2rem;
    }
  `]
})
export class AgentMapComponent implements OnInit {
  pendingTasks: PickupRequest[] = [];
  optimizedRoute: PickupRequest[] = [];
  
  mapCenter: google.maps.LatLngLiteral = { lat: 40.7128, lng: -74.0060 };
  agentLocation: google.maps.LatLngLiteral = { lat: 40.7300, lng: -74.0000 };
  
  totalDistance = 0;
  estimatedTime = 0;
  
  mapOptions: google.maps.MapOptions = {
    disableDefaultUI: false,
    styles: [
      {
        featureType: 'poi',
        elementType: 'labels',
        stylers: [{ visibility: 'off' }]
      }
    ]
  };

  agentMarkerOptions: google.maps.MarkerOptions = {
    icon: {
      url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FF5722" width="40" height="40">
          <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5H15V3c0-.55-.45-1-1-1H10c-.55 0-1 .45-1 1v2H6.5c-.66 0-1.22.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
        </svg>
      `),
      scaledSize: new google.maps.Size(40, 40)
    },
    title: 'Collection Agent'
  };

  constructor(
    private pickupService: PickupService,
    private routeService: RouteService
  ) {}

  ngOnInit() {
    this.loadPendingTasks();
  }

  loadPendingTasks() {
    this.pickupService.getAllRequests().subscribe({
      next: (tasks) => {
        this.pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'assigned');
        this.optimizedRoute = [...this.pendingTasks];
        this.calculateRouteStats();
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
      }
    });
  }

  optimizeRoute() {
    const routePoints = this.pendingTasks.map(task => ({
      lat: task.location.lat,
      lng: task.location.lng,
      address: task.location.address,
      wasteTypes: task.wasteTypes
    }));

    this.routeService.optimizeRoute(routePoints).subscribe({
      next: (optimizedPoints) => {
        this.optimizedRoute = this.pendingTasks.sort((a, b) => {
          const aIndex = optimizedPoints.findIndex(p => p.lat === a.location.lat && p.lng === a.location.lng);
          const bIndex = optimizedPoints.findIndex(p => p.lat === b.location.lat && p.lng === b.location.lng);
          return aIndex - bIndex;
        });
        this.calculateRouteStats();
      },
      error: (error) => {
        console.error('Error optimizing route:', error);
      }
    });
  }

  calculateRouteStats() {
    let totalDistance = 0;
    let previousPoint = this.agentLocation;

    for (const task of this.optimizedRoute) {
      totalDistance += this.routeService.calculateDistance(
        previousPoint,
        { lat: task.location.lat, lng: task.location.lng }
      );
      previousPoint = { lat: task.location.lat, lng: task.location.lng };
    }

    this.totalDistance = Math.round(totalDistance * 10) / 10;
    this.estimatedTime = Math.round((totalDistance / 25 + this.optimizedRoute.length * 0.5) * 10) / 10;
  }

  getMarkerOptions(task: PickupRequest): google.maps.MarkerOptions {
    const wasteType = task.wasteTypes[0];
    const color = this.getWasteTypeColor(wasteType);
    
    return {
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="32" height="32">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
        `),
        scaledSize: new google.maps.Size(32, 32)
      },
      title: `Pickup #${task.id}`
    };
  }

  getWasteTypeColor(wasteTypeId: string): string {
    const wasteType = WASTE_TYPES.find(wt => wt.id === wasteTypeId);
    return wasteType?.color || '#4CAF50';
  }

  getWasteTypeIcon(wasteTypeId: string): string {
    const wasteType = WASTE_TYPES.find(wt => wt.id === wasteTypeId);
    return wasteType?.icon || '♻️';
  }

  resetView() {
    this.mapCenter = { lat: 40.7128, lng: -74.0060 };
  }

  trackByTaskId(index: number, task: PickupRequest): string {
    return task.id;
  }
}