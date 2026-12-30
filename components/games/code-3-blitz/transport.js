// Served only by the standalone local host; never bundled on the public page.
window.blitzConnect = () => {
  const scheme = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return new WebSocket(scheme + '//' + location.host + '/blitz');
};
