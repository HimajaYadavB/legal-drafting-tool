import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DocumentDrafterComponent } from './components/document-drafter/document-drafter.component';
import { LoginComponent } from './components/login/login.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, DocumentDrafterComponent, LoginComponent],
  template: `
    <app-login *ngIf="!isLoggedIn" (loggedIn)="isLoggedIn = true"></app-login>
    <app-document-drafter *ngIf="isLoggedIn"></app-document-drafter>
  `
})
export class AppComponent {
  isLoggedIn = false;
}