// Classic script included only by the local Node host. Never contacts the public site.
(() => {
  let current
  function send(data) {
    if (current?.readyState === WebSocket.OPEN) current.send(JSON.stringify(data))
  }
  function leave() {
    const socket = current
    current = null
    socket?.close()
  }
  function connect({ create, code, config }, onUpdate) {
    leave()
    const socket = current = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/game')
    socket.onopen = () => {
      if (current === socket) send(create ? { type: 'create', config } :
        { type: 'join', code: String(code).trim().toUpperCase() })
    }
    socket.onmessage = event => {
      if (current !== socket) return
      const data = JSON.parse(event.data)
      if (data.error) leave()
      // A guest already has the correct host address. The server only
      // supplies its full list of private interfaces to the room creator.
      if (!data.error && data.seat > 0 && !data.urls?.length) data.urls = [location.origin + "/"]
      onUpdate(data)
    }
    socket.onclose = event => {
      if (current !== socket) return
      current = null
      onUpdate({ error: event.reason || 'Disconnected. Check Wi-Fi and rejoin the room.' })
    }
  }
  window.slugLAN = {
    canCreate: ['localhost', '127.0.0.1'].includes(location.hostname),
    connect, leave,
    start: () => send({ type: 'start' }),
    action: (key, serial, t) => send({ type: 'action', key, serial, t }),
  }
  window.addEventListener('pagehide', leave)
})()
