import { Component, inject, Input } from '@angular/core';
import { MatInputModule } from "@angular/material/input";
import { MatCardModule } from "@angular/material/card";
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-club-panel',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatCardModule],
  templateUrl: './club-panel.html',
  styleUrl: './club-panel.scss'
})
export class ClubPanel {
  @Input({ required: true }) group!: FormGroup;
  @Input() familyMode = false;
  get f() { return this.group.controls as any; }


}
