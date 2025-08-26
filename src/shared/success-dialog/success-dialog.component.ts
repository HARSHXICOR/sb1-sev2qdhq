import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-success-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="success-dialog">
      <div class="success-icon">
        <mat-icon color="primary">check_circle</mat-icon>
      </div>
      <h2 mat-dialog-title>{{ data.title }}</h2>
      <mat-dialog-content>
        <p>{{ data.message }}</p>
        <div class="otp-section" *ngIf="data.otp">
          <h3>Your OTP</h3>
          <div class="otp-code">{{ data.otp }}</div>
          <p class="otp-instruction">Share this OTP with the collection agent</p>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="center">
        <button mat-raised-button color="primary" (click)="close()">
          Got it!
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .success-dialog {
      text-align: center;
      padding: 20px;
    }
    
    .success-icon mat-icon {
      font-size: 4rem;
      width: 4rem;
      height: 4rem;
      color: var(--primary-green);
    }
    
    .otp-section {
      margin-top: 20px;
      padding: 20px;
      background: var(--background-light);
      border-radius: 8px;
    }
    
    .otp-code {
      font-size: 2rem;
      font-weight: bold;
      color: var(--primary-green);
      margin: 10px 0;
      padding: 10px;
      background: white;
      border-radius: 8px;
      letter-spacing: 4px;
    }
    
    .otp-instruction {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }
  `]
})
export class SuccessDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<SuccessDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  close() {
    this.dialogRef.close();
  }
}