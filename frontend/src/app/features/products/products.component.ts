import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductsService, Producto } from '../../core/services/products.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { SuppliersService } from '../../core/services/suppliers.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent, SidebarComponent],
  templateUrl: './products.component.html'
})
export class ProductsComponent implements OnInit {
  private productsService = inject(ProductsService);
  private fb = inject(FormBuilder);

  productos = signal<Producto[]>([]);
  
  private suppliersService = inject(SuppliersService);
  listaProveedores = signal<any[]>([]);

  ngOnInit(): void {
  this.cargarProductos();

  this.suppliersService.obtenerTodos().subscribe({
    next: (data) => this.listaProveedores.set(data),
    error: () => console.error('No se pudieron cargar los proveedores')
  });
  }

  mostrarFormulario = false;
  editandoId: number | null = null;
  errorMensaje: string | null = null;

  productForm = this.fb.group({
    codigo: ['', [Validators.required, Validators.minLength(3)]],
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    precio: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    id_proveedor: [1, [Validators.required]] // ID base provisional
  });


  cargarProductos(): void {
    this.productsService.obtenerTodos().subscribe({
      next: (data) => this.productos.set(data),
      error: () => this.errorMensaje = 'Error al cargar el inventario de productos.'
    });
  }

  abrirCrear(): void {
    this.editandoId = null;
    this.productForm.reset({ precio: 0, stock: 0, id_proveedor: 1 });
    this.mostrarFormulario = true;
  }

  abrirEditar(producto: Producto): void {
    this.editandoId = producto.id || null;
    this.productForm.patchValue({
      codigo: producto.codigo,
      nombre: producto.nombre,
      precio: producto.precio,
      stock: producto.stock,
      id_proveedor: producto.id_proveedor
    });
    this.mostrarFormulario = true;
  }

  guardar(): void {
    if (this.productForm.invalid) return;

    const datos = this.productForm.value as Producto;

    if (this.editandoId) {
      this.productsService.actualizar(this.editandoId, datos).subscribe({
        next: () => {
          this.cargarProductos();
          this.mostrarFormulario = false;
        },
        error: (err) => this.errorMensaje = err.error?.mensaje || 'Error al actualizar.'
      });
    } else {
      this.productsService.crear(datos).subscribe({
        next: () => {
          this.cargarProductos();
          this.mostrarFormulario = false;
        },
        error: (err) => this.errorMensaje = err.error?.mensaje || 'Error al guardar.'
      });
    }
  }

  eliminar(id: number): void {
    if (confirm('¿Estás completamente seguro de eliminar este producto del inventario?')) {
      this.productsService.eliminar(id).subscribe({
        next: () => this.cargarProductos(),
        error: () => this.errorMensaje = 'No se pudo eliminar el producto.'
      });
    }
  }
}