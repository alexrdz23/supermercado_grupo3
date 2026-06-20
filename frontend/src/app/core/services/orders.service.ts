import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrdenCompra {
  id?: number;
  numero_orden: string;
  id_proveedor: number;
  proveedor_nombre?: string;
  fecha: string;
  total: number;
  estado: 'Pendiente' | 'Recibido' | 'Cancelado';
}

@Injectable({
  providedIn: 'root'
})
export class OrdersService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/ordenes';

  obtenerTodas(): Observable<OrdenCompra[]> {
    return this.http.get<OrdenCompra[]>(this.apiUrl);
  }

  crear(orden: OrdenCompra): Observable<any> {
    return this.http.post<any>(this.apiUrl, orden);
  }

  cambiarEstado(id: number, estado: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/estado`, { estado });
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}