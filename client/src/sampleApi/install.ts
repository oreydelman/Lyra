import { startFakeServer } from './fakeServer';

startFakeServer();

try {
  localStorage.setItem('lyra_year_wrap_shown', 'x');
} catch {
  // storage can be off
}

const realFetch = window.fetch.bind(window);

window.fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : String(input), location.href);

  return url.origin === location.origin ? realFetch(input, init) : Promise.reject(new Error('offline preview'));
};
