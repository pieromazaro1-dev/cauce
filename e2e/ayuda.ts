import type { Page } from '@playwright/test';
/** Abre una pantalla como lo hace quien juega: el botón redondo y luego su nombre. «Estoy en la aldea» es `.menu.home` a la vista. */
export async function abre(p: Page, pantalla: string) { await p.locator('.menu').click(); await p.locator(`#menu [data-p=${pantalla}]`).click(); }
/** Con la Pausa abierta, entra en Ajustes por la pestaña pedida: manos, ojos, idioma, partida o ayuda. */
export const ajustes = async (p: Page, tab: 'hands' | 'eyes' | 'lang' | 'game' | 'help') => { await p.click('#modal [data-e=options]'); await p.click(`#modal [data-tab=${tab}]`); };
/** De Ajustes al juego: vuelve a Pausa y sigue. */
export const seguir = async (p: Page) => { await p.click('#modal .ajustes [data-x]'); await p.click('#modal [data-e=""]'); };
