export function exportResultAsImage(result: any): void {
  // 创建 Canvas
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return;

  // 设置画布尺寸
  canvas.width = 600;
  canvas.height = 800;

  // 设置背景色
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, '#EBF8FF');
  gradient.addColorStop(1, '#F0FDF4');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 绘制标题
  ctx.fillStyle = '#1F2937';
  ctx.font = 'bold 28px "PingFang SC", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚡ 功耗计算结果', canvas.width / 2, 60);

  // 绘制设备名称
  ctx.font = '20px "PingFang SC", Arial, sans-serif';
  ctx.fillStyle = '#6B7280';
  ctx.fillText(result.deviceName, canvas.width / 2, 100);

  // 绘制结果卡片背景
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;
  
  const cardY = 140;
  const cardHeight = 450;
  ctx.fillRect(50, cardY, canvas.width - 100, cardHeight);
  
  // 重置阴影
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // 绘制功耗数据
  const dataY = cardY + 80;
  const rowHeight = 120;

  // 功耗
  ctx.fillStyle = '#2563EB';
  ctx.font = 'bold 36px "PingFang SC", Arial, sans-serif';
  ctx.fillText(
    result.powerConsumption >= 1 
      ? `${result.powerConsumption.toFixed(2)} kWh`
      : `${(result.powerConsumption * 1000).toFixed(0)} Wh`,
    canvas.width / 2, 
    dataY
  );
  ctx.fillStyle = '#6B7280';
  ctx.font = '16px "PingFang SC", Arial, sans-serif';
  ctx.fillText('本次耗电', canvas.width / 2, dataY + 30);

  // 电费
  ctx.fillStyle = '#16A34A';
  ctx.font = 'bold 36px "PingFang SC", Arial, sans-serif';
  ctx.fillText(
    `¥${result.cost.toFixed(2)}`,
    canvas.width / 2,
    dataY + rowHeight
  );
  ctx.fillStyle = '#6B7280';
  ctx.font = '16px "PingFang SC", Arial, sans-serif';
  ctx.fillText('电费支出', canvas.width / 2, dataY + rowHeight + 30);

  // 碳排放
  ctx.fillStyle = '#EA580C';
  ctx.font = 'bold 36px "PingFang SC", Arial, sans-serif';
  ctx.fillText(
    result.carbonFootprint >= 1
      ? `${result.carbonFootprint.toFixed(2)} kg CO₂`
      : `${(result.carbonFootprint * 1000).toFixed(0)} g CO₂`,
    canvas.width / 2,
    dataY + rowHeight * 2
  );
  ctx.fillStyle = '#6B7280';
  ctx.font = '16px "PingFang SC", Arial, sans-serif';
  ctx.fillText('碳排放量', canvas.width / 2, dataY + rowHeight * 2 + 30);

  // 绘制时间戳
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '14px "PingFang SC", Arial, sans-serif';
  ctx.fillText(
    `计算时间：${new Date(result.timestamp).toLocaleString('zh-CN')}`,
    canvas.width / 2,
    cardY + cardHeight - 30
  );

  // 绘制底部信息
  ctx.fillStyle = '#6B7280';
  ctx.font = '12px "PingFang SC", Arial, sans-serif';
  ctx.fillText('用电设备功耗计算器', canvas.width / 2, canvas.height - 40);
  ctx.fillText('数据仅供参考，实际功耗可能有所差异', canvas.width / 2, canvas.height - 20);

  // 导出图片
  canvas.toBlob((blob) => {
    if (blob) {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `功耗计算-${result.deviceName}-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  });
}