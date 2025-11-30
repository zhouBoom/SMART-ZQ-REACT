import React from "react";
import { Navigate } from "react-router-dom";

// isLogin判断登陆状态 - 使用新的登录机制
const isLogin = () => {
  // 检查localStorage中的token和用户信息
  const token = localStorage.getItem("token");
  const userInfo = localStorage.getItem("userInfo");
  
  // 只有当token和用户信息都存在时才认为已登录
  return !!(token && userInfo);
};

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return isLogin() ? <>{children}</> : <Navigate to="/login" replace />;
};

export default PrivateRoute;