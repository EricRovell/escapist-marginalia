export const OPEN_ANGLE = 45;
export const CLOSED_ANGLE = 85;

// Camera markings use conventional approximations of powers of √2.
export const FULL_STOPS = [ 1, 1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22, 32, 45, 64 ];
export const MAX_STOP = FULL_STOPS.length - 1;
export const APERTURES = FULL_STOPS.slice(3, 8);
