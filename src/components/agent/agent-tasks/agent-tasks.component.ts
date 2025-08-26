import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { PickupService } from '../../../services/pickup.service';
import { PickupRequest } from '../../../models/pickup-request.model';
import { WASTE_TYPES } from '../../../models/waste-type.model';

@Component({
  selector: 'app-agent-tasks',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatChipsModule],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>🚚 Collection Tasks</h1>
        <p>Your assigned pickup routes</p>
      </div>

      <div class="content">
        <div class="stats-bar">
          <div class="stat-item">
            <span class="stat-number">{{ pendingTasks.length }}</span>
            <span class="stat-label">Pending</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ completedTasks.length }}</span>
            <span class="stat-label">Completed Today</span>
          </div>
          <div class="stat-item">
            <button mat-raised-button color="primary" (click)="viewRouteMap()">
              📍 View Route Map
            </button>
          </div>
        </div>

        <div class="tasks-list">
          <h3>Pending Tasks</h3>
          
          <mat-card *ngFor="let task of pendingTasks" class="task-card">
            <mat-card-header>
              <mat-card-title>
                <span class="task-id">#{{ task.id }}</span>
                <span class="priority-badge">{{ getPriority(task) }}</span>
              </mat-card-title>
              <mat-card-subtitle>
                Requested: {{ task.requestDate | date:'MMM d, HH:mm' }}
              </mat-card-subtitle>
            </mat-card-header>
            
            <mat-card-content>
              <div class="task-details">
                <div class="waste-info">
                  <mat-chip-set>
                    <mat-chip *ngFor="let wasteTypeId of task.wasteTypes">
                      {{ getWasteTypeIcon(wasteTypeId) }} {{ getWasteTypeName(wasteTypeId) }}
                    </mat-chip>
                  </mat-chip-set>
                  <p class="quantity">{{ task.quantity }} {{ task.unit }}</p>
                </div>
                
                <div class="location-info">
                  <p><strong>📍 Location:</strong></p>
                  <p class="address">{{ task.location.address }}</p>
                  <p class="distance">~{{ calculateDistance(task) }} km away</p>
                </div>
              </div>
            </mat-card-content>
            
            <mat-card-actions>
              <button mat-raised-button color="primary" (click)="startPickup(task)">
                Start Pickup
              </button>
              <button mat-stroked-button (click)="getDirections(task)">
                📍 Directions
              </button>
            </mat-card-actions>
          </mat-card>

          <div *ngIf="pendingTasks.length === 0" class="empty-state">
            <p>🎉 No pending tasks! Great work!</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .content {
      padding: 20px 0;
    }
    
    .stats-bar {
      display: flex;
      justify-content: space-around;
      background: white;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      margin-bottom: 24px;
    }
    
    .stat-item {
      text-align: center;
    }
    
    .stat-number {
      display: block;
      font-size: 2rem;
      font-weight: bold;
      color: var(--primary-green);
    }
    
    .stat-label {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }
    
    .tasks-list h3 {
      margin-bottom: 16px;
      color: var(--text-primary);
    }
    
    .task-card {
      margin-bottom: 16px;
      transition: transform 0.2s ease;
    }
    
    .task-card:hover {
      transform: translateY(-2px);
    }
    
    .task-id {
      font-weight: 600;
      color: var(--primary-green);
    }
    
    .priority-badge {
      background: #FF9800;
      color: white;
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
    }
    
    .task-details {
      margin: 16px 0;
    }
    
    .waste-info {
      margin-bottom: 16px;
    }
    
    .quantity {
      margin-top: 8px;
      font-weight: 500;
      color: var(--text-primary);
    }
    
    .location-info {
      background: var(--background-light);
      padding: 12px;
      border-radius: 8px;
    }
    
    .address {
      color: var(--text-primary);
      margin: 4px 0;
    }
    
    .distance {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }
    
    .empty-state {
      text-align: center;
      padding: 40px;
      color: var(--text-secondary);
      font-size: 1.1rem;
    }
    
    mat-card-actions button {
      margin-right: 8px;
    }
  `]
})
export class AgentTasksComponent implements OnInit {
  allTasks: PickupRequest[] = [];
  pendingTasks: PickupRequest[] = [];
  completedTasks: PickupRequest[] = [];

  constructor(
    private pickupService: PickupService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadTasks();
  }

  loadTasks() {
    // In real app, this would get tasks assigned to current agent
    this.pickupService.getAllRequests().subscribe({
      next: (tasks) => {
        this.allTasks = tasks;
        this.pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'assigned');
        this.completedTasks = tasks.filter(t => t.status === 'completed' && this.isToday(t.completedDate));
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
      }
    });
  }

  isToday(date: Date | undefined): boolean {
    if (!date) return false;
    const today = new Date();
    const taskDate = new Date(date);
    return today.toDateString() === taskDate.toDateString();
  }

  getPriority(task: PickupRequest): string {
    const requestDate = new Date(task.requestDate);
    const now = new Date();
    const hoursDiff = (now.getTime() - requestDate.getTime()) / (1000 * 3600);
    
    if (hoursDiff > 24) return 'HIGH';
    if (hoursDiff > 12) return 'MEDIUM';
    return 'LOW';
  }

  getWasteTypeName(wasteTypeId: string): string {
    const wasteType = WASTE_TYPES.find(wt => wt.id === wasteTypeId);
    return wasteType?.name || wasteTypeId;
  }

  getWasteTypeIcon(wasteTypeId: string): string {
    const wasteType = WASTE_TYPES.find(wt => wt.id === wasteTypeId);
    return wasteType?.icon || '♻️';
  }

  calculateDistance(task: PickupRequest): number {
    // Mock calculation - in real app would calculate from agent's location
    return Math.round(Math.random() * 15 + 1);
  }

  startPickup(task: PickupRequest) {
    this.router.navigate(['/agent/confirm', task.id]);
  }

  getDirections(task: PickupRequest) {
    // In real app, would open Google Maps with directions
    const url = `https://www.google.com/maps/dir/?api=1&destination=${task.location.lat},${task.location.lng}`;
    window.open(url, '_blank');
  }

  viewRouteMap() {
    this.router.navigate(['/agent/map']);
  }
}