# React Native CallKit 集成指南

本文档是环信（Easemob）CallKit SDK 在 React Native 中集成的完整指南，涵盖项目概述、环境配置、核心实现、常见问题及解决方案。

---

## 📋 项目概述

本项目是一个 **React Native 音视频通话应用**，集成了环信 CallKit SDK，支持 Android 和 iOS 双平台，实现了基础的 1v1 音视频通话功能。

### 实现功能

| 功能           | Android | iOS | 说明                                      |
| -------------- | ------- | --- | ----------------------------------------- |
| 初始化 CallKit | ✅      | ✅  | 初始化 CallKit SDK                        |
| 账号密码登录   | ✅      | ✅  | ChatClient 登录                           |
| 发起音频通话   | ✅      | ✅  | 1v1 语音通话                              |
| 发起视频通话   | ✅      | ✅  | 1v1 视频通话                              |
| 接听/拒绝通话  | ✅      | ✅  | 来电处理（原生 UI）                       |
| 通话事件监听   | ✅      | ✅  | 原生事件通过 NativeEventEmitter 转发到 JS |
| 结束通话       | ✅      | ✅  | 挂断通话                                  |

---

## 🚀 快速开始

### 环境要求

- React Native >= 0.76.0
- Node.js >= 18
- Android SDK 24+
- iOS 15.0+
- JDK 17+（Android 编译需要）

### 1. 克隆项目

```bash
git clone <your-repo-url>
cd easemob-reactnative-callkit
```

### 2. 安装依赖

```bash
yarn install
# 或 npm install
```

### 3. iOS 安装 Pods

```bash
cd ios && pod install && cd ..
```

### 4. 配置 App Key

修改 `App.tsx` 中的 App Key：

```typescript
const appKey = 'your-org#your-app'; // 替换为你的 App Key
```

### 5. 运行

```bash
# Android
yarn android

# iOS
yarn ios
```

---

## 📁 项目结构

```
easemob-reactnative-callkit/
├── src/                              # JS/TS 源代码
│   └── callkit/
│       └── index.js                  # CallKit JS API 封装（NativeModule 封装层）
│
├── App.tsx                           # 主应用入口（包含 UI 与业务逻辑）
├── index.js                          # React Native 应用入口
├── app.json                          # 应用名称配置
│
├── android/                          # Android 原生代码
│   ├── app/src/main/java/com/easemob/reactnative/callkit/
│   │   ├── MainActivity.kt           # 主 Activity
│   │   ├── MainApplication.kt        # Application 类
│   │   └── callkit/
│   │       ├── CallKitModule.kt      # React Native TurboModule 实现
│   │       └── CallKitPackage.kt     # Package 注册类
│   ├── settings.gradle               # 项目配置
│   └── app/build.gradle              # 依赖配置
│
├── ios/                              # iOS 原生代码
│   ├── easemob_reactnative_callkit/
│   │   ├── AppDelegate.mm            # 应用代理
│   │   ├── Info.plist                # 权限配置
│   │   └── LaunchScreen.storyboard   # 启动页
│   ├── RNCallKitBridge/
│   │   ├── EaseCallKitBridge.h       # iOS 桥接头文件
│   │   └── EaseCallKitBridge.m       # iOS NativeModule 实现
│   ├── EaseCallUIKit/                # 本地 EaseCallUIKit 源码/依赖
│   ├── Podfile                       # CocoaPods 依赖
│   └── easemob_reactnative_callkit.xcworkspace
│
├── README.md                         # 本文件
├── package.json
└── ...
```

---

## ⚠️ 重要说明

### IM SDK 初始化方式

**仅在 React Native（JS）层初始化**，原生层（Android/iOS）不需要初始化 IM SDK。

```
JS 层: ChatClient.getInstance().init(options)
    ↓
JS 层: ChatClient.getInstance().login(userId, password)
    ↓
JS 层: CallKit.init(config)
```

### 为什么 CallKit 不需要 appKey

- **IM SDK 已在 JS 层初始化** - `ChatClient.getInstance().init(options)` 已包含 `appKey`
- **CallKit 复用已初始化的 IM SDK** - 原生 SDK 的 `CallKitConfig` 类不包含 `appKey`，不需要重复配置

---

## 🔑 核心流程

