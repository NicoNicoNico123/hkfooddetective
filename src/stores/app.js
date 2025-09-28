import { writable } from 'svelte/store';

export const showPicker = writable(false);
export const userLocation = writable(null);
export const userPreferences = writable({
  foodType: '',
  budget: '',
  people: '',
  distance: ''
});
export const allRestaurants = writable([]);
export const filteredRestaurants = writable([]);
export const selectedRestaurant = writable(null);
export const isLoading = writable(false);