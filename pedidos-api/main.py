# Para Ejecutar
# Primero, colocamos

# cd pedidos-api

## python -m uvicorn main:app --reload

# Debe aparecer: 
# INFO: Uvicorn running on http://127.0.0.1:8000

# Cuando aparezca completo, entramos a :

#http://localhost:8000/pedidos

# Dcoumentación
# http://localhost:8000/docs#/default/obtener_pedidos_pedidos_get

# ─────────────────────────────────────────────
# IMPORTACIONES
# ─────────────────────────────────────────────

# FastAPI — el framework para crear la API
from fastapi import FastAPI

# CORS — permite que Angular (puerto 4200) hable con FastAPI (puerto 8000)
from fastapi.middleware.cors import CORSMiddleware

# Pydantic — define la "forma" de los datos que recibimos
from pydantic import BaseModel

# sqlite3 — librería de Python para manejar bases de datos SQLite
# viene incluida en Python, no necesita instalarse
import sqlite3

# ─────────────────────────────────────────────
# CONFIGURACIÓN DE LA APP
# ─────────────────────────────────────────────

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────
# BASE DE DATOS
# ─────────────────────────────────────────────

def conectar():
    # Crea o abre el archivo pedidos.db en la misma carpeta
    # Es como "abrir" Excel — si no existe, lo crea
    conn = sqlite3.connect("pedidos.db")
    
    # row_factory permite que los resultados vengan como diccionarios
    # en vez de tuplas — así podemos acceder por nombre: fila["nombre"]
    conn.row_factory = sqlite3.Row
    return conn

def inicializar_db():
    # Crea la tabla Pedidos si no existe todavía
    # Es como crear una hoja en Excel con columnas definidas
    conn = conectar()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS pedidos (
            id      INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre  TEXT    NOT NULL,
            estado  TEXT    NOT NULL DEFAULT 'Solicitado',
            precio  REAL    NOT NULL
        )
    """)
    conn.commit()
    conn.close()

# Ejecutamos la inicialización cuando arranca el servidor
inicializar_db()

# ─────────────────────────────────────────────
# MODELO
# ─────────────────────────────────────────────

class PedidoNuevo(BaseModel):
    nombre: str
    precio: float

# ─────────────────────────────────────────────
# ENDPOINTS
# ─────────────────────────────────────────────

@app.get("/pedidos")
def obtener_pedidos():
    conn = conectar()
    # Ejecutamos una consulta SQL — trae todos los pedidos
    filas = conn.execute("SELECT * FROM pedidos").fetchall()
    conn.close()
    # Convertimos cada fila a diccionario para poder devolverla como JSON
    return [dict(fila) for fila in filas]

@app.post("/pedidos")
def agregar_pedido(pedido: PedidoNuevo):
    conn = conectar()
    # INSERT INTO es SQL para agregar una fila nueva a la tabla
    # Los ? son placeholders — evitan inyección SQL
    conn.execute(
        "INSERT INTO pedidos (nombre, estado, precio) VALUES (?, ?, ?)",
        (pedido.nombre, "Solicitado", pedido.precio)
    )
    conn.commit()
    conn.close()
    return {"mensaje": "Pedido agregado"}

@app.put("/pedidos/{pedido_id}")
def cambiar_estado(pedido_id: int, estado: str):
    conn = conectar()
    # UPDATE modifica una fila existente
    # WHERE filtra por id para modificar solo ese pedido
    conn.execute(
        "UPDATE pedidos SET estado = ? WHERE id = ?",
        (estado, pedido_id)
    )
    conn.commit()
    conn.close()
    return {"mensaje": "Estado actualizado"}

@app.delete("/pedidos/{pedido_id}")
def eliminar_pedido(pedido_id: int):
    conn = conectar()
    # DELETE FROM elimina la fila con ese id
    conn.execute("DELETE FROM pedidos WHERE id = ?", (pedido_id,))
    conn.commit()
    conn.close()
    return {"mensaje": "Pedido eliminado"}