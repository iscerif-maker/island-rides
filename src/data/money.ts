/** An amount of money rounded to whole cents. Every sum in the app is rounded with this. */
export const toCents = (amount: number) => Math.round(amount * 100) / 100;
