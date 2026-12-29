export const UPGRADES = {
  current: { max: 3 }, reservoir: { max: 3 }, shield: { max: 2 }, overflow: { max: 2 },
  mist: { max: 2 }, thunder: { max: 2 }, roots: { max: 2 }, drop: { max: 99 },
} as const;
export type UpgradeId = keyof typeof UPGRADES;
export const UPGRADE_IDS = Object.keys(UPGRADES) as UpgradeId[];
