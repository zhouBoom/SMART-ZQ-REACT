import request from '@/util/request';
import utils from '@/util/utils';

export interface LoginParams {
  workcode: string;
  password: string;
}

export interface LoginResponse {
  code: number;
  message: string;
  data: {
    token: string;
    user: {
      id: number;
      workcode: string;
      name: string;
      avatar: string;
    };
  };
}

/**
 * 用户登录
 */
export const loginApi = async (params: LoginParams): Promise<LoginResponse> => {
  const response = await request.post(utils.getUdcapi() + '/zhuque/api/common/login', params);
  return response.data;
};

/**
 * 用户登出
 */
export const logoutApi = async () => {
  const response = await request.post(utils.getUdcapi() + '/zhuque/api/auth/logout');
  return response.data;
};

/**
 * 获取当前用户信息
 */
export const getCurrentUserApi = async () => {
  const response = await request.get(utils.getUdcapi() + '/zhuque/api/auth/me');
  return response.data;
};