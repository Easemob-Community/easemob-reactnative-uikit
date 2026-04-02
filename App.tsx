import React, { useEffect, useState } from 'react';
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
  ChatMessageChatType,
  ChatMessage,
  ChatConnectEventListener,
} from 'react-native-chat-sdk';
import CallKit, { CallConfig, CallType, addCallEventListener } from './src/callkit';

const App = () => {
  // ========== 状态管理 ==========
  const [status, setStatus] = useState('未初始化');
  const [isIMInited, setIsIMInited] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isCallKitInited, setIsCallKitInited] = useState(false);

  // 输入框状态
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [calleeId, setCalleeId] = useState('');

  const appKey = 'easemob-demo#support';
  const chatClient = ChatClient.getInstance();
  const chatManager = chatClient.chatManager;

  // ========== 通话事件监听 ==========
  useEffect(() => {
    const unsubscribe = addCallEventListener((event) => {
      console.log('收到通话事件:', event);
      setStatus(`事件: ${event.type}`);
    });

    return () => unsubscribe();
  }, []);

  // ========== 第 1 步：初始化 IM SDK ==========
  const initIMSDK = async () => {
    try {
      const options = new ChatOptions({
        appKey: appKey,
        autoLogin: false,
      });

      await chatClient.init(options);
      setIsIMInited(true);
      setStatus('IM SDK 初始化成功');
      showMessage('IM SDK 初始化成功');

      // 添加连接监听
      const listener = {
        onTokenWillExpire() {
          setStatus('token 即将过期');
        },
        onTokenDidExpire() {
          setStatus('token 已过期');
        },
        onConnected() {
          setStatus('IM SDK 已连接');
        },
        onDisconnected() {
          setStatus('IM SDK 已断开');
        },
      } as ChatConnectEventListener;

      chatClient.removeAllConnectionListener();
      chatClient.addConnectionListener(listener);

      // 添加消息监听
      const msgListener = {
        onMessagesReceived(messages) {
          for (let i = 0; i < messages.length; i++) {
            console.log('收到消息:', messages[i].msgId);
          }
        },
        onCmdMessagesReceived: () => {},
        onMessagesRead: () => {},
        onGroupMessageRead: () => {},
        onMessagesDelivered: () => {},
        onMessagesRecalled: () => {},
        onConversationsUpdate: () => {},
        onConversationRead: () => {},
      };

      chatManager.removeAllMessageListener();
      chatManager.addMessageListener(msgListener);

    } catch (error: any) {
      setStatus(`IM SDK 初始化失败: ${error.message || error}`);
      showMessage(`初始化失败: ${error.message || error}`);
    }
  };

  // ========== 第 2 步：登录 IM SDK ==========
  const loginIM = async () => {
    if (!isIMInited) {
      showMessage('请先初始化 IM SDK');
      return;
    }

    if (!userId.trim() || !password.trim()) {
      showMessage('请输入用户 ID 和密码');
      return;
    }

    try {
      // 使用密码登录（实际应用中应该使用 Token）
      await chatClient.login(userId.trim(), password.trim());
      setIsLoggedIn(true);
      setStatus(`IM SDK 登录成功: ${userId}`);
      showMessage('登录成功');
    } catch (error: any) {
      setStatus(`IM SDK 登录失败: ${error.message || error}`);
      showMessage(`登录失败: ${error.message || error}`);
    }
  };

  // ========== 第 3 步：初始化 CallKit ==========
  const initCallKit = async () => {
    if (!isLoggedIn) {
      showMessage('请先登录 IM SDK');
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
      showMessage('CallKit 初始化成功');
    } catch (error: any) {
      setStatus(`CallKit 初始化失败: ${error.message || error}`);
      showMessage(`初始化失败: ${error.message || error}`);
    }
  };

  // ========== 发起音频通话 ==========
  const startAudioCall = async () => {
    if (!calleeId.trim()) {
      showMessage('请输入被叫用户 ID');
      return;
    }

    try {
      await CallKit.startAudioCall(calleeId.trim());
      setStatus(`正在呼叫: ${calleeId}`);
    } catch (error: any) {
      setStatus(`呼叫失败: ${error.message || error}`);
      showMessage(`呼叫失败: ${error.message || error}`);
    }
  };

  // ========== 发起视频通话 ==========
  const startVideoCall = async () => {
    if (!calleeId.trim()) {
      showMessage('请输入被叫用户 ID');
      return;
    }

    try {
      await CallKit.startVideoCall(calleeId.trim());
      setStatus(`正在视频呼叫: ${calleeId}`);
    } catch (error: any) {
      setStatus(`呼叫失败: ${error.message || error}`);
      showMessage(`呼叫失败: ${error.message || error}`);
    }
  };

  // ========== 登出 ==========
  const logout = async () => {
    try {
      await chatClient.logout();
      setIsLoggedIn(false);
      setIsCallKitInited(false);
      setStatus('已登出');
      showMessage('登出成功');
    } catch (error: any) {
      showMessage(`登出失败: ${error.message || error}`);
    }
  };

  const showMessage = (message: string) => {
    Alert.alert('提示', message);
  };

  // ========== 状态图标 ==========
  const StatusIcon = ({ active }: { active: boolean }) => (
    <View style={[styles.statusDot, { backgroundColor: active ? '#4CAF50' : '#F44336' }]} />
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* ========== 标题 ========== */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>CallKit Demo</Text>
        </View>

        {/* ========== 状态卡片 ========== */}
        <View style={styles.card}>
          <Text style={styles.statusText}>状态: {status}</Text>
          <View style={styles.statusRow}>
            <StatusIcon active={isIMInited} />
            <Text style={styles.statusLabel}>IM SDK: {isIMInited ? '已初始化' : '未初始化'}</Text>
          </View>
          <View style={styles.statusRow}>
            <StatusIcon active={isLoggedIn} />
            <Text style={styles.statusLabel}>登录状态: {isLoggedIn ? '已登录' : '未登录'}</Text>
          </View>
          <View style={styles.statusRow}>
            <StatusIcon active={isCallKitInited} />
            <Text style={styles.statusLabel}>CallKit: {isCallKitInited ? '已初始化' : '未初始化'}</Text>
          </View>
        </View>

        {/* ========== 第 1 步：初始化 IM SDK ========== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>第 1 步：初始化 IM SDK</Text>
          <TouchableOpacity
            style={[styles.button, isIMInited && styles.buttonDisabled]}
            onPress={initIMSDK}
            disabled={isIMInited}
          >
            <Text style={styles.buttonText}>初始化 IM SDK</Text>
          </TouchableOpacity>
        </View>

        {/* ========== 第 2 步：登录 IM SDK ========== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>第 2 步：登录 IM SDK</Text>
          <TextInput
            style={styles.input}
            placeholder="用户 ID"
            value={userId}
            onChangeText={setUserId}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="密码"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.flex1, isLoggedIn && styles.buttonDisabled]}
              onPress={loginIM}
              disabled={isLoggedIn}
            >
              <Text style={styles.buttonText}>登录</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.buttonSecondary, styles.flex1]}
              onPress={logout}
            >
              <Text style={styles.buttonText}>登出</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ========== 第 3 步：初始化 CallKit ========== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>第 3 步：初始化 CallKit</Text>
          <TouchableOpacity
            style={[styles.button, isCallKitInited && styles.buttonDisabled]}
            onPress={initCallKit}
            disabled={isCallKitInited}
          >
            <Text style={styles.buttonText}>初始化 CallKit</Text>
          </TouchableOpacity>
        </View>

        {/* ========== 发起通话 ========== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>发起通话</Text>
          <TextInput
            style={styles.input}
            placeholder="被叫用户 ID"
            value={calleeId}
            onChangeText={setCalleeId}
            autoCapitalize="none"
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.flex1]}
              onPress={startAudioCall}
            >
              <Text style={styles.buttonText}>📞 音频通话</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.buttonSuccess, styles.flex1]}
              onPress={startVideoCall}
            >
              <Text style={styles.buttonText}>📹 视频通话</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 底部留白 */}
        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#6200EE',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: {
    fontSize: 16,
    marginBottom: 12,
    color: '#333',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#fafafa',
  },
  button: {
    backgroundColor: '#6200EE',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondary: {
    backgroundColor: '#757575',
    marginLeft: 8,
  },
  buttonSuccess: {
    backgroundColor: '#4CAF50',
    marginLeft: 8,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  flex1: {
    flex: 1,
  },
  bottomSpace: {
    height: 40,
  },
});

export default App;
