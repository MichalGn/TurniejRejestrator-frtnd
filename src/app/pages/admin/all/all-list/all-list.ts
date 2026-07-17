import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { RegistrationService } from '../../../../_services/shared/registration/registration-service';
import { SnackbarService } from '../../../../_services/shared/snackbar/snackbar';
import { HttpErrorResponse } from '@angular/common/http';
import { ListHeader } from "../../../../shared/list-header/list-header";
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { CommonModule } from '@angular/common';
import { MatIconModule } from "@angular/material/icon";
import jsPDF from 'jspdf';
import autoTable, { CellDef, RowInput } from 'jspdf-autotable';
import '../../../../../../public/fonts/Roboto-Regular-normal.js';
import '../../../../../../public/fonts/Roboto-Bold-normal.js';
import '../../../../../../public/fonts/Roboto-Italic-normal.js';
import { GeneralSettingsService } from '../../../../_services/general-settings/general-settings-service';
import { finalize } from 'rxjs';


@Component({
  selector: 'app-all-list',
  imports: [CommonModule, ListHeader, MatTableModule, MatProgressSpinnerModule, MatIconModule, MatSortModule],
  templateUrl: './all-list.html',
  styleUrl: './all-list.scss'
})
export class AllList implements OnInit {

  @ViewChild(MatSort) sort!: MatSort;

  title: string = 'Wszyscy uczestnicy';
  service = inject(RegistrationService)
  loading = false;
  private snackbar = inject(SnackbarService);
  displayedColumns: string[] = ['rowNumber', 'clubName', 'lastname', 'firstname', 'gender', 'birthYear', 'category', 'games', 'supper_fri', 'night_fri_sat', 'dinner_sat', 'supper_sat', 'night_sat_sun', 'dinner_sun', 'price_pln'];
  private generalSettingsService = inject(GeneralSettingsService);

  pdfTitle = '';          // title shown in the PDF header

  dataSource = new MatTableDataSource<any>([]);

  ngAfterViewInit() {
    //sorting
    this.dataSource.sortingDataAccessor = (row: any, column: string) => {
      switch (column) {
        case 'clubName': return row.clubName ?? '';
        case 'lastname': return row.playerSpec?.personSpec?.lastname ?? '';
        case 'firstname': return row.playerSpec?.personSpec?.firstname ?? '';
        case 'gender': return this.getRoom(row.playerSpec?.personSpec?.gender ?? '').toLowerCase();
        case 'birthYear': return Number(row.playerSpec?.birthYear) || 0;
        case 'category': return row.playerSpec?.category ?? '';
        case 'games': return Number(row.playerSpec?.games) || 0;
        case 'supper_fri': return row.playerSpec?.personSpec?.supperFri ? 1 : 0;
        case 'night_fri_sat': return row.playerSpec?.personSpec?.nightFriSat ? 1 : 0;
        case 'dinner_sat': return (row.playerSpec?.personSpec?.dinnerSat ?? row.dinnerSat) ? 1 : 0;
        case 'supper_sat': return row.playerSpec?.personSpec?.supperSat ? 1 : 0;
        case 'night_sat_sun': return row.playerSpec?.personSpec?.nightSatSun ? 1 : 0;
        case 'dinner_sun': return row.playerSpec?.personSpec?.dinnerSun ? 1 : 0;
        case 'price_pln': return Number(row.playerSpec?.personSpec?.price) || 0;
        default: return '';
      }
    };
    this.dataSource.sort = this.sort;

    // filtering
    this.dataSource.filterPredicate = (row: any, filter: string) => {
      const t = (v: any) => (v ?? '').toString().toLowerCase();

      const p = row.playerSpec?.personSpec ?? {};
      const flat = [
        row.clubName,
        p.lastname, p.firstname,
        this.getRoom(p.gender),                 // pokój as text
        row.playerSpec?.birthYear,
        row.playerSpec?.category,
        row.playerSpec?.games,
        p.supperFri ? '✓ tak true' : 'nie',     // let user type ✓ or “tak”
        p.nightFriSat ? '✓ tak true' : 'nie',
        (p.dinnerSat ?? row.dinnerSat) ? '✓ tak true' : 'nie',
        p.supperSat ? '✓ tak true' : 'nie',
        p.nightSatSun ? '✓ tak true' : 'nie',
        p.dinnerSun ? '✓ tak true' : 'nie',
        p.price
      ].map(t).join(' ');

      return flat.includes(filter.trim().toLowerCase());
    }
  }

