// TUTORIAL GRATUTO DE ANGULAR//
//https://angular.dev/tutorials//
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import {FormsModule } from '@angular/forms';
//Diseñamos la "Interfaz" básica//
interface Pedido {
    id: number;
    nombre: string;
    estado: string;
    precio: number;
}

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})

 //----------------------------------------------------------------//
//Llamamos a la Función "Pedido"  y adjudicamos las  variables//
//----------------------------------------------------------------//
export class App { 

   // - Configuración HTTP -
private apiUrl = 'http://localhost:8000';

constructor(private http: HttpClient) {
  this.cargarPedidos();
}
    nuevoNombre: string = '';
    nuevoEstado: string = 'Solicitado';
    nuevoPrecio: number = 0;
    filtroActivo: string = 'Todos';

    pedidos: Pedido[] = [];

//-------------------------
// Método para el filtro de búsqueda
//-------------------------

//Variable para el filtro de búsqueda
    get pedidosFiltrados() {
        if (this.filtroActivo === 'Todos') {
            return this.pedidos;
        }
    return this.pedidos.filter(p => p.estado === this.filtroActivo);
}

// Solapas para "Estadísticas" //

get totalPedidos() {
    return this.pedidos.length;
}

get totalSolicitados() {
    return this.pedidos.filter(p => p.estado === 'Solicitado').length;
}

get totalCocinando() {
    return this.pedidos.filter(p => p.estado === 'Cocinando').length;
}

get totalRetirados() {
    return this.pedidos.filter(p => p.estado === 'Retirado').length;
}

get porcentajeCompletado() { 
    if (this.totalPedidos === 0) {
        return 0;
    }
    return Math.round((this.totalRetirados / this.totalPedidos) * 100);
}

get totalRecaudado() {
  return this.pedidos
    .filter(p => p.estado === 'Retirado')
    .reduce((suma, p) => suma + p.precio, 0)
    .toFixed(2);
}
/*reduce: recorre el array y va acumulando un 
valor. Empieza en 0 (la suma inicial), y por 
cada pedido retirado le suma el precio. Es la 
forma más limpia de sumar valores de un array 
en TypeScript.
*/

/*------------------------
//Entradas "Predeterminadas"
---------------------------*/

//Creamos los métodos//

    cargarPedidos() {
    this.http.get<any[]>(`${this.apiUrl}/pedidos`).subscribe(datos => {
    this.pedidos = datos;
    });
    }

agregarPedido(nombre: string, precio: number): void {
    if (nombre.trim() === '') return;
    
    // En vez de push al array local, mandamos un POST a FastAPI
    this.http.post<any>(`${this.apiUrl}/pedidos`, {
        nombre: nombre,
        precio: precio
    }).subscribe(() => {
        // Cuando FastAPI confirma que guardó, recargamos la lista
        this.cargarPedidos();
        this.nuevoNombre = '';
        this.nuevoPrecio = 0;
    });
}

    eliminarPedido(indice: number): void {
    // Obtenemos el id real del pedido desde el array
    const id = this.pedidos[indice].id;
    
    // Mandamos DELETE a FastAPI con ese id
    this.http.delete(`${this.apiUrl}/pedidos/${id}`)
    .subscribe(() => {
        // Cuando FastAPI confirma, recargamos la lista
        this.cargarPedidos();
    });
}

    cambiarEstado(indice: number, nuevoEstado: string): void {
    // Obtenemos el id real del pedido
    const id = this.pedidos[indice].id;
    
    // Mandamos PUT a FastAPI con el id y el nuevo estado
    this.http.put(`${this.apiUrl}/pedidos/${id}?estado=${nuevoEstado}`, {})
    .subscribe(() => {
        // Cuando FastAPI confirma, recargamos la lista
        this.cargarPedidos();
    });
}
}