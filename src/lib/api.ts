// Cliente API para backend SQLite (Casa Tamarindo)

export interface ApiProducto {
  id: number;
  name: string;
  description: string;
  priceCRC: number;
  priceUSD: number;
  category: string;
  stock: number;
  isAvailable?: boolean;
  imageUrl: string;
}

export interface ClienteData {
  nombre: string;
  correo: string;
  telefono: string;
  direccion: string;
}

export interface LogisticaPedido {
  modalidad: string;
  zona: string;
  costoEnvioCRC: number;
  tiempoEstimado: string;
  responsable: string;
  notasCliente?: string;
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
  logistica: LogisticaPedido;
  cliente: ClienteData & { id: number };
  pago: {
    id: number;
    metodo: string;
    estado: string;
    referencia?: string;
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
  logistica?: {
    modalidad: string;
    notasCliente?: string;
  };
}

export interface CreatePedidoResponse {
  success: boolean;
  numeroPedido: string;
  idPedido: number;
  fecha: string;
  cliente: ClienteData & { id: number };
  logistica: LogisticaPedido;
  items: PedidoItemData[];
  subtotalCRC?: number;
  totalCRC: number;
  totalUSD: number;
  pago: {
    id: number;
    metodo: string;
    estado: string;
    referencia?: string;
  };
  mensaje: string;
}

export interface AdminCliente {
  id_cliente: number;
  nombre: string;
  correo: string;
  telefono: string;
  direccion: string;
  total_pedidos: number;
  monto_acumulado: number;
}

export interface ConsultaSoporte {
  id_consulta: number;
  nombre: string;
  correo: string;
  telefono: string;
  tipo: string;
  numero_pedido: string;
  mensaje: string;
  estado: 'pendiente' | 'atendida';
  respuesta: string;
  fecha: string;
}

export interface AdminMetricas {
  totalPedidos: number;
  ventasTotalesCRC: number;
  ventasTotalesUSD: number;
  porEstado: {
    confirmado: number;
    en_preparacion: number;
    en_camino: number;
    entregado: number;
  };
  totalClientes: number;
  totalProductos: number;
  consultasPendientes: number;
  stockBajo: {
    id_producto: number;
    nombre: string;
    categoria: string;
    existencia: number;
  }[];
  metodosPago: {
    metodo: string;
    cantidad: number;
    totalCRC: number;
  }[];
  topProductos: {
    nombre: string;
    unidades: number;
    ingresosCRC: number;
  }[];
}

export const api = {
  async getProductos(categoria?: string, busqueda?: string, incluirAgotados = true): Promise<ApiProducto[]> {
    const params = new URLSearchParams();
    if (categoria && categoria !== 'todos' && categoria !== 'Todos') {
      params.set('categoria', categoria);
    }
    if (busqueda && busqueda.trim()) {
      params.set('busqueda', busqueda.trim());
    }
    params.set('incluirAgotados', incluirAgotados ? 'true' : 'false');

    const res = await fetch(`/api/productos?${params.toString()}`);
    if (!res.ok) throw new Error('Error al cargar productos');
    const json = await res.json();
    return json.data || [];
  },

  async crearProducto(datos: {
    name: string;
    description: string;
    priceCRC: number;
    categoryId: string;
    stock: number;
    imageUrl?: string;
  }): Promise<ApiProducto> {
    const res = await fetch('/api/productos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Error al crear platillo');
    }
    return json.data;
  },

  async actualizarProducto(
    id: string | number,
    datos: {
      name?: string;
      description?: string;
      priceCRC?: number;
      categoryId?: string;
      stock?: number;
      isAvailable?: boolean;
      imageUrl?: string;
    }
  ): Promise<ApiProducto> {
    const res = await fetch(`/api/productos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Error al actualizar platillo');
    }
    return json.data;
  },

  async actualizarStockProducto(id: string | number, stock: number): Promise<boolean> {
    const res = await fetch(`/api/productos/${id}/stock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'Error al actualizar stock');
    return true;
  },

  async eliminarProducto(id: string | number): Promise<{ success: boolean; archived?: boolean; mensaje: string }> {
    const res = await fetch(`/api/productos/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Error al eliminar platillo');
    }
    return json;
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

  async getSeguimientoPedido(codigo: string): Promise<AdminPedido> {
    const res = await fetch(`/api/pedidos/seguimiento/${encodeURIComponent(codigo.trim())}`);
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'No se pudo localizar el pedido');
    }
    return json.data;
  },

  async getPedidosCliente(idCliente: number): Promise<AdminPedido[]> {
    const res = await fetch(`/api/clientes/${idCliente}/pedidos`);
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Error al consultar historial de pedidos');
    }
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

  async loginCliente(
    correo: string,
    password: string
  ): Promise<{ success: boolean; cliente: ClienteData & { id_cliente: number }; mensaje: string }> {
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

  async getClientesAdmin(): Promise<AdminCliente[]> {
    const res = await fetch('/api/clientes');
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'Error al cargar clientes');
    return json.data || [];
  },

  async crearConsulta(datos: {
    nombre: string;
    correo: string;
    telefono?: string;
    tipo: string;
    numeroPedido?: string;
    mensaje: string;
  }): Promise<{ success: boolean; ticket: string; mensaje: string }> {
    const res = await fetch('/api/consultas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'No se pudo enviar la consulta');
    }
    return json;
  },

  async getConsultasAdmin(): Promise<ConsultaSoporte[]> {
    const res = await fetch('/api/consultas');
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'Error al cargar consultas');
    return json.data || [];
  },

  async responderConsulta(id: number, estado: 'pendiente' | 'atendida', respuesta: string): Promise<boolean> {
    const res = await fetch(`/api/consultas/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado, respuesta }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'Error al actualizar consulta');
    return true;
  },

  async getMetricasAdmin(): Promise<AdminMetricas> {
    const res = await fetch('/api/metricas');
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || 'Error al cargar métricas');
    return json.data;
  },
};
