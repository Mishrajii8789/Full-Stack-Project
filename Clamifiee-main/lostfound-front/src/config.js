// Central config — all environment-specific values live here
// Never hardcode localhost URLs anywhere else in the app

export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:9595';
export const WS_URL  = process.env.REACT_APP_WS_URL  || 'http://localhost:9595/lostfound/ws';
