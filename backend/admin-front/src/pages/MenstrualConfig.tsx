import React, { useEffect, useState } from 'react';
import { Card, Form, InputNumber, Input, Button, message, Spin, Descriptions } from 'antd';
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:10001';

interface MenstrualConfig {
  id: string;
  defaultPeriodLength: number;
  defaultCycleLength: number;
  fertileDaysBefore: number;
  fertileDaysAfter: number;
  safePeriodRatioBefore: number;
  safePeriodRatioAfter: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

const MenstrualConfig: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState<MenstrualConfig | null>(null);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/calculator/menstrual-config`, {
        headers: {
          'Authorization': 'Bearer test-token-for-development-only-do-not-use-in-production'
        }
      });
      const configData = response.data.config;
      setConfig(configData);
      form.setFieldsValue({
        defaultPeriodLength: configData.defaultPeriodLength,
        defaultCycleLength: configData.defaultCycleLength,
        fertileDaysBefore: configData.fertileDaysBefore,
        fertileDaysAfter: configData.fertileDaysAfter,
        safePeriodRatioBefore: configData.safePeriodRatioBefore,
        safePeriodRatioAfter: configData.safePeriodRatioAfter,
        description: configData.description,
      });
    } catch (error: any) {
      message.error('获取配置失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleSubmit = async (values: any) => {
    // 验证前后安全期占比之和
    if (values.safePeriodRatioBefore + values.safePeriodRatioAfter !== 100) {
      message.error('前安全期和后安全期占比之和必须为100%');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/v1/calculator/menstrual-config`,
        values,
        {
          headers: {
            'Authorization': 'Bearer test-token-for-development-only-do-not-use-in-production',
            'Content-Type': 'application/json'
          }
        }
      );
      message.success('更新成功');
      if (response.data.config) {
        setConfig(response.data.config);
      }
      fetchConfig(); // 重新获取最新配置
    } catch (error: any) {
      message.error('更新失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card title="经期预测配置管理" extra={
        <Button icon={<ReloadOutlined />} onClick={fetchConfig}>
          刷新
        </Button>
      }>
        {config && (
          <Descriptions bordered style={{ marginBottom: 24 }} column={2}>
            <Descriptions.Item label="配置ID">{config.id}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{new Date(config.createdAt).toLocaleString('zh-CN')}</Descriptions.Item>
            <Descriptions.Item label="更新时间" span={2}>{new Date(config.updatedAt).toLocaleString('zh-CN')}</Descriptions.Item>
          </Descriptions>
        )}

        <Spin spinning={loading}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              defaultPeriodLength: 5,
              defaultCycleLength: 28,
              fertileDaysBefore: 5,
              fertileDaysAfter: 1,
              safePeriodRatioBefore: 40,
              safePeriodRatioAfter: 60,
            }}
          >
            <Form.Item
              label="默认经期长度（天）"
              name="defaultPeriodLength"
              rules={[
                { required: true, message: '请输入默认经期长度' },
                { type: 'number', min: 1, max: 15, message: '经期长度必须在1-15天之间' }
              ]}
              extra="经期持续时间，通常为3-7天"
            >
              <InputNumber min={1} max={15} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
              label="默认周期长度（天）"
              name="defaultCycleLength"
              rules={[
                { required: true, message: '请输入默认周期长度' },
                { type: 'number', min: 21, max: 45, message: '周期长度必须在21-45天之间' }
              ]}
              extra="两次月经第一天之间的间隔，通常为28天左右"
            >
              <InputNumber min={21} max={45} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
              label="易孕期前置天数"
              name="fertileDaysBefore"
              rules={[
                { required: true, message: '请输入易孕期前置天数' },
                { type: 'number', min: 0, max: 10, message: '前置天数必须在0-10天之间' }
              ]}
              extra="排卵日之前几天开始进入易孕期，通常为5天"
            >
              <InputNumber min={0} max={10} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
              label="易孕期后置天数"
              name="fertileDaysAfter"
              rules={[
                { required: true, message: '请输入易孕期后置天数' },
                { type: 'number', min: 0, max: 5, message: '后置天数必须在0-5天之间' }
              ]}
              extra="排卵日之后几天仍在易孕期，通常为1-2天"
            >
              <InputNumber min={0} max={5} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
              label="前安全期占比（%）"
              name="safePeriodRatioBefore"
              rules={[
                { required: true, message: '请输入前安全期占比' },
                { type: 'number', min: 0, max: 100, message: '占比必须在0-100之间' }
              ]}
              extra="经期结束后到易孕期开始前的安全期占比"
            >
              <InputNumber min={0} max={100} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
              label="后安全期占比（%）"
              name="safePeriodRatioAfter"
              rules={[
                { required: true, message: '请输入后安全期占比' },
                { type: 'number', min: 0, max: 100, message: '占比必须在0-100之间' }
              ]}
              extra="易孕期结束后到下次月经前的安全期占比（前后安全期占比之和必须为100%）"
            >
              <InputNumber min={0} max={100} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
              label="配置说明"
              name="description"
              rules={[{ required: false }]}
            >
              <Input.TextArea rows={3} placeholder="输入配置说明" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading} block>
                保存配置
              </Button>
            </Form.Item>
          </Form>
        </Spin>
      </Card>

      <Card title="配置说明" style={{ marginTop: 24 }}>
        <div>
          <h4>经期预测参数说明：</h4>
          <ul>
            <li><strong>默认经期长度</strong>：月经持续的天数，正常范围通常是3-7天</li>
            <li><strong>默认周期长度</strong>：从月经第一天到下次月经第一天的间隔，正常范围通常是21-35天，平均28天</li>
            <li><strong>易孕期前置天数</strong>：排卵日前几天开始容易受孕，精子可在体内存活3-5天</li>
            <li><strong>易孕期后置天数</strong>：排卵日后几天仍可能受孕，卵子可存活12-24小时</li>
            <li><strong>前安全期</strong>：月经结束后到易孕期开始前的相对安全期</li>
            <li><strong>后安全期</strong>：易孕期结束后到下次月经前的相对安全期</li>
          </ul>
          <p style={{ color: '#999', marginTop: 16 }}>
            ⚠️ 注意：安全期并非绝对安全，仅供参考。前后安全期占比用于显示和统计，总和必须为100%。
          </p>
        </div>
      </Card>
    </div>
  );
};

export default MenstrualConfig;
