import type { Page } from '@playwright/test';
/** Abre una pantalla como lo hace quien juega: el botón redondo y luego su nombre. «Estoy en la aldea» es `.menu.home` a la vista. */
export async function abre(p: Page, pantalla: string) { await p.locator('.menu').click(); await p.locator(`#menu [data-p=${pantalla}]`).click(); }
