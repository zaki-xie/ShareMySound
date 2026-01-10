<template>
  <div class="container">
    <h2>ShareMySound - 手机端</h2>
    <p>点击下方按钮开始播放电脑端共享的声音</p>

    <button @click="goPlayer">进入播放器</button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goPlayer = () => {
  router.push('/player')
}
</script>
