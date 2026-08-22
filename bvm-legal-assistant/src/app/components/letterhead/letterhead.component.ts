import { Component } from '@angular/core';

@Component({
  selector: 'app-letterhead',
  standalone: true,
  templateUrl: './letterhead.component.html',
  styleUrls: ['./letterhead.component.css']
})
export class LetterheadComponent {
  firmName = 'BVM Associates';
  advocateName = 'B. Venkatamuni, B.A., B.L. — Advocate';
  role = 'Advocate';
}
