import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

const API = environment.apiUrl + 'general-settings/';
const headers = new HttpHeaders().set('content-type', 'application/json');
const httpOptions = {
  headers: headers,
};

export interface GeneralSettingData {
  key1: string;
  value1: string | number;
}

@Injectable({
  providedIn: 'root'
})
export class GeneralSettingsService {
  private http = inject(HttpClient);

  update(item: GeneralSettingData): Observable<any> {
    return this.http.post(`${API}`, item, httpOptions);
  }

  findAll(): Observable<any> {
    return this.http.get(`${API}`, httpOptions);
  }

  findByKey1(key1: string): Observable<any> {
    console.log("findByKeyJedne, key1:", key1)
    const params = new HttpParams().set('key1', key1);
    return this.http.get(`${API}findByKey1`, { ...httpOptions, params });
  }

}
