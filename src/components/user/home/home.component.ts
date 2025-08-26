import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { WasteCategoryCardComponent } from '../../../shared/waste-category-card/waste-category-card.component';
import { WASTE_TYPES, WasteType } from '../../../models/waste-type.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, WasteCategoryCardComponent],
  template: `
    <div class="mobile-container">
      <div class="page-header">
        <h1>♻️ EcoCollect</h1>
        <p>Your Smart Waste Management Solution</p>
      </div>

      <div class="content">
        <div class="welcome-section">
          <h2>What would you like to recycle today?</h2>
        </div>

        <div class="waste-category-grid">
          <app-waste-category-card
            *ngFor="let wasteType of wasteTypes"
            [wasteType]="wasteType"
            [selected]="selectedWasteTypes.includes(wasteType.id)"
            (cardClick)="toggleWasteType($event)"
          ></app-waste-category-card>
        </div>

        <div class="action-section">
          <button 
            class="pickup-button"
            [disabled]="selectedWasteTypes.length === 0"
            (click)="requestPickup()"
          >
            Request Pickup ({{ selectedWasteTypes.length }} items)
          </button>
          
          <div class="quick-actions">
            <button mat-stroked-button (click)="viewHistory()">
              📋 My History
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .content {
      padding: 20px 0;
    }
    
    .welcome-section {
      text-align: center;
      margin-bottom: 30px;
    }
    
    .welcome-section h2 {
      color: var(--text-primary);
      font-weight: 500;
      margin-bottom: 10px;
    }
    
    .action-section {
      text-align: center;
      margin-top: 30px;
    }
    
    .pickup-button:disabled {
      background: #ccc;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }
    
    .quick-actions {
      margin-top: 20px;
    }
    
    .quick-actions button {
      margin: 0 10px;
      border-color: var(--primary-green);
      color: var(--primary-green);
    }
  `]
})
export class HomeComponent {
  wasteTypes = WASTE_TYPES;
  selectedWasteTypes: string[] = [];

  constructor(private router: Router) {}

  toggleWasteType(wasteType: WasteType) {
    const index = this.selectedWasteTypes.indexOf(wasteType.id);
    if (index > -1) {
      this.selectedWasteTypes.splice(index, 1);
    } else {
      this.selectedWasteTypes.push(wasteType.id);
    }
  }

  requestPickup() {
    if (this.selectedWasteTypes.length > 0) {
      this.router.navigate(['/pickup-request'], {
        queryParams: { wasteTypes: this.selectedWasteTypes.join(',') }
      });
    }
  }

  viewHistory() {
    this.router.navigate(['/history']);
  }
}