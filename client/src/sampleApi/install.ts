// PREVIEW ONLY. Signs in as a sample user and keeps every request inside this browser tab.
import api from '@/api/axios';

import { answerFetch, sampleAdapter } from './api';
import data from './data.json';

api.defaults.adapter = sampleAdapter;

localStorage.setItem('token', 'sample');
localStorage.setItem('user', JSON.stringify(data.user));

const realFetch = window.fetch.bind(window);

window.fetch = async (input, init) => {
  const url = String(input instanceof Request ? input.url : input);

  if (!url.startsWith(import.meta.env.VITE_API_URL)) {
    return realFetch(input, init);
  }

  answerFetch(url, init);

  return new Response('{}');
};
