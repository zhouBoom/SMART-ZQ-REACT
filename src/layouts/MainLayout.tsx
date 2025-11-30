// src/layouts/MainLayout.tsx
import { Layout, Avatar } from "antd";
import Sidebar from "../components/Sidebar";
import AppRoutes from "../router";
import { UserOutlined } from "@ant-design/icons";
import './MainLayout.less'; // 导入样式文件

const { Sider, Content } = Layout;

const MainLayout = () => (
  <Layout style={{ height: "100vh" }}>
    <Sider width={200} className="sidebar">
        <div className="profile-container">
            <Avatar size={64} icon={<UserOutlined />} />
            <div className="username">周</div>
            <div className="status">挂起-其他（在线但不接单）</div>
        </div>
      <Sidebar />
    </Sider>
    <Layout style={{ flex: 1 }}>
      <Content style={{ padding: 24, background: "#fff", height: "100%" }}>
        <AppRoutes />
      </Content>
    </Layout>
  </Layout>
);

export default MainLayout;