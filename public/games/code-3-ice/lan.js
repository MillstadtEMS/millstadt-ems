// Deliberately excluded from the offline cabinet.
if (window.CODE3_LAN) {
  window.iceRoom = function (code, receive, fail) {
    const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/play')
    let message = 'The LAN connection closed.'
    ws.onopen = () => ws.send(JSON.stringify(code ? { type: 'join', code } : { type: 'create' }))
    ws.onmessage = ({data}) => {
      const event = JSON.parse(data)
      if (event.type === 'error') message = event.message
      else receive(event)
    }
    ws.onclose = () => fail(message)
    return {
      send(data) {
        if (ws.readyState === WebSocket.OPEN && ws.bufferedAmount < 65536) ws.send(JSON.stringify(data))
      },
      close() {
        ws.onclose = ws.onmessage = ws.onopen = null
        ws.close()
      }
    }
  }
}