```
┌─────────────────┐
│  1. 初始化 IM   │  ← ChatClient.getInstance().init(options)
│     SDK         │      （包含 appKey、autoLogin 等）
└────────┬────────┘
         ▼
┌─────────────────┐
│  2. 登录 IM     │  ← ChatClient.getInstance().login(userId, password)
│     SDK         │
└────────┬────────┘
         ▼
┌─────────────────┐
│  3. 初始化      │  ← CallKit.init(new CallConfig({ ... }))
│     CallKit     │      （无需 appKey）
└────────┬────────┘
         ▼
┌─────────────────┐
│  4. 发起通话    │  ← CallKit.startAudioCall(calleeId)
└─────────────────┘
```

---

## 📝 完整集成代码

### App.tsx

```typescript
import React, {useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  ChatClient,
  ChatOptions,
  ChatConnectEventListener,
} from 'react-native-chat-sdk';
import CallKit, {CallConfig, addCallEventListener} from './src/callkit';

const App = () => {
  const [status, setStatus] = useState('未初始化');
  const [isIMInited, setIsIMInited] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isCallKitInited, setIsCallKitInited] = useState(false);

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [calleeId, setCalleeId] = useState('');

  const appKey = 'easemob-demo#support'; // ⚠️ 替换为你的 App Key
  const chatClient = ChatClient.getInstance();
  const chatManager = chatClient.chatManager;

  // 监听通话事件
  useEffect(() => {
    const unsubscribe = addCallEventListener(event => {
      console.log('收到通话事件:', event);
      setStatus(`事件: ${event.type}`);
    });
    return () => unsubscribe();
  }, []);

  /// ============================================
  /// 第 1 步：初始化 React Native IM SDK
  /// ============================================
  const initIMSDK = async () => {
    try {
      const options = new ChatOptions({
        appKey: appKey,
        autoLogin: false,
      });
      await chatClient.init(options);
      setIsIMInited(true);
      setStatus('IM SDK 初始化成功');

      // 添加连接监听
      const listener = {
        onConnected() {
          setStatus('IM SDK 已连接');
        },
        onDisconnected() {
          setStatus('IM SDK 已断开');
        },
        onTokenWillExpire() {
          setStatus('token 即将过期');
        },
        onTokenDidExpire() {
          setStatus('token 已过期');
        },
      } as ChatConnectEventListener;

      chatClient.removeAllConnectionListener();
      chatClient.addConnectionListener(listener);
    } catch (error: any) {
      setStatus(`IM SDK 初始化失败: ${error.message || error}`);
    }
  };

  /// ============================================
  /// 第 2 步：登录 IM SDK
  /// ============================================
  const loginIM = async () => {
    if (!isIMInited) {
      Alert.alert('提示', '请先初始化 IM SDK');
      return;
    }
    if (!userId.trim() || !password.trim()) {
      Alert.alert('提示', '请输入用户 ID 和密码');
      return;
    }
    try {
      await chatClient.login(userId.trim(), password.trim());
      setIsLoggedIn(true);
      setStatus(`IM SDK 登录成功: ${userId}`);
    } catch (error: any) {
      setStatus(`IM SDK 登录失败: ${error.message || error}`);
    }
  };

  /// ============================================
  /// 第 3 步：初始化 CallKit
  /// ============================================
  const initCallKit = async () => {
    if (!isLoggedIn) {
      Alert.alert('提示', '请先登录 IM SDK');
      return;
    }
    try {
      const config = new CallConfig({
        ringTimeOut: 30,
        disableRTCTokenValidation: false,
      });
      await CallKit.init(config);
      setIsCallKitInited(true);
      setStatus('CallKit 初始化成功');
    } catch (error: any) {
      setStatus(`CallKit 初始化失败: ${error.message || error}`);
    }
  };

  /// 发起音频通话
  const startAudioCall = async () => {
    if (!calleeId.trim()) {
      Alert.alert('提示', '请输入被叫用户 ID');
      return;
    }
    try {
      await CallKit.startAudioCall(calleeId.trim());
      setStatus(`正在呼叫: ${calleeId}`);
    } catch (error: any) {
      setStatus(`呼叫失败: ${error.message || error}`);
    }
  };

  /// 发起视频通话
  const startVideoCall = async () => {
    if (!calleeId.trim()) {
      Alert.alert('提示', '请输入被叫用户 ID');
      return;
    }
    try {
      await CallKit.startVideoCall(calleeId.trim());
      setStatus(`正在视频呼叫: ${calleeId}`);
    } catch (error: any) {
      setStatus(`呼叫失败: ${error.message || error}`);
    }
  };

  // ...UI 渲染代码...
};

export default App;
```

