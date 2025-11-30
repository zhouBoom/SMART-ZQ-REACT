import { sendMsg } from "@/util/ws/index";
import store from "@/store";
import type { Message } from '@/types/message';

const clickToSendMsg = (newMessage: Message, onMessageUpdate?: (updater: (prev: Message[]) => Message[]) => void) => {
    if (newMessage.content.text?.content.trim().length === 0) return;
    
    const currentConversation = store.getState().conversation.currentConversation;
    console.log('==currentConversation==', currentConversation)
    if (!currentConversation) {
        console.error('No current conversation selected');
        return;
    }
    const sendParams = {
        workcode: "224596",
        wx_corp_id: currentConversation.wx_corp_id,
        wx_userid: currentConversation.wx_userid,
        conv_id: currentConversation.id || '0',
        conv_type: 1,
        sender: currentConversation.wx_userid,
        receiver: currentConversation.wx_ext_userid,
        is_local_file: false,
        content: newMessage.content,
        status: 1,
        tmp_id: newMessage.tmp_id,
    };
    console.log('==sendParams==', sendParams)
    sendMsg(sendParams, (tmp_id: string, msgid: string) => {
        console.log('==sendMsg回调==', tmp_id, msgid)
        // 如果提供了回调函数，调用它来更新消息状态
        if (onMessageUpdate && msgid) {
            onMessageUpdate(prev => prev.map(msg => {
                console.log('==msg==', msg)
                if (msg.tmp_id === tmp_id) {
                    return { ...msg, msgid: parseInt(msgid), status: 'sent' as const };
                }
                return msg;
            }));
        }
    });
};

export {
    clickToSendMsg
}