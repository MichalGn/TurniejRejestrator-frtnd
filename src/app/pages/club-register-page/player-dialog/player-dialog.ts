import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatOptionModule } from '@angular/material/core';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogContent, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AccomodationAndMeal } from '../../../shared/accomodation-and-meal/accomodation-and-meal';
import { Category, Games, Gender, PlayerData, RegistrationService } from '../../../_services/shared/registration/registration-service';
import { SnackbarService } from '../../../_services/shared/snackbar/snackbar';

@Component({
  selector: 'app-player-dialog',
  imports: [ FormsModule,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
    MatCheckboxModule,
    AccomodationAndMeal,
    ReactiveFormsModule],
  templateUrl: './player-dialog.html',
  styleUrl: './player-dialog.scss'
})
export class PlayerDialog {
readonly dialogRef = inject(MatDialogRef<PlayerDialog>);
  readonly data = inject<PlayerData>(MAT_DIALOG_DATA);
  readonly service = inject(RegistrationService);
  readonly snackbar = inject(SnackbarService);

  readonly edit = (this.data as any).edit;
  readonly familyMode = !!(this.data as any).familyMode;
  readonly title = this.edit ? 'Edytuj zawodnika' : 'Dodaj zawodnika';
  readonly buttonDesc = this.edit ? 'Zmień' : 'Zapisz';

  firstname: string = this.data.firstname;
  lastname: string = this.data.lastname;
  birthYear: number = this.data.birthYear;
  gender: Gender = this.data.gender;
  category: Category = this.data.category;
  games: Games = this.data.games;
  loading: boolean = false;
  accGroup: FormGroup;

  maxYear = new Date().getFullYear();

  constructor(private fb: FormBuilder) {
    this.accGroup = this.fb.group({
      nightFriSat: [false],
      supperFri: [false],
      dinnerSat: [false],
      nightSatSun: [false],
      supperSat: [false],
      dinnerSun: [false],
    });
  }

  ngOnInit(): void {
    // prefill firstname/lastname if present
    this.firstname = this.data?.firstname ?? this.firstname ?? '';
    this.lastname = this.data?.lastname ?? this.lastname ?? '';
    this.birthYear = this.data?.birthYear ?? this.birthYear ?? '';
    this.gender = this.data?.gender ?? this.gender ?? null;

    // prefill the reactive group for edit
    this.accGroup.patchValue({
      nightFriSat: !!this.data?.nightFriSat,
      supperFri: !!this.data?.supperFri,
      dinnerSat: !!this.data?.dinnerSat,
      nightSatSun: !!this.data?.nightSatSun,
      supperSat: !!this.data?.supperSat,
      dinnerSun: !!this.data?.dinnerSun,
    });

    // optional: debug changes to ensure binding works
    this.accGroup.valueChanges.subscribe(v => console.log('accGroup changed:', v));
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  onAddClick(): void {
    const acc = this.accGroup.getRawValue();
    console.log('Accommodation/meal:', acc);

    const player: PlayerData = {
      id: undefined,

      firstname: this.firstname,
      lastname: this.lastname,
      birthYear: this.birthYear,
      gender: this.gender,
      category: this.category,
      games: this.games,

      supperFri: acc.supperFri,
      nightFriSat: acc.nightFriSat,
      dinnerSat: acc.dinnerSat,

      supperSat: acc.supperSat,
      nightSatSun: acc.nightSatSun,
      dinnerSun: acc.dinnerSun,
    };
    this.dialogRef.close(player);
  }

  onEditClick(): void {
  const acc = this.accGroup.getRawValue();

  const player: PlayerData = {
    // keep the original id (or undefined if new)
    id: this.data?.id,

    // editable fields
    firstname: this.firstname,
    lastname: this.lastname,
    birthYear: this.birthYear,
    gender: this.gender,
    category: this.category,
    games: this.games,

    // toggles from the reactive group
    supperFri:  acc.supperFri,
    nightFriSat: acc.nightFriSat,
    dinnerSat:  acc.dinnerSat,
    supperSat:  acc.supperSat,
    nightSatSun: acc.nightSatSun,
    dinnerSun:  acc.dinnerSun,
  };

  this.dialogRef.close(player);
}

  onChange(username: string | undefined): void {
    console.log('Coach changed to:', username);
    //this.usernameExists = !!username && this.existingUsernames.includes(username);
  }
}
