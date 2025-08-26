import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog } from '@angular/material/dialog';
import { PickupService } from '../../../services/pickup.service';
import { PickupRequest } from '../../../models/pickup-request.model';
import { WASTE_TYPES } from '../../../models/waste-type.model';
import { SuccessDialogComponent } from '../../../shared/success-dialog/success-dialog.component';

@Component({
  selector: 'app-agent-confirm',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule
  ],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>✅ Confirm Pickup</h1>
        <p>Verify and complete the collection</p>
      </div>

      <div class="content" *ngIf="pickupRequest">
        <mat-card class="pickup-summary">
          <mat-card-header>
            <mat-card-title>Pickup Details</mat-card-title>
            <mat-card-subtitle>Request #{{ pickupRequest.id }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="summary-grid">
              <div class="summary-item">
                <strong>📍 Location:</strong>
                <p>{{ pickupRequest.location.address }}</p>
              </div>
              
              <div class="summary-item">
                <strong>📦 Waste Types:</strong>
                <div class="waste-types">
                  <span 
                    *ngFor="let wasteTypeId of pickupRequest.wasteTypes"
                    class="waste-chip"
                  >
                    {{ getWasteTypeIcon(wasteTypeId) }} {{ getWasteTypeName(wasteTypeId) }}
                  </span>
                </div>
              </div>
              
              <div class="summary-item">
                <strong>⚖️ Quantity:</strong>
                <p>{{ pickupRequest.quantity }} {{ pickupRequest.unit }}</p>
              </div>
              
              <div class="summary-item">
                <strong>📅 Requested:</strong>
                <p>{{ pickupRequest.requestDate | date:'MMM d, yyyy HH:mm' }}</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="otp-verification">
          <mat-card-header>
            <mat-card-title>🔐 OTP Verification</mat-card-title>
            <mat-card-subtitle>Enter the OTP provided by the customer</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="otpForm" (ngSubmit)="onSubmit()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Enter OTP</mat-label>
                <input 
                  matInput 
                  formControlName="otp"
                  placeholder="4-digit OTP"
                  maxlength="4"
                  type="tel"
                >
                <mat-error *ngIf="otpForm.get('otp')?.hasError('required')">
                  OTP is required
                </mat-error>
                <mat-error *ngIf="otpForm.get('otp')?.hasError('pattern')">
                  OTP must be 4 digits
                </mat-error>
              </mat-form-field>
              
              <div class="form-actions">
                <button 
                  type="submit" 
                  mat-raised-button 
                  color="primary"
                  [disabled]="!otpForm.valid || verifying"
                  class="verify-button"
                >
                  {{ verifying ? 'Verifying...' : '✅ Verify & Complete Pickup' }}
                </button>
                
                <button 
                  type="button" 
                  mat-stroked-button 
                  (click)="goBack()"
                  class="back-button"
                >
                  ← Back to Tasks
                </button>
              </div>
            </form>
          </mat-card-content>
        </mat-card>

        <div class="helpful-info">
          <mat-card>
            <mat-card-content>
              <h4>💡 Helpful Tips</h4>
              <ul>
                <li>Ask the customer for their 4-digit OTP</li>
                <li>Verify the waste types match what's collected</li>
                <li>Take a photo of the collected waste for records</li>
                <li>Ensure proper handling of hazardous materials</li>
              </ul>
            </mat-card-content>
          </mat-card>
        </div>
      </div>

      <div *ngIf="!pickupRequest" class="loading-state">
        <p>Loading pickup details...</p>
      </div>
    </div>
  `,
  styles: [`
    .content {
      padding: 20px 0;
      max-width: 600px;
      margin: 0 auto;
    }
    
    .pickup-summary {
      margin-bottom: 24px;
    }
    
    .summary-grid {
      display: grid;
      gap: 16px;
    }
    
    .summary-item {
      padding: 12px;
      background: var(--background-light);
      border-radius: 8px;
    }
    
    .summary-item strong {
      display: block;
      margin-bottom: 8px;
      color: var(--text-primary);
    }
    
    .summary-item p {
      margin: 0;
      color: var(--text-secondary);
    }
    
    .waste-types {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    
    .waste-chip {
      background: var(--light-green);
      color: var(--dark-green);
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 0.85rem;
      font-weight: 500;
    }
    
    .otp-verification {
      margin-bottom: 24px;
    }
    
    .full-width {
      width: 100%;
    }
    
    .form-actions {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 20px;
    }
    
    .verify-button {
      padding: 16px;
      font-size: 1.1rem;
    }
    
    .back-button {
      color: var(--text-secondary);
      border-color: var(--text-secondary);
    }
    
    .helpful-info {
      margin-bottom: 24px;
    }
    
    .helpful-info h4 {
      margin-bottom: 12px;
      color: var(--primary-green);
    }
    
    .helpful-info ul {
      margin: 0;
      padding-left: 20px;
    }
    
    .helpful-info li {
      margin-bottom: 8px;
      color: var(--text-secondary);
    }
    
    .loading-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--text-secondary);
    }
    
    @media (max-width: 768px) {
      .form-actions {
        margin-top: 16px;
      }
      
      .verify-button {
        padding: 14px;
        font-size: 1rem;
      }
    }
  `]
})
export class AgentConfirmComponent implements OnInit {
  otpForm: FormGroup;
  pickupRequest: PickupRequest | null = null;
  verifying = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private pickupService: PickupService,
    private dialog: MatDialog
  ) {
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]]
    });
  }

  ngOnInit() {
    const requestId = this.route.snapshot.paramMap.get('id');
    if (requestId) {
      this.loadPickupRequest(requestId);
    }
  }

  loadPickupRequest(requestId: string) {
    this.pickupService.getAllRequests().subscribe({
      next: (requests) => {
        this.pickupRequest = requests.find(req => req.id === requestId) || null;
        if (!this.pickupRequest) {
          this.router.navigate(['/agent/tasks']);
        }
      },
      error: (error) => {
        console.error('Error loading pickup request:', error);
        this.router.navigate(['/agent/tasks']);
      }
    });
  }

  onSubmit() {
    if (this.otpForm.valid && this.pickupRequest) {
      this.verifying = true;
      const enteredOtp = this.otpForm.get('otp')?.value;
      
      this.pickupService.verifyOTP(this.pickupRequest.id, enteredOtp).subscribe({
        next: (isValid) => {
          if (isValid) {
            this.completePickup();
          } else {
            this.verifying = false;
            alert('Invalid OTP. Please check with the customer and try again.');
          }
        },
        error: (error) => {
          console.error('Error verifying OTP:', error);
          this.verifying = false;
        }
      });
    }
  }

  completePickup() {
    if (this.pickupRequest) {
      this.pickupService.completePickup(this.pickupRequest.id).subscribe({
        next: (completedRequest) => {
          this.verifying = false;
          this.dialog.open(SuccessDialogComponent, {
            data: {
              title: 'Pickup Completed! ✅',
              message: `Successfully completed pickup #${completedRequest.id}. Great work!`
            },
            disableClose: true,
            width: '90%',
            maxWidth: '400px'
          }).afterClosed().subscribe(() => {
            this.router.navigate(['/agent/tasks']);
          });
        },
        error: (error) => {
          console.error('Error completing pickup:', error);
          this.verifying = false;
        }
      });
    }
  }

  getWasteTypeName(wasteTypeId: string): string {
    const wasteType = WASTE_TYPES.find(wt => wt.id === wasteTypeId);
    return wasteType?.name || wasteTypeId;
  }

  getWasteTypeIcon(wasteTypeId: string): string {
    const wasteType = WASTE_TYPES.find(wt => wt.id === wasteTypeId);
    return wasteType?.icon || '♻️';
  }

  goBack() {
    this.router.navigate(['/agent/tasks']);
  }
}