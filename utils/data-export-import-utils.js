// utils/data-export-import-utils.js
// 通用数据导出导入工具类

class DataExportImportUtils {
  
  /**
   * 生成CSV文件内容
   * @param {Array} data - 要导出的数据数组
   * @param {Array} columns - 列名数组（可选）
   * @returns {string} CSV内容
   */
  static generateCSVContent(data, columns = null) {
    if (!data || data.length === 0) {
      return '';
    }

    // 获取所有可能的列
    let allColumns = columns;
    if (!allColumns) {
      const columnSet = new Set();
      data.forEach(row => {
        Object.keys(row).forEach(key => columnSet.add(key));
      });
      allColumns = Array.from(columnSet);
    }
    
    // 生成CSV头部
    const csvHeader = allColumns.join(',');
    
    // 生成CSV数据行
    const csvRows = data.map(row => {
      return allColumns.map(col => {
        const value = row[col] || '';
        // 如果包含逗号或换行符，需要用双引号包围
        if (value.toString().includes(',') || value.toString().includes('\n') || value.toString().includes('"')) {
          return `"${value.toString().replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',');
    });
    
    return [csvHeader, ...csvRows].join('\n');
  }

  /**
   * 导出CSV文件到本地
   * @param {Array} data - 要导出的数据
   * @param {string} fileName - 文件名（不含扩展名）
   * @param {Array} columns - 列名数组（可选）
   * @param {Object} options - 导出选项
   */
  static exportToCSV(data, fileName, columns = null, options = {}) {
    return new Promise((resolve, reject) => {
      try {
        if (!data || data.length === 0) {
          wx.showToast({
            title: '没有可导出的数据',
            icon: 'none'
          });
          reject(new Error('没有可导出的数据'));
          return;
        }

        const csv = this.generateCSVContent(data, columns);
        
        // 生成文件名
        const dateStr = new Date().toISOString().split('T')[0];
        const fullFileName = `${fileName}_${dateStr}.csv`;
        
        // 写入文件
        const fs = wx.getFileSystemManager();
        const filePath = `${wx.env.USER_DATA_PATH}/${fullFileName}`;
        
        // 添加BOM防止中文乱码
        fs.writeFileSync(filePath, '\uFEFF' + csv, 'utf8');
        
        // 打开文件
        wx.openDocument({
          filePath,
          fileType: 'csv',
          success: () => {
            wx.showToast({
              title: '导出成功',
              icon: 'success'
            });
            resolve({ filePath, recordCount: data.length });
          },
          fail: (err) => {
            console.error('打开文件失败:', err);
            // 即使打开失败，文件也已保存成功
            wx.showModal({
              title: '导出成功',
              content: `文件已保存到:\n${filePath}\n\n共导出 ${data.length} 条记录`,
              showCancel: false,
              success: () => {
                resolve({ filePath, recordCount: data.length });
              }
            });
          }
        });
        
      } catch (error) {
        console.error('CSV导出失败:', error);
        wx.showToast({
          title: '导出失败',
          icon: 'error'
        });
        reject(error);
      }
    });
  }

  /**
   * 解析CSV行（处理包含逗号的字段）
   * @param {string} line - CSV行
   * @returns {Array} 解析后的值数组
   */
  static parseCSVLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          // 双引号转义
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    values.push(current.trim());
    return values;
  }

  /**
   * 解析CSV内容
   * @param {string} csvContent - CSV内容
   * @returns {Array} 解析后的数据数组
   */
  static parseCSVContent(csvContent) {
    try {
      // 移除BOM标记
      const cleanContent = csvContent.replace(/^\uFEFF/, '');
      
      // 分割行并过滤空行
      const lines = cleanContent.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        throw new Error('CSV文件格式错误：缺少数据行');
      }
      
      // 解析头部
      const headers = this.parseCSVLine(lines[0]).map(h => h.trim().replace(/"/g, ''));
      
      // 解析数据行
      const data = lines.slice(1).map((line, index) => {
        try {
          const values = this.parseCSVLine(line);
          const row = {};
          headers.forEach((header, colIndex) => {
            row[header] = values[colIndex] || '';
          });
          return row;
        } catch (error) {
          console.warn(`解析第${index + 2}行数据时出错:`, error);
          return null;
        }
      }).filter(row => row !== null);
      
      return {
        headers,
        data,
        totalRows: lines.length - 1,
        validRows: data.length
      };
      
    } catch (error) {
      console.error('CSV解析失败:', error);
      throw error;
    }
  }

  /**
   * 从文件路径导入CSV数据
   * @param {string} filePath - 文件路径
   * @returns {Promise} 解析后的数据
   */
  static importFromCSV(filePath) {
    return new Promise((resolve, reject) => {
      wx.showLoading({ title: '正在导入...' });
      
      try {
        const fs = wx.getFileSystemManager();
        
        // 读取文件内容
        const content = fs.readFileSync(filePath, 'utf8');
        
        // 解析CSV内容
        const result = this.parseCSVContent(content);
        
        wx.hideLoading();
        resolve(result);
        
      } catch (error) {
        wx.hideLoading();
        console.error('CSV导入失败:', error);
        
        wx.showModal({
          title: '导入失败',
          content: `文件读取失败：${error.message}\n\n请确保文件格式正确。`,
          showCancel: false
        });
        
        reject(error);
      }
    });
  }

  /**
   * 选择文件进行导入
   * @param {Object} options - 选择选项
   * @returns {Promise} 选择的文件信息和解析结果
   */
  static selectAndImportCSV(options = {}) {
    return new Promise((resolve, reject) => {
      wx.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['csv'],
        success: (res) => {
          const file = res.tempFiles[0];
          
          // 验证文件
          if (!file.name.toLowerCase().endsWith('.csv')) {
            wx.showToast({
              title: '请选择CSV文件',
              icon: 'none'
            });
            reject(new Error('文件类型错误'));
            return;
          }
          
          // 检查文件大小（限制10MB）
          const maxSize = options.maxSize || 10 * 1024 * 1024;
          if (file.size > maxSize) {
            const sizeMB = Math.round(file.size / 1024 / 1024 * 100) / 100;
            wx.showModal({
              title: '文件过大',
              content: `文件大小超过限制（${maxSize / 1024 / 1024}MB）。\n\n当前文件大小：${sizeMB}MB\n\n请选择较小的CSV文件。`,
              showCancel: false
            });
            reject(new Error('文件过大'));
            return;
          }
          
          // 确认导入
          const fileName = file.name;
          const fileSize = (file.size / 1024).toFixed(1) + 'KB';
          
          wx.showModal({
            title: '确认导入文件',
            content: `文件名：${fileName}\n文件大小：${fileSize}\n\n确认导入该CSV文件吗？`,
            confirmText: '导入',
            success: (modalRes) => {
              if (modalRes.confirm) {
                this.importFromCSV(file.path)
                  .then(result => {
                    resolve({
                      file: file,
                      ...result
                    });
                  })
                  .catch(reject);
              } else {
                reject(new Error('用户取消'));
              }
            }
          });
        },
        fail: (err) => {
          console.error('选择文件失败:', err);
          wx.showModal({
            title: '选择文件失败',
            content: '可能原因：\n1. 未授予文件访问权限\n2. 微信版本过低\n3. 系统限制\n\n请检查相关设置后重试。',
            showCancel: false
          });
          reject(err);
        }
      });
    });
  }

  /**
   * 显示导入帮助信息
   */
  static showImportHelp() {
    wx.showModal({
      title: '导入数据帮助',
      content: '导入CSV文件的方法：\n\n1. 💬 推荐：从聊天记录选择\n   - 将CSV文件发送到微信聊天\n   - 点击导入数据按钮\n   - 在弹出界面中选择文件\n\n2. 📁 注意事项：\n   - 确保微信有文件访问权限\n   - 更新微信到最新版本\n   - 文件大小不超过10MB\n\n支持格式：CSV\n编码格式：UTF-8（推荐）',
      showCancel: false
    });
  }

  /**
   * 生成数据备份
   * @param {Object} data - 要备份的数据
   * @param {string} appName - 应用名称
   * @returns {Object} 备份对象
   */
  static generateBackup(data, appName = '应用') {
    return {
      appName: appName,
      version: '1.0',
      exportTime: new Date().toISOString(),
      exportDate: new Date().toLocaleDateString(),
      ...data
    };
  }

  /**
   * 导出JSON备份文件
   * @param {Object} data - 要备份的数据
   * @param {string} fileName - 文件名
   * @param {string} appName - 应用名称
   */
  static exportBackup(data, fileName, appName = '应用') {
    return new Promise((resolve, reject) => {
      try {
        const backup = this.generateBackup(data, appName);
        
        // 生成文件名
        const dateStr = new Date().toISOString().split('T')[0];
        const fullFileName = `${fileName}_backup_${dateStr}.json`;
        
        // 写入文件
        const fs = wx.getFileSystemManager();
        const filePath = `${wx.env.USER_DATA_PATH}/${fullFileName}`;
        
        fs.writeFileSync(filePath, JSON.stringify(backup, null, 2), 'utf8');
        
        // 打开文件
        wx.openDocument({
          filePath,
          fileType: 'json',
          success: () => {
            wx.showToast({
              title: '备份成功',
              icon: 'success'
            });
            resolve({ filePath, backup });
          },
          fail: (err) => {
            console.error('打开备份文件失败:', err);
            wx.showModal({
              title: '备份成功',
              content: `备份文件已保存到:\n${filePath}`,
              showCancel: false,
              success: () => {
                resolve({ filePath, backup });
              }
            });
          }
        });
        
      } catch (error) {
        console.error('备份失败:', error);
        wx.showToast({
          title: '备份失败',
          icon: 'error'
        });
        reject(error);
      }
    });
  }
}

module.exports = DataExportImportUtils;