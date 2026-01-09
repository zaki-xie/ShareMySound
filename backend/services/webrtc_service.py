import json
from aiortc import RTCPeerConnection, RTCSessionDescription, MediaStreamTrack
from aiortc.contrib.media import MediaBlackhole
from core.logger import logger
from core.config import settings
import asyncio
import numpy as np
import sounddevice as sd
from av import AudioFrame

pcs: set[RTCPeerConnection] = set()

class SilentAudioTrack(MediaStreamTrack):
    kind = "audio"

    async def recv(self):
        # 这里后面会换成系统声音采集
        raise NotImplementedError("Audio source not implemented yet")

async def create_answer(offer_sdp: str, offer_type: str) -> dict:
    pc = RTCPeerConnection()
    pcs.add(pc)

    logger.info("Creating RTCPeerConnection")

    @pc.on("connectionstatechange")
    async def on_state_change():
        logger.info(f"Connection state: {pc.connectionState}")
        if pc.connectionState in ("failed", "closed", "disconnected"):
            await pc.close()
            pcs.discard(pc)

    offer = RTCSessionDescription(sdp=offer_sdp, type=offer_type)
    await pc.setRemoteDescription(offer)

    # 推送系统音频
    audio_track = SystemAudioTrack()
    pc.addTrack(audio_track)

    answer = await pc.createAnswer()
    await pc.setLocalDescription(answer)

    return {
        "sdp": pc.localDescription.sdp,
        "type": pc.localDescription.type,
    }


class SystemAudioTrack(MediaStreamTrack):
    kind = "audio"

    def __init__(self):
        super().__init__()
        self.sample_rate = settings.AUDIO_SAMPLE_RATE
        self.block_size = settings.AUDIO_BLOCK_SIZE

        self.queue = asyncio.Queue()

        sd.default.samplerate = self.sample_rate
        sd.default.channels = 2
        sd.default.dtype = "int16"

        self.stream = sd.InputStream(
            samplerate=self.sample_rate,
            blocksize=self.block_size,
            channels=2,
            dtype="int16",
            callback=self._callback,
            device=None,  # 默认系统声音（WASAPI loopback）
        )
        self.stream.start()

    def _callback(self, indata, frames, time, status):
        asyncio.run_coroutine_threadsafe(
            self.queue.put(indata.copy()),
            asyncio.get_event_loop()
        )

    async def recv(self):
        pcm = await self.queue.get()

        frame = AudioFrame(format="s16", layout="stereo", samples=len(pcm))

        for plane in frame.planes:
            plane.update(pcm.tobytes())

        frame.sample_rate = self.sample_rate
        return frame
