<!-- <template>
  <div class="container">
    <h2 v-if="status === 'connecting'">正在连接电脑端...</h2>
    <h2 v-if="status === 'success'">连接成功，正在播放</h2>
    <h2 v-if="status === 'error'">连接失败，请重试</h2>

    <button v-if="status !== 'success'" @click="start">
      {{ status === 'error' ? '重新连接' : '连接中...' }}
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { startWebrtc } from '../utils/webrtc.js'

const status = ref('connecting')  
// connecting | success | error

const start = async () => {
  status.value = 'connecting'
  try {
    await startWebrtc()
    status.value = 'success'
  } catch (err) {
    console.error('WebRTC 连接失败:', err)
    status.value = 'error'
  }
}

// 进入页面自动连接
onMounted(() => {
  start()
})
</script>

<style scoped>
.container {
  padding: 20px;
  text-align: center;
}
button {
  padding: 12px 20px;
  font-size: 18px;
}
</style> -->

<template>
  <div class="player">
    <h2>正在接收电脑端音频...</h2>
    <audio ref="audioRef" controls autoplay></audio>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { startWebrtc } from '../utils/webrtc.js'

const audioRef = ref(null)

onMounted(() => {
  // iOS/Android 需要用户点击才能播放
  const audio = audioRef.value

  // 启动 WebRTC
  startWebrtc(audio)
})
</script>

<style scoped>
.player {
  padding: 20px;
}
</style>
