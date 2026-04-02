import { NativeModules, NativeEventEmitter, Platform } from 'react-native';

const { EaseCallKit } = NativeModules;

// 检查原生模块是否存在
if (!EaseCallKit) {
  console.warn(
    '[CallKit] Native module not found. ' +
    'Please ensure you have linked the native module correctly.'
  );
}

// 安全地创建事件发射器
const callKitEmitter = EaseCallKit ? new NativeEventEmitter(EaseCallKit) : null;

/**
 * 通话类型
 */
export const CallType = {
  AUDIO: 0,
  VIDEO: 1,
};

/**
 * 通话状态
 */
export const CallState = {
  IDLE: 0,
  OUTGOING: 1,
  INCOMING: 2,
  CONNECTING: 3,
  CONNECTED: 4,
};

/**
 * 通话配置类
 */
export class CallConfig {
  constructor(options = {}) {
    this.ringTimeOut = options.ringTimeOut || 30;
    this.disableRTCTokenValidation = options.disableRTCTokenValidation || false;
  }

  toMap() {
    return {
      ringTimeOut: this.ringTimeOut,
      disableRTCTokenValidation: this.disableRTCTokenValidation,
    };
  }
}

/**
 * 通话事件
 */
export class CallEvent {
  constructor(type, data = null) {
    this.type = type;
    this.data = data;
  }

  toString() {
    return `CallEvent(type: ${this.type}, data: ${JSON.stringify(this.data)})`;
  }
}

// 内部事件流
let _callEventsStream = null;

/**
 * 获取通话事件流
 * @returns {NativeEventEmitter|null}
 */
export function getCallEvents() {
  if (!_callEventsStream && callKitEmitter) {
    _callEventsStream = callKitEmitter;
  }
  return _callEventsStream;
}

/**
 * 添加通话事件监听
 * @param {Function} callback - 回调函数
 * @returns {Function} 取消监听的函数
 */
export function addCallEventListener(callback) {
  if (!callKitEmitter) {
    console.warn('[CallKit] Cannot add listener: native module not available');
    return () => {};
  }
  const subscription = callKitEmitter.addListener('callEvent', callback);
  return () => subscription.remove();
}

/**
 * 检查原生模块是否可用
 * @returns {boolean}
 */
export function isAvailable() {
  return !!EaseCallKit;
}

/**
 * 初始化 CallKit
 * @param {CallConfig} config - 通话配置
 * @returns {Promise<void>}
 */
export function init(config = new CallConfig()) {
  if (!EaseCallKit) {
    return Promise.reject(new Error('CallKit native module not available'));
  }
  return EaseCallKit.initCallKit(config.toMap ? config.toMap() : config);
}

/**
 * 发起通话
 * @param {string} calleeId - 被叫用户 ID
 * @param {number} callType - 通话类型 (0:音频, 1:视频)
 * @param {object} ext - 扩展信息
 * @returns {Promise<void>}
 */
export function startCall(calleeId, callType, ext = null) {
  if (!EaseCallKit) {
    return Promise.reject(new Error('CallKit native module not available'));
  }
  return EaseCallKit.startSingleCall(calleeId, callType);
}

/**
 * 发起音频通话
 * @param {string} calleeId - 被叫用户 ID
 * @param {object} ext - 扩展信息
 * @returns {Promise<void>}
 */
export function startAudioCall(calleeId, ext = null) {
  return startCall(calleeId, CallType.AUDIO, ext);
}

/**
 * 发起视频通话
 * @param {string} calleeId - 被叫用户 ID
 * @param {object} ext - 扩展信息
 * @returns {Promise<void>}
 */
export function startVideoCall(calleeId, ext = null) {
  return startCall(calleeId, CallType.VIDEO, ext);
}

/**
 * 发起群组通话
 * @param {string} groupId - 群组 ID
 * @param {string[]} inviteMembers - 邀请成员列表
 * @returns {Promise<void>}
 */
export function startGroupCall(groupId, inviteMembers) {
  if (!EaseCallKit) {
    return Promise.reject(new Error('CallKit native module not available'));
  }
  return EaseCallKit.startGroupCall(groupId, inviteMembers);
}

/**
 * 接听通话
 * @param {string} callId - 通话 ID
 * @returns {Promise<void>}
 */
export function answerCall(callId) {
  if (!EaseCallKit) {
    return Promise.reject(new Error('CallKit native module not available'));
  }
  return EaseCallKit.answerCall(callId);
}

/**
 * 拒绝通话
 * @param {string} callId - 通话 ID
 * @param {string} reason - 拒绝原因
 * @returns {Promise<void>}
 */
export function rejectCall(callId, reason = null) {
  if (!EaseCallKit) {
    return Promise.reject(new Error('CallKit native module not available'));
  }
  return EaseCallKit.rejectCall(callId, reason);
}

/**
 * 结束通话
 * @param {string} callId - 通话 ID
 * @returns {Promise<void>}
 */
export function endCall(callId = null) {
  if (!EaseCallKit) {
    return Promise.reject(new Error('CallKit native module not available'));
  }
  return EaseCallKit.endCall();
}

/**
 * 切换摄像头
 * @returns {Promise<void>}
 */
export function switchCamera() {
  if (!EaseCallKit) {
    return Promise.reject(new Error('CallKit native module not available'));
  }
  return EaseCallKit.switchCamera();
}

/**
 * 开启/关闭视频
 * @param {boolean} enable - true 开启，false 关闭
 * @returns {Promise<void>}
 */
export function enableVideo(enable) {
  if (!EaseCallKit) {
    return Promise.reject(new Error('CallKit native module not available'));
  }
  return EaseCallKit.enableVideo(enable);
}

/**
 * 开启/关闭音频
 * @param {boolean} enable - true 开启，false 关闭
 * @returns {Promise<void>}
 */
export function enableAudio(enable) {
  if (!EaseCallKit) {
    return Promise.reject(new Error('CallKit native module not available'));
  }
  return EaseCallKit.enableAudio(enable);
}

/**
 * 开启/关闭扬声器
 * @param {boolean} enable - true 开启，false 关闭
 * @returns {Promise<void>}
 */
export function enableSpeaker(enable) {
  if (!EaseCallKit) {
    return Promise.reject(new Error('CallKit native module not available'));
  }
  return EaseCallKit.enableSpeaker(enable);
}

/**
 * 获取当前通话状态
 * @returns {Promise<CallState>}
 */
export async function getCurrentCallState() {
  if (!EaseCallKit) {
    return Promise.reject(new Error('CallKit native module not available'));
  }
  const result = await EaseCallKit.getCurrentCallState();
  return result || CallState.IDLE;
}

// 默认导出
export default {
  CallType,
  CallState,
  CallConfig,
  CallEvent,
  isAvailable,
  init,
  startCall,
  startAudioCall,
  startVideoCall,
  startGroupCall,
  answerCall,
  rejectCall,
  endCall,
  switchCamera,
  enableVideo,
  enableAudio,
  enableSpeaker,
  getCurrentCallState,
  getCallEvents,
  addCallEventListener,
};
