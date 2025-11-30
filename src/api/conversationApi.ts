// 会话相关api
import { request } from '@/util/request';
import type { HttpSuccessData } from '@/util/type';
import utils from "@/util/utils";

// 获取会话列表 API

interface Conversation {
    staff_workcode: string;
    user_id: number;
    id: number;
    wx_userid: string;
    wx_ext_userid: string;
    wx_user_name: string;
    chat_name: string;
    wx_ext_name: string;
    is_read: string;
    status: string;
    avatar: string;
    last_msg: string;
    last_time: string;
}

interface ConversationListData {
    list: Conversation[];
    page: number;
    pageSize: number;
    total_page: number;
    total_rows: number;
}
export const getConversationList = async (page: number, page_size: number): Promise<HttpSuccessData<ConversationListData>> => {
    // 真实请求
    return await request.post('/zhuque/api/conversation/list', { page, page_size }, {
        headers: {
            "Content-Type": "application/json"
        }
    });
};

export const setCurrentConversation = async (conv_id: number): Promise<HttpSuccessData<{}>> => {
    // 真实请求
    return await request.post('/zhuque/api/conversation/current/set', { conv_id }, {
        headers: {
            "Content-Type": "application/json"
        }
    });
};

// 获取会话详情和历史消息 API
export const getConversationDetail = async (conv_id: number): Promise<HttpSuccessData<any>> => {
    // 真实请求
    return await request.get(`/zhuque/api/conversation/detail/${conv_id}`, {}, {
        headers: {
            "Content-Type": "application/json"
        }
    });
};

export type {
    Conversation,
    ConversationListData
}