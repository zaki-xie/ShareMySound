export async function startWebrtc() {
  const backendUrl = import.meta.env.VITE_BACKEND_URL

  const pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
  })

  pc.ontrack = (event) => {
    const audio = document.createElement("audio")
    audio.srcObject = event.streams[0]
    audio.autoplay = true
    audio.controls = true
    document.body.appendChild(audio)
  }

  const offer = await pc.createOffer()
  await pc.setLocalDescription(offer)

  const res = await fetch(`${backendUrl}/webrtc/offer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sdp: offer.sdp,
      type: offer.type
    })
  })

  const answer = await res.json()
  await pc.setRemoteDescription(answer)
}
