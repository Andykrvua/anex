// The operator API answers 400 to getResults when nights < 2 or price/priceTo is 0.
const MIN_NIGHTS = 2;

// An empty value means "no price limit" for the API.
export const toApiPrice = (value) => (Number(value) > 0 ? value : '');

export const toApiNights = (value) => (Number(value) < MIN_NIGHTS ? MIN_NIGHTS : value);
