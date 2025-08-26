import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { WasteType } from '../../models/waste-type.model';

@Component({
  selector: 'app-waste-category-card',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  template: `
    <mat-card 
      class="waste-card" 
      [class.selected]="selected"
      (click)="onCardClick()"
    >
      <mat-card-content>
        <span class="waste-icon">{{ wasteType.icon }}</span>
        <h3>{{ wasteType.name }}</h3>
        <p class="description">{{ wasteType.description }}</p>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .waste-card {
      cursor: pointer;
      transition: all 0.3s ease;
      text-align: center;
      min-height: 150px;
      display: flex;
      align-items: center;
    }
    
    .waste-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 16px rgba(0,0,0,0.15);
    }
    
    .waste-card.selected {
      background: var(--light-green);
      border: 2px solid var(--primary-green);
    }
    
    .waste-icon {
      font-size: 3rem;
      display: block;
      margin-bottom: 8px;
    }
    
    h3 {
      margin: 8px 0;
      font-weight: 600;
      color: var(--text-primary);
    }
    
    .description {
      font-size: 0.85rem;
      color: var(--text-secondary);
      margin: 0;
    }
  `]
})
export class WasteCategoryCardComponent {
  @Input() wasteType!: WasteType;
  @Input() selected = false;
  @Output() cardClick = new EventEmitter<WasteType>();

  onCardClick() {
    this.cardClick.emit(this.wasteType);
  }
}