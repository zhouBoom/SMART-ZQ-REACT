// src/layouts/MainLayout.tsx
import { Layout, Avatar, Button, message } from "antd";
import Sidebar from "../components/Sidebar";
import AppRoutes from "../router";
import { UserOutlined, LogoutOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Sider, Content } = Layout;

const MainLayout = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // 清除本地存储的用户信息
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    
    message.success('退出登录成功');
    // 跳转到登录页面
    navigate('/login');
  };

  return (
    <Layout style={{ height: "80vh" }}>
      <Sider width={200}>
        <div style={{ padding: 16, textAlign: "center", background: "#fff" }}>
          <Avatar size={64} icon={<UserOutlined />} />
          <div style={{ marginTop: 8 }}>周</div>
          <div style={{ color: "#faad14", fontSize: 12 }}>挂起-其他（在线但不接单）</div>
          <Button 
            type="text" 
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            style={{ marginTop: 16, width: '100%' }}
          >
            退出登录
          </Button>
        </div>
        <Sidebar />
      </Sider>
      <Layout>
        <Content style={{ padding: 24, background: "#fff" }}>
          <AppRoutes />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;