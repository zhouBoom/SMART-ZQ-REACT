// src/components/Sidebar/index.tsx
import { Menu } from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import { routes } from "../../router/routes";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 将路由转换为Menu的items格式
  const menuItems = routes
    .filter(route => !route.hideInMenu)
    .map(route => ({
      key: route.path,
      icon: route.icon,
      label: route.name
    }));

  return (
    <Menu
      mode="inline"
      selectedKeys={[location.pathname]}
      onClick={({ key }) => navigate(key)}
      style={{ height: "100%" }}
      items={menuItems}
    />
  );
};

export default Sidebar;