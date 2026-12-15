// Twin Lanterns — layout, tuning and palette shared by every module.
export const W = 1280;
export const H = 720;

// The two picture panels. Scene space is exactly one panel: 560 x 440.
export const PANEL_W = 560;
export const PANEL_H = 440;
export const PANEL_L = { x: 36, y: 128 };
export const PANEL_R = { x: 684, y: 128 };

export const RULES = {
  hintsPerLevel: 3,
  mistakeTimePenalty: 5,     // seconds burned on a wrong tap
  mistakeScorePenalty: 30,
  hintScorePenalty: 50,
  findBaseScore: 100,
  streakBonus: 25,           // extra points per link in the streak chain
  timeBonusPerSecond: 5,
  clickSlack: 16,            // forgiving radius added to every difference
};

export const INK = '#241a3f';
export const PAPER = '#fff6e3';
export const GOLD = '#ffb43a';
export const GOLD_DEEP = '#e07b1f';
export const TEAL = '#1fb6a6';
export const ROSE = '#ff5d73';
export const NIGHT = '#1b1440';
export const NIGHT_DEEP = '#120c30';

export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const FONT_DISPLAY = '"Georgia", "Trebuchet MS", serif';
