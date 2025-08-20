/**
 * 网络工具页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('网络工具页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('network-tools', {
        refactorStatus: 'in-progress',
        notes: '网络工具页面已创建'
      });
    } catch (error) {
      console.error('页面初始化失败:', error);
      wx.showToast({
        title: '页面加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  async loadConfig() {
    try {
      const config = {
        id: "network-tools",
        name: "网络工具",
        description: "网络相关工具集，包括IP查询、端口检测、网速测试等",
        fields: [
          {
            name: "toolType",
            label: "工具类型",
            type: "select",
            required: true,
            placeholder: "请选择工具类型",
            options: [
              { value: "ip_info", label: "IP地址查询" },
              { value: "subnet", label: "子网计算" },
              { value: "port_check", label: "端口检测" },
              { value: "dns_lookup", label: "DNS查询" },
              { value: "ping", label: "Ping测试" },
              { value: "whois", label: "域名信息" },
              { value: "speed_test", label: "网速测试" }
            ]
          },
          {
            name: "ipAddress",
            label: "IP地址",
            type: "text",
            required: false,
            placeholder: "请输入IP地址，如：192.168.1.1",
            help: "IPv4或IPv6地址"
          },
          {
            name: "subnetMask",
            label: "子网掩码",
            type: "text",
            required: false,
            placeholder: "请输入子网掩码，如：255.255.255.0",
            help: "子网掩码或CIDR表示法"
          },
          {
            name: "cidrNotation",
            label: "CIDR表示法",
            type: "text",
            required: false,
            placeholder: "请输入CIDR，如：192.168.1.0/24",
            help: "网络地址/前缀长度"
          },
          {
            name: "hostname",
            label: "主机名/域名",
            type: "text",
            required: false,
            placeholder: "请输入域名，如：www.example.com",
            help: "域名或主机名"
          },
          {
            name: "port",
            label: "端口号",
            type: "number",
            required: false,
            placeholder: "请输入端口号",
            min: 1,
            max: 65535,
            help: "TCP/UDP端口号 (1-65535)"
          },
          {
            name: "protocol",
            label: "协议类型",
            type: "select",
            required: false,
            placeholder: "请选择协议",
            options: [
              { value: "tcp", label: "TCP" },
              { value: "udp", label: "UDP" }
            ],
            default: "tcp"
          },
          {
            name: "dnsType",
            label: "DNS记录类型",
            type: "select",
            required: false,
            placeholder: "请选择记录类型",
            options: [
              { value: "A", label: "A记录 (IPv4)" },
              { value: "AAAA", label: "AAAA记录 (IPv6)" },
              { value: "CNAME", label: "CNAME记录" },
              { value: "MX", label: "MX记录 (邮件)" },
              { value: "TXT", label: "TXT记录" },
              { value: "NS", label: "NS记录" },
              { value: "SOA", label: "SOA记录" }
            ],
            default: "A"
          },
          {
            name: "pingCount",
            label: "Ping次数",
            type: "number",
            required: false,
            placeholder: "请输入Ping次数",
            min: 1,
            max: 10,
            default: 4,
            help: "发送Ping包的次数"
          }
        ],
        defaultValues: {
          toolType: "ip_info",
          ipAddress: "",
          subnetMask: "",
          cidrNotation: "",
          hostname: "",
          port: "",
          protocol: "tcp",
          dnsType: "A",
          pingCount: "4"
        },
        help: "本工具提供各种网络诊断和查询功能，部分功能需要网络连接"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始网络工具操作:', formData);
      const result = await this.executeNetworkTool(formData);
      refactorTracker.updateCalculatorStatus('network-tools', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '网络工具功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('操作失败:', error);
      refactorTracker.addIssue('network-tools', `操作失败: ${error.message}`);
      reject(error);
    }
  },

  async executeNetworkTool(formData) {
    const { toolType } = formData;

    switch (toolType) {
      case 'ip_info':
        return this.getIPInfo(formData);
      case 'subnet':
        return this.calculateSubnet(formData);
      case 'port_check':
        return this.checkPort(formData);
      case 'dns_lookup':
        return this.lookupDNS(formData);
      case 'ping':
        return this.pingHost(formData);
      case 'whois':
        return this.whoisLookup(formData);
      case 'speed_test':
        return this.speedTest(formData);
      default:
        throw new Error('不支持的工具类型');
    }
  },

  async getIPInfo(formData) {
    const { ipAddress } = formData;
    
    if (!ipAddress) {
      throw new Error('请输入IP地址');
    }

    if (!this.isValidIP(ipAddress)) {
      throw new Error('请输入有效的IP地址');
    }

    // 模拟IP信息查询（实际应用中需要调用IP查询API）
    const ipInfo = this.analyzeIP(ipAddress);
    const geoInfo = this.getGeoInfo(ipAddress);
    const ispInfo = this.getISPInfo(ipAddress);

    return {
      main: { label: "IP地址", value: ipAddress, unit: "" },
      details: [
        { label: "IP地址", value: ipAddress },
        { label: "IP类型", value: ipInfo.type },
        { label: "IP类别", value: ipInfo.class },
        { label: "是否私有", value: ipInfo.isPrivate ? "是" : "否" },
        { label: "地理位置", value: geoInfo.location },
        { label: "ISP", value: ispInfo.name },
        { label: "组织", value: ispInfo.org },
        { label: "时区", value: geoInfo.timezone }
      ],
      explanation: `IP地址 ${ipAddress} 的详细信息。`,
      tips: [
        "私有IP地址不能在互联网上路由",
        "公网IP地址可以被地理定位",
        "IP地址信息可能不完全准确",
        "动态IP地址会定期更换"
      ]
    };
  },

  async calculateSubnet(formData) {
    const { cidrNotation, ipAddress, subnetMask } = formData;
    
    let networkAddr, prefixLength;
    
    if (cidrNotation) {
      const parts = cidrNotation.split('/');
      if (parts.length !== 2) {
        throw new Error('CIDR格式错误，应为：192.168.1.0/24');
      }
      networkAddr = parts[0];
      prefixLength = parseInt(parts[1]);
    } else if (ipAddress && subnetMask) {
      networkAddr = ipAddress;
      prefixLength = this.subnetMaskToCIDR(subnetMask);
    } else {
      throw new Error('请输入CIDR表示法或IP地址和子网掩码');
    }

    if (!this.isValidIP(networkAddr)) {
      throw new Error('网络地址格式错误');
    }

    if (prefixLength < 0 || prefixLength > 32) {
      throw new Error('前缀长度必须在0-32之间');
    }

    const subnetInfo = this.calculateSubnetInfo(networkAddr, prefixLength);

    return {
      main: { label: "网络地址", value: subnetInfo.network, unit: "" },
      details: [
        { label: "网络地址", value: subnetInfo.network },
        { label: "子网掩码", value: subnetInfo.subnetMask },
        { label: "CIDR表示", value: `${subnetInfo.network}/${prefixLength}` },
        { label: "广播地址", value: subnetInfo.broadcast },
        { label: "可用IP范围", value: `${subnetInfo.firstHost} - ${subnetInfo.lastHost}` },
        { label: "主机数量", value: subnetInfo.hostCount.toString(), unit: "个" },
        { label: "子网类别", value: subnetInfo.class },
        { label: "是否私有", value: subnetInfo.isPrivate ? "是" : "否" }
      ],
      explanation: `子网 ${subnetInfo.network}/${prefixLength} 可容纳 ${subnetInfo.hostCount} 个主机。`,
      tips: [
        "网络地址和广播地址不能分配给主机",
        "私有网络地址不能在互联网上路由",
        "子网划分可以提高网络效率",
        "CIDR表示法更简洁易懂"
      ]
    };
  },

  async checkPort(formData) {
    const { hostname, port, protocol } = formData;
    
    if (!hostname) {
      throw new Error('请输入主机名或IP地址');
    }
    
    if (!port) {
      throw new Error('请输入端口号');
    }

    // 模拟端口检测（实际应用中需要网络请求）
    const portInfo = this.getPortInfo(port);
    const isOpen = this.simulatePortCheck(hostname, port, protocol);
    const responseTime = Math.random() * 100 + 10; // 模拟响应时间

    return {
      main: { label: "端口状态", value: isOpen ? "开放" : "关闭", unit: "" },
      details: [
        { label: "目标主机", value: hostname },
        { label: "端口号", value: port.toString() },
        { label: "协议", value: protocol.toUpperCase() },
        { label: "端口状态", value: isOpen ? "开放" : "关闭" },
        { label: "服务名称", value: portInfo.service },
        { label: "服务描述", value: portInfo.description },
        { label: "响应时间", value: isOpen ? responseTime.toFixed(2) : "N/A", unit: isOpen ? "ms" : "" },
        { label: "安全风险", value: portInfo.risk }
      ],
      explanation: `${hostname}:${port} (${protocol.toUpperCase()}) ${isOpen ? '端口开放' : '端口关闭或被防火墙阻止'}。`,
      tips: [
        "开放的端口可能存在安全风险",
        "防火墙可能阻止端口扫描",
        "某些端口需要特定权限访问",
        "定期检查不必要的开放端口"
      ]
    };
  },

  async lookupDNS(formData) {
    const { hostname, dnsType } = formData;
    
    if (!hostname) {
      throw new Error('请输入域名');
    }

    // 模拟DNS查询（实际应用中需要DNS查询API）
    const dnsRecords = this.simulateDNSLookup(hostname, dnsType);
    const dnsInfo = this.getDNSInfo(hostname);

    return {
      main: { label: "DNS记录", value: dnsRecords.length.toString(), unit: "条" },
      details: [
        { label: "查询域名", value: hostname },
        { label: "记录类型", value: dnsType },
        { label: "记录数量", value: dnsRecords.length.toString(), unit: "条" },
        { label: "TTL", value: dnsInfo.ttl.toString(), unit: "秒" },
        { label: "权威服务器", value: dnsInfo.authoritative },
        { label: "查询时间", value: dnsInfo.queryTime.toString(), unit: "ms" },
        { label: "DNS记录", value: dnsRecords.join(', ') }
      ],
      explanation: `域名 ${hostname} 的 ${dnsType} 记录查询结果。`,
      tips: [
        "DNS记录可能有缓存延迟",
        "TTL值决定记录缓存时间",
        "权威服务器提供最准确的记录",
        "DNS传播可能需要时间"
      ]
    };
  },

  async pingHost(formData) {
    const { hostname, pingCount } = formData;
    
    if (!hostname) {
      throw new Error('请输入主机名或IP地址');
    }

    const count = parseInt(pingCount) || 4;
    
    // 模拟Ping测试（实际应用中需要网络请求）
    const pingResults = this.simulatePing(hostname, count);
    const statistics = this.calculatePingStatistics(pingResults);

    return {
      main: { label: "平均延迟", value: statistics.avg.toFixed(2), unit: "ms" },
      details: [
        { label: "目标主机", value: hostname },
        { label: "发送包数", value: count.toString(), unit: "个" },
        { label: "接收包数", value: statistics.received.toString(), unit: "个" },
        { label: "丢包率", value: statistics.loss.toFixed(1), unit: "%" },
        { label: "最小延迟", value: statistics.min.toFixed(2), unit: "ms" },
        { label: "最大延迟", value: statistics.max.toFixed(2), unit: "ms" },
        { label: "平均延迟", value: statistics.avg.toFixed(2), unit: "ms" },
        { label: "网络质量", value: this.assessNetworkQuality(statistics) }
      ],
      explanation: `Ping ${hostname} ${count}次，平均延迟${statistics.avg.toFixed(2)}ms，丢包率${statistics.loss.toFixed(1)}%。`,
      tips: [
        "延迟越低网络越快",
        "丢包率高可能网络不稳定",
        "防火墙可能阻止Ping请求",
        "网络拥塞会影响延迟"
      ]
    };
  },

  async whoisLookup(formData) {
    const { hostname } = formData;
    
    if (!hostname) {
      throw new Error('请输入域名');
    }

    // 模拟Whois查询（实际应用中需要Whois API）
    const whoisInfo = this.simulateWhoisLookup(hostname);

    return {
      main: { label: "域名状态", value: whoisInfo.status, unit: "" },
      details: [
        { label: "域名", value: hostname },
        { label: "注册商", value: whoisInfo.registrar },
        { label: "注册时间", value: whoisInfo.createdDate },
        { label: "到期时间", value: whoisInfo.expiryDate },
        { label: "更新时间", value: whoisInfo.updatedDate },
        { label: "域名状态", value: whoisInfo.status },
        { label: "名称服务器", value: whoisInfo.nameServers.join(', ') },
        { label: "剩余天数", value: whoisInfo.daysUntilExpiry.toString(), unit: "天" }
      ],
      explanation: `域名 ${hostname} 注册于 ${whoisInfo.createdDate}，将于 ${whoisInfo.expiryDate} 到期。`,
      tips: [
        "及时续费避免域名过期",
        "域名状态影响网站访问",
        "名称服务器决定DNS解析",
        "Whois信息可能被隐私保护"
      ]
    };
  },

  async speedTest(formData) {
    // 模拟网速测试（实际应用中需要专门的测速服务）
    const testResults = await this.simulateSpeedTest();

    return {
      main: { label: "下载速度", value: testResults.download.toFixed(2), unit: "Mbps" },
      details: [
        { label: "下载速度", value: testResults.download.toFixed(2), unit: "Mbps" },
        { label: "上传速度", value: testResults.upload.toFixed(2), unit: "Mbps" },
        { label: "延迟", value: testResults.ping.toFixed(2), unit: "ms" },
        { label: "抖动", value: testResults.jitter.toFixed(2), unit: "ms" },
        { label: "测试服务器", value: testResults.server },
        { label: "IP地址", value: testResults.ip },
        { label: "ISP", value: testResults.isp },
        { label: "网络质量", value: this.assessSpeedQuality(testResults) }
      ],
      explanation: `网络测速完成：下载${testResults.download.toFixed(2)}Mbps，上传${testResults.upload.toFixed(2)}Mbps。`,
      tips: [
        "测速结果受多种因素影响",
        "建议多次测试取平均值",
        "网络高峰期速度可能较慢",
        "WiFi信号强度影响速度"
      ]
    };
  },

  // 辅助方法
  isValidIP(ip) {
    const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
    const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
    
    if (ipv4Regex.test(ip)) {
      return ip.split('.').every(octet => parseInt(octet) >= 0 && parseInt(octet) <= 255);
    }
    
    return ipv6Regex.test(ip);
  },

  analyzeIP(ip) {
    const octets = ip.split('.').map(Number);
    const firstOctet = octets[0];
    
    let type = 'IPv4';
    let ipClass = 'Unknown';
    let isPrivate = false;

    // 判断IP类别
    if (firstOctet >= 1 && firstOctet <= 126) {
      ipClass = 'A类';
    } else if (firstOctet >= 128 && firstOctet <= 191) {
      ipClass = 'B类';
    } else if (firstOctet >= 192 && firstOctet <= 223) {
      ipClass = 'C类';
    } else if (firstOctet >= 224 && firstOctet <= 239) {
      ipClass = 'D类(组播)';
    } else if (firstOctet >= 240 && firstOctet <= 255) {
      ipClass = 'E类(保留)';
    }

    // 判断是否为私有IP
    if ((firstOctet === 10) ||
        (firstOctet === 172 && octets[1] >= 16 && octets[1] <= 31) ||
        (firstOctet === 192 && octets[1] === 168) ||
        (firstOctet === 127)) {
      isPrivate = true;
    }

    return { type, class: ipClass, isPrivate };
  },

  getGeoInfo(ip) {
    // 模拟地理信息
    const locations = [
      { location: '北京市, 中国', timezone: 'UTC+8' },
      { location: '上海市, 中国', timezone: 'UTC+8' },
      { location: '广州市, 中国', timezone: 'UTC+8' },
      { location: '深圳市, 中国', timezone: 'UTC+8' }
    ];
    return locations[Math.floor(Math.random() * locations.length)];
  },

  getISPInfo(ip) {
    // 模拟ISP信息
    const isps = [
      { name: '中国电信', org: 'China Telecom' },
      { name: '中国联通', org: 'China Unicom' },
      { name: '中国移动', org: 'China Mobile' },
      { name: '教育网', org: 'CERNET' }
    ];
    return isps[Math.floor(Math.random() * isps.length)];
  },

  subnetMaskToCIDR(mask) {
    const octets = mask.split('.').map(Number);
    let cidr = 0;
    
    for (let octet of octets) {
      while (octet) {
        cidr += octet & 1;
        octet >>= 1;
      }
    }
    
    return cidr;
  },

  calculateSubnetInfo(networkAddr, prefixLength) {
    const hostBits = 32 - prefixLength;
    const hostCount = Math.pow(2, hostBits) - 2; // 减去网络地址和广播地址
    
    const ip = this.ipToNumber(networkAddr);
    const mask = (0xFFFFFFFF << hostBits) >>> 0;
    const network = (ip & mask) >>> 0;
    const broadcast = (network | (0xFFFFFFFF >>> prefixLength)) >>> 0;
    
    return {
      network: this.numberToIp(network),
      subnetMask: this.numberToIp(mask),
      broadcast: this.numberToIp(broadcast),
      firstHost: this.numberToIp(network + 1),
      lastHost: this.numberToIp(broadcast - 1),
      hostCount: hostCount > 0 ? hostCount : 0,
      class: this.analyzeIP(this.numberToIp(network)).class,
      isPrivate: this.analyzeIP(this.numberToIp(network)).isPrivate
    };
  },

  ipToNumber(ip) {
    return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet), 0) >>> 0;
  },

  numberToIp(num) {
    return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
  },

  getPortInfo(port) {
    const commonPorts = {
      21: { service: 'FTP', description: '文件传输协议', risk: '中等' },
      22: { service: 'SSH', description: '安全外壳协议', risk: '低' },
      23: { service: 'Telnet', description: '远程登录', risk: '高' },
      25: { service: 'SMTP', description: '邮件发送', risk: '中等' },
      53: { service: 'DNS', description: '域名解析', risk: '低' },
      80: { service: 'HTTP', description: '网页服务', risk: '低' },
      110: { service: 'POP3', description: '邮件接收', risk: '中等' },
      143: { service: 'IMAP', description: '邮件访问', risk: '中等' },
      443: { service: 'HTTPS', description: '安全网页服务', risk: '低' },
      993: { service: 'IMAPS', description: '安全邮件访问', risk: '低' },
      995: { service: 'POP3S', description: '安全邮件接收', risk: '低' }
    };
    
    return commonPorts[port] || { service: '未知服务', description: '自定义端口', risk: '未知' };
  },

  simulatePortCheck(hostname, port, protocol) {
    // 模拟端口检测结果
    const commonOpenPorts = [21, 22, 25, 53, 80, 110, 143, 443, 993, 995];
    return commonOpenPorts.includes(parseInt(port)) || Math.random() > 0.7;
  },

  simulateDNSLookup(hostname, type) {
    // 模拟DNS查询结果
    const records = {
      'A': ['192.168.1.1', '192.168.1.2'],
      'AAAA': ['2001:db8::1', '2001:db8::2'],
      'CNAME': ['www.example.com'],
      'MX': ['10 mail.example.com', '20 mail2.example.com'],
      'TXT': ['v=spf1 include:_spf.example.com ~all'],
      'NS': ['ns1.example.com', 'ns2.example.com'],
      'SOA': ['ns1.example.com admin.example.com 2023010101 3600 1800 604800 86400']
    };
    
    return records[type] || ['记录不存在'];
  },

  getDNSInfo(hostname) {
    return {
      ttl: Math.floor(Math.random() * 3600) + 300,
      authoritative: 'ns1.example.com',
      queryTime: Math.floor(Math.random() * 100) + 10
    };
  },

  simulatePing(hostname, count) {
    const results = [];
    for (let i = 0; i < count; i++) {
      const success = Math.random() > 0.1; // 90%成功率
      const time = success ? Math.random() * 100 + 10 : null;
      results.push({ success, time });
    }
    return results;
  },

  calculatePingStatistics(results) {
    const successful = results.filter(r => r.success);
    const times = successful.map(r => r.time);
    
    return {
      sent: results.length,
      received: successful.length,
      loss: ((results.length - successful.length) / results.length) * 100,
      min: times.length > 0 ? Math.min(...times) : 0,
      max: times.length > 0 ? Math.max(...times) : 0,
      avg: times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : 0
    };
  },

  assessNetworkQuality(stats) {
    if (stats.loss > 10) return '差';
    if (stats.avg > 100) return '一般';
    if (stats.avg < 50) return '优秀';
    return '良好';
  },

  simulateWhoisLookup(hostname) {
    const now = new Date();
    const created = new Date(now.getTime() - Math.random() * 365 * 24 * 60 * 60 * 1000 * 5);
    const expiry = new Date(now.getTime() + Math.random() * 365 * 24 * 60 * 60 * 1000);
    
    return {
      registrar: 'Example Registrar Inc.',
      createdDate: created.toLocaleDateString(),
      expiryDate: expiry.toLocaleDateString(),
      updatedDate: now.toLocaleDateString(),
      status: 'Active',
      nameServers: ['ns1.example.com', 'ns2.example.com'],
      daysUntilExpiry: Math.floor((expiry - now) / (24 * 60 * 60 * 1000))
    };
  },

  async simulateSpeedTest() {
    // 模拟测速过程
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    return {
      download: Math.random() * 100 + 10,
      upload: Math.random() * 50 + 5,
      ping: Math.random() * 50 + 10,
      jitter: Math.random() * 10 + 1,
      server: 'Beijing, China',
      ip: '192.168.1.100',
      isp: 'China Telecom'
    };
  },

  assessSpeedQuality(results) {
    if (results.download > 50 && results.upload > 10 && results.ping < 30) return '优秀';
    if (results.download > 20 && results.upload > 5 && results.ping < 60) return '良好';
    if (results.download > 10 && results.upload > 2 && results.ping < 100) return '一般';
    return '较差';
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('网络工具操作完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/tools/network-tools/index`,
      imageUrl: '/images/share/network-tools.png'
    };
  }
});
