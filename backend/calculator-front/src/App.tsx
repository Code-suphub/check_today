import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import Layout from './components/Layout'
import TaxCalculator from './pages/TaxCalculator'
import MenstrualCalculator from './pages/MenstrualCalculator'
import WeightLossCalculator from './pages/WeightLossCalculator'
import MortgageCalculator from './pages/MortgageCalculator'
import MortgageArticles from './pages/MortgageArticles'
import MortgageArticleDetail from './pages/MortgageArticleDetail'
import UserSettings from './pages/UserSettings'
import './App.css'

// 配置dayjs为中文
dayjs.locale('zh-cn')

function App() {
  useEffect(() => {
    // 自动设置测试Token
    const testToken = 'test-token-for-development-only-do-not-use-in-production'
    if (!localStorage.getItem('token')) {
      localStorage.setItem('token', testToken)
    }
  }, [])

  return (
    <ConfigProvider locale={zhCN}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/tax-calculator" replace />} />
            <Route path="/tax-calculator" element={<TaxCalculator />} />
        <Route path="/menstrual-calculator" element={<MenstrualCalculator />} />
        <Route path="/weight-loss" element={<WeightLossCalculator />} />
        <Route path="/mortgage" element={<MortgageCalculator />} />
        <Route path="/mortgage/articles" element={<MortgageArticles />} />
        <Route path="/mortgage-article/:id" element={<MortgageArticleDetail />} />
            <Route path="/settings" element={<UserSettings />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ConfigProvider>
  )
}

export default App
