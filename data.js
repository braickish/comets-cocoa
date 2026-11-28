// Everything on the menu, everyone who comes to the counter, and how each day
// gets harder. Meant to be edited by hand: add a topping here and it shows up
// on the buttons, on tickets and in grading (draw it in art.js too).

// ---------- Cocoa (the elves) ----------
export const MUG_SIZES = [
  { id: 'small', name: 'Small mug' },
  { id: 'big', name: 'Big mug' },
];
export const FLAVORS = [
  { id: 'classic', name: 'Classic', say: 'classic cocoa', color: '#823910', from: 1 },
  { id: 'peppermint', name: 'Peppermint', say: 'peppermint cocoa', color: '#c44353', from: 3 },
  { id: 'white', name: 'White', say: 'white cocoa', color: '#fce7bb', from: 5 },
];
// type 'bool' = on or off; 'count' = how many (each tap adds one).
// from = the first day it can be ordered.
export const COCOA_TOPPINGS = [
  { id: 'cream', name: 'Whipped cream', type: 'bool', from: 1 },
  { id: 'mallows', name: 'Marshmallows', one: 'marshmallow', type: 'count', max: 5, from: 1 },
  { id: 'cane', name: 'Candy cane', with: 'a candy cane', type: 'bool', from: 1 },
  { id: 'sprinkles', name: 'Sprinkles', type: 'bool', from: 2 },
  { id: 'drizzle', name: 'Choc drizzle', say: 'chocolate drizzle', type: 'bool', from: 4 },
  { id: 'cookie', name: 'Gingerbread', with: 'a gingerbread man', say: 'gingerbread man', type: 'bool', from: 6 },
];
// Pour to the dashed line: at least FILL_OK, and past FILL_SPILL it overflows.
export const FILL_OK = 0.8;
export const FILL_SPILL = 1.05;
export const POUR_RATE = 0.6; // of a mug per second while you hold Pour

// ---------- Candy pasta (the reindeer) ----------
export const NOODLES = [
  { id: 'spaghetti', name: 'Spaghetti', from: 2 },
  { id: 'bowties', name: 'Bow-ties', from: 2 },
  { id: 'shells', name: 'Shells', from: 5 },
];
export const SAUCES = [
  { id: 'cranberry', name: 'Cranberry', say: 'cranberry sauce', color: '#dc0426', from: 2 },
  { id: 'alfredo', name: 'Snowy Alfredo', say: 'snowy alfredo', color: '#fbf1d7', from: 2 },
  { id: 'pesto', name: 'Mint Pesto', say: 'mint pesto', color: '#6dcb58', from: 4 },
];
export const PASTA_TOPPINGS = [
  { id: 'gumdrops', name: 'Gumdrops', one: 'gumdrop', type: 'count', max: 5, from: 2 },
  { id: 'peppermints', name: 'Peppermints', one: 'peppermint', type: 'count', max: 4, from: 2 },
  { id: 'chips', name: 'Choc chips', say: 'chocolate chips', type: 'bool', from: 3 },
  { id: 'carrot', name: 'Carrot curls', type: 'bool', from: 3 },
  { id: 'crumbles', name: 'Cane crumbles', type: 'bool', from: 5 },
];
// Noodles boil from 0 s: crunchy before COOK_PERFECT[0], perfect in the
// window, mushy after it.
export const COOK_PERFECT = [6, 9.5];

// ---------- Customers ----------
export const ELVES = [
  { name: 'Tinsel', outfit: '#29ad1d', hat: '#f50928', skin: '#ffdbb8', hair: '#944c13' },
  { name: 'Pip', outfit: '#f50928', hat: '#29ad1d', skin: '#fcbe90', hair: '#301c0f' },
  { name: 'Sprocket', outfit: '#2372d9', hat: '#ffcd34', skin: '#ffdbb8', hair: '#f7b334' },
  { name: 'Jingle', outfit: '#9d2bca', hat: '#29ad1d', skin: '#e2935b', hair: '#301c0f' },
  { name: 'Holly', outfit: '#29ad1d', hat: '#f2f2f2', skin: '#ffd2ab', hair: '#dd3711' },
  { name: 'Nutmeg', outfit: '#fb7619', hat: '#f50928', skin: '#a95b2b', hair: '#201108' },
  { name: 'Bingle', outfit: '#f50928', hat: '#2372d9', skin: '#ffdbb8', hair: '#f8e5a7' },
  { name: 'Twinkle', outfit: '#0aa9a9', hat: '#f50928', skin: '#fcbe90', hair: '#67320b' },
];
// The eight reindeer from the 1823 poem, plus a few of their cousins.
export const REINDEER = [
  { name: 'Dasher', fur: '#a65d22', nose: '#301c0f' },
  { name: 'Dancer', fur: '#c0772c', nose: '#301c0f' },
  { name: 'Prancer', fur: '#944b18', nose: '#301c0f' },
  { name: 'Vixen', fur: '#b26329', nose: '#422210' },
  { name: 'Cupid', fur: '#cb8440', nose: '#eb4d67' },
  { name: 'Donner', fur: '#854316', nose: '#301c0f' },
  { name: 'Blitzen', fur: '#b87031', nose: '#301c0f' },
  { name: 'Juniper', fur: '#dca160', nose: '#301c0f' },
  { name: 'Maple', fur: '#ae4e17', nose: '#301c0f' },
];

export const LAST_DAY = 24; // December 24th: get through it and Christmas is saved
export const SEATS = 3;

// How a day plays. day is 1 (Dec 1) .. 24.
export function dayRules(day) {
  const d = Math.max(1, Math.min(LAST_DAY, day));
  return {
    shift: 120, // seconds in a shift
    spawnEvery: Math.max(7, 15 - d * 0.4), // a new customer this often (while a seat is free)
    firstAfter: 1.5,
    patience: Math.max(30, 58 - d * 1.3), // seconds before they give up and leave
    // Share of patience left when their face changes (so they look upset early).
    moodAt: { waiting: 0.72, grumpy: 0.4 },
    pastaShare: d < 2 ? 0 : Math.min(0.5, 0.3 + d * 0.01), // chance a customer is a reindeer
    // How many toppings an order asks for.
    cocoaToppings: [1, Math.min(4, 1 + Math.floor((d + 1) / 3))],
    pastaToppings: [1, Math.min(3, 1 + Math.floor(d / 4))],
    maxCount: Math.min(5, 2 + Math.floor(d / 3)), // most marshmallows/gumdrops in one order
    // Schedule meter lost per second, just from time passing (out of 100). (2026-11-28, the user: a little harder:
    // faster on early days, so 3 stars takes care; the same 1.39 on Christmas Eve. Check with tools/sim.mjs.)
    drain: 0.95 + (d - 1) * 0.019,
    waitDrain: 0.12, // extra per second for each customer waiting
  };
}
