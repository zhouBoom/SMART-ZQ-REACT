// socket 通道
/**
 * 通道层
 * 负责websocket连接的创建和维护
 * 处理消息的接收和发送
 * 管理消息缓存机制
 * 处理重连机制
 * 处理ping/pong心跳机制
 * 处理鉴权机制
 */
import { uuid } from '../utils';
import { ACTION_TYPE } from './msgType';
import { messageQueue, listeners } from './common';

export interface ILoginInfo {
  'WX-CORPID': string
}

export class WsChannel {
  private _ioInstance: WebSocket;
  /**
   * 单例模式
   */
  /**
   * 最大重连次数
   */
  private _maxReconnectCount: number = 3;
  /**
   * 当前剩余重连次数
   */
  private _restReconnectCount: number = 3;
  /**
   * 重连间隔
   */
  private _reconnectInterval: number = 1000;
  /**
   * 等待服务端的pong消息的超时时间
   */
  private _pongTimeout: number = 10000;
  /**
   * 当前websocket连接达到可用状态时的回调
   */
  private _onReady?: () => void;
  /**
   * websocket连接出现异常情况的回调
   */
  private _onError: (error: Event) => void;
  /**
   * 发ping心跳定时器的id
   */
  private _pingTimerId?: number;
  /**
   * 等待pong心跳定时器的id，如果收到pong，则重置定时器
   */
  private _pongTimerId?: number;
  /**
   * 表示是否鉴权成功
   */
  private _checkAuthSuccess = false;
  /**
   * 是否刷新消息
   */
  private _isFlushMsg = true;
  /**
   * 重连延迟时间/重连延迟定时器的id
   */
  private _reconnectDelayTime = 0;
  private _reconnectDelayTimerId: any;
  /**
   * websocket是否已经连接
   */
  get connected() {
    return this._ioInstance.readyState === WebSocket.OPEN;
  }
  /**
   * websocket连接是否已经准备好给上层使用了
   */
  get ready() {
    return this.connected && this._checkAuthSuccess;
  }
  /**
   * 创建websocket实例
   */
  constructor(url: string, loginInfo: ILoginInfo, {
    timeout = 60,
    reconnectMaxCount = 3,
    onReady = () => {},
    onError = (result: any) => {},
  }) {
    this._ioInstance = this.createWs(url);
    this._onReady = onReady;
    this._onError = onError;
    this._maxReconnectCount = reconnectMaxCount;
    this._restReconnectCount = reconnectMaxCount;
    this._reconnectInterval = timeout;
    this._pongTimeout = timeout * 1000;
  }

  private createWs(url: string): WebSocket {
    const ioInstance = new WebSocket(url);
    this._checkAuthSuccess = false;
    ioInstance.onopen = () => {
      console.log('websocket 连接成功');
      this._restReconnectCount = this._maxReconnectCount;
    }
    ioInstance.onmessage = (event: MessageEvent) => {
      this.handleMessage(event);
    }
    ioInstance.onclose = () => {
      console.log('websocket 连接关闭');
    }
    ioInstance.onerror = (event: Event) => {
      console.log('websocket 连接失败', event);
    }
    return ioInstance;
  }

  /**
   * 连接
   */
  private connectWs() {
    this._ioInstance.onopen = () => {
      console.log('websocket 连接成功');
    }
  }
  /**
   * 处理收到的消息
   */
  private handleMessage(event: MessageEvent) {
    try {
      const message = JSON.parse(event.data);
      console.log('收到WebSocket消息:', message);

      switch (message.action) {
        case 'login':
          // 登录成功
          this._checkAuthSuccess = true;
          this._reconnectDelayTime = 0;
          // 开始发ping并且等待pong
          this.startPing();
          this.startWaitingPong();
          this._onReady && this._onReady(message.data);
          break;
        case 'update_msg':
          // 消息发送成功回执
          this.handleUpdateMsg(message.data);
          break;
        case 'recv_msg':
          // 收到新消息
          this.handleRecvMsg(message.data);
          break;
        case 'pong':
          // 心跳回复
          this.endWaitingPong();
          this.startWaitingPong();
          break;
        default:
          console.log('未知消息类型:', message.action);
      }

      if (message.action !== 'pong' && this._isFlushMsg) {
        this.stopCacheAndFlush();
      }
    } catch (error) {
      console.error('解析WebSocket消息失败:', error);
    }
  }

