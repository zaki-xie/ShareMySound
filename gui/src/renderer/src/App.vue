<template>
  <div class="app-container">
    <TitleBar />
    <Home />
    <div class="versions-wrapper">
      <Versions />
    </div>

<!-- 
    <div class="content">
      <img alt="logo" class="logo" src="./assets/electron.svg" />
      <div class="creator">Powered by electron-vite</div>
      <div class="text">
        Build an Electron app with
        <span class="vue">Vue</span>
        and
        <span class="ts">TypeScript</span>
      </div>
      <p class="tip">Please try pressing <code>F12</code> to open the devTool</p>
      <div class="actions">
        <div class="action">
          <a href="https://electron-vite.org/" target="_blank" rel="noreferrer">Documentation</a>
        </div>
        <div class="action">
          <a target="_blank" rel="noreferrer" @click="ipcHandle">Send IPC</a>
        </div>
      </div>
      <Versions />
    </div> -->
  </div>
</template>

<script setup lang="ts">
import Versions from './components/Versions.vue'
import TitleBar from './components/TitleBar.vue'
import Home from './pages/Home.vue'

// const ipcHandle = (): void => window.electron.ipcRenderer.send('ping')
</script>

<style scoped>
.app-container {
  margin: 0; 
  padding: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
}

.content {
  flex: 1; /* 关键：内容区域占满剩余空间 */
  overflow: auto;
  padding: 16px;
}

.versions-wrapper {
  display: flex;
  justify-content: center;
  width: 100%;
}

</style>