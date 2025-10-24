import React, { useState } from 'react'
import { Layout, Menu } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  DashboardOutlined,
  UserOutlined,
  FileTextOutlined,
  SettingOutlined,
  CalculatorOutlined,
  CalendarOutlined,
  HeartOutlined,
  HomeOutlined,
} from '@ant-design/icons'

const { Header, Sider, Content } = Layout

interface MainLayoutProps {
  children: React.ReactNode
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/users',
      icon: <UserOutlined />,
      label: '用户管理',
    },
    {
      key: '/articles',
      icon: <FileTextOutlined />,
      label: '文章管理',
    },
    {
      key: '/city-rates',
      icon: <SettingOutlined />,
      label: '城市税率配置',
    },
    {
      key: '/tax-brackets',
      icon: <CalculatorOutlined />,
      label: '个税阶梯管理',
    },
    {
      key: '/menstrual-config',
      icon: <CalendarOutlined />,
      label: '经期预测配置',
    },
    {
      key: '/fitness-config',
      icon: <HeartOutlined />,
      label: '减肥计算器配置',
    },
    {
      key: '/mortgage-config',
      icon: <HomeOutlined />,
      label: '房贷配置管理',
    },
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div className="logo">计算器管理</div>
        <Menu
          theme="dark"
          selectedKeys={[location.pathname]}
          mode="inline"
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: '#fff' }}>
          <div style={{ padding: '0 24px', fontSize: 18, fontWeight: 'bold' }}>
            计算器后端管理系统
          </div>
        </Header>
        <Content style={{ margin: '24px 16px 0' }}>
          <div className="site-layout-content">{children}</div>
        </Content>
      </Layout>
    </Layout>
  )
}

export default MainLayout
