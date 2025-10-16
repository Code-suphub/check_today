import React, { useState } from 'react'
import { Layout as AntLayout, Menu } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  CalculatorOutlined,
  HeartOutlined,
  DollarOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import type { MenuProps } from 'antd'

const { Header, Sider, Content } = AntLayout

type MenuItem = Required<MenuProps>['items'][number]

const items: MenuItem[] = [
  {
    key: 'tax',
    icon: <DollarOutlined />,
    label: '税务计算',
    children: [
      {
        key: '/tax-calculator',
        label: '个税计算器',
      },
    ],
  },
  {
    key: 'health',
    icon: <HeartOutlined />,
    label: '健康计算',
    children: [
      {
        key: '/menstrual-calculator',
        label: '经期管理',
      },
      {
        key: '/weight-loss',
        label: '减肥计算器',
      },
    ],
  },
  {
    key: '/settings',
    icon: <SettingOutlined />,
    label: '个人设置',
  },
]

interface LayoutProps {
  children: React.ReactNode
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    navigate(e.key)
  }

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Header style={{ padding: '0 24px', background: '#001529', color: '#fff', display: 'flex', alignItems: 'center' }}>
        <CalculatorOutlined style={{ fontSize: '24px', marginRight: '16px' }} />
        <h1 style={{ color: '#fff', margin: 0, fontSize: '20px' }}>计算器工具箱</h1>
      </Header>
      <AntLayout>
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={200}
          style={{ background: '#fff' }}
        >
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            defaultOpenKeys={['tax', 'health']}
            style={{ height: '100%', borderRight: 0 }}
            items={items}
            onClick={handleMenuClick}
          />
        </Sider>
        <Content style={{ padding: '24px', background: '#f0f2f5', minHeight: 280 }}>
          {children}
        </Content>
      </AntLayout>
    </AntLayout>
  )
}

export default Layout
