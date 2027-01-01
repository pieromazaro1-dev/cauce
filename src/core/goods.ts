import type { Tx } from './data';

/** La única lista de recursos: nombre, icono y para qué sirve. La usan el marcador, las ventanas, la tienda, la forja y los avisos. */
export type Good = 'coins' | 'iron' | 'cloth' | 'essence' | 'silver' | 'key';
export const GOODS: Record<Good, { icon: string; name: Tx; use: Tx }> = {
  coins: { icon: '🪙', name: ['Monedas', 'Coins'], use: ['Para comprar, mejorar equipo y reconstruir la aldea', 'To buy, upgrade gear and rebuild the village'] },
  iron: { icon: '⛏', name: ['Hierro', 'Iron'], use: ['Para crear y mejorar equipo en la forja', 'To craft and upgrade gear at the forge'] },
  cloth: { icon: '🧵', name: ['Retales', 'Cloth'], use: ['Para crear equipo y preparar remedios', 'To craft gear and prepare remedies'] },
  essence: { icon: '🔮', name: ['Esencia', 'Essence'], use: ['Para crear piezas de conjunto y el tónico', 'To craft set pieces and the tonic'] },
  silver: { icon: '💠', name: ['Plata ahogada', 'Drowned silver'], use: ['Para mejorar equipo por encima de +6', 'To upgrade gear beyond +6'] },
  key: { icon: '🗝', name: ['Llave', 'Key'], use: ['Abre un cofre dorado', 'Opens a golden chest'] },
};
