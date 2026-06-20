import { Component, signal, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';

interface DetalleProducto {
  id_producto: number;
  nombre: string;
  cantidad: number;
  precio: number;
}

@Component({
  selector: 'app-ordenes',
  standalone: true,
  imports: [ReactiveFormsModule, NavbarComponent, SidebarComponent],
  templateUrl: './orders.component.html'
})
export class OrdenesComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);

  ordenForm!: FormGroup;

  // Listas traídas desde la base de datos
  proveedores = signal<any[]>([]);
  productosDisponibles = signal<any[]>([]);

  productosAgregados = signal<DetalleProducto[]>([]);

  ngOnInit(): void {
    this.initForm();
    this.cargarProveedores();
    this.cargarProductos();
  }

  initForm(): void {
    const numeroAleatorio = Math.floor(1000 + Math.random() * 9000);
    const hoy = new Date().toISOString().split('T')[0];

    this.ordenForm = this.fb.group({
      num_orden: [`OC-${numeroAleatorio}`, Validators.required],
      id_proveedor: ['', Validators.required],
      fecha_emision: [hoy, Validators.required]
    });
  }

  cargarProveedores(): void {
    this.http.get<any[]>('http://localhost:3000/api/proveedores').subscribe({
      next: (data) => this.proveedores.set(data),
      error: (err) => console.error('Error al cargar proveedores:', err)
    });
  }

  cargarProductos(): void {
    this.http.get<any[]>('http://localhost:3000/api/productos').subscribe({
      next: (data) => this.productosDisponibles.set(data),
      error: (err) => console.error('Error al cargar productos:', err)
    });
  }

  agregarProductoDetalle(idProductoStr: string, cantidadStr: string): void {
    const id_producto = parseInt(idProductoStr, 10);
    const cantidad = parseInt(cantidadStr, 10);

    if (!id_producto || cantidad <= 0) return;

    const prodMaster = this.productosDisponibles().find(p => p.id === id_producto);
    if (!prodMaster) return;

    const actuales = [...this.productosAgregados()];
    const existe = actuales.find(p => p.id_producto === id_producto);

    if (existe) {
      existe.cantidad += cantidad;
      this.productosAgregados.set(actuales);
    } else {
      this.productosAgregados.update(prev => [...prev, {
        id_producto,
        nombre: prodMaster.nombre,
        cantidad,
        precio: prodMaster.precio
      }]);
    }
  }

  removerProductoDetalle(index: number): void {
    this.productosAgregados.update(prev => prev.filter((_, i) => i !== index));
  }

  calcularTotal(): number {
    return this.productosAgregados().reduce((acc, item) => acc + (item.cantidad * item.precio), 0);
  }

  emitirOrden(): void {
    if (this.ordenForm.invalid || this.productosAgregados().length === 0) return;

    const payload = {
      num_orden: this.ordenForm.value.num_orden,
      id_proveedor: parseInt(this.ordenForm.value.id_proveedor, 10),
      fecha_emision: this.ordenForm.value.fecha_emision,
      monto_total: this.calcularTotal(),
      productos: this.productosAgregados().map(p => ({
        id_producto: p.id_producto,
        cantidad: p.cantidad,
        precio_unitario: p.precio
      }))
    };

    this.http.post('http://localhost:3000/api/ordenes', payload).subscribe({
      next: (res) => {
        alert('Orden de Compra emitida y guardada con éxito en la Base de Datos.');
        this.productosAgregados.set([]);
        this.initForm();
      },
      error: (err) => {
        console.error('Error del backend al guardar la orden:', err);
        alert('Fallo al guardar la orden. Revisa los logs del servidor.');
      }
    });
  }
}