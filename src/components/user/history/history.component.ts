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
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatChipsModule],
  template: `
    <div class="mobile-container">
      <div class="page-header">
        <h1>📋 Pickup History</h1>
        <p>Track your waste collection requests</p>
      </div>

      <div class="content">
        <div *ngIf="pickupHistory.length === 0" class="empty-state">
          <p>No pickup requests found.</p>
          <button mat-raised-button color="primary" (click)="goHome()">
            Start Your First Pickup
          </button>
        </div>

        <div *ngIf="pickupHistory.length > 0" class="history-list">
          <mat-card *ngFor="let pickup of pickupHistory" class="pickup-card">
            <mat-card-header>
              <mat-card-title class="pickup-title">
                <span class="pickup-id">#{{ pickup.id }}</span>
                <span class="status-chip" [class]="'status-' + pickup.status">
                  {{ pickup.status | titlecase }}
                </span>
              </mat-card-title>
              <mat-card-subtitle>
                {{ pickup.requestDate | date:'MMM d, yyyy' }}
              </mat-card-subtitle>
            </mat-card-header>
            
            <mat-card-content>
              <div class="waste-types">
                <mat-chip-set>
                  <mat-chip *ngFor="let wasteTypeId of pickup.wasteTypes">
                    {{ getWasteTypeIcon(wasteTypeId) }} {{ getWasteTypeName(wasteTypeId) }}
                  </mat-chip>
                </mat-chip-set>
              </div>
              
              <div class="pickup-details">
                <p><strong>Quantity:</strong> {{ pickup.quantity }} {{ pickup.unit }}</p>
                <p><strong>Location:</strong> {{ pickup.location.address }}</p>
                <p *ngIf="pickup.completedDate">
                  <strong>Completed:</strong> {{ pickup.completedDate | date:'MMM d, yyyy HH:mm' }}
                </p>
              </div>

              <div *ngIf="pickup.status === 'completed'" class="recycling-impact">
                <h4>♻️ Environmental Impact</h4>
                <div class="impact-stats">
                  <div class="impact-item">
                    <span class="impact-number">{{ calculateCO2Saved(pickup) }}</span>
                    <span class="impact-label">kg CO₂ saved</span>
                  </div>
                  <div class="impact-item">
                    <span class="impact-number">{{ calculateTreesEquivalent(pickup) }}</span>
                    <span class="impact-label">trees planted equivalent</span>
                  </div>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <div class="actions">
          <button mat-stroked-button (click)="goHome()">
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .content {
      padding: 20px 0;
    }
    
    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--text-secondary);
    }
    
    .history-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    
    .pickup-card {
      transition: transform 0.2s ease;
    }
    
    .pickup-card:hover {
      transform: translateY(-2px);
    }
    
    .pickup-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    
    .pickup-id {
      font-weight: 600;
      color: var(--primary-green);
    }
    
    .waste-types {
      margin: 16px 0;
    }
    
    .pickup-details {
      margin: 16px 0;
    }
    
    .pickup-details p {
      margin: 8px 0;
      color: var(--text-secondary);
    }
    
    .recycling-impact {
      background: linear-gradient(135deg, var(--light-green), #E8F5E8);
      padding: 16px;
      border-radius: 8px;
      margin-top: 16px;
    }
    
    .recycling-impact h4 {
      margin: 0 0 12px 0;
      color: var(--dark-green);
    }
    
    .impact-stats {
      display: flex;
      justify-content: space-around;
    }
    
    .impact-item {
      text-align: center;
    }
    
    .impact-number {
      display: block;
      font-size: 1.5rem;
      font-weight: bold;
      color: var(--primary-green);
    }
    
    .impact-label {
      font-size: 0.8rem;
      color: var(--dark-green);
    }
    
    .actions {
      text-align: center;
      margin-top: 30px;
    }
  `]
})
export class HistoryComponent implements OnInit {
  pickupHistory: PickupRequest[] = [];

  constructor(
    private pickupService: PickupService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    this.pickupService.getPickupHistory('user1').subscribe({
      next: (history) => {
        this.pickupHistory = history.sort((a, b) => 
          new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime()
        );
      },
      error: (error) => {
        console.error('Error loading history:', error);
      }
    });
  }

  getWasteTypeName(wasteTypeId: string): string {
    const wasteType = WASTE_TYPES.find(wt => wt.id === wasteTypeId);
    return wasteType?.name || wasteTypeId;
  }

  getWasteTypeIcon(wasteTypeId: string): string {
    const wasteType = WASTE_TYPES.find(wt => wt.id === wasteTypeId);
    return wasteType?.icon || '♻️';
  }

  calculateCO2Saved(pickup: PickupRequest): number {
    // Mock calculation - in real app would use actual formulas
    return Math.round(pickup.quantity * 2.3);
  }

  calculateTreesEquivalent(pickup: PickupRequest): number {
    // Mock calculation
    return Math.round(pickup.quantity * 0.1);
  }

  goHome() {
    this.router.navigate(['/']);
  }
}