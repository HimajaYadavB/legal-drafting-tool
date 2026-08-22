import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DraftService } from '../../services/draft.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';
  loading = false;

  @Output() loggedIn = new EventEmitter<void>();

  constructor(private draftService: DraftService) {}

  submit(): void {
    if (!this.username || !this.password) {
      this.error = 'Enter both username and password';
      return;
    }
    this.error = '';
    this.loading = true;
    this.draftService.login(this.username, this.password).subscribe({
      next: () => {
        this.loading = false;
        this.loggedIn.emit();
      },
      error: () => {
        this.loading = false;
        this.error = 'Invalid credentials';
      }
    });
  }
}