---

## 🔧 核心技术实现

### 1. NativeModule 桥接

**JS 层** (`src/callkit/index.js`):

```javascript
import {NativeModules, NativeEventEmitter} from 'react-native';

const {EaseCallKit} = NativeModules;
const callKitEmitter = EaseCallKit ? new NativeEventEmitter(EaseCallKit) : null;
```

**通信方法**:

| 方法名                | 说明             |
| --------------------- | ---------------- |
| `initCallKit`         | 初始化 CallKit   |
| `startSingleCall`     | 发起单人通话     |
| `startGroupCall`      | 发起群组通话     |
| `answerCall`          | 接听通话         |
| `rejectCall`          | 拒绝通话         |
| `endCall`             | 结束通话         |
| `getCurrentCallState` | 获取当前通话状态 |

**事件通信**:

| 事件名      | 说明                                   |
| ----------- | -------------------------------------- |
| `callEvent` | 通话状态变化事件（来电、接通、挂断等） |

---

### 2. Android 原生实现 (Kotlin)

#### 文件位置

- `android/app/src/main/java/com/easemob/reactnative/callkit/callkit/`

#### 核心类

**CallKitPackage.kt** - Package 注册

```kotlin
class CallKitPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(CallKitModule(reactContext))
    }
    // ...
}
```

**CallKitModule.kt** - NativeModule 实现

- 继承 `ReactContextBaseJavaModule`
- 模块名称为 `EaseCallKit`
- 使用 `@ReactMethod` 暴露方法给 JS
- 使用 `DeviceEventManagerModule.RCTDeviceEventEmitter` 发送事件到 JS

**核心方法**:

```kotlin
// 初始化
@ReactMethod
fun initCallKit(config: ReadableMap?, promise: Promise) { ... }

// 发起单人通话
@ReactMethod
fun startSingleCall(userId: String, callType: Int, promise: Promise) { ... }

// 结束通话
@ReactMethod
fun endCall(promise: Promise) { ... }
```

---

### 3. iOS 原生实现 (Objective-C)

#### 文件位置

- `ios/RNCallKitBridge/`

#### 核心类

**EaseCallKitBridge.m** - NativeModule 实现

- 使用 `RCT_EXPORT_MODULE(EaseCallKit)` 导出模块
- 使用 `RCT_EXPORT_METHOD` 暴露方法
- 使用 `dispatch_async(dispatch_get_main_queue(), ^{ ... })` 确保 UI 操作在主线程执行

**核心方法**:

```objc
// 初始化
RCT_EXPORT_METHOD(initCallKit:(NSDictionary *)config
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [[CallKitManager shared] setup:nil];
        resolve(@{ @"success": @YES });
    });
}

// 发起单人通话
RCT_EXPORT_METHOD(startSingleCall:(NSString *)userId
                  callType:(NSInteger)callType
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    dispatch_async(dispatch_get_main_queue(), ^{
        CallType type = (callType == 0) ? CallTypeSingleAudio : CallTypeSingleVideo;
        [[CallKitManager shared] callWith:userId type:type extensionInfo:nil];
        resolve(@{ @"success": @YES });
    });
}
```

---

### 4. 线程处理

#### Android

React Native 会自动将 `@ReactMethod` 调用放到原生模块队列中执行，事件发送通过 `RCTDeviceEventEmitter` 完成：

```kotlin
private fun sendEvent(eventName: String, params: WritableMap?) {
    reactApplicationContext
        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
        ?.emit(eventName, params)
}
```

#### iOS

所有涉及 UI 的操作通过 `dispatch_async(dispatch_get_main_queue(), ^{ ... })` 切换到主线程：

```objc
dispatch_async(dispatch_get_main_queue(), ^{
    [[CallKitManager shared] setup:nil];
    resolve(@{ @"success": @YES });
});
```

---

## 📱 UI 界面

简洁的测试界面，包含以下模块：

### 1. 状态显示

