import json
import os

config_path = os.path.join(os.path.dirname(__file__), "../config.json")

with open(config_path, "r", encoding="utf-8") as f:
    raw = json.load(f)

class Settings:
    SERVER_HOST = raw["server"]["host"]
    SERVER_PORT = raw["server"]["port"]

    WEBRTC_STUN = raw["webrtc"]["stun_server"]
    AUDIO_SAMPLE_RATE = raw["webrtc"]["audio_sample_rate"]
    AUDIO_BLOCK_SIZE = raw["webrtc"]["audio_block_size"]

settings = Settings()
