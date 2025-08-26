import { Routes } from '@angular/router';

// User App Routes
import { HomeComponent } from './components/user/home/home.component';
import { PickupRequestComponent } from './components/user/pickup-request/pickup-request.component';
import { HistoryComponent } from './components/user/history/history.component';

// Agent App Routes  
import { AgentTasksComponent } from './components/agent/agent-tasks/agent-tasks.component';
import { AgentMapComponent } from './components/agent/agent-map/agent-map.component';
import { AgentConfirmComponent } from './components/agent/agent-confirm/agent-confirm.component';

// Admin Dashboard Routes
import { AdminDashboardComponent } from './components/admin/admin-dashboard/admin-dashboard.component';

export const routes: Routes = [
  // User App Routes
  { path: '', component: HomeComponent },
  { path: 'pickup-request', component: PickupRequestComponent },
  { path: 'history', component: HistoryComponent },

  // Agent App Routes
  { path: 'agent/tasks', component: AgentTasksComponent },
  { path: 'agent/map', component: AgentMapComponent },
  { path: 'agent/confirm/:id', component: AgentConfirmComponent },

  // Admin Dashboard Routes
  { path: 'admin/dashboard', component: AdminDashboardComponent },

  // Redirect unknown routes to home
  { path: '**', redirectTo: '' }
];