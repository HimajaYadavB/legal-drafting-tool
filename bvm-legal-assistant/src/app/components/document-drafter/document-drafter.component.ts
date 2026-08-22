import { Component } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LetterheadComponent } from '../letterhead/letterhead.component';
import { DraftService, NoticeFields, PlaintFields, DraftResponse } from '../../services/draft.service';

type Mode = 'notice' | 'plaint';

@Component({
  selector: 'app-document-drafter',
  standalone: true,
  imports: [CommonModule, FormsModule, LetterheadComponent],
  providers: [DatePipe],
  templateUrl: './document-drafter.component.html',
  styleUrls: ['./document-drafter.component.css']
})
export class DocumentDrafterComponent {
  mode: Mode = 'notice';

  notice: NoticeFields = {
    senderName: '',
    senderAddress: '',
    recipientName: '',
    recipientAddress: '',
    facts: '',
    demand: '',
    daysToComply: '15',
    date: ''
  };

  plaint: PlaintFields = {
    court: '',
    plaintiff: '',
    defendant: '',
    facts: '',
    relief: '',
    valuation: '',
    date: ''
  };

  matterType = 'other-civil';
  matterTypes = ['money-recovery', 'cheque-bounce', 'tenancy', 'employment', 'consumer', 'other-civil'];

  draftResult: DraftResponse | null = null;
  loading = false;
  errorMessage = '';

  constructor(private draftService: DraftService, private datePipe: DatePipe) {}

  setMode(m: Mode): void {
    this.mode = m;
    this.draftResult = null;
    this.errorMessage = '';
  }

  formattedDate(raw: string): string {
    if (!raw) return '';
    return this.datePipe.transform(raw, 'd MMMM y') ?? '';
  }

  generate(): void {
    this.errorMessage = '';
    this.loading = true;
    this.draftResult = null;

    const payload = this.mode === 'notice'
      ? { documentType: 'notice' as const, matterType: this.matterType, facts: this.notice as unknown as Record<string, string> }
      : { documentType: 'plaint' as const, matterType: this.matterType, facts: this.plaint as unknown as Record<string, string> };

    this.draftService.generateDraft(payload).subscribe({
      next: (result) => {
        this.draftResult = result;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Could not generate draft. Check the backend is running and you are logged in.';
        this.loading = false;
      }
    });
  }

  async copyToClipboard(): Promise<void> {
    if (!this.draftResult) return;
    await navigator.clipboard.writeText(this.draftResult.draftText);
  }

  print(): void {
    window.print();
  }
}