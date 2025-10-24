import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/MainLayout'
import Dashboard from './pages/Dashboard'
import Users from './pages/Users'
import Articles from './pages/Articles'
import CityRates from './pages/CityRates'
import TaxBrackets from './pages/TaxBrackets'
import MenstrualConfig from './pages/MenstrualConfig'
import FitnessConfig from './pages/FitnessConfig'
import MortgageConfig from './pages/MortgageConfig'
import './App.css'

function App() {
  useEffect(() => {
    // 在开发环境自动设置测试Token
    const testToken = 'test-token-for-development-only-do-not-use-in-production'
    if (!localStorage.getItem('token')) {
      localStorage.setItem('token', testToken)
      console.log('已自动设置测试Token')
    }
  }, [])

  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/users" element={<Users />} />
        <Route path="/articles" element={<Articles />} />
        <Route path="/city-rates" element={<CityRates />} />
        <Route path="/tax-brackets" element={<TaxBrackets />} />
        <Route path="/menstrual-config" element={<MenstrualConfig />} />
        <Route path="/fitness-config" element={<FitnessConfig />} />
        <Route path="/mortgage-config" element={<MortgageConfig />} />
      </Routes>
    </MainLayout>
  )
}

export default App
