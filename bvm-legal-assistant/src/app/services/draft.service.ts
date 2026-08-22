import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_BASE = 'http://localhost:4000/api';

export interface NoticeFields {
  senderName: string;
  senderAddress: string;
  recipientName: string;
  recipientAddress: string;
  facts: string;
  demand: string;
  daysToComply: string;
  date: string;
}

export interface PlaintFields {
  court: string;
  plaintiff: string;
  defendant: string;
  facts: string;
  relief: string;
  valuation: string;
  date: string;
}

export interface RetrievedClause {
  text: string;
  score: number;
  section: string;
  sourceFile: string;
}

export interface DraftResponse {
  documentType: 'notice' | 'plaint';
  draftText: string;
  usedClauses: RetrievedClause[];
  missingRequiredFields: string[];
}

export interface DraftRequestPayload {
  documentType: 'notice' | 'plaint';
  matterType: string;
  facts: Record<string, string>;
}

@Injectable({ providedIn: 'root' })
export class DraftService {
  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${API_BASE}/auth/login`,
      { username, password },
      { withCredentials: true }
    );
  }

  logout(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${API_BASE}/auth/logout`,
      {},
      { withCredentials: true }
    );
  }

  generateDraft(payload: DraftRequestPayload): Observable<DraftResponse> {
    return this.http.post<DraftResponse>(`${API_BASE}/draft`, payload, {
      withCredentials: true
    });
  }
}