  /**
   * 处理消息发送成功回执
   */
  private handleUpdateMsg(data: any) {
    const { conv_id, tmp_id, msgid } = data;
    // 触发消息更新监听器
    if (listeners.update_msg_status && listeners.update_msg_status[conv_id]) {
      listeners.update_msg_status[conv_id].forEach((listener: any) => {
        listener.callback(tmp_id, msgid);
      });
    }
  }

  /**
   * 处理收到的新消息
   */
  private handleRecvMsg(data: any) {
    const { conv_id, messages } = data;
    console.log('收到新消息:', messages);
    // 触发新消息监听器
    if (listeners.recv_msg && listeners.recv_msg[conv_id]) {
      listeners.recv_msg[conv_id].forEach((listener: any) => {
        listener.callback({ messages: messages });
      });
    }
  }

  /**
   * 发送消息
   */
  sendMessage(type: string, content: Object) {
    if (this.ready) {
        let target = {
            action: type,
            timestamp: Date.now(),
            data: content,
            trace_id: uuid()
        }
        let sendData = JSON.stringify(target)
        this._ioInstance.send(sendData)
    }
  }
  /**
   * 消费update_msg_status队列中的消息
   */
  callUpdateMsgListener() {
    let tempArr = messageQueue.update_msg_status || [];
    if (tempArr.length === 0) return;
    
    // 过滤出有对应监听器的消息
    const messagesToProcess = tempArr.filter(item => 
      listeners.update_msg_status && 
      Array.isArray(listeners.update_msg_status[item.conv_id]) &&
      listeners.update_msg_status[item.conv_id].length > 0
    );
    
    // 清空原队列
    messageQueue.update_msg_status = [];
    
    // 处理有监听器的消息
    messagesToProcess.forEach(item => {
      if (listeners.update_msg_status && Array.isArray(listeners.update_msg_status[item.conv_id])) {
        listeners.update_msg_status[item.conv_id].forEach((listener: any) => {
          listener.callback(item.tmp_id, item.msgid);
        });
      }
    });
  }
  /**
   * 连接失败
   */
  private onError(event: Event) {
    console.log('websocket 连接失败', event);
  }
  /**
   * 重连
   */
  private reconnectWs() {
    this._ioInstance.onclose = () => {
      console.log('websocket 连接关闭');
    }
  }
  /**
   * 断开连接
   */
  disconnectWs() {
    this._ioInstance.close();
  }
  /**
   * 开始发ping
   */
  private startPing() {
    this._pingTimerId = setInterval(() => {
      this.sendMessage(ACTION_TYPE.PING, {})
    }, 15 * 1000);
  }

  /**
   * 结束发ping
   */
  private endPing() {
    clearInterval(this._pingTimerId);
  }

  /**
   * 开始等待pong
   */
  private startWaitingPong() {
    this._pongTimerId = setInterval(() => {
      this.sendMessage(ACTION_TYPE.PONG, {})
    }, this._pongTimeout);
  }

  /**
   * 结束等待pong
   */
  private endWaitingPong() {
    clearInterval(this._pongTimerId);
  }
  /**
   * 尝试触发onReady
   */
  private tryOnReady() {
    if (this.ready && this._onReady) {
      // 触发onReady，满足条件之后只触发一次
      const onReady = this._onReady;
      this._onReady = undefined;
      onReady();
    }
  }

  /**
   * 开始缓存消息
   */
  startCache() {
    this._isFlushMsg = false
  }

  // 停止缓存并刷新
  stopCacheAndFlush() {
    this._isFlushMsg = true
    this.callReceiveMsgListener()
    this.callUpdateMsgListener()
  }
}