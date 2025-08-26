import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { GoogleMapsModule } from '@angular/google-maps';

import { LocationService } from '../../../services/location.service';
import { PickupService } from '../../../services/pickup.service';
import { SuccessDialogComponent } from '../../../shared/success-dialog/success-dialog.component';
import { WASTE_TYPES, WasteType } from '../../../models/waste-type.model';

@Component({
  selector: 'app-pickup-request',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    MatCardModule, 
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSliderModule,
    MatDialogModule,
    GoogleMapsModule
  ],
  template: `
    <div class="mobile-container">
      <div class="page-header">
        <h1>📦 Pickup Request</h1>
        <p>Schedule your waste collection</p>
      </div>

      <div class="content">
        <form [formGroup]="pickupForm" (ngSubmit)="onSubmit()">
          
          <mat-card class="form-section">
            <mat-card-header>
              <mat-card-title>Selected Waste Types</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="selected-waste-types">
                <div 
                  *ngFor="let wasteType of selectedWasteTypesDetails" 
                  class="waste-chip"
                >
                  {{ wasteType.icon }} {{ wasteType.name }}
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="form-section">
            <mat-card-header>
              <mat-card-title>Quantity</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="quantity-section">
                <mat-slider
                  class="quantity-slider"
                  formControlName="quantity"
                  min="1"
                  max="50"
                  step="1"
                  discrete
                >
                  <input matSliderThumb>
                </mat-slider>
                <div class="quantity-display">
                  {{ pickupForm.get('quantity')?.value }} 
                  <mat-form-field>
                    <mat-select formControlName="unit">
                      <mat-option value="kg">kg</mat-option>
                      <mat-option value="bags">bags</mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="form-section">
            <mat-card-header>
              <mat-card-title>Location</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <button 
                type="button" 
                mat-stroked-button 
                (click)="getCurrentLocation()"
                [disabled]="loadingLocation"
                class="location-button"
              >
                📍 {{ loadingLocation ? 'Getting Location...' : 'Use Current Location' }}
              </button>
              
              <div *ngIf="currentLocation" class="location-info">
                <p><strong>Location:</strong> {{ currentLocation.address }}</p>
                
                <google-map
                  class="pickup-map"
                  height="200px"
                  width="100%"
                  [center]="mapCenter"
                  [zoom]="15"
                >
                  <map-marker
                    [position]="mapCenter"
                    [options]="markerOptions"
                  ></map-marker>
                </google-map>
              </div>
            </mat-card-content>
          </mat-card>

          <div class="form-actions">
            <button 
              type="submit" 
              class="pickup-button"
              [disabled]="!pickupForm.valid || !currentLocation || submitting"
            >
              {{ submitting ? 'Submitting...' : 'Schedule Pickup' }}
            </button>
            
            <button 
              type="button" 
              mat-stroked-button 
              (click)="goBack()"
              class="back-button"
            >
              Back to Home
            </button>
          </div>
          
        </form>
      </div>
    </div>
  `,
  styles: [`
    .content {
      padding: 20px 0;
    }
    
    .form-section {
      margin-bottom: 20px;
    }
    
    .selected-waste-types {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    
    .waste-chip {
      background: var(--light-green);
      color: var(--dark-green);
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }
    
    .quantity-section {
      padding: 20px 0;
    }
    
    .quantity-slider {
      width: 100%;
      margin-bottom: 20px;
    }
    
    .quantity-display {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 1.2rem;
      font-weight: 600;
    }
    
    .location-button {
      width: 100%;
      margin-bottom: 20px;
      padding: 12px;
      border-color: var(--primary-green);
      color: var(--primary-green);
    }
    
    .location-info {
      text-align: left;
    }
    
    .pickup-map {
      margin-top: 15px;
      border-radius: 8px;
      overflow: hidden;
    }
    
    .form-actions {
      text-align: center;
      padding: 20px 0;
    }
    
    .form-actions button {
      margin: 10px;
      width: calc(50% - 20px);
    }
    
    .back-button {
      border-color: var(--text-secondary);
      color: var(--text-secondary);
    }
  `]
})
export class PickupRequestComponent implements OnInit {
  pickupForm: FormGroup;
  selectedWasteTypes: string[] = [];
  selectedWasteTypesDetails: WasteType[] = [];
  currentLocation: any = null;
  loadingLocation = false;
  submitting = false;
  
  mapCenter: google.maps.LatLngLiteral = { lat: 40.7128, lng: -74.0060 };
  markerOptions: google.maps.MarkerOptions = {
    draggable: false,
    icon: {
      url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${encodeURIComponent('#4CAF50')}" width="32" height="32">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        </svg>
      `)
    }
  };

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private locationService: LocationService,
    private pickupService: PickupService,
    private dialog: MatDialog
  ) {
    this.pickupForm = this.fb.group({
      quantity: [5, [Validators.required, Validators.min(1)]],
      unit: ['kg', Validators.required]
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['wasteTypes']) {
        this.selectedWasteTypes = params['wasteTypes'].split(',');
        this.selectedWasteTypesDetails = WASTE_TYPES.filter(
          wt => this.selectedWasteTypes.includes(wt.id)
        );
      }
    });
  }

  getCurrentLocation() {
    this.loadingLocation = true;
    
    this.locationService.getCurrentLocation().subscribe({
      next: async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        this.mapCenter = { lat, lng };
        
        const address = await this.locationService.reverseGeocode(lat, lng);
        this.currentLocation = { lat, lng, address };
        
        this.loadingLocation = false;
      },
      error: (error) => {
        console.error('Error getting location:', error);
        this.loadingLocation = false;
        // Use default location
        this.currentLocation = {
          lat: 40.7128,
          lng: -74.0060,
          address: 'Default location (please enable GPS)'
        };
      }
    });
  }

  onSubmit() {
    if (this.pickupForm.valid && this.currentLocation) {
      this.submitting = true;
      
      const requestData = {
        userId: 'user1', // In real app, get from auth service
        wasteTypes: this.selectedWasteTypes,
        quantity: this.pickupForm.get('quantity')?.value,
        unit: this.pickupForm.get('unit')?.value,
        location: this.currentLocation
      };

      this.pickupService.createPickupRequest(requestData).subscribe({
        next: (response) => {
          this.submitting = false;
          this.dialog.open(SuccessDialogComponent, {
            data: {
              title: 'Pickup Scheduled!',
              message: 'Your waste collection has been scheduled. A collection agent will contact you soon.',
              otp: response.otp
            },
            disableClose: true,
            width: '90%',
            maxWidth: '400px'
          }).afterClosed().subscribe(() => {
            this.router.navigate(['/']);
          });
        },
        error: (error) => {
          console.error('Error creating pickup request:', error);
          this.submitting = false;
        }
      });
    }
  }

  goBack() {
    this.router.navigate(['/']);
  }
}