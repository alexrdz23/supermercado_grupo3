import { Component } from '@angular/core';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NavbarComponent, SidebarComponent],
  template: `
    <app-navbar></app-navbar>

    <div class="d-flex">
      <app-sidebar></app-sidebar>

      <main class="flex-grow-1 p-4">
        <div class="container-fluid bg-white p-4 rounded shadow-sm">
          <h2 class="fw-bold text-success mb-3">Panel de Control General</h2>
          <p class="text-muted">Bienvenido al sistema de control de inventarios, compras y abastecimiento.</p>
          <hr>
          
          <div class="row g-4 mt-2">
            <div class="col-md-4">
              <div class="card border-start border-success border-4 p-3 shadow-sm">
                <div class="text-muted small uppercase fw-bold">Productos en Tienda</div>
                <div class="h3 fw-bold mt-1">124</div>
              </div>
            </div>

            <div class="col-md-4">
              <div class="card border-start border-warning border-4 p-3 shadow-sm">
                <div class="text-muted small uppercase fw-bold">Proveedores Activos</div>
                <div class="h3 fw-bold mt-1">12</div>
              </div>
            </div>

            <div class="col-md-4">
              <div class="card border-start border-info border-4 p-3 shadow-sm">
                <div class="text-muted small uppercase fw-bold">Órdenes Emitidas</div>
                <div class="h3 fw-bold mt-1">45</div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  `
})
export class DashboardComponent {}