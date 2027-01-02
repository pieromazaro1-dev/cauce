/** El mapa de teclas, uno solo: de aquí salen los mandos y las letras que se enseñan. Manda la primera de cada acción. */
export const KEYS = { Space: 'dodge', KeyQ: 'skill', KeyX: 'skill2', KeyZ: 'skill3', KeyV: 'ult', KeyE: 'use', KeyR: 'potion', KeyF: 'drop', Escape: 'pause', KeyI: 'gear', KeyC: 'hero', KeyJ: 'quests', KeyM: 'map', KeyB: 'codex', KeyN: 'mute', Digit1: 'skill', Digit2: 'skill2', Digit3: 'skill3', KeyK: 'skill2', KeyL: 'ult', Enter: 'use' } as const;
/** Cómo se llama la tecla de una acción. */
export function keyName(act: string, english = false) { const c = Object.entries(KEYS).find(([, a]) => a === act)?.[0] ?? ''; return c === 'Space' ? english ? 'Space' : 'Espacio' : c === 'Escape' ? 'Esc' : c.replace(/^(Key|Digit)/, ''); }
