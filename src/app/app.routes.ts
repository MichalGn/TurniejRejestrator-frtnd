import { Routes } from '@angular/router';
import { ClubRegisterPage } from './pages/club-register-page/club-register-page';
import { Pagenotfound } from './pages/pagenotfound/pagenotfound';
import { loginGuard } from './_guards/login/login-guard';
import { HomePage } from './pages/admin/home-page/home-page';
import { Settings } from './pages/admin/settings/settings';
import { UserList } from './pages/admin/users/user-list/user-list';
import { IndividualRegisterPage } from './pages/individual-register-page/individual-register-page';
import { MainPage } from './pages/main-page/main-page';

export const routes: Routes = [
    { path: '', pathMatch: 'full', redirectTo: 'main' },
    { path: 'main', component: MainPage },
    { path: 'individualRegister', component: IndividualRegisterPage },
    { path: 'clubRegister', component: ClubRegisterPage },
    { path: 'admin', component: HomePage,  canActivate: [loginGuard], children: [
        { path: 'users', component: UserList,  canActivate: [loginGuard] },
        { path: 'settings', component: Settings,  canActivate: [loginGuard] },
    ]},
    // { path: '**', component: ClubRegisterPage },
];
