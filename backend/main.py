from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from api.routes_system import router as system_router
from api.routes_webrtc import router as webrtc_router
from core.config import settings
from fastapi.responses import RedirectResponse

app = FastAPI(title="ShareMySound Backend")

# 注册路由
app.include_router(system_router, prefix="/system")
app.include_router(webrtc_router, prefix="/webrtc")



@app.get("/", include_in_schema=False)
def root():
    return RedirectResponse(url="/docs")


# 手机端 WebRTC 客户端页面
@app.get("/webrtc-client", response_class=HTMLResponse)
def webrtc_client():
    return """
<!DOCTYPE html>
<html>
<body>
  <h2>ShareMySound - 手机端</h2>
  <button onclick="start()">连接并播放</button>

  <script>
    async function start() {
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
      });

      pc.ontrack = (event) => {
        const audio = document.createElement("audio");
        audio.srcObject = event.streams[0];
        audio.autoplay = true;
        audio.controls = true;
        document.body.appendChild(audio);
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const res = await fetch("/webrtc/offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sdp: offer.sdp,
          type: offer.type
        })
      });

      const answer = await res.json();
      await pc.setRemoteDescription(answer);
    }
  </script>
</body>
</html>
"""

# 允许 uvicorn 读取配置文件启动
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.SERVER_HOST,
        port=settings.SERVER_PORT,
        reload=True
    )