  ngOnInit(): void {
    // 1) Title – independent
    this.generalSettingsService.findByKey1('title').subscribe({
      next: (res: any) => this.pdfTitle = res?.data ?? res?.value1 ?? '',
      error: () => (this.pdfTitle = ''),
    });

    // 2) Rows – independent, with spinner
    this.loading = true;
    this.service.readAll()
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (resp: any) => {
          // same coercion you had before
          const rows =
            Array.isArray(resp) ? resp :
              Array.isArray(resp?.data) ? resp.data :
                Array.isArray(resp?.items) ? resp.items : [];

          this.dataSource.data = rows;          // keep same instance
          if (this.sort) this.dataSource.sort = this.sort;
        },
        error: (err: HttpErrorResponse) => {
          const msg = err?.error?.message ?? 'Unknown error';
          this.snackbar.showError('Błąd w pobieraniu listy uczestników. ' + msg);
        }
        // no complete needed; finalize handles spinner
      });
  }

  // ngOnInit(): void {
  //   // title – independent request, no spinner
  //   this.generalSettingsService.findByKey1('title').subscribe({
  //     next: (res: any) => this.pdfTitle = res?.data ?? res?.value1 ?? '',
  //     error: () => (this.pdfTitle = ''),
  //   });

  //   // existing code that loads table rows ...
  //   this.loading = true;
  //   this.service.readAll()
  //     .pipe(finalize(() => this.loading = false))
  //     .subscribe({ /* your existing next/error/complete */ });
  // }

  // ngOnInit(): void {
  //   this.loading = true;
  //   this.service.readAll().subscribe({
  //     next: (resp: any) => {
  //       console.log('ngOnInit resp:', resp);

  //       // Coerce to array from common shapes: [], {data: []}, {items: []}
  //       const rows =
  //         Array.isArray(resp) ? resp :
  //           Array.isArray(resp?.data) ? resp.data :
  //             Array.isArray(resp?.items) ? resp.items :
  //               [];

  //       this.dataSource.data = rows;                // <- keep same instance
  //       if (this.sort) this.dataSource.sort = this.sort;
  //     },
  //     error: (err: HttpErrorResponse) => {
  //       this.loading = false;
  //       const msg = (err.error && err.error.message) ? err.error.message : 'Unknown error';
  //       this.snackbar.showError('Błąd w pobieraniu listy uczestników. ' + msg);
  //     },
  //     complete: () => {
  //       this.loading = false;
  //     },
  //   });
  // }


  handleDataSourceChanged(updatedDataSource: MatTableDataSource<any>): void {
    // this.dataSource = updatedDataSource;
  }

  handleLoadingChanged(loading: boolean): void {
    this.loading = loading;
    //this.cdr.detectChanges();
  }

  // rowNumber(row: any): number {
  //   // Start from filtered data (what mat-table uses)
  //   const base = this.dataSource.filteredData.slice();

  //   // Apply current sort (so numbering matches UI order)
  //   const ordered = this.dataSource.sort
  //     ? this.dataSource.sortData(base, this.dataSource.sort)
  //     : base;

  //   const idx = ordered.indexOf(row);
  //   if (idx === -1) return 0;

  //   // Reverse numbering: last row -> 1
  //   return ordered.length - idx;
  // }

  getRoom(gender: string): string {
    switch (gender) {
      case 'm': return "męski";
      case 'f': return "damski";
      case 's': return "jednoosobowy";
      default: return "?";
    }
  }

  get rows(): any[] { return this.dataSource?.filteredData ?? []; }

  get totalGames(): number {
    return this.rows.reduce((s, r) => s + (Number(r.playerSpec?.games) || 0), 0);
  }

  get cntSupperFri(): number { return this.rows.filter(r => !!r.playerSpec?.personSpec?.supperFri).length; }
  get cntNightFriSat(): number { return this.rows.filter(r => !!r.playerSpec?.personSpec?.nightFriSat).length; }
  get cntDinnerSat(): number {
    return this.rows.filter(r => (r.playerSpec?.personSpec?.dinnerSat ?? r?.dinnerSat) === true).length;
  }
  get cntSupperSat(): number { return this.rows.filter(r => !!r.playerSpec?.personSpec?.supperSat).length; }
  get cntNightSatSun(): number { return this.rows.filter(r => !!r.playerSpec?.personSpec?.nightSatSun).length; }
  get cntDinnerSun(): number { return this.rows.filter(r => !!r.playerSpec?.personSpec?.dinnerSun).length; }

  get totalPrice(): number {
    return this.rows.reduce((s, r) => s + (Number(r.playerSpec?.personSpec?.price) || 0), 0);
  }

  handleExportToCsvFile() {
    const rows: any[] = this.dataSource.filteredData ?? [];
    if (!rows.length) {
      this.snackbar.showWarning('Brak danych do eksportu.');
      return;
    }

    // CSV helpers
    const SEP = ';';
    const esc = (v: any): string => {
      const s = (v ?? '').toString();
      return (s.includes('"') || s.includes('\n') || s.includes(SEP))
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };
    const room = (g: string) => this.getRoom(g);
    const b = (v: any) => (v ? '1' : '0');                            // booleans as 1/0
    const price = (v: any) => {
      const n = Number(v);
      return Number.isFinite(n) ? n.toFixed(2).replace('.', ',') : '';
    };

    // Header (keep in the same order as your table/PDF)
    const header = [
      '#', 'Klub', 'Nazwisko', 'Imię', 'Pokój', 'Rok ur.', 'Kategoria', 'Liczba gier',
      'Kolacja pt', 'Noc pt/sb', 'Obiad sb', 'Kolacja sb', 'Noc sb/nie', 'Obiad nie', 'Cena [PLN]'
    ];

    // Body
    const bodyLines = rows.map((r: any, i: number) => {
      const p = r.playerSpec?.personSpec ?? {};
      const cells = [
        i + 1,
        r.clubName ?? '',
        p.lastname ?? '',
        p.firstname ?? '',
        room(p.gender ?? ''),
        r.playerSpec?.birthYear ?? '',
        r.playerSpec?.category ?? '',
        r.playerSpec?.games ?? '',
        b(p.supperFri),
        b(p.nightFriSat),
        b(p.dinnerSat ?? r.dinnerSat),
        b(p.supperSat),
        b(p.nightSatSun),
        b(p.dinnerSun),
        price(p.price),
      ];
      return cells.map(esc).join(SEP);
    });

    // Totals (footer)
    const totalGames = rows.reduce((s, r) => s + (Number(r.playerSpec?.games) || 0), 0);
    const cntSupperFri = rows.filter(r => !!r.playerSpec?.personSpec?.supperFri).length;
    const cntNightFS = rows.filter(r => !!r.playerSpec?.personSpec?.nightFriSat).length;
    const cntDinnerSat = rows.filter(r => (r.playerSpec?.personSpec?.dinnerSat ?? r?.dinnerSat) === true).length;
    const cntSupperSat = rows.filter(r => !!r.playerSpec?.personSpec?.supperSat).length;
    const cntNightSS = rows.filter(r => !!r.playerSpec?.personSpec?.nightSatSun).length;
    const cntDinnerSun = rows.filter(r => !!r.playerSpec?.personSpec?.dinnerSun).length;
    const totalPrice = rows.reduce((s, r) => s + (Number(r.playerSpec?.personSpec?.price) || 0), 0);

    // Put 6 empties + "Razem" in col 7, then numbers to align with header
    const footerRow = [
      '', '', '', '', '', '', 'Razem',
      totalGames, cntSupperFri, cntNightFS, cntDinnerSat, cntSupperSat, cntNightSS, cntDinnerSun, price(totalPrice)
    ].map(esc).join(SEP);

    // Optional filter banner on top
    const filter = (this.dataSource.filter || '').trim();
    const topLines = filter
      ? [`Filtr: ${filter} — wyników: ${rows.length} / ${this.dataSource.data.length}`, '']
      : [];

    // Build CSV (with BOM for Excel/Polish diacritics)
    const csv = '\uFEFF' + [
      ...topLines,
      header.map(esc).join(SEP),
      ...bodyLines,
      footerRow
    ].join('\r\n');

    // Download
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const filename = `uczestnicy_${pad(now.getFullYear() % 100)}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}.csv`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    this.snackbar.showSuccess('Eksport CSV gotowy.');
  }


  handleExportToPdfFile() {
    const rows = this.dataSource.filteredData;
    if (!rows.length) {
      this.snackbar.showWarning('Brak danych do eksportu.');
      return;
    }

    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.setFont('Roboto-Regular', 'normal');

    const pageWidth = doc.internal.pageSize.getWidth();
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const dateStr = `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    // header line: title (left) + date (right)
    doc.setFontSize(8);
    const topY = 10;
    doc.text(this.pdfTitle || '', 10, topY);
    doc.text(`Data: ${dateStr}`, pageWidth - 10, topY, { align: 'right' });

    // section title
    doc.setFontSize(12);
    doc.text('Wszyscy uczestnicy', pageWidth / 2, 18, { align: 'center' });

    // optional filter info
    let startY = 30;
    const activeFilter = (this.dataSource.filter || '').trim();
    if (activeFilter) {
      doc.setFontSize(10);
      const info = `Filtr: ${activeFilter} — wyników: ${rows.length} / ${this.dataSource.data.length}`;
      const wrapped = doc.splitTextToSize(info, pageWidth - 20);
      const y = 24;
      doc.text(wrapped, 10, y);
      const lineHeight = 6;
      startY = y + wrapped.length * lineHeight + 4;
    }

    // helpers
    const mark = (v: any) => Boolean(v); // keep raw boolean, we’ll draw a tick in hooks
    const room = (g: string) => this.getRoom(g);
    const price = (v: any) => {
      const n = Number(v);
      return Number.isFinite(n) ? n.toFixed(2) : '';
    };

    // head
    const head = [[
      '#', 'Klub', 'Nazwisko', 'Imię', 'Pokój', 'Rok ur.', 'Kategoria', 'Liczba gier',
      'Kolacja pt', 'Noc pt/sb', 'Obiad sb', 'Kolacja sb', 'Noc sb/nie', 'Obiad nie', 'Cena [PLN]'
    ]];

    // body (note: boolean columns are TRUE/FALSE now)
    const body = rows.map((r: any, i: number) => {
      const p = r.playerSpec?.personSpec ?? {};
      return [
        i + 1,
        r.clubName ?? '',
        p.lastname ?? '',
        p.firstname ?? '',
        room(p.gender ?? ''),
        r.playerSpec?.birthYear ?? '',
        r.playerSpec?.category ?? '',
        r.playerSpec?.games ?? '',

        mark(p.supperFri),
        mark(p.nightFriSat),
        mark(p.dinnerSat ?? r.dinnerSat),
        mark(p.supperSat),
        mark(p.nightSatSun),
        mark(p.dinnerSun),
        price(p.price),
      ];
    });

    // totals
    const totalGames = rows.reduce((s: number, r: any) => s + (Number(r.playerSpec?.games) || 0), 0);
    const cntSupperFri = rows.filter(r => !!r.playerSpec?.personSpec?.supperFri).length;
    const cntNightFriSat = rows.filter(r => !!r.playerSpec?.personSpec?.nightFriSat).length;
    const cntDinnerSat = rows.filter(r => (r.playerSpec?.personSpec?.dinnerSat ?? r?.dinnerSat) === true).length;
    const cntSupperSat = rows.filter(r => !!r.playerSpec?.personSpec?.supperSat).length;
    const cntNightSatSun = rows.filter(r => !!r.playerSpec?.personSpec?.nightSatSun).length;
    const cntDinnerSun = rows.filter(r => !!r.playerSpec?.personSpec?.dinnerSun).length;
    const totalPrice = rows.reduce((s: number, r: any) => s + (Number(r.playerSpec?.personSpec?.price) || 0), 0);

    const foot: RowInput[] = [[
      { content: 'Razem', colSpan: 7, styles: { halign: 'right', fontStyle: 'bold' } },
      { content: String(totalGames), styles: { halign: 'right', fontStyle: 'bold' } },
      { content: String(cntSupperFri), styles: { halign: 'center', fontStyle: 'bold' } },
      { content: String(cntNightFriSat), styles: { halign: 'center', fontStyle: 'bold' } },
      { content: String(cntDinnerSat), styles: { halign: 'center', fontStyle: 'bold' } },
      { content: String(cntSupperSat), styles: { halign: 'center', fontStyle: 'bold' } },
      { content: String(cntNightSatSun), styles: { halign: 'center', fontStyle: 'bold' } },
      { content: String(cntDinnerSun), styles: { halign: 'center', fontStyle: 'bold' } },
      { content: totalPrice.toFixed(2), styles: { halign: 'right', fontStyle: 'bold' } },
    ]];

    // which columns are boolean (0-based index)
    const CHECK_COLS = new Set([8, 9, 10, 11, 12, 13]);

    autoTable(doc, {
      startY,
      head,
      body,
      foot,
      styles: {
        font: 'Roboto-Regular',
        fontStyle: 'normal',
        fontSize: 10,
        cellPadding: 2
      },
      headStyles: { fillColor: [41, 128, 185], textColor: [255, 255, 255] },
      footStyles: { fillColor: [245, 245, 245], textColor: [0, 0, 0] },
      columnStyles: {
        5: { halign: 'right' },  // Rok ur.
        7: { halign: 'right' },  // Liczba gier
        8: { halign: 'center' },
        9: { halign: 'center' },
        10: { halign: 'center' },
        11: { halign: 'center' },
        12: { halign: 'center' },
        13: { halign: 'center' },
        14: { halign: 'right' }   // Cena [PLN]
      },

      // 1) hide true/false text in boolean cells
      didParseCell: (d) => {
        if (d.section === 'body' && CHECK_COLS.has(d.column.index)) {
          d.cell.text = []; // suppress printing "true"/"false"
        }
      },

      // 2) draw a vector tick when raw value is true
      didDrawCell: (d) => {
        // draw ticks only in body rows and only in boolean columns
        if (d.section !== 'body' || !CHECK_COLS.has(d.column.index)) return;

        const isChecked = d.cell.raw === true;
        if (!isChecked) return;

        const { x, y, width, height } = d.cell;
        const cx = x + width / 2;
        const cy = y + height / 2;

        // ---- smaller check mark ----
        const SCALE = 0.20;                    // 0.25–0.35 gives a small/clean tick
        const s = Math.min(width, height) * SCALE;

        doc.setDrawColor(0);
        doc.setLineWidth(Math.max(0.2, s / 5)); // thinner stroke for small tick

        // two short segments forming ✓
        const x1 = cx - 0.6 * s, y1 = cy + 0.05 * s;
        const x2 = cx - 0.1 * s, y2 = cy + 0.8 * s;
        const x3 = cx + 0.9 * s, y3 = cy - 0.8 * s;

        doc.line(x1, y1, x2, y2);
        doc.line(x2, y2, x3, y3);
      }

    });

    const filename =
      `uczestnicy_${pad(now.getFullYear() % 100)}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}.pdf`;
    doc.save(filename);
    this.snackbar.showSuccess('PDF wygenerowany.');
  }


}
