export interface CatalogCategory {
  id: string;
  label: string;
}

export interface CatalogProduct {
  id: string;
  nombre: string;
  categoria: string;
  unidad: string;
  emoji: string;
}

// Categorías del catálogo; el mismo arreglo alimenta el filtro y agrupa los productos.
export const CATALOG_CATEGORIES: readonly CatalogCategory[] = [
  { id: 'frutas-verduras', label: 'Frutas y verduras' },
  { id: 'granos-abarrotes', label: 'Granos y abarrotes' },
  { id: 'bebidas-lacteos', label: 'Bebidas y lácteos' },
];

// Productos de tienda de barrio de Panamá. El emoji hace las veces de imagen.
export const CATALOG_PRODUCTS: readonly CatalogProduct[] = [
  { id: 'platano', nombre: 'Plátano', categoria: 'frutas-verduras', unidad: 'unidad', emoji: '🍌' },
  { id: 'tomate', nombre: 'Tomate', categoria: 'frutas-verduras', unidad: 'libra', emoji: '🍅' },
  { id: 'cebolla', nombre: 'Cebolla', categoria: 'frutas-verduras', unidad: 'libra', emoji: '🧅' },
  { id: 'papa', nombre: 'Papa', categoria: 'frutas-verduras', unidad: 'libra', emoji: '🥔' },
  { id: 'limon', nombre: 'Limón', categoria: 'frutas-verduras', unidad: 'unidad', emoji: '🍋' },
  { id: 'aguacate', nombre: 'Aguacate', categoria: 'frutas-verduras', unidad: 'unidad', emoji: '🥑' },
  { id: 'arroz', nombre: 'Arroz', categoria: 'granos-abarrotes', unidad: 'libra', emoji: '🍚' },
  { id: 'frijoles', nombre: 'Frijoles', categoria: 'granos-abarrotes', unidad: 'libra', emoji: '🫘' },
  { id: 'huevos', nombre: 'Huevos', categoria: 'granos-abarrotes', unidad: 'docena', emoji: '🥚' },
  { id: 'cafe', nombre: 'Café molido', categoria: 'granos-abarrotes', unidad: 'paquete', emoji: '☕' },
  { id: 'sal', nombre: 'Sal', categoria: 'granos-abarrotes', unidad: 'paquete', emoji: '🧂' },
  { id: 'leche', nombre: 'Leche', categoria: 'bebidas-lacteos', unidad: 'litro', emoji: '🥛' },
  { id: 'queso', nombre: 'Queso blanco', categoria: 'bebidas-lacteos', unidad: 'libra', emoji: '🧀' },
  { id: 'mantequilla', nombre: 'Mantequilla', categoria: 'bebidas-lacteos', unidad: 'unidad', emoji: '🧈' },
  { id: 'jugo', nombre: 'Jugo de naranja', categoria: 'bebidas-lacteos', unidad: 'litro', emoji: '🧃' },
];
