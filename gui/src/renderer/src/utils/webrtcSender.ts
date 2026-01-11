
let pc: RTCPeerConnection | null = null
let signalReady = false

function setupSignalHandlers() {
  if (signalReady) return
  signalReady = true

  window.signal.onFromMobile(async (msg) => {
    console.log('[webrtcSender] signal from mobile:', msg)

    if (!pc) {
      console.warn('[webrtcSender] pc is not ready yet')
      return
    }

    let data
    try {
      data = JSON.parse(msg)
    } catch (err) {
      console.error('[webrtcSender] invalid JSON signal:', msg, err)
      return
    }

    if (data.type === 'offer') {
      await pc.setRemoteDescription(data.offer)
      const answer = await pc.createAnswer()
      await pc.setLocalDescription(answer)

      window.signal.sendToMobile(JSON.stringify({
        type: 'answer',
        answer
      }))
    }

    if (data.type === 'candidate') {
      try {
        await pc.addIceCandidate(data.candidate)
      } catch (err) {
        console.error('[webrtcSender] failed to add ICE candidate:', err)
      }
    }
  })
}



export async function startShare() {
  console.log('[webrtcSender] startShare called')

  pc = new RTCPeerConnection({
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
  })

  setupSignalHandlers()

  pc.onicecandidate = (event) => {
    if (event.candidate) {
      window.signal.sendToMobile(JSON.stringify({
        type: 'candidate',
        candidate: event.candidate
      }))
    }
  }

  // 🔥 使用官方支持的系统音频捕获方式
  const stream = await navigator.mediaDevices.getDisplayMedia({
    audio: true,   // 🔥 系统音频（loopback）
    video: false   // 不要视频
  })

  console.log('[webrtcSender] got local stream:', stream)

  for (const track of stream.getAudioTracks()) {
    pc.addTrack(track, stream)
  }
}

