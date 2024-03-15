<template>
  <div class="login-bg">
    <div class="login-logo">
      <img alt="" class="mr-10px h-48px" src="@/assets/imgs/logo.png" />
    </div>
    <div class="login-container">
      <img alt="" class="login-img" src="@/assets/imgs/login-img.png" />
      <div class="login-form-container">
        <!-- 账号登录 -->
        <LoginForm class="m-auto h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
        <!-- 手机登录 -->
        <MobileForm class="m-auto h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
        <!-- 二维码登录 -->
        <QrCodeForm class="m-auto h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
        <!-- 注册 -->
        <RegisterForm class="m-auto h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
        <!-- 三方登录 -->
        <SSOLoginVue class="m-auto h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { underlineToHump } from '@/utils'

import { useDesign } from '@/hooks/web/useDesign'
import { useAppStore } from '@/store/modules/app'
import { ThemeSwitch } from '@/layout/components/ThemeSwitch'
import { LocaleDropdown } from '@/layout/components/LocaleDropdown'

import { LoginForm, MobileForm, QrCodeForm, RegisterForm, SSOLoginVue } from './components'

defineOptions({ name: 'Login' })

const { t } = useI18n()
const appStore = useAppStore()
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('login')
</script>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-login;

.#{$prefix-cls} {
  overflow: auto;

  &__left {
    &::before {
      position: absolute;
      top: 0;
      left: 0;
      z-index: -1;
      width: 100%;
      height: 100%;
      background-image: url('@/assets/svgs/login-bg.svg');
      background-position: center;
      background-repeat: no-repeat;
      content: '';
    }
  }
}

.login-bg {
  height: 100%;
  width: 100%;
  position: relative;
  background-image: url('@/assets/imgs/login-bg.jpg');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  display: flex;
  justify-content: center;
  align-items: center;
  .login-logo {
    position: absolute;
    top: 30px;
    left: 50px;
  }
  .login-container {
    display: flex;
    width: 80%;
    height: 80%;
    justify-content: center;
    align-items: center;
    gap: 80px;
    .login-img {
      pointer-events: none;
    }
    .login-form-container {
      border-radius: 5px;
      background: white;
      width: 450px;
      min-width: 350px;
      padding: 70px 50px;
      display: flex;
      justify-content: center;
      align-items: center;
      box-shadow:
        0 4px 8px 0 rgba(0, 0, 0, 0.03),
        0 6px 20px 0 rgba(0, 0, 0, 0.03);
    }
  }
}
</style>
