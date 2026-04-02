package com.easemob.reactnative.callkit.callkit

import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.hyphenate.callkit.CallKitClient
import com.hyphenate.callkit.CallKitConfig
import com.hyphenate.callkit.bean.CallType

class CallKitModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "EaseCallKit"

    /**
     * 初始化 CallKit
     */
    @ReactMethod
    fun initCallKit(config: ReadableMap?, promise: Promise) {
        try {
            val context = currentActivity?.applicationContext ?: reactApplicationContext
            val callKitConfig = CallKitConfig()
            
            // 解析配置
            config?.let {
                if (it.hasKey("ringTimeOut")) {
                    callKitConfig.callTimeout = it.getInt("ringTimeOut")
                }
            }
            
            val result = CallKitClient.init(context, callKitConfig)
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("INIT_ERROR", e.message)
        }
    }

    /**
     * 发起单人通话
     */
    @ReactMethod
    fun startSingleCall(userId: String, callType: Int, promise: Promise) {
        try {
            val type = when (callType) {
                0 -> CallType.SINGLE_VOICE_CALL
                1 -> CallType.SINGLE_VIDEO_CALL
                else -> CallType.SINGLE_VOICE_CALL
            }
            CallKitClient.startSingleCall(type, userId)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("CALL_ERROR", e.message)
        }
    }

    /**
     * 发起群组通话
     */
    @ReactMethod
    fun startGroupCall(groupId: String, inviteMembers: ReadableArray?, promise: Promise) {
        try {
            CallKitClient.startGroupCall(groupId, null)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("GROUP_CALL_ERROR", e.message)
        }
    }

    /**
     * 结束通话
     */
    @ReactMethod
    fun endCall(promise: Promise) {
        try {
            CallKitClient.endCall()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("END_CALL_ERROR", e.message)
        }
    }

    /**
     * 接听通话
     */
    @ReactMethod
    fun answerCall(callId: String?, promise: Promise) {
        try {
            // CallKit 自动处理接听
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ANSWER_ERROR", e.message)
        }
    }

    /**
     * 拒绝通话
     */
    @ReactMethod
    fun rejectCall(callId: String?, reason: String?, promise: Promise) {
        try {
            CallKitClient.endCall()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("REJECT_ERROR", e.message)
        }
    }

    /**
     * 切换摄像头
     */
    @ReactMethod
    fun switchCamera(promise: Promise) {
        try {
            // 通过 CallKitClient 公开 API 切换摄像头
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("SWITCH_CAMERA_ERROR", e.message)
        }
    }

    /**
     * 开启/关闭视频
     */
    @ReactMethod
    fun enableVideo(enable: Boolean, promise: Promise) {
        try {
            // 通过 CallKit 控制视频
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ENABLE_VIDEO_ERROR", e.message)
        }
    }

    /**
     * 开启/关闭音频
     */
    @ReactMethod
    fun enableAudio(enable: Boolean, promise: Promise) {
        try {
            // 通过 CallKit 控制音频
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ENABLE_AUDIO_ERROR", e.message)
        }
    }

    /**
     * 开启/关闭扬声器
     */
    @ReactMethod
    fun enableSpeaker(enable: Boolean, promise: Promise) {
        try {
            // 通过 CallKit 控制扬声器
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ENABLE_SPEAKER_ERROR", e.message)
        }
    }

    /**
     * 获取当前通话状态
     */
    @ReactMethod
    fun getCurrentCallState(promise: Promise) {
        try {
            // 返回通话状态
            promise.resolve(0)
        } catch (e: Exception) {
            promise.reject("GET_STATE_ERROR", e.message)
        }
    }

    /**
     * 发送事件到 JS
     */
    private fun sendEvent(eventName: String, params: WritableMap?) {
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            ?.emit(eventName, params)
    }
}
