// export async function startWebrtc() {
//   const backendUrl = import.meta.env.VITE_BACKEND_URL

//   const pc = new RTCPeerConnection({
//     iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
//   })

//   // 关键：声明浏览器要接收音频
//   pc.addTransceiver("audio", { direction: "recvonly" })


//   pc.ontrack = (event) => {
//     const audio = document.createElement("audio")
//     audio.srcObject = event.streams[0]
//     audio.autoplay = true
//     audio.controls = true
//     document.body.appendChild(audio)
//   }

//   const offer = await pc.createOffer()
//   await pc.setLocalDescription(offer)

//   const res = await fetch(`${backendUrl}/webrtc/offer`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       sdp: offer.sdp,
//       type: offer.type
//     })
//   })

//   const answer = await res.json()
//   await pc.setRemoteDescription(answer)
// }


// src/utils/webrtc.js

export function startWebrtc(audioElement) {
  const guiUrl = import.meta.env.VITE_GUI_URL
  const guiPort = import.meta.env.VITE_GUI_PORT

  const ws = new WebSocket(`ws://${guiUrl}:${guiPort}`)

  const pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
  })

  // 收到音频 track
  pc.ontrack = (event) => {
    console.log("[mobile] received track:", event.streams[0])
    audioElement.srcObject = event.streams[0]
  }

  // ICE candidate → 发给 Electron
  pc.onicecandidate = (event) => {
    if (event.candidate) {
      ws.send(JSON.stringify({
        type: "candidate",
        candidate: event.candidate
      }))
    }
  }

  ws.onmessage = async (msg) => {
    const data = JSON.parse(msg.data)
    console.log("[mobile] signal from PC:", data)

    if (data.type === "offer") {
      await pc.setRemoteDescription(data.offer)

      const answer = await pc.createAnswer()
      await pc.setLocalDescription(answer)

      ws.send(JSON.stringify({
        type: "answer",
        answer
      }))
    }

    if (data.type === "candidate") {
      await pc.addIceCandidate(data.candidate)
    }
  }

  return pc
}
