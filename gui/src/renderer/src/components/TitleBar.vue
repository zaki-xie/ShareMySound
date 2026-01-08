<template>
  <div class="title-bar">
    <el-menu
      mode="horizontal"
      class="title-menu"
      background-color="#2b2b2b"
      text-color="#fff"
      active-text-color="#ffd04b"
      :ellipsis="false"
      
    >
      <!-- 左侧图标 -->
      <el-menu-item index="0" class="logo-item">
        <img src="../assets/electron.svg" class="app-icon" />
        <span class="app-title">ShareMySound</span>
      </el-menu-item>

     
      <!-- 右侧窗口控制按钮 -->
      <div class="window-controls">
         <!-- Workspace 一级菜单 -->
        <el-sub-menu index="1" class="no-arrow compact-menu"  popper-class="popup-main">
            <template #title>
                <el-icon style="margin-left:5px;"><MoreFilled  /></el-icon>
            </template>


            <!-- Show IP 二级菜单 -->
            <el-sub-menu index="1-1" >
            <template #title>Show IP</template>

            <!-- 动态 IP 列表 -->
            <el-menu-item
                v-for="ip in ipList"
                :key="ip"
                :index="'1-1-' + ip"
            >
                {{ ip }}
            </el-menu-item>
            </el-sub-menu>

            <el-menu-item index="1-2" @click="handleCommand('settings')">
            Settings
            </el-menu-item>

            <el-menu-item index="1-3" @click="handleCommand('about')">
            About
            </el-menu-item>
        </el-sub-menu>

        <el-icon class="control-btn" @click="minimize"><Minus /></el-icon>
        <el-icon class="control-btn" @click="maximize"><FullScreen /></el-icon>
        <el-icon class="control-btn close-btn" @click="close"><Close /></el-icon>
      </div>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Minus, FullScreen, Close, MoreFilled} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const ipList = ref<string[]>([])

onMounted(() => {
  window.electron.ipcRenderer.invoke('get-ip').then((ips) => {
    ipList.value = ips
  })
})

const handleCommand = (cmd: string) => {
  if (cmd === 'settings') ElMessage('Settings clicked')
  if (cmd === 'about') ElMessage('ShareMySound v1.0')
}

const minimize = () => window.windowControl.minimize()
const maximize = () => window.windowControl.maximize()
const close = () => window.windowControl.close()
</script>


<style scoped>
.title-bar {
  height: 48px;
  width: 100%;
  -webkit-app-region: drag;
  background: #2b2b2b;
}

.title-menu {
  height: 48px;
  line-height: 48px;
  border: none;
  border-bottom: none !important;
}

.logo-item {
  -webkit-app-region: drag; /* 让左侧图标区域可拖动 */
}

.app-icon {
  width: 24px;
  height: 24px;
  margin-right: 8px;
}

.window-controls {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 12px;
  padding-right: 12px;
  -webkit-app-region: no-drag;
}

.control-btn {
  font-size: 32px;
  padding: 4px;
  cursor: pointer;
  border-radius: 4px;
  color: white;
}

.control-btn:hover {
  background: #3a3a3a;
}

.close-btn:hover {
  background: #e81123;
}


.compact-menu :deep(.el-sub-menu__title) {
  padding: 4px 6px !important;
  height: 28px !important;        /* 控制整体高度 */
  line-height: 28px !important;   /* 让内容垂直居中 */
  display: flex !important;
  align-items: center !important; /* 垂直居中关键 */
  justify-content: center !important;
  border-radius: 6px;
}

.no-arrow :deep(.el-sub-menu__icon-arrow) {
  display: none !important;
  
}

/* hover 时的圆角背景 */
.compact-menu :deep(.el-sub-menu__title:hover) {
  background-color: #3a3a3a !important;
  border-radius: 6px !important;
}

:deep(.el-menu--popup) {
  width: 120px !important;
  min-width: 120px !important;
}

</style>