- 显示当前操作状态（初始化、登录、通话等）
- IM SDK、登录状态、CallKit 初始化状态指示器

### 2. 初始化区域

- **初始化 IM SDK** 按钮
- **初始化 CallKit** 按钮（登录后可用）

### 3. 登录区域

- 用户 ID 输入框
- 密码输入框（已加密显示）
- **登录** / **登出** 按钮

### 4. 通话区域

- 被叫用户 ID 输入框
- **音频通话** 按钮
- **视频通话** 按钮

---

## 🔑 关键 API

### IM SDK 初始化

```typescript
import {ChatClient, ChatOptions} from 'react-native-chat-sdk';

const options = new ChatOptions({
  appKey: 'your-app-key', // 格式: orgName#appName
  autoLogin: false,
});
await ChatClient.getInstance().init(options);
```

### IM SDK 登录

```typescript
// 账号密码登录
await ChatClient.getInstance().login('userId', 'password');
```

### IM SDK 登出

```typescript
await ChatClient.getInstance().logout();
```

### CallKit 初始化

```typescript
import CallKit, {CallConfig} from './src/callkit';

// 【注意】IM SDK 已在 JS 层初始化，CallKit 初始化不需要 appKey
await CallKit.init(
  new CallConfig({
    ringTimeOut: 30, // 呼叫超时时间（秒）
    disableRTCTokenValidation: false, // 是否禁用 RTC Token 验证
  }),
);
```

### 发起通话

```typescript
// 音频通话
await CallKit.startAudioCall('calleeId');

// 视频通话
await CallKit.startVideoCall('calleeId');
```

### 监听通话事件

```typescript
import {addCallEventListener} from './src/callkit';

const unsubscribe = addCallEventListener(event => {
  console.log('通话事件:', event.type, event.data);
});

// 取消监听
unsubscribe();
```

---

## 🔧 配置说明

### 1. 依赖配置

#### Android

**settings.gradle**:

```gradle
include ':ease-call-kit'
project(':ease-call-kit').projectDir =
    new File('/Users/liupeng/Downloads/callkit/easemob-callkit-android-dev/ease-call-kit')
```

**app/build.gradle**:

```gradle
dependencies {
    implementation project(':ease-call-kit')
    // ...
}
```

#### iOS

**Podfile**:

```ruby
# 本地 CallKit 路径
callkit_path = '/Users/liupeng/Downloads/callkit/easemob-callkit-iOS-dev'

target 'easemob_reactnative_callkit' do
  config = use_native_modules!

  # 本地 CallKit 依赖
  pod 'EaseCallUIKit', :path => callkit_path

  # ...其他 Pods 配置
end
```

---

### 2. 权限配置

#### Android

在 `AndroidManifest.xml` 中添加相机和麦克风权限：

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.INTERNET" />
```

#### iOS

在 `ios/easemob_reactnative_callkit/Info.plist` 中添加：

```xml
<key>NSCameraUsageDescription</key>
<string>需要访问摄像头以进行视频通话</string>
<key>NSMicrophoneUsageDescription</key>
<string>需要访问麦克风以进行语音通话</string>

<key>UIBackgroundModes</key>
<array>
    <string>audio</string>
    <string>voip</string>
</array>
```

---

## ⚠️ 常见问题与解决方案

### 问题 1: Metro 报 500 错误 `easemob-rn-demo-main/package.json` 找不到

**现象**: `ENOENT: no such file or directory, open '.../easemob-rn-demo-main/package.json'`

**原因**: 项目目录重命名后，Metro 缓存中仍保留旧路径

**解决方案**:

```bash
lsof -ti:8081 | xargs kill -9
rm -rf /tmp/metro-*
watchman watch-del-all
yarn start --reset-cache
```

---

### 问题 2: 运行时崩溃 `easemob_rn_demo" has not been registered`

**现象**: 红白屏报错，提示 appKey 未注册

**原因**:

- Android: `MainActivity.kt` 中 `getMainComponentName()` 返回了旧的模块名
- iOS: `AppDelegate.mm` 中 `self.moduleName` 仍是旧名称
- Metro 缓存未清理

**解决方案**:

确保以下文件使用统一的新名称（如 `easemob_reactnative_callkit`）：

