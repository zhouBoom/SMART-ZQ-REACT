import { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store';
import { addNewMsgListener, removeNewMsgListener } from '@/util/ws/index';
import { clickToSendMsg } from './send';
import type { Message } from '@/types/message';
import { uuid } from '@/util/ws/index';
import { getConversationDetail } from '@/api/conversationApi';
import type { TypeMsg } from '@/util/ws/interface/index';

export const useMessage = () => {
  const [inputText, setInputText] = useState('');
  const [msgList, setMsgList] = useState<Message[]>([]);
  const currentNewMsgListenerId = useRef<number>(0);
  
  const { currentConversation } = useSelector((state: RootState) => state.conversation);

  // 添加测试数据
  // useEffect(() => {
  //   const testMessages: Message[] = [
  //     {
  //       id: '1',
  //       content: '你好，我是客服小助手，有什么可以帮助您的吗？',
  //       sender: '客服',
  //       receiver: '用户',
  //       timestamp: Date.now() - 60000,
  //       type: 'TEXT',
  //       isSelf: false,
  //       status: 'sent',
  //       avatar: '',
  //     },
  //     {
  //       id: '2',
  //       content: '我想咨询一下产品信息',
  //       sender: '用户',
  //       receiver: '客服',
  //       timestamp: Date.now() - 30000,
  //       type: 'TEXT',
  //       isSelf: true,
  //       status: 'sent',
  //       avatar: '',
  //     },
  //     {
  //       id: '3',
  //       content: '好的，请问您想了解哪个产品呢？',
  //       sender: '客服',
  //       receiver: '用户',
  //       timestamp: Date.now() - 10000,
  //       type: 'TEXT',
  //       isSelf: false,
  //       status: 'sent',
  //       avatar: '',
  //     },
  //   ];
  //   setMsgList(testMessages);
  // }, []);

  // 发送消息
  const sendMessage = () => {
    if (!inputText.trim()) return;
    
    console.log('发送消息:', inputText);
    
    // 创建新消息
    const newMessage: Message = {
      tmp_id: uuid(),
      msgid: undefined,
      id: Date.now().toString(),
      content: { text: { content: inputText } },
      sender: '用户',
      receiver: '客服',
      timestamp: Date.now(),
      type: 'text',
      isSelf: true,
      status: 'sending',
      avatar: '',
    };
    
    // 添加到消息列表
    setMsgList(prev => [...prev, newMessage]);
    
    // 发送消息
    clickToSendMsg(newMessage, setMsgList);
    setInputText('');
    
    // 模拟发送成功
    // setTimeout(() => {
    //   setMsgList(prev => 
    //     prev.map(msg => 
    //       msg.id === newMessage.id 
    //         ? { ...msg, status: 'sent' as const }
    //         : msg
    //     )
    //   );
    // }, 1000);
  };

  // 处理输入框变化
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
  };

  // 注册消息监听器
  const registerMessageListener = (convId: string) => {
    if (!convId) return;

    // 清理之前的监听器
    if (currentNewMsgListenerId.current) {
      removeNewMsgListener(currentNewMsgListenerId.current);
    }

    currentNewMsgListenerId.current = addNewMsgListener(convId, (res: any) => {
      console.log('==收到新消息==', res);
      if (res?.messages && Array.isArray(res.messages)) {
        res.messages.forEach((resMsg: any) => {
          console.log('==消息内容==', resMsg);
          // 处理接收到的消息
          const receivedMessage: Message = {
            msgid: resMsg.id,
            id: resMsg.id.toString(),
            content: resMsg.content,
            sender: resMsg.sender_info.name,
            receiver: '用户',
            timestamp: new Date(resMsg.timestamp).getTime() || Date.now(),
            type: 'text',
            isSelf: resMsg.sender_id === 1,
            status: 'sent',
            avatar: resMsg.sender_info.avatar || '',
          };
          setMsgList(prev => [...prev, receivedMessage]);
        });
      }
    });
  };

  // 当当前会话改变时，重新注册监听器并加载历史消息
  useEffect(() => {
    if (currentConversation?.id) {
      registerMessageListener(currentConversation.id.toString());
      // 加载历史消息
      const fetchMessages = async () => {
        try {
          const response = await getConversationDetail(currentConversation.id.toString());
          if (response?.data?.messages) {
            // 将API返回的消息转换为前端所需的格式
            const formattedMessages = response.data.messages.map((msg: any) => ({ 
              id: msg.id.toString(),
              msgid: msg.id,
              content: msg.content,
              sender: msg.sender_info.name,
              receiver: '用户',
              timestamp: new Date(msg.timestamp).getTime() || Date.now(),
              type: 'text',
              isSelf: msg.sender_id === 1,
              status: 'sent',
              avatar: msg.sender_info?.avatar || '',
            }));
            setMsgList(formattedMessages);
          }
        } catch (error) {
          console.error('加载历史消息失败:', error);
        }
      };
      fetchMessages();
    } else {
      // 没有选择会话时清空消息列表
      setMsgList([]);
    }
  }, [currentConversation?.id]);

  return {
    inputText,
    msgList,
    sendMessage,
    handleInputChange,
    registerMessageListener,
  };
};