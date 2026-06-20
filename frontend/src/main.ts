import { AppComponent } from './app/app'; // <-- Cambiado aquí
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig) // <-- Cambiado aquí
  .catch((err) => console.error(err));