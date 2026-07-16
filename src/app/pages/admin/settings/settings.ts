import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { InputDialog } from '../../../shared/dialogs/input-dialog/input-dialog';
import { MatDialog } from '@angular/material/dialog';
import { GeneralSettingData, GeneralSettingsService } from '../../../_services/general-settings/general-settings-service';

@Component({
  selector: 'app-settings',
  imports: [CommonModule, MatListModule, MatIconModule, MatButtonModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss'
})
export class Settings {

  settingsDef = [
    { acronym: 'title', label: 'Tytuł:', value: '' },

    { acronym: 'kp_1g_0n', label: 'Opłata festiwalowa: KP - 1 gra - 0 noclegów [PLN]:', value: '' },
    { acronym: 'kp_1g_1n', label: 'Opłata festiwalowa: KP - 1 gra - 1 nocleg [PLN]:', value: '' },
    { acronym: 'kp_1g_2n', label: 'Opłata festiwalowa: KP - 1 gra - 2 noclegi [PLN]:', value: '' },

    { acronym: 'kp_2g_0n', label: 'Opłata festiwalowa: KP - 2 gry - 0 noclegów [PLN]:', value: '' },
    { acronym: 'kp_2g_1n', label: 'Opłata festiwalowa: KP - 2 gry - 1 nocleg [PLN]:', value: '' },
    { acronym: 'kp_2g_2n', label: 'Opłata festiwalowa: KP - 2 gry - 2 noclegi [PLN]:', value: '' },

    { acronym: 'gp_1g_0n', label: 'Opłata festiwalowa: GP - 1 gra - 0 noclegów [PLN]:', value: '' },
    { acronym: 'gp_1g_1n', label: 'Opłata festiwalowa: GP - 1 gra - 1 nocleg [PLN]:', value: '' },
    { acronym: 'gp_1g_2n', label: 'Opłata festiwalowa: GP - 1 gra - 2 noclegi [PLN]:', value: '' },

    { acronym: 'gp_2g_0n', label: 'Opłata festiwalowa: GP - 2 gry - 0 noclegów [PLN]:', value: '' },
    { acronym: 'gp_2g_1n', label: 'Opłata festiwalowa: GP - 2 gry - 1 nocleg [PLN]:', value: '' },
    { acronym: 'gp_2g_2n', label: 'Opłata festiwalowa: GP - 2 gry - 2 noclegi [PLN]:', value: '' },

    { acronym: 'tr_1n', label: 'Trener - 1 nocleg [PLN]:', value: '' },
    { acronym: 'tr_2n', label: 'Trener - 2 noclegi [PLN]:', value: '' },

    { acronym: 'tr_1n_s', label: 'Trener - 1 nocleg - pokój jednoosobowy [PLN]:', value: '' },
    { acronym: 'tr_2n_s', label: 'Trener - 2 noclegi - pokój jednoosobowy [PLN]:', value: '' },

    { acronym: 'dinner', label: 'Cena za obiad [PLN]:', value: '' },
    { acronym: 'supper', label: 'Cena za kolację [PLN]:', value: '' },
  ];

  dialog = inject(MatDialog);
  service = inject(GeneralSettingsService);
  loading = false;

  ngOnInit(): void {
    this.findAll();
  }

  findAll(): void {
    this.loading = true;
    this.service.findAll().subscribe({
      next: (res: GeneralSettingData[] | { data: GeneralSettingData[] }) => {
        const rows: GeneralSettingData[] = Array.isArray(res) ? res : (res?.data ?? []);
        console.log('findAll → rows:', rows);

        // key1 -> value1 (coerce to string for consistency)
        const byKey = new Map<string, string>(
          rows.map(r => [r.key1, r.value1 == null ? '' : String(r.value1)])
        );

        // fill values into settingsDef by acronym
        this.settingsDef = this.settingsDef.map(item => ({
          ...item,
          value: byKey.get(item.acronym) ?? item.value ?? ''
        }));

      },
      error: (err: any) => console.error('findAll failed', err),
      complete:() => this.loading = false
    });
  }

  edit(item: any): void {
    const dialogRef = this.dialog.open(InputDialog, {
      data: { title: item.label, defaultValue: item.value },
    });

    dialogRef.afterClosed().subscribe((result: string) => {
      if (result) {
        this.service.update({ key1: item.acronym, value1: result }).subscribe(() => {
          console.log('Item updated:', result);
          this.findAll();
        });
      }
    });
  }
}