- `app.json` 中的 `name`
- `android/app/src/main/.../MainActivity.kt` 中的 `getMainComponentName()`
- `ios/easemob_reactnative_callkit/AppDelegate.mm` 中的 `self.moduleName`
- 然后清理缓存并重新编译

---

### 问题 3: Android 编译报错 `dl failure on line 561`

**现象**: `Error: failed .../pleiades.java-extension-pack-jdk/java/21/lib/server/libjvm.dylib`

**原因**: VS Code Pleiades 扩展提供的 JDK 中 `libjvm.dylib` 损坏（0 字节）

**解决方案**:

使用系统中正常的 JDK（如 Microsoft OpenJDK 21）：

```bash
export JAVA_HOME=/Users/liupeng/Library/Java/JavaVirtualMachines/ms-21.0.8/Contents/Home
```

可将其永久写入 `~/.zshrc`。

---

### 问题 4: iOS 构建失败 `No profiles for ... were found`

**现象**: Xcode 找不到 Signing Profile

**原因**: Bundle Identifier 变更后，没有对应的开发者证书/描述文件

**解决方案**:

1. 用 Xcode 打开 `ios/easemob_reactnative_callkit.xcworkspace`
2. 选中项目 Target → **Signing & Capabilities**
3. 勾选 **Automatically manage signing**
4. 选择一个有效的 **Team**
5. 返回终端重新运行 `yarn ios`

---

### 问题 5: iOS - 模块找不到

**现象**: `No such module 'ChatClient'` 或 `No such module 'EaseCallUIKit'`

**原因**: Swift/Objective-C 模块导入路径错误或 Pod 未正确安装

**解决方案**:

```bash
cd ios
pod deintegrate
pod install
cd ..
yarn ios
```

---

### 问题 6: iOS - 运行时崩溃 `__abort_with_payload`

**现象**: 启动后立刻崩溃，或收到 `SIGABRT`

**原因**: 缺少相机/麦克风权限声明，或后台模式未开启

**解决方案**: 检查 `Info.plist` 中是否已添加 `NSCameraUsageDescription`、`NSMicrophoneUsageDescription` 以及 `UIBackgroundModes` 的 `audio` 和 `voip`（见上文配置说明）。

---

## 🎯 测试步骤

1. **启动 Metro**

   ```bash
   yarn start --reset-cache
   ```

2. **启动应用**

   ```bash
   # 新终端
   yarn android
   # 或
   yarn ios
   ```

3. **初始化**

   - 点击 **"初始化 IM SDK"** 按钮
   - 等待显示 "IM SDK 初始化成功"

4. **登录**

   - 输入用户 ID
   - 输入密码
   - 点击 **"登录"** 按钮
   - 等待显示 "IM SDK 登录成功"

5. **初始化 CallKit**

   - 点击 **"初始化 CallKit"** 按钮
   - 等待显示 "CallKit 初始化成功"

6. **发起通话**
   - 输入被叫用户 ID
   - 点击 **"音频通话"** 或 **"视频通话"**

---

## 📝 注意事项

1. **真机测试**: 音视频功能必须在真机上测试，模拟器不支持摄像头/麦克风
2. **网络权限**: 确保设备已连接网络
3. **权限授权**: iOS 首次使用需授权相机和麦克风权限
4. **后台运行**: iOS 需要开启后台音频模式以支持锁屏通话
5. **账号注册**: 测试前需在环信控制台注册测试账号
6. **App Key**: 从 [环信控制台](https://console.easemob.com/) 获取
7. **缓存清理**: 项目重命名或修改原生代码后，建议彻底清理 Metro、Gradle、Xcode DerivedData 缓存

---

## 🔗 参考资源

- [环信官方文档](https://doc.easemob.com/)
- [React Native Chat SDK 官方文档](https://doc.easemob.com/document/react-native/quickstart.html)
- [React Native 环境搭建指南](https://reactnative.dev/docs/environment-setup)
- [React Native Native Modules](https://reactnative.dev/docs/native-modules-intro)
- [EaseCallUIKit iOS](https://github.com/easemob/easemob-callkit-ios)
- [EaseCallUIKit Android](https://github.com/easemob/easemob-callkit-android)

---

## ✅ 项目状态

**已完成**: 双平台基础音视频通话功能

**测试状态**: ✅ 已通过基础功能测试

**适用场景**: 基础 1v1 音视频通话 Demo，可作为完整项目的基础框架

---
