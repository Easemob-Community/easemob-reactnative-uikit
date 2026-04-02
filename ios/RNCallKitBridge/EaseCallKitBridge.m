#import "EaseCallKitBridge.h"
#import <React/RCTLog.h>

// 使用模块导入 Swift 类
@import EaseCallUIKit;

@implementation EaseCallKitBridge

RCT_EXPORT_MODULE(EaseCallKit);

+ (BOOL)requiresMainQueueSetup {
    return YES;
}

- (NSArray<NSString *> *)supportedEvents {
    return @[@"callEvent"];
}

/**
 * 初始化 CallKit
 */
RCT_EXPORT_METHOD(initCallKit:(NSDictionary *)config
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    dispatch_async(dispatch_get_main_queue(), ^{
        @try {
            // 初始化 CallKitManager（使用默认配置）
            [[CallKitManager shared] setup:nil];
            
            RCTLogInfo(@"[EaseCallKit] CallKit initialized successfully");
            resolve(@{@"success": @YES, @"message": @"CallKit initialized"});
        } @catch (NSException *exception) {
            RCTLogError(@"[EaseCallKit] Init error: %@", exception.reason);
            reject(@"INIT_ERROR", exception.reason, nil);
        }
    });
}

/**
 * 发起单人通话
 */
RCT_EXPORT_METHOD(startSingleCall:(NSString *)userId
                  callType:(NSInteger)callType
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    dispatch_async(dispatch_get_main_queue(), ^{
        @try {
            if (!userId || userId.length == 0) {
                reject(@"INVALID_PARAM", @"User ID cannot be empty", nil);
                return;
            }
            
            // callType: 0 = 音频, 1 = 视频
            CallType type = (callType == 0) ? CallTypeSingleAudio : CallTypeSingleVideo;
            
            [[CallKitManager shared] callWith:userId type:type extensionInfo:nil];
            
            RCTLogInfo(@"[EaseCallKit] Starting call to %@, type: %ld", userId, (long)callType);
            resolve(@{@"success": @YES, @"message": @"Call started"});
        } @catch (NSException *exception) {
            RCTLogError(@"[EaseCallKit] Call error: %@", exception.reason);
            reject(@"CALL_ERROR", exception.reason, nil);
        }
    });
}

/**
 * 发起群组通话
 */
RCT_EXPORT_METHOD(startGroupCall:(NSString *)groupId
                  inviteMembers:(NSArray *)inviteMembers
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    dispatch_async(dispatch_get_main_queue(), ^{
        @try {
            // 群组通话需要额外实现
            RCTLogInfo(@"[EaseCallKit] Group call not implemented yet");
            reject(@"NOT_IMPLEMENTED", @"Group call is not implemented yet", nil);
        } @catch (NSException *exception) {
            reject(@"CALL_ERROR", exception.reason, nil);
        }
    });
}

/**
 * 结束通话
 */
RCT_EXPORT_METHOD(endCall:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    dispatch_async(dispatch_get_main_queue(), ^{
        @try {
            [[CallKitManager shared] hangup];
            RCTLogInfo(@"[EaseCallKit] Call ended");
            resolve(@{@"success": @YES, @"message": @"Call ended"});
        } @catch (NSException *exception) {
            reject(@"END_CALL_ERROR", exception.reason, nil);
        }
    });
}

/**
 * 接听通话
 */
RCT_EXPORT_METHOD(answerCall:(NSString *)callId
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    dispatch_async(dispatch_get_main_queue(), ^{
        @try {
            [[CallKitManager shared] accept];
            RCTLogInfo(@"[EaseCallKit] Call answered");
            resolve(@{@"success": @YES, @"message": @"Call answered"});
        } @catch (NSException *exception) {
            reject(@"ANSWER_ERROR", exception.reason, nil);
        }
    });
}

/**
 * 拒绝通话
 */
RCT_EXPORT_METHOD(rejectCall:(NSString *)callId
                  reason:(NSString *)reason
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    dispatch_async(dispatch_get_main_queue(), ^{
        @try {
            [[CallKitManager shared] hangup];
            RCTLogInfo(@"[EaseCallKit] Call rejected");
            resolve(@{@"success": @YES, @"message": @"Call rejected"});
        } @catch (NSException *exception) {
            reject(@"REJECT_ERROR", exception.reason, nil);
        }
    });
}

/**
 * 获取当前通话状态
 */
RCT_EXPORT_METHOD(getCurrentCallState:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    @try {
        CallInfo *callInfo = [CallKitManager shared].callInfo;
        if (callInfo) {
            resolve(@{@"state": @(callInfo.state)});
        } else {
            resolve(@{@"state": @(0)}); // idle
        }
    } @catch (NSException *exception) {
        resolve(@{@"state": @(0)}); // IDLE
    }
}

@end
