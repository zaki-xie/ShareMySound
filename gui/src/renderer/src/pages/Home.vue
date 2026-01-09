<template>
  <div class="home-container">
    <div class="guide-box">
      <h2 class="guide-title">ShareMySound</h2>

      <p class="guide-text">
        本程序会将 <strong>PC 端的声音</strong> 广播到服务器上。<br />
        手机端可通过访问 <strong>服务地址</strong> 来实时收听声音。
      </p>

      <p class="guide-tip">
        点击下方按钮即可开始共享你的电脑声音。
      </p>

      <el-button type="primary" size="large" class="start-btn" @click="startShare">
        开始共享声音
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'

const startShare = () => {
  // const backendUrl = window.config.backendBaseUrl
  // await fetch(`${backendUrl}/webrtc/start`, { method: 'POST' })
  window.electron.ipcRenderer.send('start-share')
  ElMessage.success('声音共享已启动')
}
</script>

<style scoped>
.home-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
}

.guide-box {
  background: #2b2b2b;
  padding: 32px 40px;
  border-radius: 12px;
  text-align: center;
  color: #fff;
  max-width: 480px;
  width: 100%;
  box-shadow: 0 0 12px rgba(0,0,0,0.25);
}

.guide-title {
  margin-bottom: 16px;
  font-size: 26px;
  font-weight: bold;
}

.guide-text {
  font-size: 16px;
  line-height: 1.6;
  margin-bottom: 12px;
}

.guide-tip {
  margin-bottom: 24px;
  color: #ccc;
}

.start-btn {
  width: 100%;
  font-size: 18px;
  padding: 12px 0;
}
</style>
