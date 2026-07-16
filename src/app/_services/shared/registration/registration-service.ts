import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

const API = environment.apiUrl + 'register';
const httpOptions = { headers: new HttpHeaders().set('content-type', 'application/json') };

/** --- existing types left as-is --- */
export type Gender = 'm' | 'f' | 's' | null;
export type Category = 'KP' | 'GP' | null;
export type Games = '1g' | '2g' | null;

export interface PersonData {
  id: number | undefined;
  firstname: string;
  lastname: string;
  gender: Gender;
  supperFri: boolean;
  nightFriSat: boolean;
  dinnerSat: boolean | undefined;
  supperSat: boolean;
  nightSatSun: boolean;
  dinnerSun: boolean;
  fee?: number;
}

export interface PlayerData extends PersonData {
  category: Category;
  games: Games;
}

export interface IndividualRegisterData extends PersonData {
  category: Category;
  games: Games;
  city: string;
  email: string;
  repeatEmail: string;
  comment: string | null;
  price: number;
}

/** --- NEW: club registration payload types --- */
export interface ClubInfo {
  name: string;
  nip: string;
  streetNo: string;
  zip_code: string;
  city: string;
}

export interface ContactInfo {
  fullName?: string;
  email: string;
  repeatEmail: string;
  phone?: string;
}

export interface ClubRegisterPayload {
  club: ClubInfo;
  coaches: PersonData[];
  players: PlayerData[];
  contact: ContactInfo;
  comment?: string;
  totals: {
    coachesTotalPrice: number;
    playersTotalPrice: number;
    grandTotal: number;
  };
}

@Injectable({ providedIn: 'root' })
export class RegistrationService {
  private http = inject(HttpClient);

  individualRegister(payload: IndividualRegisterData): Observable<unknown> {
    return this.http.post(`${API}/individual`, payload, httpOptions);
  }

  /** ✅ Correct endpoint + payload type for club registration */
  submitClubRegistration(payload: ClubRegisterPayload): Observable<unknown> {
    return this.http.post(`${API}/club`, payload, httpOptions);
  }

  readEmails(): Observable<unknown> {
    return this.http.get(`${API}/emails`, httpOptions);
  }
}
