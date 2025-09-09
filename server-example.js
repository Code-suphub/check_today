// 微信小程序登录服务端示例（Node.js + Express）
// 这是一个完整的微信小程序登录后端实现示例

const express = require('express');
const axios = require('axios');
const crypto = require('crypto');

const app = express();

// 添加CORS支持（微信小程序需要）
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Content-Length, X-Requested-With');
  
  // 响应预检请求
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.use(express.json());

// 微信小程序配置（需要替换为你的实际配置）
const WECHAT_CONFIG = {
  appid: 'wx5e4f4b52fb310b35',     // 你的小程序AppID  
  secret: '1beb26fa8ce88711b38467f44b79908e',        // 你的小程序Secret（需要在微信公众平台获取）
};

// 简单的内存存储（生产环境应使用数据库）
const users = new Map();
const sessions = new Map();

/**
 * 微信小程序登录接口
 */
app.post('/oauth/wx-app', async (req, res) => {
  try {
    const { code, userInfo } = req.body;
    
    console.log('收到登录请求:', { code, userInfo });
    
    if (!code) {
      return res.status(400).json({
        success: false,
        message: '缺少登录凭证 code'
      });
    }

    // 第一步：调用微信接口，用 code 换取 openid 和 session_key
    const wxResult = await getWeChatSession(code);
    
    if (!wxResult.success) {
      return res.status(400).json({
        success: false,
        message: wxResult.message
      });
    }

    const { openid, session_key, unionid } = wxResult.data;
    
    // 第二步：根据 openid 查找或创建用户
    let user = users.get(openid);
    
    if (!user) {
      // 新用户，自动注册
      user = {
        id: generateUserId(),
        openid: openid,
        unionid: unionid,
        username: userInfo?.nickName || '微信用户',
        avatar: userInfo?.avatarUrl || '',
        gender: userInfo?.gender || 0,
        country: userInfo?.country || '',
        province: userInfo?.province || '',
        city: userInfo?.city || '',
        language: userInfo?.language || 'zh_CN',
        createTime: new Date().toISOString(),
        lastLoginTime: new Date().toISOString()
      };
      
      users.set(openid, user);
      console.log('新用户注册:', user);
    } else {
      // 老用户，更新登录时间和用户信息
      user.lastLoginTime = new Date().toISOString();
      if (userInfo) {
        user.username = userInfo.nickName || user.username;
        user.avatar = userInfo.avatarUrl || user.avatar;
        user.gender = userInfo.gender || user.gender;
        user.country = userInfo.country || user.country;
        user.province = userInfo.province || user.province;
        user.city = userInfo.city || user.city;
      }
      
      users.set(openid, user);
      console.log('用户信息更新:', user);
    }

    // 第三步：生成自定义的登录 token
    const token = generateJWT(user);
    
    // 第四步：保存会话信息
    sessions.set(token, {
      userId: user.id,
      openid: openid,
      session_key: session_key, // 用于后续解密微信数据
      createTime: new Date().toISOString(),
      expireTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7天过期
    });

    // 返回登录成功信息
    res.json({
      success: true,
      message: '登录成功',
      data: {
        token: token,
        userInfo: {
          id: user.id,
          username: user.username,
          avatar: user.avatar,
          gender: user.gender,
          country: user.country,
          province: user.province,
          city: user.city,
          loginTime: Date.now(),
          loginTimeText: new Date().toLocaleString(),
          loginType: 'wechat'
        }
      }
    });

  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
});

/**
 * 调用微信 jscode2session 接口
 */
async function getWeChatSession(code) {
  try {
    const url = `https://api.weixin.qq.com/sns/jscode2session`;
    const params = {
      appid: WECHAT_CONFIG.appid,
      secret: WECHAT_CONFIG.secret,
      js_code: code,
      grant_type: 'authorization_code'
    };

    console.log('调用微信API:', { url, params: { ...params, secret: '***' } });
    
    const response = await axios.get(url, { params });
    const result = response.data;
    
    console.log('微信API返回:', result);

    if (result.errcode) {
      return {
        success: false,
        message: `微信API错误: ${result.errmsg} (${result.errcode})`
      };
    }

    if (!result.openid) {
      return {
        success: false,
        message: '未获取到有效的openid'
      };
    }

    return {
      success: true,
      data: {
        openid: result.openid,
        session_key: result.session_key,
        unionid: result.unionid
      }
    };

  } catch (error) {
    console.error('调用微信API失败:', error);
    return {
      success: false,
      message: '调用微信登录接口失败'
    };
  }
}

/**
 * 生成用户ID
 */
function generateUserId() {
  return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * 生成JWT Token（简化版，生产环境建议使用 jsonwebtoken 库）
 */
function generateJWT(user) {
  const payload = {
    userId: user.id,
    openid: user.openid,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) // 7天过期
  };
  
  // 这里简化处理，生产环境应使用真实的JWT签名
  const token = 'jwt_' + Buffer.from(JSON.stringify(payload)).toString('base64');
  return token;
}

/**
 * 验证Token中间件
 */
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: '缺少访问令牌'
    });
  }

  const session = sessions.get(token);
  if (!session) {
    return res.status(401).json({
      success: false,
      message: '无效的访问令牌'
    });
  }

  // 检查是否过期
  if (new Date() > new Date(session.expireTime)) {
    sessions.delete(token);
    return res.status(401).json({
      success: false,
      message: '访问令牌已过期'
    });
  }

  req.user = users.get(session.openid);
  req.session = session;
  next();
}

/**
 * 获取用户信息接口（需要登录）
 */
app.get('/api/user/profile', verifyToken, (req, res) => {
  res.json({
    success: true,
    data: req.user
  });
});

/**
 * 退出登录接口
 */
app.post('/api/user/logout', verifyToken, (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  sessions.delete(token);
  
  res.json({
    success: true,
    message: '退出登录成功'
  });
});

// 启动服务器
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`🚀 微信小程序登录服务器启动成功，端口: ${PORT}`);
  console.log(`💡 配置信息:`);
  console.log(`   AppID: ${WECHAT_CONFIG.appid}`);
  console.log(`   Secret: ${WECHAT_CONFIG.secret ? '已配置' : '未配置'}`);
  console.log(`📚 API接口:`);
  console.log(`   POST /oauth/wx-app - 微信登录`);
  console.log(`   GET  /api/user/profile - 获取用户信息`);
  console.log(`   POST /api/user/logout - 退出登录`);
});

module.exports = app;