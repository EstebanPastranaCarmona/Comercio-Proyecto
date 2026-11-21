// Cliente API para backend SQLite (Casa Tamarindo)

export interface ApiProducto {
  id: number;
  name: string;
  description: string;
  priceCRC: number;
  priceUSD: number;
  category: string;
  stock: number;
  imageUrl: string;
}

export interface ClienteData {
  nombre: string;
  correo: string;
  telefono: string;
  direccion: string;
}

export interface PedidoItemData {
  id_producto: number;
  name: string;
  quantity: number;
  priceCRC: number;
  priceUSD: number;
}

export interface AdminPedido {
  id: number;
  numeroPedido: string;
  fecha: string;
  totalCRC: number;
  totalUSD: number;
  estado: string;
  cliente: ClienteData & { id: number };
  pago: {
    id: number;
    metodo: string;
    estado: string;
  };
  items: {
    id_detalle: number;
    id_producto: number;
    name: string;
    quantity: number;
    priceCRC: number;
  }[];
}

export interface CreatePedidoPayload {
  cliente: ClienteData;
  items: PedidoItemData[];
  metodo_pago: string;
  totalCRC: number;
  totalUSD: number;
}

export interface CreatePedidoResponse {
  success: boolean;
  numeroPedido: string;
  idPedido: number;
  fecha: string;
  cliente: ClienteData & { id: number };
  items: PedidoItemData[];
  totalCRC: number;
  totalUSD: number;
  pago: {
    id: number;
    metodo: string;
    estado: string;
  };
  mensaje: string;
}

export const api = {
  async getProductos(categoria?: string): Promise<ApiProducto[]> {
    const url = categoria && categoria !== 'todos'
      ? `/api/productos?categoria=${encodeURIComponent(categoria)}`
      : '/api/productos';

    const res = await fetch(url);
    if (!res.ok) throw new Error('Error al cargar productos');
    const json = await res.json();
    return json.data || [];
  },

  async getCategorias(): Promise<string[]> {
    const res = await fetch('/api/categorias');
    if (!res.ok) throw new Error('Error al cargar categorías');
    const json = await res.json();
    return json.data || [];
  },

  async getPedidos(): Promise<AdminPedido[]> {
    const res = await fetch('/api/pedidos');
    if (!res.ok) throw new Error('Error al cargar pedidos');
    const json = await res.json();
    return json.data || [];
  },

  async actualizarEstadoPedido(id: number, estado: string): Promise<boolean> {
    const res = await fetch(`/api/pedidos/${id}/estado`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado }),
    });
    if (!res.ok) throw new Error('Error al actualizar estado del pedido');
    const json = await res.json();
    return json.success;
  },

  async registrarCliente(datos: {
    nombre: string;
    correo: string;
    telefono: string;
    direccion: string;
    password: string;
  }): Promise<{ success: boolean; cliente: ClienteData & { id_cliente: number }; mensaje: string }> {
    const res = await fetch('/api/auth/cliente/registro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'No se pudo completar el registro');
    }
    return json;
  },

  async loginCliente(correo: string, password: string): Promise<{ success: boolean; cliente: ClienteData & { id_cliente: number }; mensaje: string }> {
    const res = await fetch('/api/auth/cliente/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, password }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Credenciales inválidas');
    }
    return json;
  },

  async crearPedido(payload: CreatePedidoPayload): Promise<CreatePedidoResponse> {
    const res = await fetch('/api/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'No se pudo procesar el pedido');
    }
    return json;
  },
};
