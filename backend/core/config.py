class Settings:
    API_PORT = 5000
    WEBRTC_STUN_SERVER = "stun:stun.l.google.com:19302" #谷歌STUN服务，用于获取本机公网IP
    # 音频采集参数（系统声音）
    AUDIO_SAMPLE_RATE = 48000 # WebRTC 标准采样率 
    AUDIO_BLOCK_SIZE = 480 # 48000Hz / 480 = 10ms 帧

    # 未来可扩展：Opus 编码参数 
    WEBRTC_AUDIO_BITRATE = 32000 # 32kbps，低延迟 
    WEBRTC_AUDIO_CHANNELS = 2 # 立体声

settings = Settings()
