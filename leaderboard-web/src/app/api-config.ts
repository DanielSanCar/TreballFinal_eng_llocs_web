// La dirección de la API, escrita en UN solo sitio.
//
// - Con "ng serve" (puerto 4200) la web y la API son servidores distintos: la API está en localhost:3000.
// - En cualquier otro caso (Docker, despliegue en la nube) hay un servidor delante, nginx, que
//   reenvía /api a la API. Por eso basta con la ruta relativa "/api".
export const API_URL = location.port === '4200' ? 'http://localhost:3000/api' : '/api';
