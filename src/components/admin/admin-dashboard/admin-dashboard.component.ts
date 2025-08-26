import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { GoogleMapsModule } from '@angular/google-maps';
import { PickupService } from '../../../services/pickup.service';
import { PickupRequest } from '../../../models/pickup-request.model';
import { WASTE_TYPES, WasteType } from '../../../models/waste-type.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatSelectModule, MatFormFieldModule, GoogleMapsModule],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>🏢 Admin Dashboard</h1>
        <p>Monitor all waste collection activities</p>
      </div>

      <div class="content">
        <div class="stats-overview">
          <div class="stat-card">
            <div class="stat-number">{{ allRequests.length }}</div>
            <div class="stat-label">Total Requests</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">{{ pendingCount }}</div>
            <div class="stat-label">Pending</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">{{ inProgressCount }}</div>
            <div class="stat-label">In Progress</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">{{ completedCount }}</div>
            <div class="stat-label">Completed</div>
          </div>
        </div>

        <div class="dashboard-controls">
          <mat-form-field appearance="outline">
            <mat-label>Filter by Waste Type</mat-label>
            <mat-select [(value)]="selectedWasteType" (selectionChange)="onFilterChange()">
              <mat-option value="">All Types</mat-option>
              <mat-option *ngFor="let wasteType of wasteTypes" [value]="wasteType.id">
                {{ wasteType.icon }} {{ wasteType.name }}
              </mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="map-section">
          <mat-card>
            <mat-card-header>
              <mat-card-title>📍 Active Pickups Map</mat-card-title>
              <mat-card-subtitle>Real-time view of all pickup locations</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <google-map
                class="admin-map"
                height="500px"
                width="100%"
                [center]="mapCenter"
                [zoom]="11"
                [options]="mapOptions"
              >
                <map-marker
                  *ngFor="let request of filteredRequests; trackBy: trackByRequestId"
                  [position]="{ lat: request.location.lat, lng: request.location.lng }"
                  [options]="getMarkerOptions(request)"
                ></map-marker>
              </google-map>
            </mat-card-content>
          </mat-card>
        </div>

        <div class="summary-cards">
          <mat-card class="summary-card">
            <mat-card-header>
              <mat-card-title>📊 Today's Performance</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="performance-stats">
                <div class="performance-item">
                  <span class="performance-number">{{ todayCompleted }}</span>
                  <span class="performance-label">Completed Today</span>
                </div>
                <div class="performance-item">
                  <span class="performance-number">{{ totalWasteCollected }}</span>
                  <span class="performance-label">kg Collected</span>
                </div>
                <div class="performance-item">
                  <span class="performance-number">{{ co2Saved }}</span>
                  <span class="performance-label">kg CO₂ Saved</span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="summary-card">
            <mat-card-header>
              <mat-card-title>♻️ Waste Type Distribution</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="waste-distribution">
                <div 
                  *ngFor="let item of wasteDistribution" 
                  class="distribution-item"
                >
                  <div class="distribution-icon">{{ item.icon }}</div>
                  <div class="distribution-info">
                    <div class="distribution-name">{{ item.name }}</div>
                    <div class="distribution-count">{{ item.count }} requests</div>
                  </div>
                  <div class="distribution-bar">
                    <div 
                      class="distribution-fill" 
                      [style.width.%]="item.percentage"
                      [style.background-color]="item.color"
                    ></div>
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
    
    .stats-overview {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    
    .stat-card {
      background: white;
      padding: 24px;
      border-radius: 12px;
      text-align: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      transition: transform 0.2s ease;
    }
    
    .stat-card:hover {
      transform: translateY(-4px);
    }
    
    .stat-number {
      font-size: 2.5rem;
      font-weight: bold;
      color: var(--primary-green);
      display: block;
    }
    
    .stat-label {
      color: var(--text-secondary);
      font-size: 0.9rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .dashboard-controls {
      display: flex;
      justify-content: center;
      margin-bottom: 30px;
    }
    
    .dashboard-controls mat-form-field {
      min-width: 250px;
    }
    
    .map-section {
      margin-bottom: 30px;
    }
    
    .admin-map {
      border-radius: 8px;
      overflow: hidden;
    }
    
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 24px;
    }
    
    .performance-stats {
      display: flex;
      justify-content: space-around;
      text-align: center;
    }
    
    .performance-item {
      display: flex;
      flex-direction: column;
    }
    
    .performance-number {
      font-size: 2rem;
      font-weight: bold;
      color: var(--primary-green);
    }
    
    .performance-label {
      font-size: 0.8rem;
      color: var(--text-secondary);
      text-transform: uppercase;
    }
    
    .waste-distribution {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    
    .distribution-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .distribution-icon {
      font-size: 1.5rem;
      width: 40px;
      text-align: center;
    }
    
    .distribution-info {
      flex: 1;
      min-width: 100px;
    }
    
    .distribution-name {
      font-weight: 500;
      color: var(--text-primary);
    }
    
    .distribution-count {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }
    
    .distribution-bar {
      flex: 2;
      height: 8px;
      background: #f0f0f0;
      border-radius: 4px;
      overflow: hidden;
    }
    
    .distribution-fill {
      height: 100%;
      transition: width 0.6s ease;
    }
    
    @media (max-width: 768px) {
      .stats-overview {
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }
      
      .stat-card {
        padding: 16px;
      }
      
      .stat-number {
        font-size: 2rem;
      }
      
      .summary-cards {
        grid-template-columns: 1fr;
        gap: 16px;
      }
      
      .performance-stats {
        flex-direction: column;
        gap: 16px;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  allRequests: PickupRequest[] = [];
  filteredRequests: PickupRequest[] = [];
  wasteTypes: WasteType[] = WASTE_TYPES;
  selectedWasteType = '';
  
  pendingCount = 0;
  inProgressCount = 0;
  completedCount = 0;
  todayCompleted = 0;
  totalWasteCollected = 0;
  co2Saved = 0;
  
  wasteDistribution: any[] = [];
  
  mapCenter: google.maps.LatLngLiteral = { lat: 40.7128, lng: -74.0060 };
  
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

  constructor(private pickupService: PickupService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.pickupService.getAllRequests().subscribe({
      next: (requests) => {
        this.allRequests = requests;
        this.filteredRequests = requests;
        this.calculateStats();
        this.calculateWasteDistribution();
      },
      error: (error) => {
        console.error('Error loading requests:', error);
      }
    });
  }

  calculateStats() {
    this.pendingCount = this.allRequests.filter(req => req.status === 'pending').length;
    this.inProgressCount = this.allRequests.filter(req => req.status === 'in-progress').length;
    this.completedCount = this.allRequests.filter(req => req.status === 'completed').length;
    
    const today = new Date();
    this.todayCompleted = this.allRequests.filter(req => {
      if (req.status !== 'completed' || !req.completedDate) return false;
      const completedDate = new Date(req.completedDate);
      return completedDate.toDateString() === today.toDateString();
    }).length;
    
    this.totalWasteCollected = this.allRequests
      .filter(req => req.status === 'completed')
      .reduce((total, req) => total + req.quantity, 0);
    
    this.co2Saved = Math.round(this.totalWasteCollected * 2.3);
  }

  calculateWasteDistribution() {
    const distribution = new Map<string, number>();
    
    this.allRequests.forEach(request => {
      request.wasteTypes.forEach(wasteTypeId => {
        distribution.set(wasteTypeId, (distribution.get(wasteTypeId) || 0) + 1);
      });
    });
    
    const maxCount = Math.max(...Array.from(distribution.values()));
    
    this.wasteDistribution = Array.from(distribution.entries()).map(([wasteTypeId, count]) => {
      const wasteType = WASTE_TYPES.find(wt => wt.id === wasteTypeId)!;
      return {
        id: wasteTypeId,
        name: wasteType.name,
        icon: wasteType.icon,
        color: wasteType.color,
        count,
        percentage: (count / maxCount) * 100
      };
    }).sort((a, b) => b.count - a.count);
  }

  onFilterChange() {
    if (this.selectedWasteType) {
      this.filteredRequests = this.allRequests.filter(request =>
        request.wasteTypes.includes(this.selectedWasteType)
      );
    } else {
      this.filteredRequests = this.allRequests;
    }
  }

  getMarkerOptions(request: PickupRequest): google.maps.MarkerOptions {
    let color = '#4CAF50';
    
    switch (request.status) {
      case 'pending':
        color = '#FF9800';
        break;
      case 'in-progress':
        color = '#2196F3';
        break;
      case 'completed':
        color = '#4CAF50';
        break;
    }
    
    return {
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="32" height="32">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
        `),
        scaledSize: new google.maps.Size(32, 32)
      },
      title: `Request #${request.id} - ${request.status}`
    };
  }

  trackByRequestId(index: number, request: PickupRequest): string {
    return request.id;
  }
}