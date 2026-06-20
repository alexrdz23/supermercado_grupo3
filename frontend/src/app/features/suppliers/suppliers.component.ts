import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SuppliersService, Proveedor } from '../../core/services/suppliers.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent, SidebarComponent],
  templateUrl: './suppliers.component.html'
})
export class SuppliersComponent implements OnInit {
  private suppliersService = inject(SuppliersService);
  private fb = inject(FormBuilder);

  proveedores = signal<Proveedor[]>([]);
  mostrarFormulario = false;
  editandoId: number | null = null;
  errorMensaje: string | null = null;

  supplierForm = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    contacto: ['', [Validators.required]],
    telefono: ['', [Validators.required, Validators.pattern('^[0-9+ ]{8,15}$')]],
    email: ['', [Validators.required, Validators.email]]
  });

  ngOnInit(): void {
    this.cargarProveedores();
  }

  cargarProveedores(): void {
    this.suppliersService.obtenerTodos().subscribe({
      next: (data) => this.proveedores.set(data),
      error: () => this.errorMensaje = 'Error al conectar con la lista de proveedores.'
    });
  }

  abrirCrear(): void {
    this.editandoId = null;
    this.supplierForm.reset();
    this.mostrarFormulario = true;
  }

  abrirEditar(p: Proveedor): void {
    this.editandoId = p.id || null;
    this.supplierForm.patchValue({
      nombre: p.nombre,
      contacto: p.contacto,
      telefono: p.telefono,
      email: p.correo
    });
    this.mostrarFormulario = true;
  }

  guardar(): void {
    if (this.supplierForm.invalid) return;
    const datos = this.supplierForm.value as Proveedor;

    if (this.editandoId) {
      this.suppliersService.actualizar(this.editandoId, datos).subscribe({
        next: () => { this.cargarProveedores(); this.mostrarFormulario = false; },
        error: (err) => this.errorMensaje = err.error?.mensaje || 'Error al actualizar.'
      });
    } else {
      this.suppliersService.crear(datos).subscribe({
        next: () => { this.cargarProveedores(); this.mostrarFormulario = false; },
        error: (err) => this.errorMensaje = err.error?.mensaje || 'Error al registrar.'
      });
    }
  }

  eliminar(id: number): void {
    if (confirm('¿Quitar a este proveedor de la lista?')) {
      this.suppliersService.eliminar(id).subscribe({
        next: () => this.cargarProveedores(),
        error: () => this.errorMensaje = 'No se puede eliminar el proveedor (puede tener productos enlazados).'
      });
    }
  }
}